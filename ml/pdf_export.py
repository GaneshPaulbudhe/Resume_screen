"""Embedded-font PDF export with HarfBuzz shaping and faithful Unicode mappings."""
from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
import re
from threading import Lock
import unicodedata

from reportlab.lib.colors import HexColor, Color
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfgen.textobject import bidiShapedText

_lock = Lock()
_fonts_ready = False
_font_root = Path(__file__).resolve().parent.parent/'public'/'fonts'


def _fonts():
    global _fonts_ready
    if not _fonts_ready:
        pdfmetrics.registerFont(TTFont('CareerSans', str(_font_root/'NotoSans-Regular.ttf'), shapable=True))
        pdfmetrics.registerFont(TTFont('CareerDeva', str(_font_root/'NotoSansDevanagari.ttf'), shapable=True))
        pdfmetrics.registerFont(TTFont('CareerBold', str(_font_root/'NotoSans-Bold.ttf'), shapable=True))
        pdfmetrics.registerFont(TTFont('CareerSerif', str(_font_root/'NotoSerif-Bold.ttf'), shapable=True))
        _fonts_ready = True


def _runs(text, primary='CareerSans'):
    runs = []
    current = primary
    for char in text:
        code = ord(char)
        if code < 32:
            raise ValueError(f'Unsupported control character U+{code:04X} in resume text.')
        if unicodedata.bidirectional(char) in ('R','AL','AN'):
            raise ValueError('Right-to-left script export is not supported by the current font and layout workflow.')
        if char in ('\u200c','\u200d'):
            font = current
        elif code in range(0x900,0x980) or code in range(0xA8E0,0xA900):
            font = 'CareerDeva'
        elif code < 128 and code >= 32:
            font = primary if char.isalpha() else current
        else:
            font = next((f for f in (primary, 'CareerSans') if code in pdfmetrics.getFont(f).face.charToGlyph), 'CareerDeva')
        if char not in ('\u200c','\u200d') and code not in pdfmetrics.getFont(font).face.charToGlyph:
            raise ValueError(f'No bundled PDF font supports character U+{code:04X}. Use supported text or download the text copy.')
        if not runs or runs[-1][0] != font:
            runs.append((font,[char]))
        else:
            runs[-1][1].append(char)
        current = font
    return [(font,''.join(chars)) for font,chars in runs]


def _width(text, face, size):
    return sum(bidiShapedText(value, direction=None, fontName=font, fontSize=size, shaping=True)[1] for font,value in _runs(text, face))


def _clusters(text):
    clusters = []
    for char in text:
        if clusters and (unicodedata.category(char).startswith('M') or char in ('\u200c','\u200d') or clusters[-1].endswith(('\u094d','\u200c','\u200d'))):
            clusters[-1] += char
        else:
            clusters.append(char)
    return clusters


def _wrap(line, width, face, size):
    """Measure exactly the runs we draw. Split long URLs only at cluster boundaries."""
    if not line:
        return ['']
    result, current = [], ''
    for token in re.findall(r'\S+|\s+', line):
        if _width(current + token, face, size) <= width:
            current += token
            continue
        if current:
            result.append(current.rstrip())
            current = ''
        if token.isspace():
            continue
        if _width(token, face, size) <= width:
            current = token
            continue
        clusters = _clusters(token)
        start = 0
        while start < len(clusters):
            # Bound the search window even for a whole document without spaces.
            lo, hi = start, min(start + 512, len(clusters))
            while lo < hi:
                mid = (lo + hi + 1) // 2
                if _width(''.join(clusters[start:mid]), face, size) <= width:
                    lo = mid
                else:
                    hi = mid - 1
            if lo == start:
                raise ValueError('A single character cluster exceeds the available PDF width.')
            current = ''.join(clusters[start:lo])
            start = lo
            if start < len(clusters):
                result.append(current)
                current = ''
    if current:
        result.append(current.rstrip())
    return result or ['']


