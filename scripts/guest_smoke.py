"""Check a running guest stack using fictional documents only."""
import argparse
import io
import json
from pathlib import Path
import sys
import time
import requests
from PyPDF2 import PdfReader

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ml.pdf_export import create_pdf


def run(base, session=None):
    session = session or requests.Session()
    session.trust_env = False
    start = time.perf_counter()
    source = '- Assisted with patient scheduling for 6 clinics.'
    safe = '- Supported patient scheduling for 6 clinics.'
    inputs = {'resume': 'Fictional Candidate\nExperience\n' + source + '\nSkills\nExcel',
              'jobDescription': 'Clinic administrator\nRequired: Excel and patient scheduling.'}

    def post(path, data):
        response = session.post(base + '/api/workspace/' + path, json=data, timeout=60)
        response.raise_for_status()
        assert response.headers.get('cache-control') == 'no-store', 'Missing private response policy'
        return response

    def check_denied():
        denied = session.post(base + '/api/workspace/analyze', json=inputs, timeout=15)
        assert denied.status_code == 403, 'Hosted analysis accepted missing or withdrawn permission'

    check_denied()
    grant = session.post(base + '/api/consent', json={
        'adult': True, 'authorized': True, 'agreed': True, 'version': '2027-01-01'}, timeout=15)
    grant.raise_for_status()
    assert 'no-store' in grant.headers.get('cache-control', '')
    session.headers['X-CareerLens-Consent'] = grant.json()['token']
    result = post('analyze', inputs).json()
    safe_edit = {'line': 3, 'original': source, 'proposed': safe}
    for proposed, expected in [(safe.replace('6', '60'), {'quantity'}),
                               (safe.replace('Supported', 'Led'), {'responsibility'}),
                               (safe.replace('Supported', 'Led').replace('6', '60'), {'quantity', 'responsibility'})]:
        audit = post('audit', {**inputs, 'edit': {**safe_edit, 'proposed': proposed}}).json()
        assert audit['status'] == 'blocked'
        assert {change['kind'] for change in audit['changes']} == expected
    assert post('audit', {**inputs, 'edit': safe_edit}).json()['can_apply']
    revised = post('analyze', {**inputs, 'edits': [safe_edit]}).json()
    assert safe in revised['resume'] and result['coverage'] == revised['coverage']
    pdf = post('export', {**inputs, 'edits': [safe_edit]})
    exported = '\n'.join(page.extract_text() for page in PdfReader(io.BytesIO(pdf.content)).pages)
    assert safe in exported and '60 clinics' not in exported
    blocked = session.post(base + '/api/workspace/export', json={**inputs, 'edits': [{**safe_edit, 'proposed': safe.replace('6', '60')}]}, timeout=30)
    assert blocked.status_code == 422
    uploaded = session.post(base + '/api/workspace/extract', files={'file': ('fictional.pdf', create_pdf(inputs['resume']), 'application/pdf')}, timeout=60)
    uploaded.raise_for_status()
    assert source in uploaded.json()['text']
    for path in ['/api/export-pdf', '/api/workspace/review', '/api/rewrite-proposals', '/docs', '/openapi.json']:
        assert session.get(base + path, timeout=15).status_code == 404, f'Private route exposed: {path}'
    assert session.delete(base + '/api/consent', timeout=15).status_code == 204
    check_denied()
    session.headers.pop('X-CareerLens-Consent')
    for path in ['/local', '/review', '/guest', '/privacy', '/terms', '/credits', '/ai-transparency']:
        assert session.get(base + path, timeout=15).status_code == 200, f'Preserved interface unavailable: {path}'
    return {'status': 'passed', 'checks': ['consent and withdrawal', 'policy pages', 'analysis', 'quantity', 'responsibility', 'combined changes',
            'approved edit', 'unchanged coverage', 'PDF content', 'blocked export', 'PDF extraction', 'private routes'],
            'duration_seconds': round(time.perf_counter()-start, 2), 'inputs': 'fictional'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--url', default='http://localhost:3010')
    args = parser.parse_args()
    print(json.dumps(run(args.url.rstrip('/')), indent=2))
