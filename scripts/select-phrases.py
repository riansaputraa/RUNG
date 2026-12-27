"""Filter and rank English-Indonesian collocations using parallel-corpus evidence."""

import json
import sys
from collections import Counter
from contextlib import ExitStack
from pathlib import Path
from tempfile import TemporaryDirectory
from zlib import crc32

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'tmp/lex2'
lex = json.loads((CACHE / 'lexical.json').read_text('utf8'))
base = json.loads((CACHE / 'base.json').read_text('utf8'))
anchors = {}
for line in (CACHE / 'anchors.tsv').read_text('ascii').splitlines():
    word, values = line.split('\t')
    anchors[word] = set(values.split())
# Unfinished fragments, metadata and named-entity artifacts.
NOISE = set(
    """
able according actually affiliate after ago almost along already always amazon america among
android another anyone anything apk apparently apple approximately around asian australia
available away bali became becoming before beside betting billion called casino certain china
chinese chrome common cookie cookies currently dealer depending dollars download during e ebay
eight eighty eleven else email english enough entire euro europe every everybody everyone
everything everywhere extremely facebook fifteen fifth fifty first following former forty
fourth g gamble gambling gmail google here however html http https hundred hundreds including
india indonesia instagram jackpot jakarta japan japanese java kindly known later little login
longer main malaysia many maybe microsoft million millions much must myself named near nearly
netflix never newer newest next nine no nobody nothing now nude often oldest only others
particular password paypal pdf per personally pinterest playstation please poker porn previous
probably provided pussy quite really recently respectively said same second separate seven
several sexy simply singapore six sixty slot somebody someone something sometime somewhere soon
still such telegram ten thai themselves thing things third thirty thousand thousands throughout
togel too twelve twenty twitter typically uk unable united us used usually very viagra vietnam
well whatever whatsapp when windows within www xxx yahoo year years yourself youtube
""".split()
)
IND_BAD = set(
    """
ada adalah agar akan anda antara apakah atas atau awal bagi bahwa banyak baru bawah begitu
berada berikut berupa bisa bukan china cina dahulu dalam dan dapat dari dengan di dia disebut
download dulu gratis harga harus hingga ia indonesia inggris ingin ini itu jadi jakarta jika
judi juga kami kamu karena ke kemudian kepada ketika kita lagi lainnya lalu lebih mana mari
masing melalui memiliki mempunyai mengandung menjadi mereka merupakan namun oleh online
orangnya pada para perlu pernah porno pun saat saja salah sampai sana sangat satu saya sebagai
sebagaimana sebanyak sebelum sebuah secara sedang sedangkan sejak sekitar selanjutnya semua
sendiri seorang seperti sering serta setiap sini situs suatu sudah telah tengah tentang terbaik
termasuk tersebut terus tetap tetapi tidak togel unduh untuk utama yaitu yakni yang
""".split()
)
BRIDGE = {
    'a': {''},
    'an': {''},
    'the': {''},
    'of': {'', 'dari'},
    'and': {'dan'},
    'or': {'atau'},
    'for': {'untuk', 'bagi'},
    'from': {'dari'},
    'in': {'di', 'dalam', 'pada'},
    'at': {'di', 'pada'},
    'with': {'dengan'},
    'on': {'di', 'pada'},
    'without': {'tanpa'},
    'to': {'ke', 'untuk'},
    'by': {'oleh', 'dengan'},
    'between': {'antara'},
    'about': {'tentang'},
    'against': {'terhadap'},
    'as': {'sebagai'},
    'through': {'melalui'},
}
joins = set(BRIDGE) | {'into', 'under', 'over'}
links = set.union(*BRIDGE.values()) | {'yang', 'secara'}
pos = lex['pos']
forms = lex['forms']


def lemma(w):
    options = forms.get(w, [])
    if options and w not in (
        'news',
        'means',
        'species',
        'series',
        'physics',
        'business',
        'politics',
        'economics',
        'data',
        'goods',
        'building',
        'training',
        'media',
    ):
        return min(options)[0]
    return w


def can(w, tag):
    return tag in pos.get(w, '') or any(p == tag for _, p in forms.get(w, ()))


def fingerprint(en):
    return ' '.join(
        lemma(t) for t in en.lower().replace('-', ' ').split() if t not in ('the', 'a', 'an')
    )


existing = set(base['words'] + base['forms'])
families = {fingerprint(e) for e in existing}


def has(e, i):
    return i in anchors.get(e, ())


