"""Prepare lexical anchors and aligned text for offline phrase verification."""

import json
import re
import shutil
import sys
import zipfile
from collections import Counter, defaultdict
from hashlib import file_digest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'tmp/lex2'
ASSETS = ROOT / 'rung/dist/assets'
P = {'Noun': 'n', 'Verb': 'v', 'Adjective': 'a', 'Adverb': 'r'}
HASHES = {
    'wm': '872417725c8d7b47aa42eaf9609497d92741b614fd4c4a2c2957f974935bd32d',
    'wikim': '2e711230d2298ce06a1117b4c7ab566eb675dea25756d97e19cec504c784b983',
    'paraall': 'c73aac4dd5b087333db3f75b6ae82b4976fefa95ffae1a713d124943f9c15644',
}


def panlex():
    # Keep the source order for ties. This wider list only identifies words
    # to check in aligned text. It never supplies a published translation.
    def records(filename, lang):
        with (ROOT / 'tmp/lex' / filename).open('rb') as data:
            next(data)
            for line in data:
                row = line.rstrip(b'\n').split(b'\t')
                if len(row) == 6 and row[-1] == lang:
                    yield row[4], row[2]

    meanings = defaultdict(list)
    for key, word in records('pan-ind.tsv', b'ind-000'):
        meanings[key].append(word.decode())
    pairs = defaultdict(Counter)
    for key, word in records('eng.full', b'eng-000'):
        if key in meanings:
            pairs[word.decode()].update(meanings[key])
    return pairs


def prepare():
    def load(name):
        return json.loads((ASSETS / name).read_text('utf8'))

    d = load('dictionary.json')
    pos = defaultdict(set)
    trans = defaultdict(set)

    def add(en, idn, kind=''):
        en = en.lower()
        if not re.fullmatch('[a-z]{2,25}', en):
            return
        if kind in ('a', 'n', 'r', 'v'):
            pos[en].add(kind)
        for word in idn:
            word = word.lower()
            if re.fullmatch('[a-z]{2,28}', word):
                trans[en].add(word)

    for code, words, ind, _ in load('wordnet-ind.json'):
        for en in words:
            add(en, ind, code[-1])
    for en, kind, ind, _, _ in d['entries']:
        add(en, ind, P.get(kind))
    for key in d['levels']:
        en, kind = key.split('|')
        add(en, [], P.get(kind))
    # PanLex only supplies candidate anchors here. An anchor alone cannot add a phrase.
    for en, votes in panlex().items():
        if en.islower():
            add(en, [w for w, _ in votes.most_common(16)])
    # Keep dictionary and corpus outputs independent.
    for en in list(trans):
        for word in list(trans[en]):
            if len(word) > 5 and word.startswith(('meng', 'meny', 'men', 'mem', 'me', 'ber')):
                for prefix in ('meng', 'meny', 'men', 'mem', 'me', 'ber'):
                    if word.startswith(prefix) and len(word) - len(prefix) >= 3:
                        root = word[len(prefix) :]
                        for alt in (
                            '',
                            {'meny': 's', 'men': 't', 'mem': 'p', 'meng': 'k'}.get(prefix, ''),
                        ):
                            if alt + root in trans[en]:
                                trans[en].add('di' + alt + root)
    forms = defaultdict(set)
    for kind, table in d['forms'].items():
        for lemma, values in table.items():
            if kind in P:
                pos[lemma].add(P[kind])
            for v in values:
                if not re.fullmatch('[a-z]+', v) or lemma == v or not trans[lemma]:
                    continue
                forms[v].add((lemma, P[kind]))
                if kind == 'Verb' and v.endswith(('ing', 'ed')):
                    pos[v].add('a' if v.endswith('ed') else 'n')
    lookup = {k: set(v) for k, v in trans.items()}
    for v, variants in forms.items():
        for lemma, kind in variants:
            lookup.setdefault(v, set()).update(trans[lemma])
    for table in [
        'di in at on',
        'ke to',
        'dan and',
        'atau or',
        'dari of from',
        'dengan with',
        'untuk for',
        'yang which',
        'pada at',
        'dalam inside in',
        'terhadap against',
        'antara between',
        'oleh by',
        'tanpa without',
    ]:
        word, *terms = table.split()
        for term in terms:
            lookup.setdefault(term, set()).add(word)
    with (CACHE / 'anchors.tsv').open('w', encoding='ascii', newline='\n') as out:
        for word, ids in sorted(lookup.items()):
            if ids:
                out.write(word + '\t' + ' '.join(sorted(ids)) + '\n')
    (CACHE / 'lexical.json').write_text(
        json.dumps(
            {
                'pos': {k: ''.join(sorted(t)) for k, t in pos.items()},
                'forms': {k: sorted(v) for k, v in forms.items()},
            }
        ),
        'utf8',
    )
    print(len(lookup), 'anchors', len(forms), 'variants')


def unpack(name):
    with (CACHE / (name + '.zip')).open('rb') as f:
        if file_digest(f, 'sha256').hexdigest() != HASHES[name]:
            raise ValueError('Periksa versi korpus ' + name)
    with zipfile.ZipFile(CACHE / (name + '.zip')) as archive:
        for code in ['en', 'id']:
            (entry,) = [s for s in archive.namelist() if s.endswith('.' + code)]
            with archive.open(entry) as part, (CACHE / (name + '.' + code)).open('wb') as dest:
                shutil.copyfileobj(part, dest, length=1 << 20)
            print(name, entry, flush=True)


if __name__ == '__main__':
    CACHE.mkdir(parents=True, exist_ok=True)
    for arg in sys.argv[1:]:
        if arg == 'anchors':
            prepare()
        else:
            unpack(arg)
