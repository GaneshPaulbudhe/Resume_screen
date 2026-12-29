"""Exercise both reviewed export contracts using the fictional SQL sample."""
import json
from io import BytesIO
from docx import Document
from ml.word_export import DOCX_MIME
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import main
from ml.pdf_export import create_pdf


class AppearanceRoutes(unittest.TestCase):
    routes = {'/api/export-reviewed': 'main', '/api/workspace/export': 'ml.guest_workspace'}

    def setUp(self):
        demo = json.loads(Path('data/edit_demo.json').read_text(encoding='utf8'))
        self.inputs = dict(resume=demo['resume'], jobDescription=demo['jd'])
        self.client = TestClient(main.app)
        self.addCleanup(self.client.close)

    def test_writing_panel_does_not_probe_inference_on_each_revision(self):
        with patch('ml.guest_workspace.local_model.status') as probe:
            response = self.client.get('/api/workspace/capabilities?tips_only=true')
            self.assertEqual(set(response.json()), {'tips'})
            probe.assert_not_called()

    def test_legacy_and_all_designs(self):
        for url, module in self.routes.items():
            with patch(module + '.create_pdf', wraps=create_pdf) as render:
                legacy = self.client.post(url, json=self.inputs)
                self.assertEqual(legacy.status_code, 200)
                self.assertEqual(render.call_args.kwargs, {})
                original = render.call_args.args
                for style in ('classic', 'professional', 'modern', 'compact'):
                    with self.subTest(route=url, style=style):
                        options = {'accent': 'teal', 'spacing': 'compact', 'headingFont': 'serif'}
                        response = self.client.post(url, json=dict(self.inputs, pdfStyle=style, pdfOptions=options))
                        self.assertEqual(response.status_code, 200)
                        self.assertEqual(response.headers['content-type'], 'application/pdf')
                        self.assertTrue(response.content.startswith(b'%PDF-'))
                        render.assert_called_with(*original, pdf_style=style, pdf_options=options)
                self.client.post(url, json=dict(self.inputs, pdfOptions={'accent': 'navy'}))
                render.assert_called_with(*original, pdf_style='classic', pdf_options={'accent': 'navy'})

    def test_editable_word_exports(self):
        for url in self.routes:
            for style in ('classic', 'modern', 'compact', 'professional'):
                with self.subTest(url=url, style=style):
                    options = dict(accent='navy', headingFont='serif', spacing='compact')
                    payload = dict(self.inputs, exportFormat='docx', pdfStyle=style, pdfOptions=options)
                    response = self.client.post(url, json=payload)
                    self.assertEqual(response.status_code, 200)
                    self.assertEqual(response.headers['content-type'], DOCX_MIME)
                    self.assertIn('careerlens-resume.docx', response.headers['content-disposition'])
                    doc = Document(BytesIO(response.content))
                    self.assertEqual([p.text for p in doc.paragraphs],
                                     [line for line in self.inputs['resume'].splitlines() if line.strip()])
                    name = doc.paragraphs[0].runs[0]
                    self.assertEqual(name.font.name, 'Georgia')
                    self.assertEqual(str(name.font.color.rgb), '102748')
                    self.assertEqual(doc.paragraphs[0].paragraph_format.line_spacing, 1)
            invalid = dict(self.inputs, exportFormat='docx', template='bogus')
            self.assertEqual(self.client.post(url, json=invalid).status_code, 422)

    def test_rejects_bad_appearance_or_stale_edits_before_render(self):
        stale = [{'line': 1, 'original': '- A different document', 'proposed': '- New claim'}]
        for url, module in self.routes.items():
            with patch(module + '.create_pdf') as render:
                for extra in ({'exportFormat': 'html'}, {'pdfStyle': 'designer'}, {'pdfOptions': None}, {'pdfOptions': {'font': 'custom'}},
                              {'pdfOptions': {'headingFont': 'Arial'}}, {'pdfOptions': {'accent': '#fff'}},
                              {'pdfOptions': {'spacing': 2}}, {'pdfStyle': 'modern',
                              'edits' if 'workspace' in url else 'customEdits': stale}):
                    with self.subTest(route=url, invalid=extra):
                        response = self.client.post(url, json={**self.inputs, **extra})
                        self.assertEqual(response.status_code, 422)
                render.assert_not_called()
