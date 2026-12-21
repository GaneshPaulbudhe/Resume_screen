"""Evidence-based requirement checks. No hiring outcome or proficiency inference."""
import re
from ml.skills import SKILL_ALIASES, _pattern, is_negated


APPLIED_ACTION = re.compile(
    r'\b(?:built|developed|implemented|maintained|deployed|wrote|used|automated|'
    r'analyzed|designed|managed|created|contributed to|worked on|helped with|'
    r'supported|assisted with|handled)\b', re.I
)
ALTERNATIVE = re.compile(r'\s*(?:/|(?:,\s*)?or)\s*', re.I)
LEADERSHIP = re.compile(r'\b(?:lead(?:ing|ership of)?|manag(?:e|ing|ement of)|supervis(?:e|ing|ion of))\s+(?:a |the )?team\b', re.I)
LEADERSHIP_EVIDENCE = re.compile(r'\b(?:led|managed|supervised)\s+(?:a |the )?(?:team\b|\d+\s+(?:people|staff|analysts|engineers)\b)', re.I)


def skill_mentions(text):
    mentions = []
    seen = set()
    for skill, aliases in SKILL_ALIASES.items():
        for alias in [skill, *aliases]:
            for match in _pattern(alias).finditer(text):
                if alias in ('Go', 'R') and match.group() != alias:
                    continue
                line_start = text.rfind('\n', 0, match.start()) + 1
                line_end = text.find('\n', match.end())
                line_end = len(text) if line_end < 0 else line_end
                quote = text[line_start:line_end].strip()
                negated = is_negated(text, match.start(), match.end())
                beginner = bool(re.search(r'\b(?:beginner|basic|learning|familiar|exposure)\b', quote, re.I))
                key = (skill, line_start, negated)
                if key not in seen:
                    seen.add(key)
                    mentions.append({'skill': skill, 'quote': quote, 'start': match.start(), 'end': match.end(),
                                     'negated': negated, 'applied': not beginner and bool(APPLIED_ACTION.search(quote)),
                                     'proficiency': 'limited/self-described' if beginner else 'unspecified'})
    return sorted(mentions, key=lambda item: (item['start'], item['skill']))


