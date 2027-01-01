"""Fictional documents only. Intercept the provider and Qwen transports."""
import json
import os
import unittest
from unittest.mock import patch

from fastapi import HTTPException
from fastapi.testclient import TestClient

import main
from integrations import consent, writing_tips
from integrations.local_llm import LocalModelError, local_model
from ml import hybrid_ai
from ml.document_privacy import privacy_summary
from ml.local_rewriter import read_token

CV = 'Alex Reed\n123 Any Street, Seattle, WA 98101\nTel: 555-0123\nalex@example.org\nExperience\n- Helped with SQL reporting for 4 teams at Example Labs'
JD = 'Hiring at Example Systems\nContact Jordan Smith at job@example.org to apply.\nRequired skills: SQL'
DOCS = dict(resume=CV, jobDescription=JD)


def report(cv, jd):
    return dict(reviewers=[dict(persona=p, rubric='Evidence', strengths=[], recommendations=[],
                                concerns=[dict(statement='Check role', evidence=[cv.splitlines()[-1], jd.splitlines()[0]])])
                           for p in ('ATS & structure', 'Technical evidence', 'Recruiter clarity')],
                alignment=[], job_flags=[], career_options=[], entities=[])


def edits(cv):
    line = cv.splitlines()[-1]
    return dict(edits=[dict(line=len(cv.splitlines()), original=line,
                            proposed=line.replace('Helped with', 'Supported'), reason='Shorter opening')])


