"""Hosted permission boundaries using fictional requests and no outbound AI."""
import io
import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from PyPDF2 import PdfWriter

import main
from integrations import consent


PERMISSION = dict(version='2027-01-01', adult=True, authorized=True, agreed=True)
DOCUMENTS = dict(resume='Fictional applicant\nExperience\n- Assisted with SQL reports.',
                 jobDescription='Data analyst with SQL experience.')


class HostedConsentTests(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch.dict(os.environ, CAREERLENS_PUBLIC='true',
                                    CAREERLENS_HOSTED_AI='true', API_AUTH_TOKEN=''))
        self.enterContext(patch.dict(consent._receipts, clear=True))
        self.enterContext(patch.object(main.app, 'middleware_stack', None))
        self.client = self.enterContext(TestClient(main.app, client=(self._testMethodName, 50000)))

    def grant(self):
        result = self.client.post('/api/consent', json=PERMISSION)
        self.assertEqual(result.status_code, 200)
        self.assertIn('no-store', result.headers['cache-control'])
        self.assertEqual(result.json()['expiresIn'], 1800)
        self.client.headers['X-CareerLens-Consent'] = result.json()['token']

    def test_all_declarations_required_for_current_version(self):
        for field in ('agreed', 'authorized', 'adult'):
            for value, status in [(False, 403), ('true', 422)]:
                response = self.client.post('/api/consent', json={**PERMISSION, field: value})
                self.assertEqual(response.status_code, status)
        for change in ({'version': '2026-12-27'}, {'resume': 'FICTIONAL_MARKER'}):
            response = self.client.post('/api/consent', json={**PERMISSION, **change})
            self.assertEqual(response.status_code, 422)
            self.assertNotIn('FICTIONAL_MARKER', response.text)
        self.assertFalse(consent._receipts)

    def test_document_routes_reject_without_permission_before_validation(self):
        for route in ('analyze', 'analyze-pdf', 'export-reviewed', 'optimize-preview',
                      'career-recommendations', 'salary-compare', 'rewrite-proposals',
                      'workspace/analyze', 'workspace/audit', 'workspace/export',
                      'workspace/extract', 'workspace/review'):
            with self.subTest(route=route):
                denied = self.client.post('/api/' + route, json={})
                self.assertEqual(denied.status_code, 403)
                self.assertIn('no-store', denied.headers['cache-control'])

    def test_independent_tabs_and_withdrawal_at_quota(self):
        self.grant()
        first = self.client.headers['X-CareerLens-Consent']
        self.grant()
        second = self.client.headers['X-CareerLens-Consent']
        self.assertNotEqual(first, second)
        for _ in range(30):
            self.assertEqual(self.client.get('/api/workspace/capabilities').status_code, 200)
        busy = self.client.post('/api/workspace/analyze', json=DOCUMENTS)
        self.assertEqual(busy.status_code, 429)
        self.assertIn('no-store', busy.headers['cache-control'])
        self.assertTrue(0 < int(busy.headers['retry-after']) <= 60)
        other = self.client.post('/api/workspace/analyze', json=DOCUMENTS, headers={'X-CareerLens-Consent': first})
        self.assertEqual(other.status_code, 200)
        self.assertEqual(self.client.delete('/api/consent').status_code, 204)
        self.assertNotIn(second, consent._receipts)
        self.assertIn(first, consent._receipts)
        self.assertEqual(self.client.post('/api/workspace/analyze', json=DOCUMENTS).status_code, 403)

    def test_forwarded_headers_cannot_split_budgets_and_renewal_survives_page_loads(self):
        self.grant()
        for i in range(30):
            headers = {'X-CareerLens-Consent': f'unknown-{i}', 'X-Forwarded-For': f'192.0.2.{i}',
                       'X-Real-IP': f'192.0.2.{i}', 'Forwarded': f'for=192.0.2.{i}'}
            self.assertEqual(self.client.get('/api/workspace/capabilities', headers=headers).status_code, 200)
        # Lookup traffic must leave the grant and renewal budget available.
        for i in range(29):
            result = self.client.post('/api/consent', json=PERMISSION, headers={'X-Forwarded-For': f'192.0.2.{i}'})
            self.assertEqual(result.status_code, 200)
        # Even a valid session cannot mint permissions outside the grant budget.
        self.assertEqual(self.client.post('/api/consent', json=PERMISSION).status_code, 429)
        self.assertEqual(self.client.get('/api/workspace/capabilities').status_code, 200)
        self.assertEqual(self.client.delete('/api/consent').status_code, 204)
        self.assertEqual(self.client.get('/api/workspace/capabilities').status_code, 429)

    def test_global_limit_and_retry_across_five_tabs(self):
        with patch('integrations.request_guard.time') as clock:
            clock.monotonic.return_value = 100
            for _ in range(5):
                self.grant()
                for _ in range(23):
                    self.assertEqual(self.client.get('/api/workspace/capabilities').status_code, 200)
            clock.monotonic.return_value = 149.2
            busy = self.client.get('/api/workspace/capabilities')
            self.assertEqual(busy.status_code, 429)
            self.assertEqual(busy.headers['retry-after'], '11')
            self.assertEqual(self.client.delete('/api/consent').status_code, 204)
            clock.monotonic.return_value = 160
            self.grant()
            self.assertEqual(self.client.get('/api/workspace/capabilities').status_code, 200)

    def test_expiry_and_withdrawal(self):
        def analyze():
            return self.client.post('/api/workspace/analyze', json={}).status_code

        self.client.headers['X-CareerLens-Consent'] = 'unknown'
        self.assertEqual(analyze(), 403)
        self.grant()
        self.assertEqual(analyze(), 422)  # Passed permission check and reached schema validation.
        with patch('integrations.consent.time') as clock:
            clock.monotonic.return_value = float('inf')
            self.assertEqual(analyze(), 403)
        self.assertEqual(self.client.delete('/api/consent').status_code, 204)
        self.assertEqual(analyze(), 403)
        self.assertFalse(consent._receipts)

    def test_distinct_ai_actions(self):
        self.grant()
        for path, action, target in [('/api/workspace/review', 'review', 'ml.local_review.review_locally'),
                                     ('/api/rewrite-proposals', 'rewrite', 'main.generate_proposals')]:
            with patch(target, return_value={'fictional': True}) as provider:
                for headers in ({}, {'X-CareerLens-Action': 'rewrite' if action == 'review' else 'review'}):
                    self.assertEqual(self.client.post(path, json=DOCUMENTS, headers=headers).status_code, 403)
                provider.assert_not_called()
                result = self.client.post(path, json=DOCUMENTS, headers={'X-CareerLens-Action': action})
                self.assertEqual(result.status_code, 200)
                provider.assert_called_once()

    def test_gemini_unavailable_even_with_key(self):
        with patch.dict(os.environ, GEMINI_API_KEY='fictional', GEMINI_MODEL='gemini-test',
                        GEMINI_FREE_TIER_CONFIRMED='true', GEMINI_ELIGIBILITY_CONFIRMED='true'), \
                patch('integrations.writing_tips.requests.Session') as session:
            self.assertEqual(self.client.post('/api/workspace/tips', json={'topic': 'metrics'}).status_code, 503)
            self.assertEqual(self.client.post('/api/workspace/ai-demo', json={'operation': 'review'}).status_code, 503)
            session.assert_not_called()

    @patch.dict(os.environ, CAREERLENS_JOB_FEEDS_APPROVED='false')
    def test_unapproved_feeds_stay_off(self):
        with patch('main.job_board.search') as search:
            self.assertEqual(self.client.post('/api/jobs', json={'query': 'SQL'}).status_code, 403)
            search.assert_not_called()

    @patch.dict(os.environ, CAREERLENS_JOB_FEEDS_APPROVED='true')
    def test_search_only_accepts_body(self):
        for path, target in [('/api/jobs', 'main.job_board.search'), ('/api/career-roles', 'ml.career_experiment.search_roles')]:
            with patch(target, return_value=[]) as search:
                self.assertEqual(self.client.get(path, params={'query': 'SQL'}).status_code, 405)
                self.assertEqual(self.client.post(path + '?query=SQL', json={}).status_code, 405)
                search.assert_not_called()
                self.assertEqual(self.client.post(path, json={'query': 'SQL'}).status_code, 200)
                search.assert_called_once()

    def test_hosted_pdf_rejects_password_and_encryption(self):
        self.grant()
        pdf = PdfWriter()
        pdf.add_blank_page(width=100, height=100)
        pdf.encrypt('fictional')
        output = io.BytesIO()
        pdf.write(output)
        files = {'file': ('fictional.pdf', output.getvalue(), 'application/pdf')}
        for path in ('/api/analyze-pdf', '/api/workspace/extract'):
            data = {'jobDescription': DOCUMENTS['jobDescription']} if path.endswith('pdf') else {}
            denied = self.client.post(path, files=files, data={**data, 'pdfPassword': 'fictional'})
            self.assertEqual(denied.status_code, 422)
            encrypted = self.client.post(path, files=files, data=data)
            self.assertEqual(encrypted.status_code, 400)
            self.assertIn('unlocked', encrypted.text.lower())
