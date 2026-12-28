"""Reproducible synthetic career regression comparison, not independent accuracy."""
import argparse
import hashlib
import json
from pathlib import Path
import statistics
import subprocess
import sys
import time
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from ml.career_matching import load_profiles, recommend, _semantic_scores
from ml.skills import skill_evidence
import re


def baseline(resume):
    """Frozen da81746 retrieval query and cosine-only ranking (no re-training)."""
    profiles, embeddings, _ = load_profiles()
    if embeddings is None:
        raise RuntimeError('Baseline comparison requires the existing local MiniLM index and encoder.')
    evidence = skill_evidence(resume)
    lines = [line.strip() for line in resume.splitlines() if line.strip() and '@' not in line
             and not re.search(r'\b(?:no|not|never|without|lack|lacking)\b', line, re.I)]
    query = 'Skills: ' + ', '.join(evidence) + '. ' + ' '.join(lines[:20])
    scores, _ = _semantic_scores(query, embeddings)
    return {'roles': [{'code': profiles[i]['code'], 'role': profiles[i]['title']}
                      for i in sorted(range(len(scores)), key=lambda i: (-scores[i], profiles[i]['code']))[:5]]}


def metrics(rows):
    return {'cases': len(rows), 'family_hit_at_1': sum(r['family_rank'] == 1 for r in rows),
            'family_hit_at_5': sum(r['family_rank'] is not None for r in rows),
            'family_mrr_at_5': round(sum(1 / r['family_rank'] if r['family_rank'] else 0 for r in rows) / len(rows), 4),
            'target_hit_at_1': sum(r['target_role_rank'] == 1 for r in rows),
            'target_hit_at_5': sum(r['target_role_rank'] is not None for r in rows),
            'target_mrr_at_5': round(sum(1 / r['target_role_rank'] if r['target_role_rank'] else 0 for r in rows) / len(rows), 4),
            'median_seconds': round(statistics.median(r['seconds'] for r in rows), 3)}


def measure(cases, method):
    rows = []
    for case in cases:
        start = time.perf_counter()
        result = method(case['resume'])
        roles = result.get('roles', [])
        rank = next((i + 1 for i, role in enumerate(roles) if role['code'].split('.')[0] in case['families']), None)
        exact = next((i + 1 for i, role in enumerate(roles) if role['code'] == case['target_code']), None)
        rows.append({'id': case['id'], 'family_rank': rank, 'target_role_rank': exact, 'seconds': round(time.perf_counter() - start, 3),
                     'roles': [{'code': r['code'], 'role': r['role']} for r in roles]})
    return {**metrics(rows), 'original_12': metrics(rows[:12]), 'rows': rows}


def invariants(cases):
    checks = []
    for case in cases:
        text = case['resume']
        original = recommend(text)
        codes = [row['code'] for row in original['roles']]
        for name, addition in [('contact', 'Alex Fictional\nalex@example.org\n'),
                               ('learning', '\nI want to learn Python and Patient Care and become a nurse.')]:
            changed = recommend(addition + text if name == 'contact' else text + addition)
            checks.append({'case': case['id'], 'check': name + '_does_not_change_ranking',
                           'passed': codes == [row['code'] for row in changed['roles']]})
        cited = [quote for role in original['roles'] for skill in role['matched_skills'] for quote in skill['evidence']]
        checks.append({'case': case['id'], 'check': 'quoted_support_occurs_in_source',
                       'passed': all(quote in text for quote in cited)})
    for text in ['Learning Python.', 'No Python experience.', 'I want to become a nurse.']:
        checks.append({'case': 'negative_input', 'check': text, 'passed': not recommend(text)['available']})
    return {'passed': sum(row['passed'] for row in checks), 'total': len(checks), 'checks': checks}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=Path('tmp/career-evaluation.json'))
    args = parser.parse_args()
    fixture = json.loads(Path('evaluation/career_cases.json').read_text(encoding='utf-8'))
    profiles, _, metadata = load_profiles()
    codes = {p['code'] for p in profiles}
    if any(c['target_code'] not in codes or c['target_code'].split('.')[0] not in c['families']
           for c in fixture['cases']):
        raise ValueError('Review target occupation codes and families before evaluation.')
    source_files = ['ml/career_matching.py', 'ml/career_evidence.py', 'ml/skills.py', 'scripts/evaluate_careers.py',
                    'evaluation/career_cases.json', 'tests/test_career_matching.py']
    result = {'revision': subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip(),
              'working_tree_dirty': bool(subprocess.check_output(['git', 'status', '--porcelain'], text=True).strip()),
              'implementation_sha256': {name: hashlib.sha256(Path(name).read_bytes()).hexdigest() for name in source_files},
              'profiles_sha256': metadata['profiles_sha256'],
              'catalog_version': metadata.get('version'),
              'data': fixture['provenance'], 'independently_validated': False,
              'limitations': ['Development fixtures, not a held-out or independently labeled benchmark.',
                              'ISCO family retrieval does not establish qualifications, licences, hiring outcomes or India-specific validity.',
                              'Latency includes first-call initialization and is not a controlled GPU benchmark.'],
              'baseline': measure(fixture['cases'], baseline),
              'hybrid': measure(fixture['cases'], recommend),
              'invariants': invariants(fixture['cases'])}
    with patch('ml.career_matching._semantic_scores', return_value=(None, False)):
        result['cpu_lexical'] = measure(fixture['cases'], recommend)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, indent=2), encoding='utf-8')
    print(json.dumps({name: {k: v for k, v in result[name].items() if k != 'rows'}
                      for name in ('baseline', 'hybrid', 'cpu_lexical')}, indent=2))


if __name__ == '__main__':
    main()
