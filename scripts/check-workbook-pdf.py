"""Check the two PDFs created with npm run test:workbook -- --pdf (PyMuPDF)."""
from pathlib import Path
import json
import unicodedata
import fitz

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / 'rung/dist/chapter-data.js').read_text(encoding='utf8')
chapters = json.loads(source.split('const chapterData = ', 1)[1].strip().rstrip(';'))
# The first 50 chapters have stable links. Check each level's core then its extension.
order = [n for level in range(5) for n in [
    *range(1+level*10, 11+level*10), *range(51+level*30, 81+level*30)]]

def normalize(s):
    return ''.join(unicodedata.normalize('NFKC', s).split()).lower()

def terms(number):
    title, *groups = chapters[number-1]
    yield from [f'CHAPTER {number:02d}', *title, 'Verb', 'Noun', 'Adjective', 'Adverb']
    for group in groups:
        for meaning, *forms in group:
            yield meaning
            for word, ipa in forms:
                yield word
                yield '/'+ipa+'/'

for mode in ['warna', 'hitam-putih']:
    path = ROOT / 'output/pdf' / f'RUNG-Vocabulary-{len(order)}-bab-{mode}.pdf'
    with fitz.open(path) as doc:
        assert len(doc) == len(chapters) == len(order)
        checked = 0
        for number, page in zip(order, doc):
            rect = page.rect
            assert abs(rect.width-842) < 1 and abs(rect.height-595) < 1, (number, rect)
            text = normalize(page.get_text())
            for term in terms(number):
                assert normalize(term) in text, (number, term)
                checked += 1
            for word in page.get_text('words'):
                assert rect.contains(fitz.Rect(word[:4])), (number, word)
        print(path.name, len(doc), 'halaman A4,', checked, 'pemeriksaan teks')
