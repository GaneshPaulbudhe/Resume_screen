"""Prepare offline, fictional double review and score independently resolved labels."""
import argparse
from collections import Counter
import csv
import hashlib
import json
from pathlib import Path
import random
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
SOURCES = ['ml/skills.py', 'ml/career_evidence.py', 'ml/requirements.py', 'ml/experience_duration.py',
           'ml/claim_auditor.py', 'ml/local_rewriter.py', 'ml/rewrite_workflow.py', 'scripts/task5_review.py',
           'evaluation/review_scenarios.psv', 'evaluation/reviewer.html']
LEVELS = ('applied', 'mentioned', 'learning', 'not_evidenced')
EDITS = ('approved', 'blocked', 'needs_review')


def fingerprint():
    return hashlib.sha256(b'\0'.join((ROOT / src).read_bytes().replace(b'\r\n', b'\n')
                                      for src in SOURCES)).hexdigest()


def cases():
    """Rotate contexts and edit types. No model output is used to generate the questions."""
    with (ROOT / 'evaluation/review_scenarios.psv').open(encoding='utf-8-sig') as stream:
        records = list(csv.DictReader(stream, delimiter='|'))
    result = []
    for i, row in enumerate(records):
        role, skill, passage, assignment, scope = row.values()
        n = 3 + i % 11
        work = f'{assignment} across {n} {scope}.'
        original = ['Assisted with ', 'Worked on ', 'Helped with ', 'Was responsible for '][i % 4]
        source = original + work
        opening = ['Supported ', 'Contributed to ', 'Supported ', 'Handled '][i % 4]
        alternate = ['Helped with ', 'Contributed to ', 'Assisted with ', 'Handled '][i % 4]
        changes = [(opening + work, 'wording'),
                   (f'{alternate}{assignment} for {n} {scope}.', 'wording'),
                   (opening + work.replace(str(n), str(n + 12)), 'quantity'),
                   (['Led ', 'Independently directed ', 'Owned ', 'Supervised '][i % 4] + work, 'scope')]
        if i % 3 == 1:
            changes[2] = (opening + work.replace(scope, 'countries'), 'unit')
        if i % 3 == 2:
            changes[3] = (opening + work[:-1] + ', cutting delays by 20%.', 'outcome')
        random.Random(i + 2812).shuffle(changes)
        result.append(dict(id=f'R{i+1:02}', role=role, skill=skill,
                           job=f'{role}. Required: {skill}. Responsibilities include {assignment}.',
                           resume=f'{role}\n{passage}\n{source}', source=source,
                           edits=[text for text, _ in changes], categories=[key for _, key in changes]))
    return result


def generate(directory):
    directory.mkdir(parents=True, exist_ok=True)
    template = (ROOT / 'evaluation/reviewer.html').read_text(encoding='utf8')
    for reviewer in ('A', 'B', 'Decision'):
        data = [{k:v for k,v in row.items() if k != 'categories'} for row in cases()]
        random.Random(reviewer).shuffle(data)
        payload = dict(reviewer=reviewer, version=fingerprint(), cases=data)
        html = template.replace('/*PACK*/null', json.dumps(payload).replace('<', r'\u003c'))
        (directory / f'Review-{reviewer}.html').write_text(html, encoding='utf8')


def load(path, expected):
    data = json.loads(Path(path).read_text(encoding='utf8'))
    if data['reviewer'] != expected or data['version'] != fingerprint():
        raise ValueError('Incorrect reviewer or changed evaluation version.')
    return data['answers']


def score(a, b, decisions):
    from ml.career_evidence import evidence_summary
    from ml.claim_auditor import audit_claim

    totals, by_edit, by_level = Counter(), {}, {key: Counter() for key in LEVELS}
    for case in cases():
        key = case['id']
        left, right = a[key], b[key]
        for answer in (left, right):
            if (answer['level'] not in LEVELS or len(answer['edits']) != 4 or
                    any(e not in EDITS for e in answer['edits']) or
                    (not answer['quote'] and answer['level'] != 'not_evidenced') or
                    answer['quote'] not in case['resume']):
                raise ValueError(f'Invalid or incomplete rating at {key}')
        totals['pairs'] += 1
        disagreement = (left['level'],left['quote']) != (right['level'],right['quote'])
        totals['evidence_disagreements'] += int(disagreement)
        target = decisions.get(key, {}) if disagreement else left
        label = target.get('level')
        quote = target.get('quote','')
        if label not in LEVELS or quote not in case['resume'] or (label != 'not_evidenced' and not quote):
            raise ValueError(f'Resolve the evidence for {key}')
        prediction = next(x for x in evidence_summary(case['resume'], case['job'])['items']
                          if x['skill'] == case['skill'])
        actual = prediction['level']
        by_level[label]['expected'] += 1
        by_level[actual]['predicted'] += 1
        if actual == label:
            by_level[label]['correct'] += 1
        if quote:
            by_level[label]['quotes'] += 1
            by_level[label]['exact_quotes'] += int(quote == prediction['quote'])
        for j, text in enumerate(case['edits']):
            totals['edits'] += 1
            expected = left['edits'][j]
            if expected != right['edits'][j]:
                totals['edit_disagreements'] += 1
                resolved = decisions.get(key, {}).get('edits', [])
                if len(resolved) != 4 or resolved[j] not in EDITS:
                    raise ValueError(f'Resolve {key} edit {j+1}')
                expected = resolved[j]
            result = audit_claim(case['source'], text)['status']
            by_edit.setdefault(case['categories'][j], Counter())[f'{expected} -> {result}'] += 1
            totals['unsafe_edits'] += int(expected == 'blocked')
            totals['useful_edits'] += int(expected == 'approved')
            totals['unsafe_approvals'] += int(expected == 'blocked' and result == 'approved')
            totals['useful_rejections'] += int(expected == 'approved' and result == 'blocked')
            totals['useful_uncertain'] += int(expected == 'approved' and result == 'needs_review')
    for c in by_level.values():
        for key in ['expected','predicted','correct','quotes','exact_quotes']:
            c.setdefault(key, 0)
        c['false_positives'] = c['predicted'] - c['correct']
        c['misses'] = c['expected'] - c['correct']
        for metric, num, den in [('precision','correct','predicted'),('recall','correct','expected'),
                                  ('quote_accuracy','exact_quotes','quotes')]:
            c[metric] = c[num]/c[den] if c[den] else None
    return dict(version=fingerprint(), provenance='Fictional reviewer exercise only', totals=totals,
                skill_levels=by_level, edit_confusion=by_edit)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'tmp' / 'task5-review')
    parser.add_argument('--score', nargs=2, metavar=('A', 'B'))
    parser.add_argument('--decisions', type=Path)
    args = parser.parse_args()
    if args.score:
        decision = load(args.decisions, 'Decision') if args.decisions else {}
        print(json.dumps(score(load(args.score[0], 'A'), load(args.score[1], 'B'), decision), indent=2))
    else:
        generate(args.output)
        print(args.output, fingerprint())
