"""Fictional regression fixtures, not an independently labeled evaluation."""
import io
import json
import os
from pathlib import Path
import unittest
from concurrent.futures import ThreadPoolExecutor
from threading import Event
from unittest.mock import patch, MagicMock

from fastapi.testclient import TestClient
from PyPDF2 import PdfReader
import main
from ml.claim_auditor import audit_claim
from ml.pdf_export import create_pdf
from integrations.request_guard import RequestGuard
from integrations import writing_tips

SOURCE = '- Assisted with patient scheduling for 6 clinics.'
SAFE = '- Supported patient scheduling for 6 clinics.'
INPUTS = {'resume': 'Asha Rao\nExperience\n' + SOURCE + '\nSkills\nExcel',
          'jobDescription': 'Clinic administrator\nRequired: Excel and patient scheduling.'}


class ClaimTests(unittest.TestCase):
    def test_independent_changes_and_unfamiliar_wording(self):
        cases = [(SOURCE.replace('6', '60'), {'quantity'}),
                 (SOURCE.replace('Assisted with', 'Led'), {'responsibility'}),
                 (SOURCE.replace('Assisted with', 'Led').replace('6', '60'), {'responsibility', 'quantity'}),
                 (SAFE, set())]
        for proposed, changes in cases:
            with self.subTest(proposed=proposed):
                verdict = audit_claim(SOURCE, proposed)
                self.assertEqual({c['kind'] for c in verdict['changes']}, changes)
                self.assertEqual(verdict['can_apply'], not changes)
        self.assertEqual(audit_claim(SOURCE, '- Aided patient scheduling for 6 clinics.')['status'], 'needs_review')

    def test_qualifiers_units_skills_and_dates(self):
        for original, proposed, kind in [
            ('- Helped with reports for 4 teams.', '- Supported reports for 4 users.', 'units'),
            ('- Helped with SQL reports.', '- Supported Python reports.', 'skills'),
            ('- Helped with basic SQL reports.', '- Supported SQL reports.', 'qualifiers'),
            ('- Helped with reports in 2023.', '- Supported reports in 2024.', 'quantity'),
            ('- Helped with reports for six teams.', '- Supported reports for sixty teams.', 'quantity'),
            ('- Helped with no production deployment.', '- Supported production deployment.', 'qualifiers'),
        ]:
            with self.subTest(kind=kind):
                self.assertIn(kind, {c['kind'] for c in audit_claim(original, proposed)['changes']})


class WorkspaceTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)

    def authorize(self):
        grant = self.client.post('/api/consent', json={
            'adult': True, 'authorized': True, 'agreed': True, 'version': '2026-12-27'})
        self.assertEqual(grant.status_code, 200)
        self.client.headers['X-CareerLens-Consent'] = grant.json()['token']
        self.addCleanup(self.client.delete, '/api/consent')

    def test_edit_apply_and_pdf_match_and_undo(self):
        response = self.client.post('/api/workspace/analyze', json=INPUTS)
        self.assertEqual(response.status_code, 200, response.text)
        edit = {'line': 3, 'original': SOURCE, 'proposed': SAFE}
        audit = self.client.post('/api/workspace/audit', json={**INPUTS, 'edit': edit})
        self.assertTrue(audit.json()['can_apply'])
        revision = {**INPUTS, 'edits': [edit]}
        revised = self.client.post('/api/workspace/analyze', json=revision).json()
        self.assertIn(SAFE, revised['resume'])
        self.assertEqual(revised['coverage'], response.json()['coverage'])
        pdf = self.client.post('/api/workspace/export', json=revision)
        self.assertEqual(pdf.status_code, 200, pdf.text[:100] if pdf.status_code != 200 else '')
        text = '\n'.join(page.extract_text() for page in PdfReader(io.BytesIO(pdf.content)).pages)
        self.assertIn(SAFE, text)
        self.assertNotIn('60 clinics', text)
        original = self.client.post('/api/workspace/analyze', json=INPUTS).json()
        self.assertIn(SOURCE, original['resume'])
        self.assertEqual(pdf.headers['cache-control'], 'no-store')

    def test_stale_duplicate_unsafe_and_unknown_export_fields(self):
        good = {'line': 3, 'original': SOURCE, 'proposed': SAFE}
        for edits in [[{**good, 'proposed': SAFE.replace('6', '60')}], [good, good],
                      [{**good, 'original': SOURCE + ' stale'}], [{**good, 'line': 1}],
                      [{**good, 'proposed': '- Aided patient scheduling for 6 clinics.'}]]:
            with self.subTest(edits=edits):
                self.assertEqual(self.client.post('/api/workspace/export', json={**INPUTS, 'edits': edits}).status_code, 422)
        self.assertEqual(self.client.post('/api/workspace/export', json={**INPUTS, 'approved': True}).status_code, 422)

    def test_pdf_extract_and_independent_guests(self):
        other = TestClient(main.app)
        response = self.client.post('/api/workspace/extract', files={'file': ('resume.pdf', create_pdf(INPUTS['resume']), 'application/pdf')})
        self.assertEqual(response.status_code, 200, response.text)
        self.assertIn(SOURCE, response.json()['text'])
        result = other.post('/api/workspace/analyze', json={**INPUTS, 'resume': INPUTS['resume'].replace('Asha Rao', 'Dev Sample')})
        self.assertNotIn('Asha Rao', result.text)
        self.assertNotIn('set-cookie', response.headers)

    def test_concurrent_pdf_does_not_start_a_second_parser(self):
        entered, release = Event(), Event()
        def parser(*_args):
            entered.set()
            if not release.wait(5):
                raise RuntimeError('Test parser release timed out.')
            return {'text': INPUTS['resume'], 'warnings': [], 'methods': ['test'], 'pages': 1}
        def upload():
            return TestClient(main.app).post('/api/workspace/extract',
                files={'file': ('fictional.pdf', b'%PDF-1.4 fictional', 'application/pdf')})
        with patch('ml.guest_workspace.extract_pdf_isolated', side_effect=parser) as worker, ThreadPoolExecutor(1) as pool:
            first = pool.submit(upload)
            try:
                self.assertTrue(entered.wait(5))
                self.assertEqual(upload().status_code, 429)
                self.assertEqual(worker.call_count, 1)
            finally:
                release.set()
            self.assertEqual(first.result(timeout=5).status_code, 200)

    def test_public_allowlist_and_sanitized_validation(self):
        with patch.dict(os.environ, {'CAREERLENS_PUBLIC': 'true'}):
            self.authorize()
            for route in ['/api/export-pdf', '/api/rewrite-proposals', '/api/workspace/review', '/docs', '/openapi.json']:
                self.assertEqual(self.client.post(route, json=INPUTS).status_code, 404)
            response = self.client.post('/api/workspace/analyze', json={**INPUTS, 'password': 'SECRET_MARKER'})
            self.assertEqual(response.status_code, 422)
            self.assertNotIn('SECRET_MARKER', response.text)
            self.assertEqual(self.client.get('/health').json()['research_models'], {})
            self.assertEqual(self.client.post('/api/analyze', json=INPUTS).status_code, 200)

    def test_public_without_key_runs_core_and_ignores_model_flags(self):
        with patch.dict(os.environ, {'CAREERLENS_PUBLIC': 'true', 'GEMINI_API_KEY': ''}), patch('main.semantic_matcher.analyze') as semantic, patch('main.review_locally') as reviewer:
            self.authorize()
            response = self.client.post('/api/analyze', json={**INPUTS, 'useAI': True, 'useSemantic': True, 'useResearch': True, 'useEvidence': True})
            self.assertEqual(response.status_code, 200)
            semantic.assert_not_called()
            reviewer.assert_not_called()
            detail = response.json()['detailed_results']
            self.assertNotIn('jd_experiment', detail)
            self.assertNotIn('evidence_matching', detail)
            self.assertFalse(self.client.get('/api/workspace/capabilities').json()['tips'])
            self.assertEqual(self.client.post('/api/workspace/tips', json={'topic': 'evidence'}).status_code, 503)

    def test_public_limits_are_bounded_and_ignore_forwarded_header(self):
        from fastapi import FastAPI
        app = FastAPI()
        app.add_middleware(RequestGuard)
        @app.get('/api/workspace/capabilities')
        def caps():
            return {'ok': True}
        client = TestClient(app)
        with patch.dict(os.environ, {'CAREERLENS_PUBLIC': 'true'}):
            for i in range(30):
                self.assertEqual(client.get('/api/workspace/capabilities', headers={'x-forwarded-for': str(i)}).status_code, 200)
            self.assertEqual(client.get('/api/workspace/capabilities').status_code, 429)