class HybridTests(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch.dict(os.environ, CAREERLENS_PUBLIC='false', API_AUTH_TOKEN='',
                                     CAREERLENS_MASKED_GEMINI='true', CAREERLENS_GEMINI_SERVICE='false',
                                     GEMINI_API_KEY='fictional', GEMINI_MODEL='gemini-test',
                                     GEMINI_ELIGIBILITY_CONFIRMED='true', GEMINI_FREE_TIER_CONFIRMED='true',
                                     OLLAMA_MODEL='qwen3:1.7b'))
        self.enterContext(patch.object(main.app, 'middleware_stack', None))
        self.enterContext(patch.object(writing_tips, '_calls', []))
        self.http = self.enterContext(patch('requests.Session.post'))
        self.qwen = self.enterContext(patch.object(local_model, 'generate'))
        self.enterContext(patch.object(local_model, 'status', return_value={'available': True}))
        self.client = self.enterContext(TestClient(main.app))
        self.preview = privacy_summary(CV, JD)
        self.payload = dict(**DOCS, maskedGeminiConsent=self.preview['maskedToken'])

    def test_real_serialization_and_restored_proposal_signature(self):
        for endpoint, answer in [('/api/workspace/review', report(self.preview['resumePreview'], self.preview['jobPreview'])),
                                 ('/api/rewrite-proposals', edits(self.preview['resumePreview']))]:
            response = self.http.return_value
            response.status_code = 200
            response.content = b'{}'
            response.json.return_value = {'candidates': [{'finishReason': 'STOP', 'content': {
                'parts': [{'text': json.dumps(answer)}]}}]}
            result = self.client.post(endpoint, json=self.payload).json()
            self.assertEqual(result['provider'], 'gemini')
            outbound = self.http.call_args.kwargs['json']
            for marker in ('Alex Reed', 'Jordan Smith', 'Example Labs', 'Example Systems', '555-0123',
                           'Seattle', 'example.org', '98101', 'Any Street', self.preview['maskedToken']):
                self.assertNotIn(marker, str(outbound))
            data = json.loads(outbound['contents'][0]['parts'][0]['text'])
            self.assertEqual(data['resume'], self.preview['resumePreview'])
            self.assertEqual(data['job'], self.preview['jobPreview'])
            if endpoint.endswith('review'):
                self.assertEqual(result['reviewers'][0]['concerns'][0]['evidence'],
                                 [CV.splitlines()[-1], JD.splitlines()[0]])
            else:
                restored = read_token(result['proposalToken'], CV, JD)
                self.assertEqual(restored[0]['proposed'], edits(CV)['edits'][0]['proposed'])
        self.qwen.assert_not_called()

    def test_prose_names_and_inline_address_never_reach_transport(self):
        cv = ('Maya Rao\nData Analyst\nEmail: candidate@example.org\nExperience\n'
              '- Built SQL dashboards with Nora Example for four teams.\n'
              '- Helped with SQL reporting for 4 teams at Example Labs')
        jd = 'Reporting Analyst at Example Systems\nYou will report to Jamie Example.\nWork with NORA EXAMPLE.'
        summary = privacy_summary(cv, jd)
        self.http.return_value.status_code = 200
        self.http.return_value.content = b'{}'
        for operation, answer in [('workspace/review', report(summary['resumePreview'], summary['jobPreview'])),
                                  ('rewrite-proposals', edits(summary['resumePreview']))]:
            self.http.return_value.json.return_value = {'candidates': [{'finishReason': 'STOP',
                'content': {'parts': [{'text': json.dumps(answer)}]}}]}
            result = self.client.post('/api/' + operation, json=dict(
                resume=cv, jobDescription=jd, maskedGeminiConsent=summary['maskedToken'])).json()
            self.assertEqual(result['provider'], 'gemini')
            outbound = str(self.http.call_args.kwargs['json']).casefold()
            for name in ('nora', 'jamie', 'maya', 'example.org'):
                self.assertNotIn(name, outbound)
            self.assertIn('SQL', summary['resumePreview'])
            if operation == 'rewrite-proposals':
                data = json.loads(self.http.call_args.kwargs['json']['contents'][0]['parts'][0]['text'])
                self.assertEqual(len(data['approved_examples']), 1)
                self.assertIn('[EMPLOYER_', data['approved_examples'][0]['proposed'])
        self.assertNotIn('Birch', privacy_summary(cv, 'Based at 22 Birch Road, Testville')['jobPreview'])

    def test_unresolved_references_and_split_names_stay_local(self):
        for extra in ('References\nnora example', 'Referees available on request',
                      '- Collaborated with Nora\nExample on reports.', '- Mentored नंदिनी शर्मा',
                      '- Worked with Nora on reports.', '- Worked with नंदिनी शर्मा'):
            self.assertNotIn('maskedToken', privacy_summary(CV + '\n' + extra, JD))
        self.http.assert_not_called()

    def test_transport_failure_categories_and_empty_bullets(self):
        import requests
        self.qwen.return_value = report(CV, JD)
        for failure, reason in [(HTTPException(429), 'gemini_rate_limited'),
                                (requests.Timeout(), 'gemini_timeout'),
                                (ValueError('private'), 'gemini_invalid_output')]:
            with patch.object(hybrid_ai, '_send', side_effect=failure):
                result = self.client.post('/api/workspace/review', json=self.payload).json()
                self.assertEqual((result['provider'], result['fallback_reason']), ('qwen', reason))
                self.assertNotIn('private', str(result))
        cv = 'Alex Reed\nSkills\nSQL'
        self.qwen.reset_mock()
        result = self.client.post('/api/rewrite-proposals', json=dict(resume=cv, jobDescription=JD,
            maskedGeminiConsent=privacy_summary(cv, JD)['maskedToken'])).json()
        self.assertEqual(result['provider'], 'baseline')
        self.http.assert_not_called()
        self.qwen.assert_not_called()

    def test_stale_unknown_and_disabled(self):
        for changes in ({'resume': CV+'!'}, {'jobDescription': JD+'!'}, {'maskedGeminiConsent':'bad'}):
            self.assertEqual(self.client.post('/api/workspace/review', json={**self.payload, **changes}).status_code, 403)
        with patch('ml.document_privacy.time.time', return_value=9999999999):
            self.assertEqual(self.client.post('/api/rewrite-proposals', json=self.payload).status_code, 403)
        with patch.dict(os.environ, CAREERLENS_MASKED_GEMINI='false'):
            self.assertNotIn('maskedToken', privacy_summary(CV, JD))
            self.assertEqual(self.client.post('/api/workspace/review', json=self.payload).status_code, 403)
        for text in (CV+'\n[NAME_1]', CV+'\nconfidential', CV+'\n\ufffd'):
            self.assertNotIn('maskedToken', privacy_summary(text, JD))
        self.http.assert_not_called()
        self.qwen.assert_not_called()

    def test_local_only_and_provider_failure(self):
        self.qwen.return_value = report(CV, JD)
        self.assertEqual(self.client.post('/api/workspace/review', json=DOCS).status_code, 200)
        self.http.assert_not_called()
        with patch.object(hybrid_ai, '_send', side_effect=HTTPException(429)):
            result = self.client.post('/api/workspace/review', json=self.payload).json()
            self.assertEqual(result['provider'], 'qwen')
            self.assertEqual(self.qwen.call_args.args[1]['resume'], CV)
            self.qwen.side_effect = LocalModelError('Unavailable')
            result = self.client.post('/api/rewrite-proposals', json=self.payload).json()
            self.assertEqual(result['provider'], 'baseline')

    def test_malformed_gemini_body_and_adapter_timeout_use_validated_qwen(self):
        self.qwen.return_value = edits(CV)
        for isolated, status, expected in [('false', 200, 'gemini_invalid_output'),
                                            ('true', 504, 'gemini_timeout'),
                                            ('true', 429, 'gemini_rate_limited')]:
            self.http.return_value.status_code = status
            self.http.return_value.content = b'{}'
            self.http.return_value.json.return_value = {}
            with patch.dict(os.environ, CAREERLENS_GEMINI_SERVICE=isolated):
                result = self.client.post('/api/rewrite-proposals', json=self.payload).json()
                self.assertEqual((result['provider'], result['fallback_reason']), ('qwen', expected))
                self.assertEqual(read_token(result['proposalToken'], CV, JD)[0]['original'], CV.splitlines()[-1])

    def test_invalid_placeholder_or_metric_falls_back(self):
        self.qwen.return_value = edits(CV)
        for bad in ('[JOBEMPLOYER_1]', '999 teams', '[UNKNOWN_1]'):
            answer = edits(self.preview['resumePreview'])
            answer['edits'][0]['proposed'] += bad
            with patch.object(hybrid_ai, '_send', return_value=answer):
                result = self.client.post('/api/rewrite-proposals', json=self.payload).json()
                self.assertEqual(result['provider'], 'qwen')
                self.assertNotIn(bad, str(result['proposals']))

    def test_isolated_service_and_repeated_names(self):
        from integrations.demo_service import app
        from ml.document_privacy import masked_pair
        cv, jd = masked_pair(CV + '\nJordan Smith', JD + '\nAlex Reed')
        for marker in ('Alex Reed', 'Jordan Smith'):
            self.assertNotIn(marker, cv.text + jd.text)
        request = hybrid_ai.MaskedRequest(operation='rewrite', resume=cv.text, job=jd.text)
        with patch.dict(os.environ, CAREERLENS_GEMINI_SERVICE='true'):
            self.http.return_value.status_code = 200
            self.http.return_value.content = b'{}'
            self.http.return_value.json.return_value = {'edits': []}
            hybrid_ai._send(request)
            self.assertEqual(self.http.call_args.args[0], 'http://gemini:8080/masked')
            self.assertEqual(self.http.call_args.kwargs['json'], request.model_dump())
        with TestClient(app) as service, patch.object(hybrid_ai, 'generate_json', return_value={'edits': []}) as gen:
            payload = request.model_dump()
            for change in ({'resume': CV}, {'job': JD}, {'extra': 'marker'}):
                self.assertEqual(service.post('/masked', json={**payload, **change}).status_code, 422)
            with patch.dict(os.environ, CAREERLENS_MASKED_GEMINI='false'):
                self.assertEqual(service.post('/masked', json=payload).status_code, 503)
            gen.assert_not_called()
            self.assertEqual(service.post('/masked', json=payload).json(), {'edits': []})
            self.assertEqual(gen.call_args.args[1]['resume'], cv.text)

    def test_unresolved_prose_and_wrong_source_fall_back(self):
        self.qwen.return_value = report(CV, JD)
        for wrong_source in (True, False):
            answer = report(self.preview['resumePreview'], self.preview['jobPreview'])
            if wrong_source:
                answer['entities'] = [dict(name='[JOBEMPLOYER_1]', kind='company',
                                           source='resume', quote='[JOBEMPLOYER_1]')]
            else:
                answer['reviewers'][0]['recommendations'] = ['Call [CONTACT_1]']
            with patch.object(hybrid_ai, '_send', return_value=answer):
                result = self.client.post('/api/workspace/review', json=self.payload).json()
                self.assertEqual(result['provider'], 'qwen')
                self.assertNotIn('[CONTACT_', str(result))
        self.http.assert_not_called()

    def test_withdrawal_during_remote_failure_prevents_fallback(self):
        def revoke(_):
            consent._receipts.pop(token)
            raise HTTPException(503)
        with patch.dict(os.environ, CAREERLENS_PUBLIC='true', CAREERLENS_HOSTED_AI='true',
                        CAREERLENS_GEMINI_SERVICE='true'), patch.dict(consent._receipts, clear=True), \
                patch.object(main.app, 'middleware_stack', None), patch.object(hybrid_ai, '_send', side_effect=revoke), \
                TestClient(main.app) as client:
            token = client.post('/api/consent', json=dict(adult=True, authorized=True, agreed=True,
                                                          version='2027-01-01')).json()['token']
            headers = {'X-CareerLens-Consent': token, 'X-CareerLens-Action': 'review'}
            self.assertEqual(client.post('/api/workspace/review', json=self.payload, headers=headers).status_code, 403)
            summary = client.post('/api/workspace/analyze', json={**DOCS, 'confirmResume': True},
                                  headers=headers).json()['documentPrivacy']
            payload = dict(**DOCS, maskedGeminiConsent=summary['maskedToken'])
            response = client.post('/api/workspace/review', json=payload, headers=headers)
            self.assertEqual(response.status_code, 503)
            self.qwen.assert_not_called()
