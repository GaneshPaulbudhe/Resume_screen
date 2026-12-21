"""Render the committed fictional example with the actual CPU workflow."""

from html import escape
from pathlib import Path
from shutil import copyfile
from string import Template
import sys

from ml.careerlens_engine import CareerLensEngine
from ml.pdf_export import create_pdf
from ml.rewrite_workflow import EDIT_DEMO, apply_edits


def build_site(output: Path) -> None:
    sample = EDIT_DEMO
    engine = CareerLensEngine()
    before = engine.analyze_resume_jd_pair(sample["resume"], sample["jd"])
    edit, = before["optimization"]["proposals"]
    rejected = before["optimization"]["rejectedEdit"]
    if not edit["validation"]["valid"] or rejected["validation"]["valid"]:
        raise ValueError("The fixture no longer demonstrates an accepted and rejected edit.")
    revision = apply_edits(sample["resume"], [edit["id"]])["resume"]
    after = engine.analyze_resume_jd_pair(revision, sample["jd"])
    if edit["proposed"] not in revision or rejected["proposed"] in revision:
        raise ValueError("The exported text does not match the verified edit.")

    requirements = {
        item["requirement"]: item for item in before["detailed_results"]["requirements"]["items"]
    }
    sql = requirements["SQL"]
    leadership = requirements["Team leadership"]
    if sql["status"] != "applied_evidence" or leadership["status"] != "not_evidenced":
        raise ValueError("The fixture no longer demonstrates the expected qualification evidence.")

    values = {
        "resume": sample["resume"],
        "job": sample["jd"],
        "sql_requirement": sql["job_quote"],
        "sql_evidence": "\n".join(sql["applied_evidence"]),
        "leadership_requirement": leadership["job_quote"],
        "original": edit["original"],
        "approved": edit["proposed"],
        "rejected": rejected["proposed"],
        "rejection_reason": rejected["reason"],
        "before_score": before["analysis"]["atsScore"],
        "after_score": after["analysis"]["atsScore"],
        "revision": revision,
    }
    here = Path(__file__).parent
    template = Template((here / "index.html").read_text(encoding="utf-8"))
    output.mkdir(parents=True, exist_ok=True)
    page = template.substitute({key: escape(str(value)) for key, value in values.items()})
    (output / "index.html").write_text(page, encoding="utf-8")
    copyfile(here / "styles.css", output / "styles.css")
    (output / "careerlens-demo.pdf").write_bytes(create_pdf(revision))


if __name__ == "__main__":
    build_site(Path(sys.argv[1]))
