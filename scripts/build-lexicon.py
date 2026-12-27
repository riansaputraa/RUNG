"""Rebuild the optional Indonesian lookup table without fetching data during npm builds."""
from collections import defaultdict
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
from urllib.request import urlopen
import json
import re

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'tmp/r16-sources'
ASSETS = ROOT / 'rung/dist/assets'
RAW = 'https://raw.githubusercontent.com/'
FILES = {
    'wn.zip': ('nltk/nltk_data/gh-pages/packages/corpora/wordnet.zip', 'cbda5ea6eef7f36a97a43d4a75f85e07fccbb4f23657d27b4ccbc93e2646ab59'),
    'ind.tab': ('omwn/omw-data/main/wns/msa/wn-data-ind.tab', 'aa4fffad11f83199a7a0ffe062aad65eb72216b47f3b2944b86cb806b4c1175a'),
    'msa-LICENSE': ('omwn/omw-data/main/wns/msa/LICENSE', 'd16fe95c087c732e06758795c95dabc2a18a9b141881005d85b051bf85d587b7'),
    'cmu.dict': ('cmusphinx/cmudict/master/cmudict.dict', '81917843c7f44ce2b094ac63873c2c7a4cf802040792c455ba3ca406891c3d22'),
    'ipa-LICENSE': ('cmusphinx/cmudict/master/LICENSE', 'bd4ce8e44170a5f9f481310ca85c51de3c4f851a65e679b40e603b143bd3542a')
}

def fetch(name):
    path = CACHE / name
    source, expected = FILES[name]
    data = path.read_bytes() if path.exists() else urlopen(RAW + source, timeout=60).read()
    if sha256(data).hexdigest() != expected:
        raise ValueError('Sumber berubah. Tinjau versi dan lisensinya sebelum mengimpor ' + name)
    if not path.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
    return data

def build():
    for name in FILES:
        fetch(name)
    indo = defaultdict(list)
    for line in fetch('ind.tab').decode().splitlines():
        if '\tind:lemma\t' in line:
            key, _, word = line.split('\t', 2)
            value = ' '.join(word.replace('_', ' ').split())
            if value and value not in indo[key]:
                indo[key].append(value)
    # In this sense both "make sense" and "add up" mean "be logical".
    indo['02619612-v'] = ['masuk akal']
    rows = []
    with ZipFile(CACHE / 'wn.zip') as wn:
        license_text = wn.read('wordnet/LICENSE').decode()
        for pos, suffix in zip('vnar', ['verb', 'noun', 'adj', 'adv']):
            for line in wn.read('wordnet/data.'+suffix).decode().splitlines():
                if not line or not line[0].isdigit():
                    continue
                record, gloss = line.split('|', 1)
                fields = record.split()
                key = fields[0] + '-' + pos
                if key not in indo:
                    continue
                # Use only lemma fields. Skip lexical IDs, pointers and example sentences.
                words = [re.sub(r'\((a|p|ip)\)$', '', w.replace('_', ' '))
                         for w in fields[4:4+2*int(fields[3], 16):2]]
                definition = gloss.split(';"')[0].split('; "')[0].strip()
                rows.append([key, words, indo[key], definition])
    with (ASSETS / 'wordnet-ind.json').open('w', encoding='utf8', newline='\n') as out:
        out.write('[\n' + ',\n'.join(json.dumps(row, ensure_ascii=False, separators=(',', ':')) for row in rows) + '\n]\n')
    notices = ['RUNG · WordNet 3.0 (Princeton University)', license_text,
               'Wordnet Bahasa · Indonesian subset', fetch('msa-LICENSE').decode(),
               'CMU Pronouncing Dictionary · RUNG broad IPA conversion', fetch('ipa-LICENSE').decode()]
    with (ASSETS / 'vocabulary-LICENSE.txt').open('w', encoding='utf8', newline='\n') as out:
        out.write('\n\n'.join('\n'.join(line.rstrip() for line in part.strip().splitlines()) for part in notices)+'\n')
    print(len(rows), 'makna,', len({en.casefold() for _, words, _, _ in rows for en in words}), 'bentuk Inggris')

if __name__ == '__main__':
    build()
