"""Resume text extraction from PDF / DOCX."""
import io
from pypdf import PdfReader
from docx import Document


def extract_text(filename: str, file_bytes: bytes) -> tuple[str, str]:
    """Returns (text, file_type)."""
    name = filename.lower()
    if name.endswith(".pdf"):
        text = _extract_pdf(file_bytes)
        return text, "pdf"
    if name.endswith(".docx"):
        text = _extract_docx(file_bytes)
        return text, "docx"
    raise ValueError("Unsupported file type. Use PDF or DOCX.")


def _extract_pdf(data: bytes) -> str:
    reader = PdfReader(io.BytesIO(data))
    parts = []
    for page in reader.pages:
        try:
            parts.append(page.extract_text() or "")
        except Exception:
            continue
    return "\n".join(parts).strip()


def _extract_docx(data: bytes) -> str:
    doc = Document(io.BytesIO(data))
    parts = [p.text for p in doc.paragraphs if p.text]
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text:
                    parts.append(cell.text)
    return "\n".join(parts).strip()
