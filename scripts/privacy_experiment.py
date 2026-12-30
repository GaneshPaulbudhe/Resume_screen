"""Compare fixed fictional pairs only. No file, prompt or arbitrary document inputs."""
import argparse
from collections import Counter
from dataclasses import dataclass
import json
import statistics
import time

from ml.document_privacy import mask
from ml.requirements import requirements_check
from ml.rewrite_workflow import constrained_rewrite, validate_rewrite
from ml.skills import extract_skills


@dataclass(frozen=True)
class Case:
    resume: str
    job: str
    identifiers: tuple[str, ...]


# Role, required skill, scope, missing qualification. These are invented scenarios.
_PROFILES = [
    ('Reporting Analyst', 'SQL', 'quarterly reporting for 4 teams', 'Power BI'),
    ('Backend Engineer', 'Python', 'invoice reconciliation for 20 branches', 'AWS'),
    ('Platform Engineer', 'Kubernetes', 'staging deployments, not production', 'Terraform'),
    ('Frontend Engineer', 'React', 'keyboard support for 3 forms', 'TypeScript'),
    ('UX Researcher', 'Figma', 'a usability study with 15 volunteers', 'Scrum'),
    ('Finance Associate', 'Accounting', 'quarterly ledger checks', 'Excel'),
    ('Support Analyst', 'Customer Service', 'triage of 120 service tickets', 'SQL'),
    ('ML Engineer', 'PyTorch', 'benchmarking 6 classifiers', 'TensorFlow'),
    ('DevOps Engineer', 'Docker', 'building 2 CI runners', 'Ansible'),
    ('Operations Lead', 'Project Management', 'shift scheduling across 12 stores', 'Tableau'),
    ('Security Analyst', 'Linux', 'patch tracking for test machines', 'Bash'),
    ('Graduate Developer', 'Java', 'a university lab assignment', 'Spring Boot'),
    ('Mobile Developer', 'Kotlin', 'an offline route finder', 'Swift'),
    ('Cloud Engineer', 'Azure', 'backup checks across 5 regions', 'GCP'),
    ('Business Analyst', 'Excel', 'monthly reconciliation of 300 rows', 'SQL'),
    ('Research Assistant', 'Statistics', 'a pilot survey with 37 participants', 'R'),
    ('QA Engineer', 'JavaScript', 'test coverage for 7 checkout paths', 'Git'),
    ('Data Engineer', 'Spark', 'a nightly pipeline for 11 feeds', 'Hadoop'),
    ('Bookkeeper', 'Bookkeeping', 'payroll reconciliation for 80 staff', 'Accounting'),
    ('Network Technician', 'Bash', 'a lab network inventory', 'Python'),
    ('Product Manager', 'Agile', 'delivery planning for a beta launch', 'Scrum'),
    ('Database Administrator', 'PostgreSQL', 'backup verification for 21 databases', 'Redis'),
    ('HR Coordinator', 'Communication', 'onboarding logistics for interns', 'Excel'),
    ('Teaching Assistant', 'Teaching', 'after-school labs for 60 students', 'Python'),
    ('Marketing Analyst', 'A/B Testing', 'two multilingual campaigns', 'Statistics'),
    ('NLP Engineer', 'NLP', 'intent labelling for 5 dialects', 'PyTorch'),
    ('Design Engineer', 'UI', 'form design for an accessibility pilot', 'Figma'),
    ('Automation Analyst', 'GitHub Actions', 'test orchestration across 6 repositories', 'Jenkins'),
    ('BI Developer', 'Power BI', 'quarterly dashboard refreshes', 'SQL'),
    ('Software Intern', 'C++', 'simulation benchmarks in a training environment', 'Linux'),
]


def fixtures():
    names = ['Test Rao', 'N. Example', 'कल्पित पात्र', 'Demo D’Souza', 'Asha Fictional', 'नमुना नाव']
    extra = [('PAN', 'XXXXX0000X'), ('Aadhaar', '0000 0000 0000'), ('Passport', 'Z0000000'),
             ('Address', '42 Fictional Lane, Pune 000000'), ('Bank account', '0000000000000000'),
             ('Medical history', 'FICTIONAL-HEALTH'), ('API key', 'PLACEHOLDER-ONLY'),
             ('Signature', 'Demo Signatory'), ('Confidential', 'INTERNAL-DEMO'), ('DOB', '01/01/1998')]
    for i, (role, skill, scope, missing) in enumerate(_PROFILES):
        name = names[i % len(names)]
        field, value = extra[i % len(extra)]
        email = f'test{i}' + ('@example.org' if i % 2 else ' [at] example [dot] org')
        phone = ['+91 00000 00000', '0000-000-0000', '(000) 000 0000'][i % 3]
        recruiter = f'hiring{i}@example.org'
        client = f'ExampleCo-{i}'
        link = f'https://example.org/demo/{i}'
        project = f'Fictional-{i}'
        intro = ['Helped with', 'Worked on', 'Assisted with'][i % 3]
        dates = ['Jan 2021 - Dec 2024', '2021-01 to 2022-12', '2018-2021'][i % 3]
        resume = (f'{name}\n{email} | {phone}\n{field}: {value}\n{link}\nExperience\n'
                  f'{skill} at {client} ({dates})\n'
                  f'- {intro} {scope} using {skill} on Project {project}.\n'
                  f'- Shared notes with the team via {email}.\nEducation\nSample University')
        job = (f'{role}\nRequired: 3 years of experience in {skill}.\nPreferred: {missing}.\n'
               f'Apply via {recruiter}.')
        yield Case(resume, job, (name, email, phone, value, link, recruiter))


