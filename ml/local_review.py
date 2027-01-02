"""Evidence-linked local foundation-model review, distinct from trained task models."""
from typing import Annotated, Literal
import re

from pydantic import BaseModel, ConfigDict, Field

from integrations.local_llm import compact_qwen, local_model
from ml.career_evidence import skill_mentions
from ml.requirements import requirements_check
from ml.skills import extract_skills, skill_evidence

MAX_ALIGNMENTS = 4
Excerpt = Annotated[str, Field(min_length=1, max_length=600)]


class StrictModel(BaseModel):
    model_config = ConfigDict(extra='forbid')


class Finding(StrictModel):
    statement: str = Field(min_length=1, max_length=600)
    evidence: list[Excerpt] = Field(max_length=3)


class Reviewer(StrictModel):
    persona: Literal['ATS & structure', 'Technical evidence', 'Recruiter clarity']
    rubric: str = Field(max_length=400)
    strengths: list[Finding] = Field(max_length=1)
    concerns: list[Finding] = Field(max_length=1)
    recommendations: list[Excerpt] = Field(max_length=3)


class Alignment(StrictModel):
    job_quote: str = Field(min_length=1, max_length=600)
    resume_quote: str = Field(max_length=600)
    status: Literal['evidenced', 'unverified', 'not_evidenced']
    explanation: str = Field(max_length=600)


class JobFlag(StrictModel):
    phrase: str = Field(min_length=1, max_length=400)
    category: Literal['vague requirements', 'experience expectations', 'exclusionary wording']
    explanation: str = Field(max_length=600)
    suggestion: str = Field(max_length=600)


class CareerOption(StrictModel):
    role: str = Field(min_length=1, max_length=100)
    evidence: list[Excerpt] = Field(min_length=1, max_length=3)
    existing_skills: list[Excerpt] = Field(max_length=8)
    development: list[Excerpt] = Field(max_length=4)
    explanation: str = Field(max_length=500)


class Entity(StrictModel):
    name: str = Field(min_length=1, max_length=100)
    kind: Literal['skill', 'role', 'company', 'education']
    source: Literal['resume', 'job']
    quote: str = Field(min_length=1, max_length=600)


class LocalReport(StrictModel):
    reviewers: list[Reviewer] = Field(min_length=3, max_length=3)
    alignment: list[Alignment] = Field(max_length=MAX_ALIGNMENTS)
    job_flags: list[JobFlag] = Field(max_length=5)
    career_options: list[CareerOption] = Field(max_length=2)
    entities: list[Entity] = Field(max_length=8)


REVIEW_PROMPT = '''Review the resume against the job using three distinct perspectives: ATS & structure,
Technical evidence, Recruiter clarity. Give exactly one reviewer for each perspective, with at most
one strength and one concern each, and concise recommendations. Every finding needs an EXACT
verbatim quote. Use resume quotes for strengths. Concerns may cite either document.
Omit unsupported findings; do not invent quotations.
Align up to four important job qualifications with exact resume evidence. Quote full clauses
including actions and qualifiers, not isolated keywords. Treat negated skills,
beginner proficiency, ownership, dates, and required/preferred context carefully. An absent quote
must have status not_evidenced and an empty resume_quote. Use unverified when proficiency or
experience cannot be established. Do not convert similarity to a score or hiring probability.
Flag only contextual vague requirements, inflated expectations, or exclusionary wording with
EXACT job phrases and concrete suggested wording. Do not estimate salary or certify fairness.
Suggest at most two exploratory career roles grounded in actual resume quotations. Existing skills
must come from the supplied existing_skills names. Development items are suggestions to learn,
never candidate qualifications. Do not infer personality, protected traits, hiring outcomes,
confidence, timelines, or guaranteed career transitions. Return up to eight named entities with
exact source quotations; each entity name must occur verbatim inside its quote. Be concise.'''


def recover_quote(quote, text):
    """Recover exact input bytes for a quotation that only changed whitespace."""
    if not quote.strip():
        return None
    if quote in text:
        return quote
    pattern = r'\s+'.join(re.escape(word) for word in quote.split())
    match = re.search(pattern, text)
    return match.group() if match else None


def review_locally(resume, job):
    return review_documents(resume, job, local_model.generate, local_model.model, local_model.status().get('digest'))


def _supported_claim(statement, quotes, resume_skills):
    """Reject obvious added facts. This does not establish semantic equivalence."""
    source = '\n'.join(quotes)
    numbers = r'[+-]?\d+(?:[.,]\d+)*(?:%|\+)?'
    ownership = r'\b(?:led|owned|managed|directed|spearheaded)\b'
    claimed_skills = set(extract_skills(statement))
    return (set(re.findall(numbers, statement)) <= set(re.findall(numbers, source))
            and claimed_skills <= resume_skills.keys() and claimed_skills <= set(extract_skills(source))
            and (not re.search(ownership, statement, re.I) or bool(re.search(ownership, source, re.I))))


def _supported_strength(statement, quotes, evidence, mentions):
    if not _supported_claim(statement, quotes, evidence):
        return False
    # A keyword clipped from a learning goal must not establish applied work.
    for skill in extract_skills(statement):
        if not any(m['skill'] == skill and m['applied'] and
                   any(m['quote'].strip(' \t-•*.') in quote for quote in quotes)
                   for m in mentions):
            return False
    return True


