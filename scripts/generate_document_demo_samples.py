#!/usr/bin/env python3
"""Create fictional PDF attachments for the document-verification demo."""

import argparse
from pathlib import Path
import tempfile


SAMPLES = {
    "demo-id-original.pdf": (
        "SYNTHETIC DEMO - ID ORIGINAL",
        "NOT A REAL PERSON OR ID",
        "Applicant: Demo Borrower",
        "Reference: DEMO-ID-001",
    ),
    "demo-id-replacement.pdf": (
        "SYNTHETIC DEMO - ID REPLACEMENT",
        "NOT A REAL PERSON OR ID",
        "Applicant: Demo Borrower",
        "Reference: DEMO-ID-002",
    ),
    "demo-feasibility.pdf": (
        "SYNTHETIC DEMO - FEASIBILITY STUDY",
        "FICTIONAL TEST DATA ONLY",
        "Project: Example Grain Mill",
        "Applicant: Demo Borrower",
    ),
    "demo-financials.pdf": (
        "SYNTHETIC DEMO - FINANCIAL PROJECTIONS",
        "FICTIONAL TEST DATA ONLY",
        "Period: Demo Year 1",
        "Projected revenue: ETB 100,000",
    ),
    "demo-collateral.pdf": (
        "SYNTHETIC DEMO - COLLATERAL SUMMARY",
        "FICTIONAL TEST DATA ONLY",
        "Asset reference: DEMO-ASSET-001",
        "No real property or title information.",
    ),
    "demo-esia.pdf": (
        "SYNTHETIC DEMO - ESIA SUMMARY",
        "FICTIONAL TEST DATA ONLY",
        "Project: Example Grain Mill",
        "No real site or environmental data.",
    ),
}


def _escape_pdf_text(value: str) -> str:
    return value.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def _make_pdf(lines: tuple[str, ...]) -> bytes:
    commands = [
        "BT",
        "/F1 20 Tf",
        "50 742 Td",
        f"({_escape_pdf_text(lines[0])}) Tj",
        "/F1 12 Tf",
    ]
    for line in lines[1:]:
        commands.extend(("0 -30 Td", f"({_escape_pdf_text(line)}) Tj"))
    commands.append("ET")
    stream = ("\n".join(commands) + "\n").encode("ascii")

    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
        b"/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
        b"<< /Length " + str(len(stream)).encode("ascii") + b" >>\nstream\n"
        + stream + b"endstream",
    ]

    pdf = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for number, obj in enumerate(objects, start=1):
        offsets.append(len(pdf))
        pdf.extend(f"{number} 0 obj\n".encode("ascii"))
        pdf.extend(obj)
        pdf.extend(b"\nendobj\n")

    xref_offset = len(pdf)
    pdf.extend(f"xref\n0 {len(objects) + 1}\n".encode("ascii"))
    pdf.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        pdf.extend(f"{offset:010d} 00000 n \n".encode("ascii"))
    pdf.extend(
        f"trailer\n<< /Size {len(objects) + 1} /Root 1 0 R >>\n"
        f"startxref\n{xref_offset}\n%%EOF\n".encode("ascii")
    )
    return bytes(pdf)


def main() -> None:
    default_dir = Path(tempfile.gettempdir()) / "zulu-fund-document-demo"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output-dir", type=Path, default=default_dir)
    output_dir = parser.parse_args().output_dir
    output_dir.mkdir(parents=True, exist_ok=True)

    for name, lines in SAMPLES.items():
        (output_dir / name).write_bytes(_make_pdf(lines))
    print(f"Wrote {len(SAMPLES)} synthetic PDFs to {output_dir}")


if __name__ == "__main__":
    main()
