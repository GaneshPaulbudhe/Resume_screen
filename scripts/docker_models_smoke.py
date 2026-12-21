"""Run real, offline model inference through the API with fictional documents."""
import argparse
import json
import math
import os
from pathlib import Path
import time

from dotenv import load_dotenv
import requests


PAYLOAD = {
    'resume': 'Alex Example\nSoftware Engineer\nExperience\n'
              '- Built Python services and SQL reports for 4 internal teams.\n'
              '- Used Git to review changes and maintained automated tests.\n'
              'Skills\nPython, SQL, Git',
    'jobDescription': 'Software Engineer\nRequired qualifications:\n'
                      '- Use Python and SQL to build services and reports.\n'
                      '- Use Git and write automated tests.\n'
                      'Equivalent demonstrated experience is accepted.',
    'useAI': False,
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default='http://127.0.0.1:3000')
    args = parser.parse_args()
    load_dotenv(Path(__file__).resolve().parents[1] / '.env')
    session = requests.Session()
    token = os.getenv('API_AUTH_TOKEN', '').strip()
    if token:
        session.headers['Authorization'] = 'Bearer ' + token
    url = args.url.rstrip('/')

    def request(path, payload=None):
        response = session.get(url + path, timeout=30) if payload is None else session.post(
            url + path, json=payload, timeout=180)
        response.raise_for_status()
        return response.json()

    health = request('/health')
    assert health['status'] == 'healthy', health
    for name in ('semantic_evidence_retrieval', 'job_wording_experiment', 'trained_matching'):
        assert health['capabilities'][name], f'{name} is unavailable'
    baseline = request('/api/analyze', PAYLOAD)
    timings = []
    for name in ('first', 'repeat'):
        started = time.monotonic()
        result = request('/api/analyze', {
            **PAYLOAD, 'useEvidence': True, 'useResearch': True, 'useSemantic': True,
        })
        timings.append({'run': name, 'seconds': round(time.monotonic() - started, 2)})
        assert result['analysis']['atsScore'] == baseline['analysis']['atsScore']
        assert result['optimizedResume'] == baseline['optimizedResume']
        detailed = result['detailed_results']
        evidence = detailed['evidence_matching']
        assert evidence['available'] and evidence['items'], evidence
        for item in evidence['items']:
            assert item['job_quote'] in PAYLOAD['jobDescription']
            for passage in item['resume_passages']:
                assert passage['quote'] in PAYLOAD['resume']
        bert = detailed['jd_experiment']
        assert bert['available'] and len(bert['labels']) == 3, bert
        assert all(math.isfinite(row['activation']) for row in bert['labels'])
        semantic = detailed['semantic_matching']
        assert semantic['available'] and math.isfinite(semantic['similarity']), semantic
        assert semantic['attention']['resume'] and semantic['attention']['job']
    print(json.dumps({
        'status': 'passed', 'models': ['MiniLM passage retrieval', 'BERT wording', 'Siamese GAT'],
        'baseline_score': baseline['analysis']['atsScore'], 'source_preserved': True,
        'timings': timings, 'note': 'First run is cold only after a backend restart. Functional checks on fictional inputs, not model validation.',
    }, indent=2))


if __name__ == '__main__':
    main()
