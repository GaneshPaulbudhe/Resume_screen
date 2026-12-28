"""Evidence-based qualification checks. No hiring outcome or proficiency inference."""
import re
from collections import defaultdict

from ml.career_evidence import skill_mentions
from ml.experience_duration import YEARS, domain_for, duration_evidence
from ml.skills import evidence_spans, is_negated

ORDER = {'required': 0, 'preferred': 1, 'unspecified': 2}
MARKER = re.compile(
    r'\b(?:(?P<preferred>preferred|nice[ -]to[ -]have|desirable|bonus|optional)|'
    r'(?P<required>required|requirements|must(?:[ -]have)?|essential|minimum|mandatory))\b', re.I)
RESET = re.compile(r'(?:responsibilities|benefits|about us|what we offer|job duties)\s*:?$', re.I)
LEADERSHIP = re.compile(
    r'\b(?:(?:lead(?:ing|ership of)?|manag(?:e|ing|ement of)|supervis(?:e|ing|ion of))\s+'
    r'(?:a |the )?team|team (?:leadership|management|supervision))\b', re.I)
LEADERSHIP_EVIDENCE = re.compile(
    r'\b(?:led|managed|supervised)\s+(?:a |the )?(?:team\b|\d+\s+(?:people|staff|analysts|engineers)\b)', re.I)
DEGREES = {
    'Bachelor': re.compile(r"\bbachelor(?:['’]s)?\b|\bb\.?s\.?c?\b|\bb\.?tech\b|\bb\.?a\b", re.I),
    'Master': re.compile(r"(?<!scrum )\bmaster(?:['’]s)?\b(?!\s+(?:data|of ceremonies))|"
                         r"\bm\.?s\.?c?\b(?!\s+(?:Excel|Office|Word))|\bm\.?tech\b|\bmba\b", re.I),
    'Doctorate': re.compile(r'\bph\.?d\b|\bdoctorate\b', re.I),
}
CERT = re.compile(r'\b(?:certifications?|certified|certificates?|PMP|CISSP|CCNA|CFA|CPA|CISA|CKA)\b', re.I)
DEPTH = re.compile(r'\b(?:expert|advanced|proficien(?:t|cy)|production)\b', re.I)
ALTERNATIVE = re.compile(r'\s*(?:/|,?\s*or)\s*', re.I)


def _clauses(text, mentions):
    by_start = defaultdict(list)
    for mention in mentions:
        by_start[mention['quote_start']].append(mention)
    for start, end in evidence_spans(text):
        yield text[start:end], by_start[start]


def _job_clauses(jd):
    """Carry section labels forward, letting inline labels override the current section."""
    section = 'unspecified'
    for quote, mentions in _clauses(jd, skill_mentions(jd)):
        heading = quote.strip(' #-*•:;')
        if RESET.fullmatch(heading):
            section = 'unspecified'
            continue
        marker = MARKER.search(heading)
        if marker and marker.start() == 0 and heading[marker.end():].strip().lower() in (
                '', 'skills', 'requirements', 'qualifications', 'experience'):
            section = marker.lastgroup
            continue
        # "Python required, SQL preferred" and "Required: Python, preferred: SQL".
        pieces = re.split(r';\s*|,\s*(?=(?:preferred|required|optional|essential)\b)|'
                          r'(?<=required)(?:,\s*|\s+and\s+)|(?<=preferred)(?:,\s*|\s+and\s+)', quote, flags=re.I)
        left = 0
        for piece in pieces:
            left = quote.index(piece, left)
            right = left + len(piece)
            labels = list(MARKER.finditer(piece))
            priority = labels[0].lastgroup if labels else section
            local = [m for m in mentions if left <= m['start'] - m['quote_start'] < right and not m['negated']]
            if len(labels) > 1 and local and not piece[labels[-1].end():].strip(' .:'):
                # A suffix overrides the heading for the final choice as a unit.
                groups = list(_alternatives(local, jd))
                if len(groups) > 1:
                    boundary = groups[-1][0]['start']
                    split = boundary - local[0]['quote_start'] - left
                    yield piece[:split].rstrip(' ,'), priority, [m for m in local if m['start'] < boundary]
                    piece = piece[split:]
                    local = [m for m in local if m['start'] >= boundary]
                priority = labels[-1].lastgroup
            if piece.strip():
                yield piece.strip(), priority, local
            left = right


def _alternatives(mentions, jd):
    """A comma list becomes one group only with an explicit final alternative."""
    start = 0
    while start < len(mentions):
        end = last = start
        while end + 1 < len(mentions):
            between = jd[mentions[end]['end']:mentions[end + 1]['start']]
            if ALTERNATIVE.fullmatch(between):
                last = end + 1
            elif last > start or not re.fullmatch(r'\s*,\s*', between):
                break
            end += 1
        yield mentions[start:last + 1]
        for isolated in mentions[last + 1:end + 1]:
            yield [isolated]
        start = end + 1


