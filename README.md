# ResumeLens · Find the skill gaps

Compare a résumé with a job description using word overlap and a curated skills list.

## Try this feature

Check the extracted text before interpreting a score. The comparison response includes preview (the first 1,500 characters) and character count. Word extraction includes table cells and paragraphs.

## Quick demonstration

Try the sample, inspect Docker and AWS, then add Docker to the résumé and compare again.

![Example session](preview.png)

## Run locally

Open PowerShell in this folder. Use Python 3.13. No environment variables required.

```powershell
python -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python app.py
```

Open http://127.0.0.1:4312 and stop the process with Ctrl+C. Keep this learning application local.

## Architecture and features

Python Flask handles uploads. pypdf reads PDFs and python-docx reads Word paragraphs. Counter stores term frequencies.

app.py extracts text, tokenizes it and computes cosine similarity between two TF-IDF vectors. Separately it checks required skills against the résumé.

- public/index.html defines controls and labels.
- public/style.css handles responsive cards and narrow screens.
- public/app.js handles user events, results and failures.
- test.cjs drives the browser and regenerates preview.png from example data.

### Data model

Each request creates two word counters and a skills set in memory. No database, accounts or saved analysis history.

### API

POST /api/compare accepts multipart job and cv or file. A file overrides cv. Returns score, shared and missing. Invalid documents return 400 or 413.

### Engineering decisions

A simple word split loses C++ punctuation. A regular expression preserves suffixes and dotted terms.

## Tests

Install Node 24 and Microsoft Edge. Stop the app first. Use the same terminal and runtime environment as above.

```powershell
npm install --no-save --package-lock=false playwright-core@1.66.1
node test.cjs
```

## Limitations and next steps

Two documents provide limited context. Scanned PDFs, Word tables and synonyms may be missed. Use trusted documents only. A labeled dataset would help quantify matching quality.

See [interview guide](INTERVIEW.md).
