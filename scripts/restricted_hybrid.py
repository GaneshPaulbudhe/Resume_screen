"""Real masked document route through the isolated gateway. Only synthetic input."""
import requests

base = 'http://127.0.0.1:8080/api'
documents = {
    'resume': 'Maya Rao\nData Analyst\nEmail: candidate@example.org\nExperience\n'
              '- Helped with SQL reporting for 4 internal teams at Example Transit.\n'
              '- Checked weekly data with Nora Example for duplicate records.\nSkills\nSQL, Excel',
    'jobDescription': 'Reporting Analyst at Example Systems\nRecruiter: Taylor Sample\n'
                      'Contact: hiring@example.org\nRequired qualifications\n'
                      '- Use SQL to build recurring reports.\n- Use Excel for data checks.',
}

with requests.Session() as client:
    client.trust_env = False
    client.headers.update({'CF-Connecting-IP': '192.0.2.24', 'Cf-Access-Jwt-Assertion': 'internal-probe'})

    def post(path, body, action=None):
        headers = {'X-CareerLens-Action': action} if action else {}
        response = client.post(base + path, json=body, headers=headers, timeout=(3, 80), allow_redirects=False)
        if response.status_code != 200:
            raise SystemExit(f'{path} failed with HTTP {response.status_code}')
        return response.json()

    grant = post('/consent', dict(adult=True, authorized=True, agreed=True, version='2027-01-01'))
    client.headers['X-CareerLens-Consent'] = grant['token']
    try:
        preview = post('/workspace/analyze', documents)['documentPrivacy']
        masked = preview['resumePreview'] + preview['jobPreview']
        if not preview.get('maskedToken') or any(value in masked for value in
                ('Maya Rao', 'Nora Example', 'Taylor Sample', 'example.org')):
            raise SystemExit('Masked preview check failed. No AI call made.')
        payload = dict(documents, maskedGeminiConsent=preview['maskedToken'])
        for action, path in [('review', '/workspace/review'), ('rewrite', '/rewrite-proposals')]:
            result = post(path, payload, action)
            print(action, result.get('provider'), result.get('fallback_reason'), flush=True)
            if result.get('provider') != 'gemini':
                raise SystemExit('Gemini primary not verified. Check adapter configuration or quota.')
            if action == 'review' and len(result.get('reviewers', [])) != 3:
                raise SystemExit('Incomplete Gemini review.')
            if action == 'rewrite' and not (result.get('proposalToken') and result.get('generated_proposal_count')):
                raise SystemExit('No signed Gemini edit verified.')
    finally:
        client.delete(base + '/consent', timeout=5).raise_for_status()
