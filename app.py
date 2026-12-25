import re
from collections import Counter
from math import log, sqrt
from zipfile import ZipFile

from docx import Document
from flask import Flask, request
from pypdf import PdfReader

app = Flask(__name__, static_folder="public", static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 3_200_000
SKILLS = set("python flask fastapi java spring sql mysql postgres react javascript typescript node.js docker aws azure git mongodb linux pandas html css c++ c# kubernetes excel rust go redis".split())


@app.get("/")
def index():
    return app.send_static_file("index.html")


@app.errorhandler(413)
def too_large(error):
    return {"error": "Use a smaller file (3 MB maximum)."}, 413


def extract(upload):
    if upload.filename.lower().endswith(".pdf"):
        pdf = PdfReader(upload.stream)
        if pdf.is_encrypted or len(pdf.pages) > 10:
            raise ValueError
        return " ".join(page.extract_text() or "" for page in pdf.pages)
    if upload.filename.lower().endswith(".docx"):
        with ZipFile(upload.stream) as archive:
            if sum(item.file_size for item in archive.infolist()) > 15_000_000:
                raise ValueError
        upload.stream.seek(0)
        document = Document(upload.stream)
        chunks = [p.text for p in document.paragraphs]
        chunks.extend(cell.text for table in document.tables for row in table.rows for cell in row.cells)
        return " ".join(chunks)
    raise ValueError


def words(text):
    return Counter(re.findall(r"[a-z0-9]+(?:\.[a-z0-9]+)*(?:\+\+|#)?", text.lower()))


def similarity(a, b):
    # Smoothed inverse document frequency for a corpus of two.
    weights = {k: 1 + log(3 / (1 + int(k in a) + int(k in b))) for k in a.keys() | b.keys()}
    def norm(v):
        return sqrt(sum((v[k] * weights[k]) ** 2 for k in v))
    dot = sum(a[k] * b[k] * weights[k] ** 2 for k in a.keys() & b.keys())
    return round(100 * dot / (norm(a) * norm(b)), 1)


@app.post("/api/compare")
def compare():
    cv, job = request.form.get("cv", ""), request.form.get("job", "")
    upload = request.files.get("file")
    if upload:
        try:
            cv = extract(upload)
        except Exception:
            return {"error": "Use a readable DOCX or unlocked PDF of up to ten pages."}, 400
    a, b = words(cv), words(job)
    if not a or not b or max(len(cv), len(job)) > 50000:
        return {"error": "Include readable English text in both fields (up to 50,000 characters each)."}, 400
    required = SKILLS.intersection(b)
    return {"preview": cv[:1500], "characters": len(cv), "score": similarity(a, b), "shared": sorted(required.intersection(a)),
            "missing": sorted(required.difference(a))}


if __name__ == "__main__":
    app.run(port=4312)
