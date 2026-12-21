"""Check for strong signs that a different document was pasted as a resume."""
import re

RESUME_HEADINGS = re.compile(
    r'^\s*(?:work experience|professional experience|employment|experience|education|'
    r'volunteer experience|career history|projects|certifications)\s*:?\s*$', re.I | re.M
)
ASSIGNMENT_HEADINGS = re.compile(
    r'^\s*(?:problem statement|input format|output format|sample input|sample output|'
    r'constraints|time limit|memory limit)\s*:?[ \t]*(?:\d.*)?$', re.I | re.M
)
JOB_HEADINGS = re.compile(
    r'^\s*(?:requirements|required qualifications|minimum qualifications|preferred qualifications|'
    r'responsibilities|job description|what you.ll do|about the role|how to apply|benefits)\s*:?\s*$',
    re.I | re.M
)
JOB_LANGUAGE = re.compile(r'\b(?:you will|we are (?:hiring|looking)|apply (?:now|here)|'
                          r'ideal candidate|you.ll be responsible)\b', re.I)


def suitability_warning(resume, job):
    words = resume.casefold().split()
    if len(words) >= 16 and words == job.casefold().split():
        return 'The resume and job description are identical.'
    if RESUME_HEADINGS.search(resume):
        return None
    if len({m.group().strip().strip(':').lower() for m in ASSIGNMENT_HEADINGS.finditer(resume)}) >= 2:
        return 'This text looks like a programming assignment.'
    job_sections = {m.group().strip().strip(':').lower() for m in JOB_HEADINGS.finditer(resume)}
    if len(job_sections) >= 2 or (job_sections and JOB_LANGUAGE.search(resume)):
        return 'This text looks like a job posting.'
    return None
