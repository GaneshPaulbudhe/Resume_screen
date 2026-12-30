"""Renderer fidelity checks using only fictional documents."""
from io import BytesIO
from itertools import product
import unittest

from PyPDF2 import PdfReader
from reportlab.lib.pagesizes import A4

from ml.pdf_export import create_pdf


STYLES = ('classic', 'professional', 'modern', 'compact')


def _pages(text, style, options=None):
    return PdfReader(BytesIO(create_pdf(text, pdf_style=style, pdf_options=options))).pages


class TemplateTests(unittest.TestCase):
    def test_designs_keep_text_selectable_and_omit_trailing_blank_pages(self):
        text = (
            'किरण जोशी José Γειά Привет\nData Analyst\npune@example.org\n'
            'अनुभव\n- Python से 5 रिपोर्ट तैयार कीं।\nकौशल\nPython SQL\n'
            'Experience\nAssociate, Example Ltd.\n• Improved office efficiency.\n'
            'Projects\n<example> & 51%\n'
        )
        designs = set()
        for style in STYLES:
            with self.subTest(style=style):
                pages = _pages(text + '\n' * 120, style)
                self.assertEqual(len(pages), 1)
                page = pages[0]
                self.assertEqual(text.split(), page.extract_text().split())
                designs.add(page.get_contents().get_data())
        self.assertEqual(len(designs), 4)

    def test_override_heading_font_colour_and_density(self):
        text = 'Example Name\nData Analyst\nProfile\nBuilt tools.\nSkills\nPython'
        for style, font, gap in product(STYLES, ['serif', 'sans'], ['compact', 'standard', 'comfortable']):
            with self.subTest(style=style, headingFont=font, spacing=gap):
                options = {'accent': 'teal', 'headingFont': font, 'spacing': gap}
                page = _pages(text, style, options)[0]
                self.assertEqual(text.split(), page.extract_text().split())
                fonts = [str(face.get_object()['/BaseFont']) for face in page['/Resources']['/Font'].values()]
                self.assertTrue(any(('NotoSerif-Bold' if font == 'serif' else 'NotoSans-Bold') in name for name in fonts))
                self.assertIn(b'0 .423529 .376471 rg', page.get_contents().get_data())
        long_text = text + '\n• Tracked reports.' * 92
        self.assertLess(len(_pages(long_text, 'classic', {'spacing': 'compact'})),
                        len(_pages(long_text, 'classic', {'spacing': 'comfortable'})))

    def test_long_names_urls_bullets_and_headings_keep_order_and_page_bounds(self):
        text = (
            'Kiran ' + 'Venkataraman ' * 8 + '\nConsultant\nhttps://example.org/' + 'a' * 460 +
            '\n' + ''.join(f'Experience\nAnalyst {i}, Example Logistics\n• Built tools for {i} routes.\n'
                            for i in range(40)) + 'Education\nExample College'
        )
        for style in STYLES:
            with self.subTest(style=style):
                pages = _pages(text, style)
                self.assertGreater(len(pages), 1)
                extracted = []
                for page in pages:
                    self.assertAlmostEqual(float(page.mediabox.width), A4[0], places=2)
                    self.assertAlmostEqual(float(page.mediabox.height), A4[1], places=2)
                    body = page.extract_text().strip()
                    self.assertTrue(body)
                    self.assertFalse(body.endswith(('Experience', 'Logistics', 'Education')))
                    extracted.extend(body.split())
                self.assertEqual(''.join(text.split()), ''.join(extracted))

    def test_invalid_appearance_glyphs_and_page_limit_fail_cleanly(self):
        for style in STYLES:
            with self.subTest(style=style):
                with self.assertRaisesRegex(ValueError, 'font'):
                    create_pdf('Maya\n😀', style)
                with self.assertRaisesRegex(ValueError, '30 pages'):
                    create_pdf('• Text\n' * 2000, style)
        for style, options in [('unknown', {}), ('classic', {'spacing': '0'}),
                               ('modern', {'file': 'unknown.ttf'})]:
            with self.assertRaises(ValueError):
                create_pdf('Maya', style, options)


if __name__ == '__main__':
    unittest.main()