def match(en, ind):
    if en == ind or en in existing or len(en) < 6 or len(ind) < 5:
        return
    e = en.split()
    i = ind.split()
    x, z = e[0], e[-1]
    y, t = i[0], i[-1]
    if any(w in NOISE or len(w) < 3 for w in e if w not in joins) or any(
        w in IND_BAD or len(w) < 3 for w in (y, t)
    ):
        return
    if x == z or y == t or (x == y and z == t) or (x == t and z == y):
        return
    if x in joins or z in joins:
        return
    if x in forms and any(p == 'v' for _, p in forms[x]) and not can(x, 'a') and not can(x, 'n'):
        return
    if len(e) == 2:
        if len(i) == 3 and i[1] not in ('yang', 'secara'):
            return
        if has(x, t) and has(z, y) and can(z, 'n') and (can(x, 'a') or can(x, 'n')) and len(i) == 2:
            if y.startswith(('meng', 'meny', 'memper', 'berdasar')):
                return
            return 'AN' if can(x, 'a') else 'NN'
        if has(x, y) and has(z, t):
            if (
                len(i) == 2
                and can(x, 'v')
                and can(z, 'n')
                and x == lemma(x)
                and y.startswith(('me', 'ber', 'ter'))
            ):
                return 'VN'
            if len(i) == 2 and can(x, 'r') and (can(z, 'a') or can(z, 'v')) and x.endswith('ly'):
                return 'RA'
            if can(x, 'v') and can(z, 'r') and x == lemma(x) and z.endswith('ly'):
                return 'VR'
            if (
                can(x, 'a')
                and can(z, 'n')
                and len(i) == 2
                and x
                in (
                    'more',
                    'many',
                    'little',
                    'additional',
                    'great',
                    'ordinary',
                    'next',
                    'general',
                    'late',
                )
            ):
                return 'AA'
        return
    mid = e[1]
    if mid in joins:
        if not has(x, y) or not has(z, t):
            return
        if (i[1] if len(i) == 3 else '') not in BRIDGE.get(mid, ()):
            return
        if mid in ('and', 'or'):
            if (
                (can(x, 'a') and can(z, 'a'))
                or (can(x, 'n') and can(z, 'n'))
                or (can(x, 'v') and can(z, 'v'))
            ):
                return 'CO'
            return
        if mid in ('a', 'an', 'the'):
            if can(x, 'v') and x == lemma(x) and can(z, 'n') and y.startswith(('me', 'ber', 'ter')):
                return 'VN'
            return
        if can(x, 'n') and can(z, 'n'):
            return 'NP'
        if can(x, 'v') and x == lemma(x) and can(z, 'n') and y.startswith(('me', 'ber', 'ter')):
            return 'VP'
        return
    if len(i) != 3 or i[1] in links or i[1] in IND_BAD or len(i[1]) < 3:
        return
    if not can(z, 'n') or not (can(mid, 'n') or can(mid, 'a')):
        return
    if has(x, t) and has(mid, i[1]) and has(z, y) and (can(x, 'a') or can(x, 'n')):
        return 'AAN'
    if (
        has(x, y)
        and has(mid, t)
        and has(z, i[1])
        and can(x, 'v')
        and x == lemma(x)
        and y.startswith(('me', 'ber'))
    ):
        return 'VAN'


def aggregate(files):
    # Limit peak RAM even when the corpora contain millions of candidate pairs.
    with TemporaryDirectory(dir=CACHE) as tmp:
        paths = [Path(tmp) / str(n) for n in range(32)]
        with ExitStack() as stack:
            streams = [stack.enter_context(p.open('wb')) for p in paths]
            for j, name in enumerate(files):
                with (CACHE / (name + '.tsv')).open('rb') as source:
                    marker = bytes([65 + j])
                    for line in source:
                        en = line.split(b'\t', 1)[0]
                        streams[crc32(en) % len(paths)].write(marker + line)
        for p in paths:
            groups = {}
            with p.open('rb') as src:
                for line in src:
                    key, count, context = line[1:].rsplit(b'\t', 2)
                    mask = 1 << (line[0] - 65)
                    old = groups.get(key, (0, 0, 0))
                    groups[key] = (old[0] + int(count), old[1] | int(context), old[2] | mask)
            for key, (n, bits, mask) in groups.items():
                c = bits.bit_count()
                if c >= 2:
                    en, ind = key.decode('ascii').split('\t')
                    yield en, ind, n, c, mask


def collect(files):
    chosen = {}
    patterns = Counter()
    for en, ind, n, c, mask in aggregate(files):
        kind = match(en, ind)
        if not kind:
            continue
        key = fingerprint(en)
        if key in families:
            continue
        patterns[kind] += 1
        score = (c, min(n, c * 3), mask.bit_count(), -len(en), en, ind, kind, mask)
        if key not in chosen or chosen[key] < score:
            chosen[key] = score
    print('Candidates:', len(chosen), patterns)
    output = CACHE / 'choices.tsv'
    with output.open('w', encoding='utf8', newline='\n') as f:
        for c, n, s, _, en, ind, kind, mask in sorted(chosen.values(), reverse=True):
            print(en, ind, kind, c, n, mask, sep='\t', file=f)


if __name__ == '__main__':
    collect(sys.argv[1:])
