"""Publish the most strongly supported pairs, after checking both phrase boundaries."""

import json
from collections import Counter
from math import log2
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'tmp/lex2'
OUT = ROOT / 'rung/dist/assets/collocations.json'
TARGET = 250_000
# Frequent truncated names, web boilerplate, literal mistranslations and partial compounds.
REJECT = set(
    """
old girl|old boy|old child|old woman aged|old students|old children|old daughter|old son|
high blood|low blood|low water|low temperature resistance|low voltage electrical|
summer holiday|winter holiday|winter vacation|summer holidays|summer school|tea tree|
common side|wheeled vehicles|melt spray|background check|background color|gray color|
grey color|kind reference|make life|serious sleep|take care|match orders|healthcare sector|
blood silk|blood vessels wall|oil painting frame|seed oil|cool white|national capital|
water mark|social security number|pieces of jewelry|sense to buy|healthy life style|
great wall|earth permanent|environmental protection authentication|
type terminal|line crosses|food chain diagram|country of smiles|huge sports|
drawings design|voice role|make the temperature|make the color|make the leap|
sea side|pan size|machine body|low size|driving side|make the product|put man|
holy see|time flies|red tape|cold feet|white lie|black sheep|hard drive|hot dog|
catch cold|give birth|watch out|take part|take place|make sure|take action|
keep global warming|regular sea|different integral|need brains|popular musical|high period|
real football|black currant|free open|class scale|time temperature measurement|air oil|
class health|free journey|fast and start|time giving|time shipment|huge white|great weeping|
time dedication|make victims|make the possibility|get the body|make protection|bring the vision|
weak and poor|home and live|situation and make|sex and drugs|old classic|aging performance
""".strip()
    .replace('\n', '')
    .split('|')
)
NOISE = set(
    """
addons affiliate alibaba available bitch bitcoin casino certain cheap click coupon coupons
downloads dozen eighth erectile erection erotic escort etc fifth five four fourth fuck gamble
gamblers gambling homepage hundred jackpots manufacturer manufacturers ninth nude olden
particular porn pornographic pornstars possible pussy resistant roulette seventh several sexy
sidebar signup sixth sixty slots sportsbook supplier suppliers tenth totalled twelve url
username various viagra wager webmail webpage wholesale wholesaler xxx
sexcam cams hardcore enlargement enlarge penis pornsite pornstars viagra blowjob
masturbation anal fucks fucking milfs hentai horniness pornographic lovemaking gangbang
gambling bookmaker blackjack slots bingo bingo lottery lotto bonus promo promocode
""".split()
)
INCOMPLETE = set(
    """
additional amazing basic big certain complete current different digital effective excellent
fewer foreign former full further future general global good great high highest huge human
important individual international large larger largest latest least less limited local long
low major modern more multiple narrow natural negative new other partial particular personal
political possible potential real second serious short significant single smaller social
special specific strong various wide
""".split()
)
IND_EDGES = set(
    """
banyak beberapa beragam berbagai berjumlah bermacam bermaksud bernama bersangkutan berumur
berusia kebanyakan maupun sebelumnya sebenarnya segenap sejenis sejumlah sejumlahnya
selanjutnya semakin setiap sungguh tersebut tersedia tertentu
""".split()
)
PARTIAL = {
    'background': {'latar'},
    'summer': {'musim'},
    'winter': {'musim'},
    'autumn': {'musim'},
    'spring': {'musim'},
    'grey': {'abu'},
    'gray': {'abu'},
    'healthcare': {'perawatan'},
    'heart': {'hati'},
    'melt': {'leleh'},
    'largely': {'besar'},
    'annually': {'tahun'},
    'usually': {'biasa'},
    'girls': {'perempuan', 'anak'},
    'boys': {'laki', 'anak'},
    'girl': {'anak'},
    'boy': {'anak'},
    'labour': {'kerja'},
    'labor': {'kerja'},
    'kids': {'kecil'},
    'wheeled': {'roda'},
    'queen': {'putri'},
    'software': {'perangkat'},
    'hardware': {'perangkat'},
    'greenhouse': {'rumah'},
    'airport': {'udara'},
    'motorcycle': {'motor'},
    'motorcycles': {'motor'},
    'warranty': {'tahun'},
    'capital': {'kota'},
    'highway': {'jalan'},
    'electricity': {'daya'},
    'parents': {'orang'},
    'train': {'api'},
    'drugs': {'obatan'},
    'mirror': {'kaca'},
    'desktop': {'meja'},
    'iceberg': {'es'},
    'vegetables': {'sayur'},
}


