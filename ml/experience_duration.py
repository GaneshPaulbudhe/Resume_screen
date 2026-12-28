"""Conservative duration evidence. Dates and claims are never added to one another."""
import re
from datetime import date

from ml.skills import is_negated


YEARS = re.compile(r'(?<![\d.])(?P<years>\d{1,2}(?:\.\d{1,2})?)\+?\s*(?:years?|yrs?)\b', re.I)
_MONTHS = 'jan feb mar apr may jun jul aug sep oct nov dec'.split()
_MONTH = (r'(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|'
          r'Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)')
_YEAR = r'(?:19|20)\d{2}'
_DATE = rf'(?:{_MONTH}\.?\s+{_YEAR}|{_YEAR}[-/]\d{{1,2}}|\d{{1,2}}[-/]{_YEAR}|{_YEAR})'
RANGE = re.compile(rf'(?<!\w)({_DATE})\s*(?:[-–—]|to)\s*({_DATE}|present|current|now)\b', re.I)
UNCERTAIN = re.compile(
    r'\b(?:learning|studying|planning|expected|projected|intending|aspiring|coursework|'
    r'less than|up to|almost|under|including|exposure|familiar|basic|beginner)\b|'
    r'\b\d+\s*(?:to|[-–—])\s*\d+\s*years?\b', re.I)


def _month(value):
    parts = re.split(r'[-/\s]+', value.lower().replace('.', ''))
    if len(parts) != 2:
        return None
    a, b = parts
    if not a.isdigit():
        a = str(_MONTHS.index(a[:3]) + 1)
    year, month = (int(a), int(b)) if len(a) == 4 else (int(b), int(a))
    if 1 <= month <= 12:
        return year * 12 + month
    return None


def _months_covered(periods):
    # Explicit month endpoints are inclusive. Count a shared month only once.
    total = last = 0
    for start, end in sorted(periods):
        total += max(0, end - max(start - 1, last))
        last = max(last, end)
    return total


def domain_for(quote, mentions):
    """Resolve only an explicit domain within the same short statement."""
    skills = list(dict.fromkeys(m['skill'] for m in mentions if not m['negated']))
    if skills:
        return ' / '.join(skills)
    years = YEARS.search(quote)
    if not years:
        return ''
    tail = quote[years.end():].strip()
    tail = re.sub(r'^(?:of\s+)?(?:(?:professional|work|industry|relevant)\s+)?'
                  r'(?:experience\b\s*)?(?:(?:in|with|using)\s+)?', '', tail, flags=re.I)
    tail = re.split(r'\b(?:experience|required|preferred|essential|and|or)\b|[;,.()]', tail, flags=re.I)[0]
    tail = re.sub(r'\b(?:overall|total|professional|work|industry|relevant)\b', '', tail, flags=re.I)
    return ' '.join(tail.split()).strip()


def _linked_claim(quote, years, mentions):
    """Do not transfer tenure across an intervening job, domain or activity."""
    for mention in mentions:
        if mention['negated']:
            continue
        start = mention['start'] - mention['quote_start']
        end = mention['end'] - mention['quote_start']
        if start >= years.end():
            between = quote[years.end():start]
        else:
            between = quote[end:years.start()]
            if re.match(r'\s*(?:of\s+)?(?:experience\s+)?(?:in|with|using)\s+\w', quote[years.end():], re.I):
                continue
        words = set(between.lower().strip(' :()-').split())
        if words <= {'of', 'professional', 'work', 'experience', 'in', 'using', 'with',
                     'development', 'developer', 'engineer', 'for', 'as', 'a', 'an', 'working', 'hands-on'}:
            return True
    return False


def duration_evidence(years, domain, sources):
    """Use same-clause domain evidence only. Keep incomplete or contradictory evidence visible."""
    now = date.today()
    current = now.year * 12 + now.month
    periods, claims, quotes = [], set(), []
    uncertain = False
    literal = re.compile(r'(?<!\w)' + re.escape(domain) + r'(?!\w)', re.I) if domain else None
    for quote, mentions in sources:
        years_found = list(YEARS.finditer(quote))
        ranges = list(RANGE.finditer(quote))
        if not years_found and not ranges and not re.search(_YEAR, quote):
            continue
        actual = domain_for(quote, mentions)
        if domain and actual.casefold() != domain.casefold():
            # Allow a literal non-vocabulary domain next to an explicit date range.
            if not ranges or actual or not literal.search(quote):
                continue
        if not domain and (actual or not years_found):
            # A dated project is not necessarily employment or total tenure.
            continue
        if any(is_negated(quote, m.start(), m.end()) for m in years_found + ranges):
            continue
        if any(m['negated'] and m['skill'] == domain for m in mentions):
            continue
        quotes.append(quote)
        if (len(years_found) > 1 or len(ranges) > 1 or UNCERTAIN.search(quote)
                or (years_found and mentions and not _linked_claim(quote, years_found[0], mentions))
                or (domain and re.search(r'\b(?:overall|total)\b', quote, re.I))
                or ' / ' in actual or ' / ' in domain or (not years_found and not ranges)):
            uncertain = True
            continue
        if years_found:
            claims.add(float(years_found[0]['years']))
        if ranges:
            start, end = map(_month, ranges[0].groups())
            if start is None or end is None or end < start or end > current:
                uncertain = True
            else:
                periods.append((start, end))
    months = _months_covered(periods)
    details = {'domain': domain or 'overall', 'required_years': years, 'dated_months': months,
               'declared_years': sorted(claims), 'evidence': list(dict.fromkeys(quotes))}
    if not quotes:
        status, note = 'not_evidenced', 'No duration tied to this requirement was found. Overall tenure cannot establish domain experience.'
    elif uncertain or len(claims) > 1 or (claims and periods and not 0 <= months - max(claims) * 12 < 12):
        status, note = 'unverified', 'Dates or claims are incomplete, ambiguous or conflicting. Check the original dates and scope.'
    elif months >= years * 12 or (not periods and claims and max(claims) >= years):
        status = 'applied_evidence'
        note = (f'{months} distinct calendar months are described, counting overlaps once.'
                if periods else 'The stated duration covers the requested years. This is a self-reported claim.')
    else:
        status, note = 'unverified', 'The supplied duration does not establish the requested years. Check for additional evidence.'
    return {**details, 'status': status, 'note': note}
