# Book integration progress (options + gambling modules)

Books (text extracted to /tmp/books; regenerate with pandoc/pdftotext + tesseract OCR of images):
- Cohen, The Bible of Options Strategies (2005) -> /tmp/books/cohen_ocr.txt (EPUB html in /tmp/books/cohen_x, images OCR'd inline)
- Overby, The Options Playbook 2nd ed (2009) -> /tmp/books/overby.txt
- Passarelli, Trading Option Greeks (2012) -> /tmp/books/passarelli_ocr.txt
- Bollman, Mathematics of the Big Four Casino Table Games (2021) -> /tmp/books/bollman.txt
- Dittmar, Practical Poker Math (2008) -> /tmp/books/dittmar_clean.txt

Rules: paraphrase (no verbatim passages), cover every point, use book example numbers in exercises, engine computes all answers.

Plan:
A. engine: src/engines/optstruct (catalog legs, symbolic piecewise analysis, BSM instances, question generators)
B. Cohen + Overby notes per structure -> src/data/books/options/strategies*.ts
C. Passarelli lessons -> src/data/books/options/greeks*.ts
D. Bollman lessons + casino engines -> src/engines/gamble, src/data/books/gambling/bollman*.ts
E. Dittmar lessons + poker engine -> src/data/books/gambling/dittmar*.ts
F. UI: Options module + Gambling module (lesson reader, exercise runner with solution / rationale / Ask AI)

Status: (update as you go)
- B (Cohen notes): done 1.1–1.4, ch2 intro + 2.1–2.13, ch3 intro + 3.1–3.8, ch4 intro + 4.1–4.6 (files src/data/books/options/cohen*.ts). Next: 4.7 (line 6791 of cohen_ocr.txt) onward. Condenser: /tmp/cond2.py file a b (drops OCR greek charts & boilerplate repeated >12x).