def _corroborated(item, requirements):
    # Use complete source clauses to avoid upgrading a keyword sliced out of
    # a negation, a learning goal or a stronger requirement such as years.
    matches = [row for row in requirements if item['job_quote'] in row['job_quote']
               or row['job_quote'] in item['job_quote']]
    for row in matches:
        if row['status'] != 'applied_evidence':
            return False
        clauses = row.get('applied_evidence', row['evidence'])
        if not any(clause.strip(' \t-•*.') in item['resume_quote'] for clause in clauses):
            return False
    return bool(matches)


class BriefAdvice(StrictModel):
    structure: Excerpt
    evidence: Excerpt
    clarity: Excerpt


def _brief_review(resume, job, generate):
    advice = BriefAdvice.model_validate(generate(
        'Give three brief resume improvement tips for this job. Use one action per field, under ten words. '
        'Structure means ATS readability, evidence means technical examples, clarity means recruiter readability. '
        'Do not invent facts or repeat contact details.',
        {'resume': resume, 'job': job}, BriefAdvice.model_json_schema(), 128))
    reviewers = []
    for persona, tip in zip(('ATS & structure', 'Technical evidence', 'Recruiter clarity'),
                            (advice.structure, advice.evidence, advice.clarity)):
        if not tip.strip():
            raise ValueError('Empty recommendation.')
        reviewers.append(dict(persona=persona, rubric='Brief wording guidance', strengths=[],
                              concerns=[], recommendations=[tip.strip()]))
    return dict(reviewers=reviewers, alignment=[], job_flags=[], career_options=[], entities=[])


def review_documents(resume, job, generate, model, digest=None):
    evidence = skill_evidence(resume)
    brief = compact_qwen() and generate == local_model.generate
    if brief:
        raw = _brief_review(resume, job, generate)
    else:
        raw = generate(REVIEW_PROMPT, {'resume': resume, 'job': job, 'existing_skills': list(evidence)}, LocalReport.model_json_schema())
    # Providers can ignore maxItems. Preserve the independent reviewer sections
    # while counting and dropping excess comparisons before validation.
    rejected = 0
    if isinstance(raw, dict) and isinstance(raw.get('alignment'), list):
        rejected = max(0, len(raw['alignment']) - MAX_ALIGNMENTS)
        raw = {**raw, 'alignment': raw['alignment'][:MAX_ALIGNMENTS]}
    report = LocalReport.model_validate(raw).model_dump()
    if {item['persona'] for item in report['reviewers']} != {'ATS & structure', 'Technical evidence', 'Recruiter clarity'}:
        raise ValueError('Local reviewers must provide three distinct perspectives.')
    mentions = skill_mentions(resume)
    for reviewer in report['reviewers']:
        reviewer.update(method='AI review', outcome='review_needed')
        for key in ('strengths', 'concerns'):
            accepted = []
            for finding in reviewer[key]:
                quotes = [recover_quote(q, resume) or (recover_quote(q, job) if key == 'concerns' else None)
                          for q in finding['evidence']]
                if quotes and all(quotes) and (key == 'concerns' or _supported_strength(finding['statement'], quotes, evidence, mentions)):
                    finding['evidence'] = quotes
                    accepted.append(finding)
            rejected += len(reviewer[key])-len(accepted)
            reviewer[key] = accepted
    alignment = []
    requirements = requirements_check(resume, job)['items'] if report['alignment'] else []
    for item in report['alignment']:
        item['job_quote'] = recover_quote(item['job_quote'], job)
        missing = item['status'] == 'not_evidenced'
        quote = recover_quote(item['resume_quote'], resume)
        if not item['job_quote'] or (missing and item['resume_quote'].strip()) or (not missing and not quote):
            rejected += 1
            continue
        if missing and any(row['status'] == 'applied_evidence' and
                           (item['job_quote'] in row['job_quote'] or row['job_quote'] in item['job_quote'])
                           for row in requirements):
            rejected += 1
            continue
        item['resume_quote'] = quote or ''
        if item['status'] == 'evidenced' and (
            not _corroborated(item, requirements) or not _supported_claim(item['explanation'], [quote], evidence)
        ):
            item['status'] = 'unverified'
            item['explanation'] = 'The quoted passage alone does not establish this requirement. Review the source and scope.'
        alignment.append(item)
    report['alignment'] = alignment
    flags = []
    for flag in report['job_flags']:
        quote = recover_quote(flag['phrase'], job)
        if quote:
            flag['phrase'] = quote
            flags.append(flag)
    rejected += len(report['job_flags'])-len(flags)
    report['job_flags'] = flags
    careers = []
    for option in report['career_options']:
        quotes = [recover_quote(q, resume) for q in option['evidence']]
        if all(quotes) and all(s in evidence for s in option['existing_skills']):
            option['evidence'] = quotes
            careers.append(option)
    rejected += len(report['career_options'])-len(careers)
    report['career_options'] = careers
    entities = []
    for entity in report['entities']:
        quote = recover_quote(entity['quote'], resume if entity['source'] == 'resume' else job)
        if quote and entity['name'] in quote:
            entity['quote'] = quote
            entities.append(entity)
    rejected += len(report['entities'])-len(entities)
    report['entities'] = entities
    report.update(available=True, model=model, model_digest=digest,
                  rejected_unverified_items=rejected,
                  note='AI feedback uses checked source quotations. Review the interpretation and completeness before acting on it.',
                  career_note='Explore these role ideas using the supporting evidence.',
                  salary_analysis={'available': False, 'reason': 'Use India Salary Comparison for sourced pay ranges.'})
    if brief:
        report['note'] = 'Brief Qwen suggestions only. Use the separate evidence checks to verify claims.'
    return report