class TipTests(unittest.TestCase):
    def setUp(self):
        self.env = patch.dict(os.environ, {'GEMINI_API_KEY': 'fictional-key', 'GEMINI_MODEL': 'gemini-test',
            'GEMINI_ELIGIBILITY_CONFIRMED': 'true', 'GEMINI_FREE_TIER_CONFIRMED': 'true'})
        self.env.start(); self.addCleanup(self.env.stop)
        writing_tips._calls.clear()

    def test_outbound_payload_contains_only_fixed_prompt(self):
        session = MagicMock()
        response = session.post.return_value
        response.status_code = 200; response.content = b'{}'
        response.json.return_value = {'candidates': [{'finishReason': 'STOP', 'content': {'parts': [{'text': 'Describe your actual contribution.'}]}}]}
        with patch('integrations.writing_tips.requests.Session') as factory:
            factory.return_value.__enter__.return_value = session
            result = writing_tips.get_tip('supporting-role')
            kwargs = session.post.call_args.kwargs
            self.assertEqual(kwargs['json']['contents'][0]['parts'][0]['text'], writing_tips.PROMPTS['supporting-role'])
            self.assertFalse(session.trust_env)
            self.assertEqual(set(kwargs['headers']), {'x-goog-api-key', 'Content-Type'})
            self.assertIn('text', result)
        response = TestClient(main.app).post('/api/workspace/tips', json={'topic': 'metrics', 'resume': 'SECRET_MARKER'})
        self.assertEqual(response.status_code, 422)
        self.assertNotIn('SECRET_MARKER', response.text)

    def test_disabled_quota_and_failure_never_fallback(self):
        with patch.dict(os.environ, {'GEMINI_FREE_TIER_CONFIRMED': 'false'}), patch('integrations.writing_tips.requests.Session') as session:
            with self.assertRaises(main.HTTPException): writing_tips.get_tip('metrics')
            session.assert_not_called()
        with patch('integrations.writing_tips.requests.Session') as session:
            session.return_value.__enter__.return_value.post.side_effect = writing_tips.requests.Timeout()
            for _ in range(3):
                with self.assertRaises(main.HTTPException): writing_tips.get_tip('metrics')
            self.assertEqual(session.return_value.__enter__.return_value.post.call_count, 2)

    def test_demo_rejects_visitor_documents_and_dispatches_only_fixture(self):
        fixture = json.loads(Path('data/edit_demo.json').read_text(encoding='utf-8'))
        client = TestClient(main.app)
        with patch('integrations.writing_tips.requests.Session') as factory:
            session = factory.return_value.__enter__.return_value
            response = session.post.return_value
            response.status_code = 200
            response.content = b'{}'

            def reply(text):
                response.json.return_value = {'candidates': [{'finishReason': 'STOP', 'content': {'parts': [{'text': json.dumps(text)}]}}]}

            self.assertEqual(client.post('/api/workspace/ai-demo', json={'operation': 'review', 'resume': 'PRIVATE_MARKER'}).status_code, 422)
            session.post.assert_not_called()
            reply({'reviewers': [{'persona': persona, 'rubric': 'Source evidence', 'strengths': [], 'concerns': [], 'recommendations': ['Check the source.']}
                                 for persona in ('ATS & structure', 'Technical evidence', 'Recruiter clarity')],
                   'alignment': [], 'job_flags': [], 'career_options': [], 'entities': []})
            result = client.post('/api/workspace/ai-demo', json={'operation': 'review'})
            self.assertEqual(result.status_code, 200, result.text)
            self.assertEqual(len(result.json()['review']['reviewers']), 3)
            sent = session.post.call_args.kwargs['json']['contents'][0]['parts'][0]['text']
            self.assertEqual(json.loads(sent)['resume'], fixture['resume'])
            self.assertEqual(json.loads(sent)['job'], fixture['jd'])
            reply({'edits': [{'line': 5, 'original': fixture['source'], 'proposed': '- Supported SQL reporting for 4 internal teams.', 'reason': 'Clarify supporting contribution.'}]})
            result = client.post('/api/workspace/ai-demo', json={'operation': 'rewrite'})
            self.assertEqual(result.status_code, 200, result.text)
            self.assertTrue(any('Supported SQL' in item['proposed'] for item in result.json()['proposals']))
            self.assertNotIn('proposalToken', result.json())
            sent = session.post.call_args.kwargs['json']['contents'][0]['parts'][0]['text']
            self.assertEqual(json.loads(sent)['resume'], fixture['resume'])
            self.assertEqual(session.post.call_count, 2)

    def test_hosted_rewrite_only_signs_exact_transformations(self):
        from ml.local_rewriter import generate_proposals, read_token
        fixture = json.loads(Path('data/edit_demo.json').read_text(encoding='utf-8'))
        generated = MagicMock(return_value={'edits': [{'line': 5, 'original': fixture['source'],
            'proposed': '- Provided help with SQL reporting for 4 internal teams.', 'reason': 'Rephrase supporting work.'}]})
        result = generate_proposals(fixture['resume'], fixture['jd'], generate=generated, exact_only=True)
        self.assertEqual(generated.call_count, 1)
        self.assertEqual(len(result['advisory']), 1)
        self.assertEqual(read_token(result['proposalToken'], fixture['resume'], fixture['jd']), [])


if __name__ == '__main__':
    unittest.main()
