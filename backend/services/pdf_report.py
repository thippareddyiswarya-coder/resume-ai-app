"""Generate an ATS Report PDF using reportlab."""
import io
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor, black
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak,
)


def build_ats_pdf(*, candidate_name: str, filename: str, analysis: dict) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf, pagesize=LETTER,
        leftMargin=0.7 * inch, rightMargin=0.7 * inch,
        topMargin=0.7 * inch, bottomMargin=0.7 * inch,
    )
    styles = getSampleStyleSheet()
    h1 = ParagraphStyle("h1", parent=styles["Heading1"],
                        fontName="Helvetica-Bold", fontSize=22, textColor=black, spaceAfter=4)
    overline = ParagraphStyle("ol", parent=styles["Normal"],
                              fontName="Courier", fontSize=8, textColor=HexColor("#52525B"),
                              spaceAfter=12)
    h2 = ParagraphStyle("h2", parent=styles["Heading2"],
                        fontName="Helvetica-Bold", fontSize=14, textColor=black,
                        spaceBefore=18, spaceAfter=8)
    body = ParagraphStyle("body", parent=styles["BodyText"],
                          fontName="Helvetica", fontSize=10, leading=14)
    score_style = ParagraphStyle("score", fontName="Courier-Bold", fontSize=72,
                                 textColor=black, leading=78)

    story = []
    story.append(Paragraph("ATS RESUME REPORT", h1))
    story.append(Paragraph(f"CANDIDATE — {candidate_name.upper()} · FILE — {filename}", overline))

    score = int(analysis.get("ats_score", 0))
    story.append(Paragraph(f"{score:03d}/100", score_style))
    story.append(Paragraph("Overall ATS Compatibility Score", body))

    breakdown = analysis.get("score_breakdown") or {}
    if breakdown:
        story.append(Paragraph("Score Breakdown", h2))
        rows = [["Category", "Score"]] + [[k.title(), f"{v}/100"] for k, v in breakdown.items()]
        t = Table(rows, colWidths=[3 * inch, 1.5 * inch])
        t.setStyle(TableStyle([
            ("FONT", (0, 0), (-1, -1), "Helvetica", 10),
            ("FONT", (0, 0), (-1, 0), "Helvetica-Bold", 10),
            ("BACKGROUND", (0, 0), (-1, 0), HexColor("#F4F4F5")),
            ("BOX", (0, 0), (-1, -1), 1, black),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, HexColor("#E4E4E7")),
            ("ALIGN", (1, 0), (1, -1), "RIGHT"),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(t)

    summary = analysis.get("summary")
    if summary:
        story.append(Paragraph("Executive Summary", h2))
        story.append(Paragraph(summary, body))

    for title, key in [("Strengths", "strengths"), ("Weaknesses", "weaknesses"),
                       ("AI Suggestions", "suggestions"), ("Extracted Skills", "extracted_skills")]:
        items = analysis.get(key) or []
        if not items:
            continue
        story.append(Paragraph(title, h2))
        if key == "extracted_skills":
            story.append(Paragraph(", ".join(items), body))
        else:
            for item in items:
                story.append(Paragraph(f"• {item}", body))

    doc.build(story)
    return buf.getvalue()
