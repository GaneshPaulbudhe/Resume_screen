"""Conservative, local occupation evidence; quoted activity is not verified proficiency."""
import re
from ml.skills import SKILL_ALIASES, _pattern, is_negated

_STOP = set('a an the of and or to in for with by as on at using use perform apply current'.split())
_FORMS = {
    'built': 'build', 'taught': 'teach', 'teaching': 'teach', 'led': 'lead',
    'analysed': 'analyse', 'analyzed': 'analyse', 'analyze': 'analyse', 'analysis': 'analyse',
    'cleaning': 'clean', 'cleansing': 'clean', 'cleanse': 'clean', 'cleaned': 'clean',
    'datasets': 'data', 'dataset': 'data', 'queries': 'query', 'children': 'child',
    'nursing': 'nurse',
}
_LEARNING = re.compile(r'\b(?:learn\w*|beginner|basic|introductory|familiar\w*|studying|aspir\w*|interested|wish|want|aim|hope|plan to|intend|will|would|could|seeking|goal\w*|target\w*)\b', re.I)
_SKILL_HEADING = re.compile(r'^(?:(?:technical|core|key|professional)\s+)?(?:skills?|technologies|tools|knowledge)\s*:', re.I)
_ACTION = re.compile(r'\b(?:built|build|develop\w*|implement\w*|design\w*|deliver\w*|deploy\w*|manag\w*|maintain\w*|analys\w*|analyz\w*|prepar\w*|teach|taught|assess\w*|administer\w*|provid\w*|monitor\w*|recruit\w*|interview\w*|install\w*|repair\w*|test\w*|cook\w*|clean\w*|check\w*|reconcil\w*|debug\w*|supervis\w*|coordinat\w*|perform\w*|creat\w*|optimis\w*|optimiz\w*|operat\w*|restor\w*|us(?:e|ed|ing))\b', re.I)


def terms(text):
    """Small transparent inflection normalizer, shared by retrieval and phrase evidence."""
    output = []
    for word in re.findall(r'[a-z][a-z0-9+#]*', text.casefold()):
        if word in _FORMS:
            word = _FORMS[word]
        elif len(word) > 5 and word.endswith('ies'):
            word = word[:-3] + 'y'
        elif len(word) > 5 and word.endswith('ing'):
            word = word[:-3]
            if word.endswith(('at', 'iz', 'is', 'ag', 'vid', 'par', 'stor')):
                word += 'e'
        elif len(word) > 4 and word.endswith('ed'):
            word = word[:-2]
            if word.endswith(('at', 'iz', 'is', 'ag', 'vid', 'par', 'stor')):
                word += 'e'
        elif len(word) > 4 and word.endswith('s') and not word.endswith(('ss', 'ics')):
            word = word[:-1]
        word = _FORMS.get(word, word)
        if word not in _STOP:
            output.append(word)
    return output


def passages(resume):
    """Bound work and split contrast/clauses so one negation does not erase valid work."""
    result = []
    for raw in re.split(r'\n+|(?<=[.!?;])\s+|\s+(?:but|however)\s+', resume):
        quote = raw.strip(' \t-•*')
        if not quote or '@' in quote or re.search(r'https?://|www\.', quote, re.I):
            continue
        for start in range(0, len(quote), 600):
            part = quote[start:start + 600].strip()
            if part and part not in result:
                result.append(part)
    return result[:80]


def level(quote):
    if _LEARNING.search(quote):
        return 'learning'
    # A skill heading with verbs is still only a list of self-reported keywords.
    if _SKILL_HEADING.match(quote):
        return 'mentioned'
    return 'applied' if _ACTION.search(quote) else 'mentioned'


def usable(quote):
    return level(quote) != 'learning' and not re.search(r'\b(?:no|not|never|without|lack|lacking)\b', re.sub(r'\bnot only\b', '', quote, flags=re.I), re.I)


def match_requirement(requirement, quotes):
    label = re.sub(r'\s*\([^)]*\)', '', requirement).strip()
    names = [requirement]
    for canonical, aliases in SKILL_ALIASES.items():
        if label.casefold() in {alias.casefold() for alias in [canonical, *aliases]}:
            names = [canonical, *aliases]
            break
    required = set(terms(label))
    matches = []
    for quote in quotes:
        direct = False
        for name in names:
            for match in _pattern(name).finditer(quote):
                if name in ('Go', 'R') and match.group() != name:
                    continue
                if not is_negated(quote, match.start(), match.end()):
                    direct = True
        # All meaningful requirement terms must occur in the same short clause.
        # A tool mention alone never proves a broader responsibility.
        phrase = len(required) >= 2 and required <= set(terms(quote)) and usable(quote)
        if direct or phrase:
            if any(is_negated(quote, m.start(), m.end()) for m in _pattern(label).finditer(quote)):
                continue
            matches.append({'quote': quote, 'level': level(quote), 'method': 'direct' if direct else 'activity_terms'})
    strongest = next((kind for kind in ('applied', 'mentioned', 'learning') if any(m['level'] == kind for m in matches)), 'not_evidenced')
    return {'status': strongest, 'evidence': [m['quote'] for m in matches if m['level'] != 'learning'],
            'learning_evidence': [m['quote'] for m in matches if m['level'] == 'learning'], 'evidence_details': matches}
