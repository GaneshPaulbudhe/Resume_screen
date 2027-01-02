"""Request-scoped masking. Masking alone does not establish anonymity or consent."""
from collections import Counter
from dataclasses import dataclass, field
import re
import hashlib
import hmac
import json
import os
import secrets
import time

from integrations.consent import preview_key
from ml.experience_duration import RANGE
from ml.skills import SKILL_ALIASES

# Match whole fields for high-risk free text. These heuristics cannot prove anonymity.
_FIELDS = {
    'Name': r'full name|candidate(?: name)?|name|signature|reference|recruiter|contact person|नाम',
    'Contact': r'e-?mail|mobile|phone|telephone|tel|whatsapp|contact|मोबाइल',
    'Identifier': r'pan(?: card)?|aadhaa?r|aadhar|passport|voter id|driving licen[cs]e|employee id',
    'Location': r'address|residence|location|pin ?code|postal code|पता',
    'Employer': r'employer|company|organization|organisation|client',
    'Education': r'university|college|institution|school|institute',
    'Project': r'project(?: name)?|code ?name|internal project',
    'Profile': r'links?|portfolio|website|github|linkedin|handle',
    'Sensitive': r'dob|date of birth|health|diagnosis|medical history|disability|marital status|religion|'
                 r'gender|salary|ctc|bank(?: account)?|account number|ifsc|upi|password|api key|confidential',
}
_LABELS = [(kind, re.compile(r'(?<!\w)(?:'+names+r')[ \t]{0,8}[:=：][ \t]*(?P<value>[^|\r\n;]+)', re.I))
           for kind, names in _FIELDS.items()]
_PATTERNS = [
    ('Location', re.compile(r'(?im)(?:^|(?<=\s))\d{1,6}[A-Z-]?[ \t]+[^\n\r|]{1,90}?\b(?:st(?:reet)?|rd|road|'
                            r'ave(?:nue)?|ln|lane|drive|dr|blvd|boulevard|way|court|marg)\b[^\n\r|]*')),
    ('Name', re.compile(r"(?i:\b(?:with|alongside|under|by|mentored|supervised|assisted|coached|"
                        r"manager|supervisor|referee|mentor|colleague|reports? to|supported|along with|partnered with))[: \t]+"
                        r"(?P<value>(?!Project\b|Codename\b)[A-Z][\w'’-]{0,48}(?:[ \t]+[A-Z][\w'’-]{0,48}){1,4})\b")),
    ('Name', re.compile(r"(?i:\b(?:contact|reach out to|email|recruiter|hiring manager|references?|"
                        r"apply to|report(?:ing)? to|referred by|ask for|sincerely|regards))[, \t:]+"
                        r"(?P<value>[A-Z][\w.'’-]+(?:[ \t]+[A-Z][\w.'’-]+){0,4})")),
    ('Name', re.compile(r"(?i:\b(?:mr|ms|mrs|dr|prof)\.?)[ \t]+(?P<value>[A-Z][\w.'’-]+(?:[ \t]+[A-Z][\w.'’-]+){0,4})")),
    ('Contact', re.compile(r'(?<!\d)\d{3}[-. ]\d{4}(?!\d)')),
    ('Profile', re.compile(r'(?<!\w)(?:https?://|www\.|(?:linkedin|git(?:hub|lab))\.com/)\S+|(?<!\w)@[\w.-]+', re.I)),
    ('Contact', re.compile(r'(?<![\w.+-])[\w.+-]{1,128}[ \t]{0,5}(?:@|\[at\]|\(at\))[ \t]{0,5}'
                           r'[\w.-]{1,128}(?:[ \t]{0,5}(?:\.|\[dot\]|\(dot\))[ \t]{0,5}[\w-]{2,32})+', re.I)),
    ('Identifier', re.compile(r'\b(?:[a-z]{5}[0-9]{4}[a-z]|[a-z]\d{7}|[a-z]{4}0[a-z0-9]{6}|\d{4}[ -]?\d{4}[ -]?\d{4})\b', re.I)),
    ('Contact', re.compile(r'(?<!\w)\+?\(?(?:\d[(). \t-]{0,4}){8,14}\d\b')),
    ('Dates', RANGE),
    ('Dates', re.compile(r'\b(?:\d{1,2}[-/.]\d{1,2}[-/.])?(?:19|20)\d{2}\b')),
    ('Location', re.compile(r'\b(?:Pune|Mumbai|Bengaluru|Bangalore|Hyderabad|Chennai|Delhi|Kolkata|[1-9]\d{5})\b', re.I)),
    ('Employer', re.compile(r'\b(?:at|for client|for employer) (?P<value>[A-Z][\w&.-]*(?: [A-Z][\w&.-]*){0,4})')),
    ('Education', re.compile(r'\b(?:[A-Z][\w.-]{0,48} ){1,5}(?:University|College|School|Institute)\b')),
    ('Project', re.compile(r'\b(?:Project|Codename) (?!Management\b)(?P<value>[A-Z][\w-]{1,64})\b')),
]
_NER = {'PERSON': 'Name', 'ORG': 'Employer', 'GPE': 'Location', 'LOC': 'Location', 'PRODUCT': 'Project'}
_HEADER = re.compile(r"[\w.'’\-\u0900-\u097f]+(?:[ \t]+[\w.'’\-\u0900-\u097f]+){0,5}")
_SKILLS = {name.casefold() for name in SKILL_ALIASES}
_NON_NAMES = _SKILLS | {
    'portfolio', 'profile', 'about', 'projects', 'contact', 'references', 'certifications', 'cv',
}
_ROLE = re.compile(r'\b(?:skills?|engineer|developer|manager|experience|analyst|resume|curriculum|summary|'
                   r'education|architect|designer|administrator|scientist|specialist|consultant)\b', re.I)
