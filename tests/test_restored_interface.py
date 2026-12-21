"""Unified preview/export regression coverage with fictional source records."""
import io
import unittest
from unittest.mock import patch
from fastapi.testclient import TestClient
from PyPDF2 import PdfReader
import main
from ml.local_rewriter import generate_proposals
from ml.rewrite_workflow import EDIT_DEMO

INPUTS = {'resume': EDIT_DEMO['resume'], 'jobDescription': EDIT_DEMO['jd']}


class ReviewedExportTests(unittest.TestCase):
    client = TestClient(main.app)

    def text(self, response):
        self.assertEqual(response.status_code, 200, response.text if response.status_code != 200 else '')
        return '\n'.join(page.extract_text() for page in PdfReader(io.BytesIO(response.content)).pages).strip()

    def test_legacy_proposals_templates_and_typed_edits_share_export(self):
        base = self.client.post('/api/analyze', json=INPUTS).json()
        self.assertIn('reviewedRevision', base)
        proposal = base['optimization']['proposals'][0]
        for selection in [
            {'acceptedEdits': [proposal['id']], 'template': 'engineering'},
            {'customEdits': [{k: proposal[k] for k in ('line', 'original', 'proposed')}], 'template': 'original'},
            {'acceptedEdits': [], 'template': 'original'},
        ]:
            with self.subTest(selection=selection):
                response = self.client.post('/api/optimize-preview', json={**INPUTS, **selection})
                self.assertEqual(response.status_code, 200, response.text)
                result = response.json()
                text = self.text(self.client.post('/api/export-reviewed', json=result['reviewedRevision']))
                self.assertEqual(text, result['optimizedResume'])

    def test_conflicts_stale_quotes_and_fabrication_cannot_bypass_export(self):
        proposal = self.client.post('/api/analyze', json=INPUTS).json()['optimization']['proposals'][0]
        typed = {k: proposal[k] for k in ('line', 'original', 'proposed')}
        cases = [
            {'customEdits': [{**typed, 'proposed': typed['proposed'].replace('4 internal', '40 internal')}]},
            {'customEdits': [{**typed, 'original': typed['original'] + ' stale'}]},
            {'customEdits': [typed, typed]},
            {'customEdits': [typed], 'acceptedEdits': [proposal['id']]},
            {'approved': True},
        ]
        for changes in cases:
            with self.subTest(changes=changes):
                self.assertEqual(self.client.post('/api/export-reviewed', json={**INPUTS, **changes}).status_code, 422)

    def test_signed_local_proposals_still_export_and_tampering_fails(self):
        original = '- Helped with SQL reporting for 4 internal teams.'
        proposed = '- Supported SQL reporting for 4 internal teams.'
        payload = {'resume': original, 'jobDescription': 'SQL'}
        with patch('ml.local_rewriter.local_model.generate', return_value={'edits': [
            {'line': 1, 'original': original, 'proposed': proposed, 'reason': 'Preserve the supporting role'}]}):
            generated = generate_proposals(original, 'SQL')
        revision = {**payload, 'acceptedEdits': [generated['proposals'][0]['id']], 'proposalToken': generated['proposalToken']}
        self.assertEqual(self.text(self.client.post('/api/export-reviewed', json=revision)), proposed)
        altered = generated['proposalToken'][:-1] + ('a' if generated['proposalToken'][-1] != 'a' else 'b')
        self.assertEqual(self.client.post('/api/export-reviewed', json={**revision, 'proposalToken': altered}).status_code, 422)