# Each tuple specifies accent, heading family and spacing. Body text is always Noto Sans.
DESIGNS = {
    'classic': ('ink', 'sans', 'standard'),
    'professional': ('navy', 'serif', 'standard'),
    'modern': ('teal', 'sans', 'comfortable'),
    'compact': ('ink', 'sans', 'compact'),
}
_ACCENTS = {'ink': '#18191c', 'navy': '#102748', 'teal': '#006c60'}
_HEADINGS = {'sans': 'CareerBold', 'serif': 'CareerSerif'}
_LEADING = {'compact': 13, 'standard': 15, 'comfortable': 17}
_SECTIONS = {
    'summary', 'professional summary', 'profile', 'objective', 'career objective', 'about me',
    'skills', 'technical skills', 'core competencies', 'experience', 'work experience',
    'professional experience', 'employment', 'employment history', 'career history',
    'education', 'projects', 'selected projects', 'certifications', 'achievements', 'awards',
    'languages', 'interests', 'publications', 'volunteer experience', 'references',
    'अनुभव', 'शिक्षा', 'कौशल', 'परियोजनाएँ',
}
_BULLET = re.compile(r'^\s*[-•●▪*]\s+')
_MARGIN = 51
_WIDTH = A4[0] - 2 * _MARGIN


@dataclass(frozen=True)
class _Line:
    face: str
    size: float
    kind: str
    gap: float = 0


def _layout(lines, style, heading, leading):
    """Classify only existing lines. Never add, recase or reorder document content."""
    compact = style == 'compact'
    body_size = 10 if compact else 11
    in_header = True
    section = ''
    for index, line in enumerate(lines):
        label = line.strip().rstrip(':').casefold()
        if not style:
            yield _Line('CareerSans', 10, 'plain')
        elif not line.strip():
            yield _Line('CareerSans', 10, 'blank')
        elif label in _SECTIONS:
            in_header = False
            section = label
            yield _Line(heading, 11 if compact else 14, 'section', leading * (0.8 if compact else 1.15))
        elif _BULLET.match(line):
            in_header = False
            yield _Line('CareerSans', body_size, 'bullet')
        elif index == 0 and len(line) <= 180:
            yield _Line(heading, 19 if compact else 29, 'name')
        elif in_header and index <= 2 and len(line) <= 120:
            if index == 1 and len(line) <= 60 and not re.search(r'[@|\d:/]', line):
                yield _Line('CareerBold' if style == 'modern' else 'CareerSans', 11 if compact else 14, 'title')
            else:
                yield _Line('CareerSans', 9.5 if compact else 10.5, 'contact', 2)
        else:
            in_header = False
            next_line = lines[index + 1] if index + 1 < len(lines) else ''
            if len(line) <= 130 and (_BULLET.match(next_line) or (
                    section in ('projects', 'selected projects') and index > 0 and
                    lines[index-1].strip().rstrip(':').casefold() == section)):
                yield _Line('CareerBold', body_size + .5, 'entry', leading * .65)
            else:
                yield _Line('CareerSans', body_size, 'body')


def _draw(canvas, text, y, line, style, accent, continuation):
    centered = style == 'professional' and line.kind in ('name', 'title', 'contact')
    inset = (_WIDTH - _width(text, line.face, line.size)) / 2 if centered else 0
    highlight = line.kind in ('section', 'title' if style == 'modern' else 'name')
    if line.kind == 'bullet' and continuation:
        inset = 10
    if line.kind == 'section' and style == 'compact':
        canvas.setFillColor(Color(*(.90 + c * .10 for c in accent.rgb())))
        canvas.rect(_MARGIN, y - 4, _WIDTH, line.size + 6, stroke=0, fill=1)
        inset = 5
    if line.kind == 'section' and style == 'professional':
        canvas.setLineWidth(.65)
        canvas.setStrokeColor(accent)
        canvas.line(_MARGIN, y - 4, _MARGIN + _WIDTH, y - 4)
    canvas.setFillColor(accent if highlight else HexColor('#121316') if style else HexColor('#000000'))
    obj = canvas.beginText(_MARGIN + inset, y)
    for font, value in _runs(text, line.face):
        obj.setFont(font, line.size)
        shaped, _ = bidiShapedText(value, direction=None, fontName=font, fontSize=line.size, shaping=True)
        obj.textOut(shaped)
    canvas.drawText(obj)