_TOKEN = re.compile(r'\[[A-Z]+_\d+\]')


@dataclass
class MaskedDocument:
    text: str = field(repr=False)
    counts: Counter
    uncertain: bool
    # Keep this mapping in memory on the document server. Never serialize it.
    originals: dict[str, str] = field(repr=False)

    def restore(self, original_masked: str, proposed: str) -> str:
        """Require an unchanged placeholder sequence, then verify facts against the original separately."""
        before = _TOKEN.findall(original_masked)
        if before != _TOKEN.findall(proposed) or any(token not in self.originals for token in before):
            raise ValueError('Invalid placeholder sequence.')
        return _TOKEN.sub(lambda m: self.originals[m.group()], proposed)


def mask(text, *, job=False, contacts_only=False, nlp=None, prefix="", known_names=()):
    spans = []
    uncertain = bool(re.search(r'\[\s*[a-z]+[_ -]\d+\s*\]', text, re.I) or '\ufffd' in text)
    if not job:
        header = re.split(r'[\r\n|•]', text.lstrip(), maxsplit=1)[0].strip()
        if (_HEADER.fullmatch(header) and not _ROLE.search(header) and header.casefold() not in _NON_NAMES
                and not any(char.isdigit() for char in header)):
            start = text.index(header)
            spans.append((start, start+len(header), 'Name'))
            uncertain |= len(header.split()) == 1  # OCR can concatenate names.
        elif not re.match(r'(?i)^(?:full name|candidate(?: name)?|name|नाम)\s*[:=：]\s*\S', header):
            uncertain = True
    # Free-form reference lists and broken OCR lines are unsafe to auto-approve.
    uncertain |= bool(re.search(
        r"(?im)^[ \t]*(?:references?|referees?)\b|"
        r"\b(?:with|alongside|mentored|supervised|by|report to)[ \t]+\w+[ \t]*\r?\n[A-Z]|"
        r"\b(?:mentored|supervised|manager|referee|report to)[ :\t]+[^\x00-\x7f]", text))
    for kind, pattern in _LABELS + _PATTERNS:
        if contacts_only and kind not in ('Name', 'Contact'):
            continue
        group = 'value' if 'value' in pattern.groupindex else 0
        for match in pattern.finditer(text):
            start, end = match.span(group)
            if kind == 'Contact' and group == 0 and RANGE.search(match.group()):
                # A project suffix beside a date range can look like a phone number.
                uncertain = True
                continue
            if kind in ('Name', 'Employer') and text[start:end].casefold() in _SKILLS:
                continue
            spans.append((start, end, kind))
    # Cover repeated names, including references in the other document.
    names = set(known_names) | {text[a:b].strip() for a, b, kind in spans if kind == 'Name'}
    if len(names) > 64:
        uncertain = True
    else:
        for name in names:
            if len(name) >= 2:
                spans.extend((m.start(), m.end(), 'Name') for m in
                             re.finditer(r'(?<!\w)' + re.escape(name) + r'(?!\w)', text, re.I))
    if nlp is not None and not contacts_only:
        try:
            for entity in nlp(text).ents:
                if entity.label_ in _NER and entity.text not in SKILL_ALIASES:
                    spans.append((entity.start_char, entity.end_char, _NER[entity.label_]))
        except Exception:
            uncertain = True

    # Merge overlapping matches to avoid showing the tail of a second identifier.
    merged = []
    for start, end, kind in sorted(spans, key=lambda s: (s[0], -s[1])):
        if merged and start < merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end, kind])

    counts, indexes = Counter(), Counter()
    tokens, originals, parts = {}, {}, []
    reserved = set(_TOKEN.findall(text))
    cursor = 0
    for start, end, kind in merged:
        value = text[start:end]
        if (kind, value) not in tokens:
            while True:
                indexes[kind] += 1
                token = f'[{prefix}{kind.upper()}_{indexes[kind]}]'
                if token not in reserved:
                    break
            tokens[kind, value] = token
            originals[token] = value
        counts[kind] += 1
        parts.extend((text[cursor:start], tokens[kind, value]))
        cursor = end
    parts.append(text[cursor:])
    preview = ''.join(parts)
    # A remaining personal cue may be a single name, unusual casing or script.
    # Refuse external approval when it cannot be distinguished from an identifier.
    for cue in re.finditer(r"(?i:\b(?:with|alongside|mentored|supervised|coached|referee|"
                           r"reports? to|reporting to|referred by))[: \t]+([^\s,;]+)", preview):
        word = cue[1].rstrip('.:!?')
        if (word and not _TOKEN.match(word) and word.casefold() not in _SKILLS
                and (word[0].isupper() or not word.isascii())):
            uncertain = True
    uncertain |= bool(re.search(r'@|https?://|\d{7}|confidential|proprietary|\bNDA\b', preview, re.I))
    return MaskedDocument(preview, counts, uncertain, originals)


