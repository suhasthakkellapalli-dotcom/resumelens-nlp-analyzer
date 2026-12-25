# Learning ResumeLens

## First walkthrough

1. Try the sample, inspect Docker and AWS, then add Docker to the résumé and compare again.
2. Open public/app.js and trace the handler. app.py extracts text, tokenizes it and computes cosine similarity between two TF-IDF vectors. Separately it checks required skills against the résumé.
3. Follow the data. Each request creates two word counters and a skills set in memory. No database, accounts or saved analysis history.
4. Read test.cjs and change a sample input. Predict the result before running it.

## One-minute pitch

I built ResumeLens to help users compare a résumé with a job description using word overlap and a curated skills list. Python Flask handles uploads. pypdf reads PDFs and python-docx reads Word paragraphs. Counter stores term frequencies. app.py extracts text, tokenizes it and computes cosine similarity between two TF-IDF vectors. Separately it checks required skills against the résumé. A simple word split loses C++ punctuation. A regular expression preserves suffixes and dotted terms. For a quick demo, here is what I would do. Try the sample, inspect Docker and AWS, then add Docker to the résumé and compare again. I used browser automation to check the main workflow and a narrow screen. Two documents provide limited context. Scanned PDFs, Word tables and synonyms may be missed. Use trusted documents only. I would test against a labeled dataset.

## Interview practice

### 1. What problem does it solve?

Compare a résumé with a job description using word overlap and a curated skills list.

### 2. Who would use it?

Try the sample, inspect Docker and AWS, then add Docker to the résumé and compare again.

### 3. What technologies did you choose?

Python Flask handles uploads. pypdf reads PDFs and python-docx reads Word paragraphs. Counter stores term frequencies.

### 4. Where do you start reading?

Start with public/index.html and locate the control for the demo. Find its event handler in public/app.js.

### 5. How does data move?

app.py extracts text, tokenizes it and computes cosine similarity between two TF-IDF vectors. Separately it checks required skills against the résumé.

### 6. What gets stored?

Each request creates two word counters and a skills set in memory. No database, accounts or saved analysis history.

### 7. How does the UI communicate?

POST /api/compare accepts multipart job and cv or file. A file overrides cv. Returns score, shared and missing. Invalid documents return 400 or 413.

### 8. What was a tricky part?

A simple word split loses C++ punctuation. A regular expression preserves suffixes and dotted terms.

### 9. What is TF-IDF?

Term frequency counts occurrences. Inverse document frequency gives less weight to words common across documents.

### 10. Why cosine?

It divides the dot product by both vector lengths so merely doubling every count does not change similarity.

### 11. What happens to empty text?

The API rejects it before division to avoid a zero norm.

### 12. How would you reproduce the demo?

Try the sample, inspect Docker and AWS, then add Docker to the résumé and compare again.

### 13. How do you test the interface?

Run node test.cjs. Playwright starts the app, drives Edge, checks for uncaught page errors and checks horizontal overflow at 390 pixels.

### 14. What is a limitation?

Two documents provide limited context. Scanned PDFs, Word tables and synonyms may be missed. Use trusted documents only.

### 15. What would you build next?

I would test against a labeled dataset.


## Release walkthrough

Check the extracted text before interpreting a score. The comparison response includes preview (the first 1,500 characters) and character count. Word extraction includes table cells and paragraphs.
