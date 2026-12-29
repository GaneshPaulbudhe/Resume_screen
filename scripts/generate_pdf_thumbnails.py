"""Rebuild the gallery from a single fictional document using pypdfium2 and Pillow."""
from pathlib import Path
import sys

import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from ml.pdf_export import DESIGNS, create_pdf

SAMPLE = """Maya Rao
Data Analyst
Pune, India  ·  maya.rao@example.com  ·  maya.example.com

Profile
Data analyst with four years of experience turning transit and operations data into weekly reports for planning teams.

Experience
Data Analyst, Example Transit    2023–2025
• Supported SQL reporting for 4 internal teams.
• Checked weekly ridership data for duplicate records.
• Built a Power BI dashboard to compare demand across 18 routes.

Junior Analyst, Example Logistics    2021–2023
• Automated weekly Excel reports with Python.
• Reconciled shipment records across three warehouses.

Projects
Route performance dashboard
Combined trip logs and service schedules to identify recurring delays by route and time of day.

Skills
SQL, Python, Excel, Power BI, PostgreSQL, data visualization

Education
B.Sc. in Statistics, Example College, Pune    2021"""


def main():
    folder = ROOT / "public" / "templates"
    folder.mkdir(exist_ok=True)
    for style in DESIGNS:
        with pdfium.PdfDocument(create_pdf(SAMPLE, pdf_style=style)) as document:
            if len(document) != 1:
                raise ValueError(f"{style} gallery sample exceeds one page")
            page = document[0]
            bitmap = page.render(scale=360 / page.get_width())
            bitmap.to_pil().save(folder / f"{style}.png", optimize=True)
            bitmap.close()


if __name__ == "__main__":
    main()