_PREVIEW_KEY = secrets.token_bytes(32)


def masked_pair(resume, job, *, nlp=None):
    cv = mask(resume, nlp=nlp)
    names = [v for k, v in cv.originals.items() if k.startswith('[NAME_')]
    jd = mask(job, job=True, nlp=nlp, prefix='JOB', known_names=names)
    recruiter_names = [v for k, v in jd.originals.items() if k.startswith('[JOBNAME_')]
    if recruiter_names:
        cv = mask(resume, nlp=nlp, known_names=recruiter_names)
    return cv, jd


def hybrid_enabled():
    from integrations.local_llm import document_ai_enabled, local_model
    from integrations.writing_tips import tip_status
    return (os.getenv('CAREERLENS_MASKED_GEMINI') == 'true' and document_ai_enabled()
            and local_model.model == 'qwen3:1.7b'
            and (os.getenv('CAREERLENS_GEMINI_SERVICE') == 'true' or tip_status()))


def preview_token(resume, job, cv, jd, expires):
    # Bind approval to both exact inputs and the exact previews. No server-side document store.
    payload = json.dumps([expires, resume, job, cv.text, jd.text]).encode()
    return f'{expires}.' + hmac.new(preview_key.get() or _PREVIEW_KEY, payload, hashlib.sha256).hexdigest()


def approved_pair(resume, job, token):
    cv, jd = masked_pair(resume, job)
    stamp = token.partition('.')[0]
    if (not hybrid_enabled() or cv.uncertain or jd.uncertain or not token.isascii()
            or not stamp.isdigit() or int(stamp) <= time.time()
            or not hmac.compare_digest(token, preview_token(resume, job, cv, jd, int(stamp)))):
        raise ValueError('Missing or stale masked preview.')
    return cv, jd


def privacy_summary(resume, job, *, nlp=None):
    cv, jd = masked_pair(resume, job, nlp=nlp)
    summary = {'counts': dict(cv.counts + jd.counts), 'uncertain': cv.uncertain or jd.uncertain,
               'resumePreview': cv.text, 'jobPreview': jd.text}
    if nlp is None and not summary['uncertain'] and hybrid_enabled():
        summary['maskedToken'] = preview_token(resume, job, cv, jd, int(time.time()) + 1800)
    return summary
