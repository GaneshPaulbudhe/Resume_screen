"""Cross-workspace regression checks using generated documents."""
import io
import os
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from PyPDF2 import PdfReader

import main
from ml.pdf_export import create_pdf


class WorkspaceReliability(unittest.TestCase):
    routes = ('/api/analyze', '/api/workspace/analyze')
    job = 'Data analyst with SQL experience'
    source = 'Fictional analyst\nExperience\n- Assisted with SQL reporting for 4 teams.'

    def setUp(self):
        self.enterContext(patch.dict(os.environ, CAREERLENS_PUBLIC='false', API_AUTH_TOKEN=''))
        self.api = self.enterContext(TestClient(main.app))

    def test_matching_pdf_errors(self):
        for name, data, status in [('empty.pdf', b'', 400), ('test.txt', b'text', 400),
                                   ('bad.pdf', b'wrong', 400), ('huge.pdf', b'x' * (main.MAX_PDF_BYTES + 1), 413)]:
            with self.subTest(name=name):
                messages = []
                for route in ('/api/workspace/extract', '/api/analyze-pdf'):
                    response = self.api.post(route, data={'jobDescription': self.job},
                                             files={'file': (name, data, 'application/pdf')})
                    self.assertEqual(response.status_code, status)
                    messages.append(response.json()['detail'])
                self.assertEqual(*messages)

    def test_text_validation_and_confirmation(self):
        for route in self.routes:
            for text in (' ', 'x' * 50001):
                error = self.api.post(route, json={'resume': text, 'jobDescription': self.job})
                self.assertEqual(error.status_code, 422)
                self.assertIn('50,000', error.json()['detail'])
            unusual = {'resume': 'Problem statement\nCreated SQL reports\nInput format\nExcel files',
                       'jobDescription': self.job}
            self.assertEqual(self.api.post(route, json=unusual).json()['detail']['code'], 'review_resume_input')
            self.assertEqual(self.api.post(route, json={**unusual, 'confirmResume': True}).status_code, 200)
            multilingual = 'अनुभव\n- SQL et analyse de données'
            result = self.api.post(route, json={'resume': multilingual, 'jobDescription': self.job}).json()
            source = result['sourceResume'] if 'sourceResume' in result else result['reviewedRevision']['resume']
            self.assertEqual(source, multilingual)

    def test_assignment_pdf_warning_before_score(self):
        assignment = create_pdf('Problem statement\nSort the array\nSample input\n4 3 2 1')
        response = self.api.post('/api/analyze-pdf', data={'jobDescription': self.job},
                                 files={'file': ('example.pdf', assignment, 'application/pdf')})
        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json()['detail']['code'], 'review_resume_input')

    def test_main_export_tracks_reviewed_edit_and_undo(self):
        documents = {'resume': self.source, 'jobDescription': self.job}
        original = self.source.splitlines()[-1]
        edit = {'line': 3, 'original': original, 'proposed': original.replace('Assisted with', 'Supported')}
        for changes in ([edit], []):
            result = self.api.post('/api/optimize-preview', json={**documents, 'customEdits': changes}).json()
            pdf = self.api.post('/api/export-reviewed', json=result['reviewedRevision'])
            self.assertEqual(pdf.status_code, 200)
            text = '\n'.join(p.extract_text() for p in PdfReader(io.BytesIO(pdf.content)).pages)
            expected = edit['proposed'] if changes else original
            self.assertIn(expected, result['optimizedResume'])
            self.assertIn(expected, text)
