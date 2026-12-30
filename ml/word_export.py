"""Editable Word export of an already validated revision, entirely in memory."""
from io import BytesIO

from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Mm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

from ml.pdf_export import DESIGNS, _ACCENTS, _HEADINGS, _LEADING, _MARGIN, _layout

DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'


def _rule(paragraph, edge, color):
    borders = OxmlElement('w:pBdr')
    rule = OxmlElement('w:' + edge)
    for key, value in dict(val='single', sz='6', space='3', color=color).items():
        rule.set(qn('w:' + key), value)
    borders.append(rule)
    paragraph._p.get_or_add_pPr().insert_element_before(borders, 'w:spacing', 'w:jc')


def create_docx(text, pdf_style='classic', pdf_options=None):
    accent, font, spacing = DESIGNS[pdf_style]
    options = pdf_options or {}
    color = _ACCENTS[options.get('accent', accent)][1:]
    family = options.get('headingFont', font)
    leading = _LEADING[options.get('spacing', spacing)]
    lines = text.replace('\r\n', '\n').replace('\r', '\n').rstrip().split('\n')
    if len(lines) > 2000:
        raise ValueError('Too many lines for Word export. Shorten the résumé or remove excess blank lines.')
    doc = Document()
    doc.core_properties.author = doc.core_properties.last_modified_by = ''
    doc.core_properties.comments = ''
    section = doc.sections[0]
    section.page_width, section.page_height = Mm(210), Mm(297)
    section.top_margin = section.bottom_margin = section.left_margin = section.right_margin = Pt(_MARGIN)
    gap = 0
    for value, line in zip(lines, _layout(lines, pdf_style, _HEADINGS[family], leading)):
        kind = line.kind
        if kind == 'blank':
            gap = leading * .55
            continue
        heading = kind in ('name', 'section')
        style = 'Heading 1' if kind == 'section' else 'Normal'
        paragraph = doc.add_paragraph(style=style)
        fmt = paragraph.paragraph_format
        fmt.keep_with_next = heading or kind == 'entry'
        fmt.space_before = Pt(max(gap, line.gap))
        gap = 0
        fmt.space_after = Pt(5 if heading else 0)
        fmt.line_spacing = leading / 13
        if pdf_style == 'professional':
            if kind in ('name', 'title', 'contact'):
                paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            if kind == 'section':
                _rule(paragraph, 'bottom', color)
        elif pdf_style == 'modern' and kind == 'name':
            _rule(paragraph, 'top', color)
        elif pdf_style == 'compact' and kind == 'section':
            shading = OxmlElement('w:shd')
            shading.set(qn('w:fill'), 'E9EDF1')
            paragraph._p.get_or_add_pPr().insert_element_before(shading, 'w:spacing')
        if kind == 'bullet':
            fmt.left_indent, fmt.first_line_indent = Pt(10), Pt(-10)
        run = paragraph.add_run(value)
        run.font.name = 'Georgia' if heading and family == 'serif' else 'Calibri'
        run.font.size = Pt(line.size)
        run.font.bold = heading or kind == 'entry' or (kind == 'title' and pdf_style == 'modern')
        highlight = heading or (kind == 'title' and pdf_style == 'modern')
        run.font.color.rgb = RGBColor.from_string(color if highlight else '18191C')
    buffer = BytesIO()
    doc.save(buffer)
    return buffer.getvalue()