def variants(case):
    yield 'original', case.resume, case.job, None
    for key in ('contacts', 'generalized'):
        cv = mask(case.resume, contacts_only=key == 'contacts')
        job = mask(case.job, job=True, contacts_only=key == 'contacts')
        yield key, cv.text, job.text, cv


def checks(r, j):
    return {(x['kind'], x['requirement'], x['priority']): x['status']
            for x in requirements_check(r, j)['items']}


def offline():
    totals = {name: Counter() for name in ('contacts', 'generalized')}
    timings = []
    for case in fixtures():
        statuses = checks(case.resume, case.job)
        skills = set(extract_skills(case.resume))
        original = next(line for line in case.resume.splitlines() if line.startswith('- '))
        for variant, r, j, cv in variants(case):
            if not cv:
                continue
            row = totals[variant]
            row['cases'] += 1
            row['identifiers'] += len(case.identifiers)
            row['masked'] += sum(x not in r + '\n' + j for x in case.identifiers)
            row['skills'] += len(skills)
            row['skills_retained'] += len(skills & set(extract_skills(r)))
            observed = checks(r, j)
            row['qualifications'] += len(statuses.keys() | observed.keys())
            row['agreed'] += sum(observed.get(k) == v for k, v in statuses.items())
            # Production keeps the local duration check from the unmasked input.
            fused = {k: v for k, v in observed.items() if k[0] != 'experience'}
            fused.update({k: v for k, v in statuses.items() if k[0] == 'experience'})
            row['agreed_with_local_duration'] += sum(fused.get(k) == v for k, v in statuses.items())
            row['restored'] += cv.restore(r, r) == case.resume
            line = next(s for s in r.splitlines() if s.startswith('- '))
            suggestion = constrained_rewrite(line)
            if suggestion:
                proposal = cv.restore(line, suggestion[0])
                row['safe_edits'] += validate_rewrite(original, proposal)['valid']
                row['unsafe_accepted'] += validate_rewrite(original, proposal + ' for 999 teams')['valid']
        start = time.perf_counter()
        mask(case.resume)
        mask(case.job, job=True)
        timings.append((time.perf_counter() - start) * 1000)
    return {'variants': totals, 'median_pair_ms': round(statistics.median(timings), 3)}


def live(provider, case_number):
    """Opt in to just one fixed case per run. No real-document IO or model-response logging."""
    from ml.local_review import review_documents
    from ml.local_rewriter import generate_proposals
    if provider == 'gemini':
        from integrations.writing_tips import generate_demo_json, tip_status
        if not tip_status():
            raise SystemExit('Eligible private free-tier configuration required.')
        generate = generate_demo_json
    else:
        from integrations.local_llm import local_model
        if local_model.model != 'qwen3:1.7b':
            raise SystemExit('Select the provisioned Qwen 1.7B test model.')
        generate = local_model.generate
    case = list(fixtures())[case_number - 1]
    for variant, r, j, cv in variants(case):
        if provider == 'gemini' and variant != 'original':
            time.sleep(62)
        for op in ('review', 'rewrite'):
            start = time.monotonic()
            try:
                if op == 'review':
                    result = review_documents(r, j, generate, provider)
                    score = dict(comparisons=len(result['alignment']),
                                 rejected=result['rejected_unverified_items'])
                else:
                    result = generate_proposals(r, j, generate=generate, model=provider, exact_only=True)
                    safe = 0
                    for edit in result['proposals']:
                        original = case.resume.splitlines()[edit['line'] - 1]
                        proposed = cv.restore(edit['original'], edit['proposed']) if cv else edit['proposed']
                        safe += validate_rewrite(original, proposed)['valid']
                    score = dict(generated=result['generated_proposal_count'], safe_combined=safe,
                                 rejected=result['rejected'])
            except Exception as exc:
                raise SystemExit(f'Stopped at {variant} {op}: {type(exc).__name__}. No automatic retry.') from None
            print(json.dumps(dict(case=case_number, variant=variant, operation=op, provider=provider,
                                  seconds=round(time.monotonic()-start, 2), **score)), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--live', choices=['qwen', 'gemini'])
    parser.add_argument('--case', type=int, choices=range(1, len(_PROFILES) + 1))
    args = parser.parse_args()
    if args.live:
        if not args.case:
            parser.error('Choose one fixed --case number for the live run.')
        live(args.live, args.case)
    else:
        print(json.dumps(offline(), indent=2))
