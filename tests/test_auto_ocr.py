import io
import unittest
from unittest.mock import patch
from PIL import Image, ImageDraw, ImageFont
from PyPDF2 import PdfReader, PdfWriter
from ml.pdf_processing import extract_pdf


def scan_pdf():
    image = Image.new('RGB', (600, 800), 'white')
    draw = ImageDraw.Draw(image)
    draw.text((35, 40), 'Fictional resume Python SQL', fill='black', font=ImageFont.truetype('public/fonts/NotoSans-Regular.ttf', 28))
    stream = io.BytesIO(); image.save(stream, format='PDF')
    return stream.getvalue()


class AutomaticOCRTests(unittest.TestCase):
    def test_scanned_page_uses_ocr_without_opt_in(self):
        with patch('ml.pdf_processing.local_ocr', return_value={0: 'Fictional resume Python SQL'}) as ocr:
            result = extract_pdf(scan_pdf())
        self.assertEqual(ocr.call_args.args[1], [0])
        self.assertEqual(result['methods'], ['local_ocr'])
        self.assertTrue(result['warnings'])

    def test_blank_page_does_not_start_ocr(self):
        writer = PdfWriter(); writer.add_blank_page(width=600, height=800)
        stream = io.BytesIO(); writer.write(stream)
        with patch('ml.pdf_processing.local_ocr') as ocr:
            with self.assertRaises(Exception): extract_pdf(stream.getvalue())
            ocr.assert_not_called()

    def test_mixed_pdf_only_ocrs_scanned_page(self):
        from reportlab.pdfgen.canvas import Canvas
        native = io.BytesIO(); canvas = Canvas(native); canvas.drawString(40, 700, 'Native Python SQL experience'); canvas.save()
        writer = PdfWriter(); writer.append_pages_from_reader(PdfReader(native)); writer.append_pages_from_reader(PdfReader(io.BytesIO(scan_pdf())))
        stream = io.BytesIO(); writer.write(stream)
        with patch('ml.pdf_processing.local_ocr', return_value={1: 'Scanned Excel experience'}) as ocr:
            result = extract_pdf(stream.getvalue())
        self.assertEqual(ocr.call_args.args[1], [1])
        self.assertNotEqual(result['methods'][0], 'local_ocr')
        self.assertEqual(result['methods'][1], 'local_ocr')
        self.assertLess(result['text'].index('Native'), result['text'].index('Scanned'))

    def test_encrypted_scan_decrypted_before_ocr(self):
        writer = PdfWriter(); writer.append_pages_from_reader(PdfReader(io.BytesIO(scan_pdf()))); writer.encrypt('fictional')
        stream = io.BytesIO(); writer.write(stream)
        with patch('ml.pdf_processing.local_ocr', return_value={0: 'Python SQL'}) as ocr:
            result = extract_pdf(stream.getvalue(), password='fictional')
        self.assertFalse(PdfReader(io.BytesIO(ocr.call_args.args[0])).is_encrypted)
        self.assertEqual(result['text'], 'Python SQL')

    def test_sparse_text_over_scan_is_recognized(self):
        from reportlab.pdfgen.canvas import Canvas
        from reportlab.lib.utils import ImageReader
        page = io.BytesIO(); canvas = Canvas(page, pagesize=(600, 800))
        image = Image.new('RGB', (600, 800), 'white')
        canvas.drawImage(ImageReader(image), 0, 0, width=600, height=800)
        canvas.drawString(30, 750, 'Page 1'); canvas.save()
        with patch('ml.pdf_processing.local_ocr', return_value={0: 'Recovered scanned experience'}) as ocr:
            result = extract_pdf(page.getvalue())
        ocr.assert_called_once()
        self.assertIn('Page 1', result['text'])
        self.assertIn('Recovered', result['text'])
