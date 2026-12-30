"""Local text/column extraction and optional bundled OCR; no provider uploads."""
import io
import os
import importlib.util
from threading import Lock, BoundedSemaphore
from fastapi import HTTPException

MAX_PDF_BYTES = 5 * 1024 * 1024


async def read_pdf_upload(file, password):
    if password and os.getenv('CAREERLENS_PUBLIC') == 'true':
        raise HTTPException(422, 'Upload an unlocked PDF without a password.')
    if len(password) > 200:
        raise HTTPException(422, 'PDF password is too long.')
    if not (file.filename or '').lower().endswith('.pdf'):
        raise HTTPException(400, 'Choose a PDF file.')
    content = await file.read(MAX_PDF_BYTES + 1)
    if len(content) > MAX_PDF_BYTES:
        raise HTTPException(413, 'Choose a PDF of 5 MB or smaller.')
    if not content:
        raise HTTPException(400, 'This PDF is empty. Choose another file or paste text.')
    if not content.lstrip().startswith(b'%PDF-'):
        raise HTTPException(400, 'The uploaded file is not a valid PDF. Choose another file or paste text.')
    return content


_ocr = None
_ocr_lock = Lock()
_parser_slot = BoundedSemaphore(1)


def extract_pdf_isolated(content, use_ocr=True, password=''):
    """Share one bounded parser slot across both retained and guest upload APIs."""
    if not _parser_slot.acquire(blocking=False):
        raise HTTPException(status_code=429, detail='Another PDF is being processed. Retry shortly.')
    try:
        return _extract_pdf_worker(content, use_ocr, password)
    finally:
        _parser_slot.release()


def _extract_pdf_worker(content, use_ocr=True, password=''):
    """Kill the parser process after 45 seconds, including on Windows."""
    import base64
    import json
    import os
    from pathlib import Path
    import subprocess
    import sys
    payload = json.dumps({'content': base64.b64encode(content).decode(), 'ocr': use_ocr, 'password': password}).encode()
    try:
        completed = subprocess.run([sys.executable, '-m', 'ml.document_worker'], input=payload,
                                   stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                   cwd=str(Path(__file__).resolve().parent.parent), timeout=45,
                                   creationflags=subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0)
        if completed.returncode != 0 or len(completed.stdout) > 400000:
            raise HTTPException(status_code=400, detail='Document worker failed. Paste resume text or retry with a simpler PDF.')
        response = json.loads(completed.stdout)
        if 'error' in response:
            raise HTTPException(status_code=response['status'], detail=response['error'])
        return response['result']
    except subprocess.TimeoutExpired:
        raise HTTPException(status_code=408, detail='PDF processing exceeded 45 seconds. Paste the text or use a simpler PDF.')
    except (ValueError, KeyError):
        raise HTTPException(status_code=400, detail='Document worker returned an invalid result.')


def ocr_available():
    return importlib.util.find_spec('rapidocr_onnxruntime') is not None and importlib.util.find_spec('pypdfium2') is not None


def column_text(page):
    words = page.extract_words()
    if not words:
        return '', 'no_text'
    rows = []
    for word in sorted(words, key=lambda w: (w['top'], w['x0'])):
        if not rows or abs(word['top'] - rows[-1][0]['top']) > 3:
            rows.append([word])
        else:
            rows[-1].append(word)
    middle = page.width / 2
    dual = [row for row in rows if any(w['x1'] < middle-15 for w in row) and any(w['x0'] > middle+15 for w in row)]
    if len(dual) >= 4:
        first = min(row[0]['top'] for row in dual)
        body = [w for w in words if w['top'] >= first]
        crossings = [w for w in body if w['x0'] < middle < w['x1']]
        if not crossings:
            header = ' '.join(w['text'] for row in rows if row[0]['top'] < first for w in sorted(row, key=lambda w:w['x0']))
            columns = []
            for side in (False, True):
                selected = [[w for w in row if (w['x0'] > middle) == side] for row in rows if row[0]['top'] >= first]
                columns.append('\n'.join(' '.join(w['text'] for w in sorted(row, key=lambda w:w['x0'])) for row in selected if row))
            return '\n'.join([header, *columns]).strip(), 'two_column_heuristic'
    return page.extract_text(x_tolerance=2, y_tolerance=3) or '', 'pdf_text'


