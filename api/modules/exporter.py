# exporter.py

from docx import Document
from reportlab.pdfgen import canvas

def export_docx(text, filename):
    doc = Document()
    doc.add_paragraph(text)
    doc.save(filename)
    return filename

def export_pdf(text, filename):
    c = canvas.Canvas(filename)
    for i, line in enumerate(text.split("\n")):
        c.drawString(40, 800 - (i * 14), line)
    c.save()
    return filename