def _skill_check(skills, candidate, quote):
    evidence = [m for skill in skills for m in candidate[skill]]
    applied = list(dict.fromkeys(m['quote'] for m in evidence if m['applied']))
    if not evidence:
        status, note = 'not_evidenced', 'No supporting skill was found in the supplied resume.'
    elif DEPTH.search(quote):
        status, note = 'unverified', 'The required depth needs review. Source excerpts cannot establish proficiency.'
    elif applied:
        status, note = 'applied_evidence', 'The resume describes using a matching skill in an activity. Review the excerpt for scope.'
    else:
        status, note = 'mentioned', 'The skill is listed or described without clear evidence of applied work.'
    return {'status': status, 'note': note, 'evidence': list(dict.fromkeys(m['quote'] for m in evidence)),
            'alternatives': list(skills) if len(skills) > 1 else [], 'applied_evidence': applied}


def _positive(pattern, text):
    return any(not is_negated(text, m.start(), m.end()) for m in pattern.finditer(text))


def _certificates(quote, mentions):
    names = []
    for match in CERT.finditer(quote):
        if is_negated(quote, match.start(), match.end()):
            continue
        name = match.group().upper()
        if name.startswith('CERT'):
            names.extend(m['skill'] + ' certification' for m in mentions)
            if not mentions:
                names.append('Certification')
        else:
            names.append(name)
    # "PMP certification" names one credential, not two.
    names = list(dict.fromkeys(names))
    return [n for n in names if n != 'Certification' or len(names) == 1]


def requirements_check(resume, jd):
    mentions = skill_mentions(resume)
    duration_sources = []
    candidate = defaultdict(list)
    credentials = defaultdict(list)
    for mention in mentions:
        if not mention['negated']:
            candidate[mention['skill']].append(mention)
    for passage, local in _clauses(resume, mentions):
        if any(c.isdigit() for c in passage):
            duration_sources.append((passage, local))
        for degree, pattern in DEGREES.items():
            if _positive(pattern, passage):
                credentials[degree].append(passage)
        if _positive(LEADERSHIP_EVIDENCE, passage):
            credentials['Team leadership'].append(passage)
        for name in _certificates(passage, [m for m in local if not m['negated']]):
            credentials[name].append(passage)

    grouped = {}
    durations = {}

    def add(kind, name, attributes, key=None):
        identifier = (kind, key or name)
        previous = grouped.get(identifier)
        if previous and ORDER[previous['priority']] <= ORDER[priority]:
            return
        grouped[identifier] = {'kind': kind, 'requirement': name, 'priority': priority,
                               'job_quote': quote, **attributes}

    def check_credential(kind, names, note):
        evidence = list(dict.fromkeys(q for name in names for q in credentials[name]))
        add(kind, ' or '.join(names), {'evidence': evidence, 'status': 'mentioned' if evidence else 'not_evidenced',
                                       'note': note if evidence else 'No matching claim was found in the supplied resume.'},
            tuple(sorted(names)))

    for quote, priority, local in _job_clauses(jd):
        leadership = _positive(LEADERSHIP, quote)
        if leadership:
            local = [m for m in local if m['skill'] != 'Leadership']
            evidence = list(dict.fromkeys(credentials['Team leadership']))
            add('leadership', 'Team leadership', {'evidence': evidence,
                'status': 'unverified' if evidence else 'not_evidenced',
                'note': 'Review the source for leadership scope.' if evidence else 'The resume does not describe leading a team.'})
        degrees = [name for name, pattern in DEGREES.items() if _positive(pattern, quote)]
        certificates = _certificates(quote, local)
        for kind, names, note in [
            ('education', degrees, 'Review degree field, completion, institution and equivalence.'),
            ('certification', certificates, 'Review the credential, issuer, scope and validity.'),
        ]:
            if len(names) > 1 and re.search(r'\bor\b|/', quote, re.I):
                check_credential(kind, names, note)
            else:
                for name in names:
                    check_credential(kind, [name], note)
        years = YEARS.search(quote)
        if years and not is_negated(quote, *years.span()):
            domain = domain_for(quote, local)
            requested = float(years['years'])
            key = (domain.casefold(), requested)
            if key not in durations:
                durations[key] = duration_evidence(requested, domain, duration_sources)
            details = durations[key].copy()
            if len(YEARS.findall(quote)) > 1:
                details.update(status='unverified', note='Multiple durations occur together. Check each domain and duration.')
            add('experience', quote, details, key)
        for group in _alternatives(local, jd):
            skills = tuple(dict.fromkeys(m['skill'] for m in group))
            add('skill', ' or '.join(skills), _skill_check(skills, candidate, quote), tuple(sorted(skills)))

    items = sorted(grouped.values(), key=lambda item: ORDER[item['priority']])
    return {'items': items, 'method': 'Evidence rules v3',
            'note': 'Missing evidence does not mean a qualification is absent. Source support is not independent verification.'}


def qualification_summary(report):
    """Summarize existing evidence without turning a mention into a verified credential."""
    counts = {key: dict.fromkeys(('supported', 'review', 'missing'), 0)
              for key in ('required', 'preferred', 'unspecified')}
    rows = []
    for item in report['items']:
        outcome = {'applied_evidence': 'supported', 'not_evidenced': 'missing'}.get(item['status'], 'review')
        counts[item['priority']][outcome] += 1
        rows.append({**item, 'status': outcome})
    return {'counts': counts, 'items': rows}