def local_ocr(content, page_indices):
    if not ocr_available():
        raise HTTPException(status_code=503, detail='Local OCR is not installed. Install requirements/ocr.txt or paste extracted text.')
    if len(page_indices) > 5:
        raise HTTPException(status_code=413, detail='OCR is limited to five scanned pages per request.')
    import numpy as np
    import cv2
    import pypdfium2
    from rapidocr_onnxruntime import RapidOCR
    global _ocr
    results = {}
    with _ocr_lock:
        if _ocr is None:
            # OpenCV's default host-sized pool can exhaust the parser's address
            # space before it processes one page on a many-core Docker host.
            cv2.setNumThreads(1)
            _ocr = RapidOCR(intra_op_num_threads=2, inter_op_num_threads=1)
        document = pypdfium2.PdfDocument(content)
        try:
            for index in page_indices:
                page = document[index]
                try:
                    width, height = page.get_size()
                    if width * height > 2000000:
                        raise HTTPException(status_code=413, detail='PDF page dimensions are too large for OCR.')
                    bitmap = page.render(scale=1.5)
                    try:
                        image = np.array(bitmap.to_pil().convert('RGB'))[:, :, ::-1].copy()
                        detected, _ = _ocr(image)
                        results[index] = '\n'.join(item[1] for item in (detected or []) if float(item[2]) >= 0.5)
                    finally:
                        bitmap.close()
                finally:
                    page.close()
        finally:
            document.close()
    return results


def extract_pdf(content, use_ocr=True, password=''):
    from PyPDF2 import PdfReader, PdfWriter
    try:
        reader = PdfReader(io.BytesIO(content))
        if reader.is_encrypted:
            if os.getenv('CAREERLENS_PUBLIC') == 'true':
                raise HTTPException(400, 'Upload an unlocked PDF or paste your text.')
            if not reader.decrypt(password):
                raise HTTPException(status_code=400, detail='This PDF needs the correct password. Enter it locally or upload an unlocked copy.')
            writer = PdfWriter(); writer.append_pages_from_reader(reader)
            buffer = io.BytesIO(); writer.write(buffer); content = buffer.getvalue()
        if len(reader.pages) > 30:
            raise HTTPException(status_code=413, detail='PDF resumes must contain at most 30 pages.')
    except HTTPException:
        raise
    except Exception:
        reader = None  # pdfplumber may be able to parse a file the first parser cannot.
    pages, methods, warnings, image_pages, blank_pages = [], [], [], set(), set()
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(content)) as pdf:
            if len(pdf.pages) > 30:
                raise HTTPException(status_code=413, detail='PDF resumes must contain at most 30 pages.')
            for page in pdf.pages:
                if page.width*page.height > 2000000:
                    raise HTTPException(status_code=413, detail='PDF page dimensions are too large.')
                text, method = column_text(page)
                if not text.strip() and not page.images and not page.curves and not page.rects:
                    blank_pages.add(len(pages))
                # A scan can retain a small header or page number in its text layer.
                image_area = sum(max(0, image['x1'] - image['x0']) * max(0, image['bottom'] - image['top']) for image in page.images)
                if image_area >= page.width * page.height * 0.5 and len(text.split()) < 20:
                    image_pages.add(len(pages))
                pages.append(text); methods.append(method)
                if sum(len(item) for item in pages) > 50000:
                    raise HTTPException(status_code=413, detail='Extracted resume text exceeds 50,000 characters.')
    except HTTPException:
        raise
    except Exception:
        if reader is None:
            raise HTTPException(status_code=400, detail='Could not read this PDF. Upload a valid PDF or paste the text.')
        pages = [page.extract_text() or '' for page in reader.pages]; methods = ['primary_parser'] * len(pages)
    scanned = [index for index, text in enumerate(pages) if (not text.strip() or index in image_pages) and index not in blank_pages]
    if blank_pages:
        warnings.append('Some pages are blank and contain no readable text.')
    if scanned:
        if not use_ocr:
            if not any(text.strip() for text in pages):
                raise HTTPException(status_code=400, detail='No readable text found. Automatic OCR is unavailable on this server. Paste the resume text instead.')
            warnings.append('Some pages have no readable text. Automatic OCR is unavailable; paste their text to include them.')
        else:
            for index, text in local_ocr(content, scanned).items():
                if text.strip():
                    # Preserve a small native header when OCR did not recover it.
                    native = pages[index].strip()
                    pages[index] = text if not native or native.lower() in text.lower() else native + '\n' + text
                    methods[index] = 'local_ocr'
                else:
                    warnings.append(f'Page {index + 1} has no recognizable text. It may be blank or the scan may be unreadable.')
            warnings.append('OCR text may contain recognition errors. Review the extracted resume before accepting edits.')
    if 'two_column_heuristic' in methods:
        warnings.append('Two-column reading order was inferred. Review extracted text for section order and completeness.')
    text = '\n\n'.join(pages).strip()
    if not text:
        raise HTTPException(status_code=400, detail='No readable resume text was recovered.')
    if len(text) > 50000:
        raise HTTPException(status_code=413, detail='Extracted resume text exceeds 50,000 characters.')
    return {'text': text, 'methods': methods, 'warnings': warnings, 'pages': len(pages)}
