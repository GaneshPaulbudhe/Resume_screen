"""Exercise the disposable CPU-only guest stack using fictional content only."""
import argparse
import json
from pathlib import Path
import time
import requests

INPUT = dict(resume='Fictional Candidate\nExperience\n- Assisted with SQL reporting for 4 internal teams.\nSkills\nSQL',
             jobDescription='Data analyst\nRequired: SQL reporting.')


def run(operation, demo=False, port=3018):
    base = f'http://127.0.0.1:{port}/api/'
    inputs = INPUT
    if demo:
        fixture = json.loads((Path(__file__).resolve().parents[1] / 'data/edit_demo.json').read_text(encoding='utf-8'))
        inputs = dict(resume=fixture['resume'], jobDescription=fixture['jd'])
    with requests.Session() as session:
        session.trust_env = False
        grant = session.post(base+'consent', json=dict(
            version='2027-01-01', adult=True, authorized=True, agreed=True), timeout=15)
        grant.raise_for_status()
        session.headers['X-CareerLens-Consent'] = grant.json()['token']
        try:
            response = session.get(base+'workspace/capabilities', timeout=15)
            response.raise_for_status()
            capabilities = response.json()
            assert capabilities['public'] and capabilities['ai_review']
            assert not capabilities['tips'] and not capabilities['ai_demo']
            for action, path in [('review', 'workspace/review'), ('rewrite', 'rewrite-proposals')]:
                if operation not in ('both', action):
                    continue
                start = time.monotonic()
                res = session.post(base+path, headers={'X-CareerLens-Action': action},
                                   json=inputs, timeout=630)
                print(action, res.status_code, round(time.monotonic()-start, 2), flush=True)
                res.raise_for_status()
                data = res.json()
                if action == 'review':
                    findings = sum(len(row[key]) for row in data['reviewers'] for key in ('strengths', 'concerns'))
                    print('reviewers', len(data['reviewers']), 'findings', findings,
                          'alignment', len(data['alignment']), flush=True)
                    assert len(data['reviewers']) == 3 and findings > 0
                    assert len(data['alignment']) <= 4
                else:
                    print('generated', data['generated_proposal_count'], 'constrained',
                          data['constrained_proposal_count'], 'advisory', len(data['advisory']), flush=True)
                    assert data['generated_proposal_count'] > 0, 'No generated edit passed protected-fact checks'
        finally:
            session.delete(base+'consent', timeout=15).raise_for_status()


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--operation', choices=('review', 'rewrite', 'both'), default='both')
    parser.add_argument('--port', type=int, default=3018, help='Loopback port of the isolated probe')
    parser.add_argument('--demo', action='store_true', help='Use the bundled fictional demo as visitor input')
    args = parser.parse_args()
    run(args.operation, args.demo, args.port)