def rank(en, ind, kind, c, mask, sim, edge):
    if sim < 0.70 or (c == 2 and (sim < 0.90 or mask.bit_count() < 2)) or en in REJECT:
        return
    e = en.split()
    i = ind.split()
    if NOISE.intersection(e) or IND_EDGES.intersection(i):
        return
    # A leading dangling modifier often belongs to a hyphenated phrase,
    # for example "level employees" from "entry-level employees".
    if (
        e[0]
        in (
            'level',
            'type',
            'tier',
            'grade',
            'ranked',
            'sized',
            'owned',
            'led',
            'based',
            'powered',
            'made',
            'ended',
            'means',
        )
        and e[1] != 'of'
    ):
        return
    if kind in ('AN', 'NN', 'AAN') and i[-1] in ('milik', 'tipe', 'tingkat', 'jenis'):
        return
    if e[0] in ('make', 'get', 'put', 'give', 'keep', 'take', 'bring') and c < 5:
        return
    if kind == 'CO' and (
        e[-1] in ('make', 'do', 'use', 'get', 'take', 'start', 'live', 'give', 'keep', 'let', 'see')
        or e[0] in ('get', 'make', 'put', 'take', 'give', 'keep')
    ):
        return
    if e[-1] in INCOMPLETE and kind not in ('CO', 'RA', 'VR'):
        return
    if any(PARTIAL.get(w, set()).intersection(i) for w in e):
        return
    if kind == 'AA' or (
        kind == 'NP'
        and e[1] in ('to', 'by', 'for', 'from', 'with')
        and i[-1].startswith(('mem', 'meng', 'men', 'ber', 'di'))
    ):
        return
    if (
        e[0] == 'take'
        and i[0] == 'mengambil'
        and e[-1]
        not in (
            'pictures',
            'photos',
            'money',
            'samples',
            'measurements',
            'photo',
            'picture',
            'sample',
        )
    ):
        return
    if e[0] in ('make', 'keep', 'give', 'put', 'take', 'get') and kind == 'VN' and sim < 0.84:
        return
    if kind in ('AN', 'NN', 'AAN') and i[0].startswith(
        ('memb', 'mend', 'melak', 'melint', 'menam', 'meny', 'mela', 'menj', 'menemp', 'melih')
    ):
        return
    if kind in ('AN', 'NN', 'AAN') and i[-1] in (
        'tahan',
        'abu',
        'berbagai',
        'latar',
        'cukup',
        'lain',
    ):
        return
    if kind == 'CO' and (i[0].startswith('di') != i[-1].startswith('di')) and sim < 0.9:
        return
    total, *votes = edge
    ratio = max(votes) / total
    if ratio >= 0.5:
        return
    # Score is a ranking signal, not a probability of correctness. Distinct
    # contexts, rather than raw counts, limit the influence of duplicated pages.
    score = sim + 0.025 * log2(c / 3) + 0.035 * (mask.bit_count() - 1) - 0.11 * ratio
    if kind in ('NP', 'RA', 'VR', 'VP', 'CO'):
        score -= 0.022
    return round(score, 6)


def select():
    edges = {}
    with (CACHE / 'choices.tsv.edges').open() as fp:
        for line in fp:
            en, *nums = line.split('\t')
            edges[en] = tuple(map(int, nums))
    with (CACHE / 'choices.tsv').open() as inp, (CACHE / 'choices-scored.tsv').open() as scores:
        for line in inp:
            en, ind, kind, c, _, mask = line.rstrip().split('\t')
            if int(c) < 3 and int(mask).bit_count() < 2:
                continue
            row, sim = next(scores, '').rstrip().rsplit('\t', 1)
            if row != line.rstrip():
                raise ValueError('Scores out of date at ' + en)
            sim = float(sim)
            if not -1 <= sim <= 1.001 or not 1 <= int(mask) <= 7 or not 2 <= int(c) <= 32:
                raise ValueError(en)
            value = rank(en, ind, kind, int(c), int(mask), sim, edges[en])
            if value is not None:
                yield value, en, ind, int(mask), int(c), sim, kind


def publish():
    base = json.loads((CACHE / 'base.json').read_text('utf8'))
    existing = set(base['words'] + base['forms'])
    limit = TARGET - len(set(base['words']))
    ranked = sorted(select(), reverse=True)
    print('Eligible', len(ranked), 'required', limit)
    if not 0 < limit <= len(ranked):
        raise ValueError('Review the coverage of the source data')
    final = ranked[:limit]
    print('Min ranking', final[-1][0], 'min cosine', min(row[5] for row in final))
    print('Pattern', Counter(r[6] for r in final), 'sources', Counter(r[3] for r in final))
    rows = sorted((en, ind, mask, c) for _, en, ind, mask, c, _, _ in final)
    words = {r[0] for r in rows}
    if len(words) != limit or words & existing:
        raise ValueError('Duplicate detected')
    reverse = sorted(range(len(rows)), key=lambda j: rows[j][1])
    with OUT.open('w', encoding='utf8', newline='\n') as target:
        target.write('{"rows":[\n')
        target.write(',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows))
        target.write('\n],"reverse":[')
        for n in range(0, len(reverse), 32):
            if n:
                target.write(',\n')
            target.write(','.join(map(str, reverse[n : n + 32])))
        target.write(']}\n')
    print(len(rows), 'pairs', len({r[1] for r in rows}), 'distinct translations')


if __name__ == '__main__':
    publish()