def _next_page(canvas):
    if canvas.getPageNumber() >= 30:
        raise ValueError('PDF export is limited to 30 pages. Remove excessive blank lines or shorten the resume.')
    canvas.showPage()


def _render(canvas, lines, style, heading, leading, accent):
    y = top = A4[1] - _MARGIN
    previous, space = '', 0
    layout = list(_layout(lines, style, heading, leading))
    for number, (text, line) in enumerate(zip(lines, layout)):
        if line.kind == 'blank':
            space = leading * .55
            continue
        gap = max(space, line.gap if previous != 'section' else 0)
        space = 0
        header_end = style == 'professional' and previous in ('name', 'title', 'contact') and line.kind == 'section'
        if header_end:
            gap += 8
        if style == 'modern' and line.kind == 'name':
            canvas.setFillColor(accent)
            canvas.rect(_MARGIN, y - 4, 55, 4, fill=1, stroke=0)
            y -= 12
        width = _WIDTH - (10 if line.kind in ('section', 'bullet') else 0)
        fragments = _wrap(text, width, line.face, line.size)
        advance = leading + line.size - 10
        # Hold space for the first content row after headings and job titles.
        reserve = 0
        if line.kind in ('section', 'entry'):
            reserve = advance * (len(fragments) - 1) + leading + 10
            if line.kind == 'section':
                following = number + 1
                while following < len(lines) and layout[following].kind == 'blank':
                    following += 1
                if following < len(lines) and layout[following].kind == 'entry':
                    entry = layout[following]
                    count = len(_wrap(lines[following], _WIDTH, entry.face, entry.size))
                    reserve += count * (leading + entry.size - 10) + leading
        for index, fragment in enumerate(fragments):
            offset = line.size if style else 0
            if y - gap - offset - (reserve if index == 0 else 0) < _MARGIN:
                _next_page(canvas)
                y = top
                gap = 0
            elif header_end and not index:
                canvas.setStrokeColor(accent)
                for delta in (3, 5):
                    canvas.setLineWidth(.8)
                    canvas.line(_MARGIN, y - delta, _MARGIN + _WIDTH, y - delta)
            y -= gap
            gap = 0
            _draw(canvas, fragment, y - offset, line, style, accent, bool(index))
            y -= advance
        if line.kind == 'name':
            y -= 4 if style == 'compact' else 11
        elif line.kind == 'section':
            y -= 6 if style == 'professional' else 4
        previous = line.kind


def create_pdf(text, pdf_style=None, pdf_options=None):
    """An omitted design retains the legacy plain export for existing API consumers."""
    style = pdf_style if pdf_style is not None else ('classic' if pdf_options else None)
    if style is not None and style not in DESIGNS:
        raise ValueError('Unknown résumé design.')
    accent, family, spacing = DESIGNS[style or 'classic']
    options = pdf_options or {}
    if options.keys() - {'accent', 'headingFont', 'spacing'}:
        raise ValueError('Unknown PDF appearance option.')
    try:
        color = HexColor(_ACCENTS[options.get('accent', accent)])
        heading = _HEADINGS[options.get('headingFont', family)]
        leading = _LEADING[options.get('spacing', spacing)]
    except KeyError as exc:
        raise ValueError('Unknown PDF appearance setting.') from exc
    normalized = text.replace('\r\n', '\n').replace('\r', '\n').replace('\t', '    ')
    lines = normalized.rstrip('\n ').split('\n')
    with _lock:
        _fonts()
        for line in lines:
            _runs(line)  # Fail before writing if any glyph/script is unsupported.
        buffer = BytesIO()
        canvas = Canvas(buffer, pagesize=A4, pageCompression=1)
        canvas.setTitle('Resume')
        canvas.setAuthor('')
        _render(canvas, lines, style, heading, leading, color)
        canvas.save()
        return buffer.getvalue()
