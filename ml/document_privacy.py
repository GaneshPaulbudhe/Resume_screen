"""Request-scoped privacy previews. Never use a preview to authorize external processing."""
from collections import Counter
from dataclasses import dataclass, field
import re

from ml.experience_duration import RANGE
from ml.skills import SKILL_ALIASES

# Match whole fields for high-risk free text. A missed span cannot enable external AI.
_FIELDS = {
    'Name': r'full name|candidate(?: name)?|name|signature|reference|recruiter|contact person|नाम',
    'Contact': r'e-?mail|mobile|phone|telephone|whatsapp|contact|मोबाइल',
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
_NON_NAMES = {name.casefold() for name in SKILL_ALIASES} | {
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
    # Only the local synthetic experiment uses the map. Never serialize this object.
    originals: dict[str, str] = field(repr=False)

    def restore(self, original_masked: str, proposed: str) -> str:
        """Require an unchanged placeholder sequence, then verify facts against the original separately."""
        before = _TOKEN.findall(original_masked)
        if before != _TOKEN.findall(proposed) or any(token not in self.originals for token in before):
            raise ValueError('Invalid placeholder sequence.')
        return _TOKEN.sub(lambda m: self.originals[m.group()], proposed)


def mask(text, *, job=False, contacts_only=False, nlp=None):
    spans = []
    uncertain = bool(_TOKEN.search(text) or '\ufffd' in text)
    if not job:
        header = re.split(r'[\r\n|•]', text.lstrip(), maxsplit=1)[0].strip()
        if (_HEADER.fullmatch(header) and not _ROLE.search(header) and header.casefold() not in _NON_NAMES
                and not any(char.isdigit() for char in header)):
            start = text.index(header)
            spans.append((start, start+len(header), 'Name'))
            uncertain |= len(header.split()) == 1  # OCR can concatenate names.
        else:
            uncertain = True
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
            if kind == 'Employer' and text[start:end] in SKILL_ALIASES:
                continue
            spans.append((start, end, kind))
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
                token = f'[{kind.upper()}_{indexes[kind]}]'
                if token not in reserved:
                    break
            tokens[kind, value] = token
            originals[token] = value
        counts[kind] += 1
        parts.extend((text[cursor:start], tokens[kind, value]))
        cursor = end
    parts.append(text[cursor:])
    preview = ''.join(parts)
    uncertain |= bool(re.search(r'@|https?://|\d{7}|confidential|proprietary|\bNDA\b', preview, re.I))
    return MaskedDocument(preview, counts, uncertain, originals)


def privacy_summary(resume, job, *, nlp=None):
    """For the document owner's own preview only. No map, logs, storage or provider calls."""
    cv = mask(resume, nlp=nlp)
    jd = mask(job, job=True, nlp=nlp)
    return {'counts': dict(cv.counts + jd.counts), 'uncertain': cv.uncertain or jd.uncertain,
            'resumePreview': cv.text, 'jobPreview': jd.text}
