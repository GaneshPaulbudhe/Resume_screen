"""Shared canonical vocabulary for the app and research data preparation."""

import re
from functools import lru_cache

SKILL_ALIASES = {
    "Python": [], "Java": [], "JavaScript": ["JS"], "TypeScript": ["TS"],
    "C++": ["CPP"], "C#": ["C sharp"], "Go": ["Golang"], "Rust": [], "R": [],
    "PHP": [], "Ruby": [], "Swift": [], "Kotlin": [], "Scala": [], "MATLAB": [],
    "Bash": [], "SQL": [], "HTML": [], "CSS": [], "React": ["React.js", "ReactJS"],
    "Node.js": ["NodeJS", "Node JS"], "Next.js": ["NextJS"], "Angular": [], "Vue": ["Vue.js"],
    "Django": [], "Flask": [], "FastAPI": [], "Spring": ["Spring Boot"], "Express": ["Express.js"],
    "GraphQL": [], "REST APIs": ["REST", "REST API", "RESTful APIs"], "Microservices": [],
    "MongoDB": [], "PostgreSQL": ["Postgres"], "MySQL": [], "Redis": [], "SQLite": [],
    "Elasticsearch": [], "DynamoDB": [], "Oracle": [], "SQL Server": [],
    "AWS": ["Amazon Web Services"], "Azure": ["Microsoft Azure"], "GCP": ["Google Cloud", "Google Cloud Platform"],
    "Docker": [], "Kubernetes": ["K8s"], "Terraform": [], "Ansible": [], "Linux": [],
    "Git": [], "GitHub": [], "GitLab": [], "Jenkins": [], "GitHub Actions": [],
    "CI/CD": ["CI CD", "continuous integration", "continuous delivery"], "DevOps": [], "Cloud": [],
    "Machine Learning": ["ML"], "Artificial Intelligence": ["AI"], "Deep Learning": [],
    "Data Science": [], "NLP": ["Natural Language Processing"], "Computer Vision": [],
    "Graph Neural Networks": ["GNN", "GNNs"], "MLOps": [], "TensorFlow": [], "PyTorch": [],
    "scikit-learn": ["sklearn"], "Pandas": [], "NumPy": [], "Keras": [], "XGBoost": [],
    "Spark": ["Apache Spark", "PySpark"], "Hadoop": [], "Tableau": [], "Power BI": [],
    "Excel": ["Microsoft Excel"], "Statistics": ["statistical analysis"], "A/B Testing": [],
    "Agile": [], "Scrum": [], "Figma": [], "UX": ["user experience"], "UI": ["user interface"],
    "Project Management": [], "Leadership": [], "Communication": [], "Customer Service": [],
    "Accounting": [], "Bookkeeping": [], "Patient Care": [], "Teaching": [],
}


@lru_cache(maxsize=256)
def _pattern(alias):
    return re.compile(r"(?<![\w+#])" + re.escape(alias) + r"(?![\w+#])", re.I)


# Only the public vocabulary is retained. A substring check skips boundary
# scans for absent aliases, while the original regex still decides every hit.
_ALIASES = tuple((skill, alias, alias.lower(), _pattern(alias))
                 for skill, aliases in SKILL_ALIASES.items() for alias in [skill, *aliases])
_CASE_EQUIVALENTS = str.maketrans("İıſK", "iisk")


_CONTACT = re.compile(r'(?:(?<!\S)\S+@\S+|(?:https?://|www\.|github\.com/|linkedin\.com/)\S+)', re.I)
# Retain punctuation in names such as Node.js and C++. An independent predicate
# starts a new evidence span, whereas lists such as "used Python and SQL" stay intact.
_BOUNDARY = re.compile(
    r'\n|(?<=[.!?;])\s+|(?<!\s)\s+(?:but|however|whereas|while|although|yet)\b,?\s*|'
    r'(?:,\s*|(?<!\s)\s+and\s+)(?=(?:and\s+)?(?:(?:I|am|now|currently|recently|have|also)\s+)*(?:learning|studying|familiar|'
    r'beginner|basic|no|not|never|use|used|built|developed|implemented|maintained|'
    r'deployed|wrote|supported|listed|skills?\s*:|[\w.+#-]+\s+(?:is|was)\s+(?:listed|not|only))\b)', re.I)


def evidence_spans(text):
    """Half-open offsets into the submitted text. Mask contacts without joining words."""
    start = 0
    boundaries = (m.span() for m in _BOUNDARY.finditer(text))
    for end, following in boundaries:
        if (text[end-1:end] == '.' and re.match(r'\d{4}\b', text[following:following+5])
                and re.search(r'\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)\.$',
                              text[max(0,end-6):end], re.I)):
            continue
        yield from _without_contacts(text, start, end)
        start = following
    yield from _without_contacts(text, start, len(text))


def _without_contacts(text, start, end):
    for match in _CONTACT.finditer(text, start, end):
        yield from _trimmed(text, start, match.start())
        start = match.end()
    yield from _trimmed(text, start, end)


def _trimmed(text, start, end):
    raw = text[start:end]
    if raw.strip():
        yield start + len(raw) - len(raw.lstrip()), start + len(raw.rstrip())


def is_negated(text, start, end):
    prefix = text[max(0, start - 80):start].lower().replace('not only', '')
    prefix = re.split(r'[.;:\n]|\bbut\b|\bhowever\b', prefix)[-1]
    suffix = text[end:end + 50].lower()
    return bool(re.search(r"\b(?:no|not|without|lack|lacking|never|haven't|didn't|don't)\b[^.;:]{0,65}$", prefix)
                or re.match(r'\s+(?:(?:is|was|experience is) )?(?:not required|not needed|not proficient|not used|not known)', suffix))


def skill_spans(text):
    """One match per canonical name and offset, preferring the longest alias."""
    found = {}
    # re.I treats these non-ASCII code points as equivalent to ASCII I/S/K.
    folded = text.lower() if text.isascii() else text.translate(_CASE_EQUIVALENTS).lower()
    for skill, alias, needle, pattern in _ALIASES:
        if needle not in folded:
            continue
        for match in pattern.finditer(text):
            if alias in ("Go", "R") and match.group() != alias:
                continue
            key = (match.start(), skill)
            found[key] = max(found.get(key, 0), match.end())
    if not found:
        return
    spans = iter(evidence_spans(text))
    left, right = 0, 0
    for (start, skill), end in sorted(found.items()):
        while start >= right:
            span = next(spans, None)
            if span is None:
                return
            left, right = span
        if left <= start and end <= right:
            context_start = max(left, start - 80)
            context = text[context_start:min(right, end + 50)]
            negated = is_negated(context, start - context_start, end - context_start)
            yield skill, start, end, left, right, negated


def skill_evidence(text):
    evidence = {}
    lines = text.split('\n')
    contacts = {i for i, line in enumerate(lines) if _CONTACT.search(line)}
    index = offset = 0
    for skill, start, _, left, right, negated in skill_spans(text):
        if negated:
            continue
        while offset + len(lines[index]) < start:
            offset += len(lines[index]) + 1
            index += 1
        line = text[left:right] if index in contacts else lines[index].strip()
        evidence.setdefault(skill, {})[line] = None
    return {skill: list(lines) for skill, lines in sorted(evidence.items())}


def extract_skills(text):
    return sorted({skill for skill, *_, negated in skill_spans(text) if not negated})
