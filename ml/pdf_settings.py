"""Only reviewed exports accept these presentation options."""
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class PdfOptions(BaseModel):
    model_config = ConfigDict(extra='forbid')
    accent: Literal['ink', 'navy', 'teal'] = 'ink'
    headingFont: Literal['sans', 'serif'] = 'sans'
    spacing: Literal['compact', 'standard', 'comfortable'] = 'standard'


class PdfAppearance(BaseModel):
    model_config = ConfigDict(extra='forbid')
    exportFormat: Literal['pdf', 'docx'] = 'pdf'
    pdfStyle: Literal['classic', 'professional', 'modern', 'compact'] = 'classic'
    pdfOptions: PdfOptions = Field(default_factory=PdfOptions)

    def render_options(self):
        if self.model_fields_set.isdisjoint({'pdfStyle', 'pdfOptions'}):
            return {}  # Preserve the legacy layout for existing clients.
        return dict(pdf_style=self.pdfStyle, pdf_options=self.pdfOptions.model_dump(exclude_unset=True))