def requirements_check(resume, jd):
    candidate = skill_mentions(resume)
    priorities = {}
    current = 'unspecified'
    offset = 0
    for line in jd.splitlines(keepends=True):
        if re.fullmatch(r'\s*(?:preferred(?: qualifications| skills)?|nice.to.have|desirable|bonus)\s*:?\s*', line, re.I):
            current = 'preferred'
        elif re.fullmatch(r'\s*(?:required(?: skills| qualifications)?|requirements|must.have|essential|minimum qualifications)\s*:?\s*', line, re.I):
            current = 'required'
        elif re.match(r'\s*(responsibilities|benefits|about us)\s*:?\s*$', line, re.I):
            current = 'unspecified'
        priorities[offset] = current
        offset += len(line)
    def priority_at(position):
        start = jd.rfind('\n', 0, position) + 1
        end = jd.find('\n', position)
        line = jd[start:end if end >= 0 else len(jd)]
        markers = list(re.finditer(r'\b(required|must.have|essential|preferred|nice.to.have|desirable|bonus)\b', line[:position-start], re.I))
        if not markers:
            markers = list(re.finditer(r'\b(required|must.have|essential|preferred|nice.to.have|desirable|bonus)\b', line, re.I))[:1]
        if markers:
            return 'preferred' if re.search(r'preferred|nice|desirable|bonus', markers[-1].group(), re.I) else 'required'
        return priorities.get(start, 'unspecified')
    result = []
    grouped = {}
    mentions = [mention for mention in skill_mentions(jd) if not mention['negated']]
    groups = []
    start = 0
    while start < len(mentions):
        end = start
        last_alternative = start
        while end + 1 < len(mentions):
            previous, following = mentions[end:end + 2]
            between = jd[previous['end']:following['start']]
            if '\n' in between or previous['quote'] != following['quote']:
                break
            if ALTERNATIVE.fullmatch(between):
                last_alternative = end + 1
            elif not re.fullmatch(r'\s*,\s*', between):
                break
            end += 1
        groups.append(mentions[start:last_alternative + 1])
        groups.extend([mention] for mention in mentions[last_alternative + 1:end + 1])
        start = end + 1
    for group in groups:
        skills = tuple(dict.fromkeys(mention['skill'] for mention in group))
        key = tuple(sorted(skills))
        priority = priority_at(group[0]['start'])
        if key not in grouped or (priority == 'required' and grouped[key]['priority'] != 'required'):
            grouped[key] = {'kind': 'skill', 'requirement': ' or '.join(skills), 'priority': priority,
                            'job_quote': group[0]['quote'], 'alternatives': list(skills) if len(skills) > 1 else []}
    for skills, requirement in grouped.items():
        evidence = [m for m in candidate if m['skill'] in skills and not m['negated']]
        applied = [m['quote'] for m in evidence if m['applied']]
        required_depth = bool(re.search(r'\b(?:expert|advanced|proficient|production)\b', requirement['job_quote'], re.I))
        if not evidence:
            status, note = 'not_evidenced', 'No supporting skill was found in the supplied resume.'
        elif required_depth:
            status, note = 'unverified', 'The required depth needs review. Source excerpts cannot establish proficiency.'
        elif applied:
            status, note = 'applied_evidence', 'The resume describes using a matching skill in an activity. Review the excerpt for scope.'
        else:
            status, note = 'mentioned', 'The skill is listed or described without clear evidence of applied work.'
        result.append({**requirement, 'status': status, 'evidence': list(dict.fromkeys(m['quote'] for m in evidence)),
                       'applied_evidence': list(dict.fromkeys(applied)), 'note': note})

    for match in LEADERSHIP.finditer(jd):
        start = jd.rfind('\n', 0, match.start()) + 1
        end = jd.find('\n', match.end())
        quotes = [line.strip() for line in resume.splitlines()
                  if any(not is_negated(line, m.start(), m.end()) for m in LEADERSHIP_EVIDENCE.finditer(line))]
        result.append({'kind': 'leadership', 'requirement': 'Team leadership', 'priority': priority_at(match.start()),
                       'job_quote': jd[start:end if end >= 0 else len(jd)].strip(),
                       'status': 'unverified' if quotes else 'not_evidenced', 'evidence': quotes,
                       'note': 'Review the source for leadership scope.' if quotes else 'The resume does not describe leading a team.'})
    pattern = r'(\d+(?:\.\d+)?)\+?\s*(?:years?|yrs?)\s*(?:of\s+)?(?:[\w /-]{0,35})?experience'
    declared = [(float(m.group(1)), m.group()) for m in re.finditer(pattern, resume, re.I)]
    for match in re.finditer(pattern, jd, re.I):
        requested = float(match.group(1))
        # Domain-specific years cannot safely be inferred from an overall total.
        result.append({'kind': 'experience', 'requirement': match.group(), 'priority': priority_at(match.start()),
                       'job_quote': match.group(), 'status': 'unverified',
                       'evidence': [quote for years, quote in declared],
                       'note': f'Requires {requested:g} years; verify domain, dates, and overlapping roles manually.'})
    degrees = {'Bachelor': r"\bbachelor(?:'s)?\b|\bb\.?s\.?c?\b|\bb\.?tech\b",
               'Master': r"\bmaster(?:'s)?\b|\bm\.?s\.?c?\b|\bm\.?tech\b",
               'Doctorate': r'\bph\.?d\b|\bdoctorate\b'}
    for degree, expression in degrees.items():
        if re.search(expression, jd, re.I):
            quotes = [line.strip() for line in resume.splitlines() if re.search(expression, line, re.I)]
            result.append({'kind': 'education', 'requirement': degree, 'priority': priority_at(re.search(expression, jd, re.I).start()),
                           'job_quote': next(line.strip() for line in jd.splitlines() if re.search(expression, line, re.I)),
                           'status': 'mentioned' if quotes else 'not_evidenced', 'evidence': quotes,
                           'note': 'Degree field, equivalence, and institution are not verified.'})
    order = {'required': 0, 'unspecified': 1, 'preferred': 2}
    result.sort(key=lambda item: order[item['priority']])
    return {'items': result, 'method': 'Evidence rules v2',
            'note': 'Not evidenced does not mean the candidate lacks the qualification; unverified checks need human review.'}
