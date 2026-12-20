"""CPU acceptance cases for the challenge workflow. All inputs are fictional."""
import io
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
from PyPDF2 import PdfReader

import main
from ml.pdf_export import create_pdf
from ml.requirements import requirements_check
from ml.rewrite_workflow import EDIT_DEMO

DEMO = {'resume': EDIT_DEMO['resume'], 'jobDescription': EDIT_DEMO['jd']}
ASSIGNMENT = 'Problem Statement\nWrite a Python program.\nInput Format\nAn integer.\nOutput Format\nA list.'


class ChallengeDemoTests(unittest.TestCase):
    client = TestClient(main.app)

    def test_demo_edit_rejection_and_pdf(self):
        with patch('main.review_locally') as model:
            response = self.client.post('/api/analyze', json=DEMO)
            model.assert_not_called()
        self.assertEqual(response.status_code, 200)
        result = response.json()
        items = result['detailed_results']['requirements']['items']
        self.assertEqual([(item['requirement'], item['status']) for item in items],
                         [('SQL', 'applied_evidence'), ('Team leadership', 'not_evidenced'), ('Excel', 'mentioned')])
        edit, = result['optimization']['proposals']
        rejected = result['optimization']['rejectedEdit']
        self.assertTrue(edit['validation']['valid'])
        self.assertFalse(rejected['validation']['valid'])
        self.assertEqual(rejected['original'], edit['original'])
        self.assertIn('4 internal teams', edit['proposed'])
        self.assertEqual(self.client.post('/api/optimize-preview',
                                         json={**DEMO, 'acceptedEdits': [rejected['proposed']]}).status_code, 422)
        response = self.client.post('/api/optimize-preview', json={**DEMO, 'acceptedEdits': [edit['id']]})
        self.assertEqual(response.status_code, 200)
        revised = response.json()
        self.assertEqual(revised['comparison']['delta'], 0)
        self.assertIn('rejectedEdit', revised['optimization'])
        pdf = self.client.post('/api/export-pdf', json={'resume': revised['optimizedResume']})
        self.assertEqual(pdf.status_code, 200)
        text = ' '.join(page.extract_text() for page in PdfReader(io.BytesIO(pdf.content)).pages)
        self.assertIn('Supported SQL reporting for 4 internal teams.', text)
        self.assertNotIn('Led SQL reporting', text)

    def test_text_correction_and_override(self):
        for text in (ASSIGNMENT, DEMO['jobDescription'], 'About the role\nYou will use SQL.\nResponsibilities\nWrite reports.'):
            with self.subTest(text=text):
                response = self.client.post('/api/analyze', json={**DEMO, 'resume': text})
                self.assertEqual(response.status_code, 422)
                self.assertEqual(response.json()['detail']['code'], 'review_resume_input')
                self.assertNotIn('analysis', response.json())
        for text, confirm in ((ASSIGNMENT, True), ('Sam\nI built SQL reports for a neighborhood group.', False), (DEMO['resume'], False)):
            response = self.client.post('/api/analyze', json={**DEMO, 'resume': text, 'confirmResume': confirm})
            self.assertEqual(response.status_code, 200)

    def test_pdf_input_review_returns_extracted_text(self):
        response = self.client.post('/api/analyze-pdf',
                                    data={'jobDescription': DEMO['jobDescription']},
                                    files={'file': ('assignment.pdf', create_pdf(ASSIGNMENT), 'application/pdf')})
        self.assertEqual(response.status_code, 422)
        self.assertIn('Write a Python program.', response.json()['detail']['resume'])


class QualificationTests(unittest.TestCase):
    def test_grouped_alternatives_and_evidence_depth(self):
        resume = 'Skills\nAWS\nLearning Python\nNo Docker experience\nExperience\n- Built reports using PostgreSQL.'
        job = 'Required\n- AWS, GCP or Azure\n- PostgreSQL and Docker\nPreferred\n- Python'
        items = requirements_check(resume, job)['items']
        self.assertEqual([(item['requirement'], item['status']) for item in items],
                         [('AWS or GCP or Azure', 'mentioned'), ('PostgreSQL', 'applied_evidence'),
                          ('Docker', 'not_evidenced'), ('Python', 'mentioned')])
        self.assertEqual(items[0]['alternatives'], ['AWS', 'GCP', 'Azure'])
        self.assertEqual(items[1]['applied_evidence'], ['- Built reports using PostgreSQL.'])


if __name__ == '__main__':
    unittest.main()
