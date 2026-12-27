"""Compile optional dictionary data. See docs/R16-kamus.md for pinned inputs."""
from collections import Counter, defaultdict
from functools import lru_cache
from hashlib import file_digest
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile
from lemminflect import getAllInflections
import csv
import json
import re
import runpy

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / 'scripts'
ASSETS = ROOT / 'rung/dist/assets'
CACHE = ROOT / 'tmp/lex'
HASHES = {
    'eng.full': 'aa9d475e0fe317b4414daa315ab478c7c36c7e5c2a9c9ae507238c7b49112dcb',
    'pan-ind.tsv': 'f8a336867a87069cac384b24518cf690e3e6d609b8516e00766f7a335ca7ed4e',
    'english.tei': 'ac8bd418e52fdc8777d1baad90c53089eaa31505938ce34ef9a1486d10e43fd6',
    'kaikki.full': '3ebda79fc5ed7abd1995e2a46294362f3f9282bcf74b892b4d9588d76bdc97f5',
    'wiki.tsv': 'ec8b7789cf1c1caa5a4af1fc8876c88ceb9aaedbacb4892d07b1deabfa75ca86',
    'cefr.csv': 'b0dd3c635f1c9a4fdf1490c7e5b7c48e8bbe55b652ad0c9860a95f98e10ae498',
    'cefr2.csv': '18c33a407f2f89f7b8de9671c6d45fe3ea0bce45e7d2d7dcaab48d73e0f7b380',
    'tatoeba.zip': '807d02ae1e0dea4531f46475c07ee837f2df6b9dc5a00d54451205b35c6b18a4',
}
POS = {
    'n':'Noun', 'v':'Verb', 'a':'Adjective', 'r':'Adverb', 'adj':'Adjective',
    'adv':'Adverb', 'phraseologicalUnit':'Phrase', 'intj':'Interjection',
    'num':'Numeral', 'conj':'Conjunction', 'pron':'Pronoun', 'prep':'Preposition',
    'det':'Determiner', 'be-verb':'Verb', 'do-verb':'Verb', 'have-verb':'Verb',
    'modal auxiliary':'Modal', 'article':'Determiner',
}
norm = lambda t: ' '.join(t.lower().replace('’', "'").split())
def valid(t):
    return 1 < len(t) <= 60 and len(t.split()) <= 7 and re.fullmatch(r"[^\W\d_]+(?:[ '’\-][^\W\d_]+)*", t)

def panlex():
    """Join only explicitly shared meaning IDs, with no intermediate language."""
    def records(name, uid):
        with (CACHE/name).open('rb') as data:
            next(data)
            for line in data:
                row = line.rstrip().split(b'\t')
                if len(row) == 6 and row[-1] == uid:
                    yield row[4], row[2]
    meanings = defaultdict(set)
    for key, word in records('pan-ind.tsv', b'ind-000'):
        word = norm(word.decode())
        if valid(word) and word.isascii():
            meanings[key].add(word)
    for key in meanings:
        meanings[key] = sorted(meanings[key])
    votes = defaultdict(Counter)
    for key, word in records('eng.full', b'eng-000'):
        if key in meanings:
            en = word.decode()
            if en.islower() and valid(en):
                votes[norm(en)].update(meanings[key])
    return votes

def supplements():
    for en,pos,meaning,_,_ in reviewed_senses():
        yield en,pos,[meaning],'RUNG',''
    for line in (SCRIPTS/'dictionary-levels.txt').read_text('utf8').splitlines():
        en,pos,translation = line.split('|')
        yield en, pos, [translation], 'RUNG', ''
    for line in (SCRIPTS/'dictionary-core.txt').read_text('utf8').splitlines():
        if not line or line.startswith('#'):
            continue
        pos, *pairs = line.split('|')
        for pair in pairs:
            en, translations = pair.split(':')
            yield en, pos, translations.split(','), 'RUNG', ''
    for entry in ET.parse(CACHE/'english.tei').iterfind('.//{*}entry'):
        pos = entry.findtext('.//{*}pos') or ''
        en = entry.findtext('.//{*}orth') or ''
        if not valid(en) or pos in ('symbol','suffix','prefix','pn'):
            continue
        for sense in entry.findall('{*}sense'):
            ind = [q.text for q in sense.findall('{*}cit/{*}quote') if q.text and valid(q.text)
                   and not re.search(r'\b(yg|tdk|tsb|dpt|kpd|utk|spt|dlm|dgn|sbg)\b',q.text)]
            if en=='lead' and 'tffuntun' in ind:
                continue
            if ind:
                yield en, POS.get(pos,pos.capitalize()), ind, 'WikDict', sense.findtext('.//{*}def') or ''
    with (CACHE/'kaikki.full').open(encoding='utf8') as data:
        for line in data:
            row = json.loads(line)
            pos, ind = row['pos'],row['word']
            if not valid(ind) or pos not in ('noun','verb','adj','adv','intj','phrase','num','conj','pron','prep'):
                continue
            for sense in row['senses']:
                if sense.get('form_of') or sense.get('alt_of') or set(sense.get('tags',[])) & {
                        'obsolete','archaic','nonstandard','pejorative','offensive','vulgar','misspelling',
                        'dialectal','regional','rare','slang','dated','abbreviation','literary','historical'}:
                    continue
                # Restrict reversed definitions to short lexical glosses. Avoid descriptions.
                # Only remove trailing explanations. "to go (ride) by motorcycle" is
                # not a translation for "go", and "to have (something)" is incomplete.
                en = sense.get('glosses',[''])[0].rstrip(':')
                en = re.sub(r' \([^()]+\)$','',en) if pos!='verb' else en
                if pos == 'verb':
                    if not en.startswith('to '):
                        continue
                    en = en[3:]
                if (valid(en) and len(en.split()) <= 3 and
                        not re.search(r'^(an?|the|one|that|to|very|of|person|someone|something|any|act|type|kind|having|used) | (of|or|a|the|one|and|for|someone|something)$| form of |^abbreviation',en)):
                    if (en,ind) not in {('heavy rain','peri'),('give up','kanji'),('take care','benahi')}:
                        yield en, POS.get(pos,pos.capitalize()), [ind], 'Wiktionary', ''
    # Keep concept labels, not proper names, dates, category pages, or article lists.
    with (CACHE/'wiki.tsv').open(encoding='utf8') as data:
        for line in data:
            ind,en = line.strip().split('\t')
            if (valid(en) and valid(ind) and en[1:].islower() and ind[1:].islower()
                    and ' ' in en and norm(en)!=norm(ind) and not en.startswith(('List of ','History of ','The ','A ','An '))
                    and not ind.startswith(('Daftar ','Sejarah ','Bahasa '))):
                yield norm(en), 'Istilah', [norm(ind)], 'Wikidata', ''

def levels():
    data = {}
    for filename in ('cefr.csv','cefr2.csv'):
        with (CACHE/filename).open(encoding='utf-8-sig') as f:
            for row in csv.DictReader(f):
                pos = POS.get(row['pos'],row['pos'].capitalize())
                for en in row['headword'].split('/'):
                    data.setdefault(norm(en)+'|'+pos, row['CEFR'])
    return data

def examples(pairs):
    # A word and its Indonesian equivalent must both occur in the sentence pair.
    matched = {}
    with ZipFile(CACHE/'tatoeba.zip') as corpus:
        for line in corpus.read('ind.txt').decode().splitlines():
            en,ind,credit = line.split('\t')
            if len(en)>95 or len(ind)>125 or not 3<=len(en.split())<=14:
                continue
            if re.search(r'\b(kill|sex|drug|suicide|murder|weapon|gun|die|stupid|idiot|hate|drunk|naked|damn|rape|shit|fuck|hell|ugly|dead|fight|shut up)\w*\b',norm(en)):
                continue
            terms = re.findall(r"[\w'-]+", norm(en))
            ids = set(re.findall(r"[\w'-]+", norm(ind)))
            for word in terms:
                if len(word) < 3 or word not in pairs:
                    continue
                for meaning in sorted(ids & pairs[word]):
                    matched.setdefault(word+'|'+meaning, [en,ind,credit.split('tatoeba.org ')[-1]])
    return matched


def reviewed_senses():
    for line in (SCRIPTS/'dictionary-senses.txt').read_text('utf8').splitlines():
        if line and not line.startswith('#'):
            en,pos,meaning,example,translation = line.split('|')
            yield en,pos,meaning,example,translation

def reviewed_examples():
    examples = {}
    for line in (SCRIPTS/'dictionary-examples.txt').read_text('utf8').splitlines():
        key,meaning,en,ind = line.split('|')
        examples[norm(key)+'|'+norm(meaning)] = [en,ind]
    for key,_,meaning,en,ind in reviewed_senses():
        examples[norm(key)+'|'+norm(meaning)] = [en,ind]
    return examples

def morphology(words):
    # Only use dictionary-attested forms, never the out-of-vocabulary guesser.
    @lru_cache(maxsize=None)
    def table(w):
        return getAllInflections(w)
    nouns,verbs,adjectives = {},{},{}
    for word in sorted(words):
        if not re.fullmatch("[a-z'-]+",word):
            continue
        f = table(word)
        if 'VBD' in f and 'VBG' in f and 'VB' in f:
            vb = [f['VBD'][0],f.get('VBN',f['VBD'])[0],f['VBG'][0]]
            other = [v for k in ('VBD','VBN','VBG','VBZ','VBP') for v in f.get(k,()) if v not in [word,*vb]]
            verbs[word] = vb+list(dict.fromkeys(other))
        plural = [x for x in f.get('NNS',()) if x!=word]
        if plural:
            nouns[word] = plural
        if 'JJR' in f and 'JJS' in f:
            adjectives[word] = [f['JJR'][0],f['JJS'][0]]
    verbs.update({'lie':['lay','lain','lying','lies'], 'hang':['hung','hung','hanging','hangs'],
                  'get':['got','gotten','getting','gets'], 'forecast':['forecast','forecast','forecasting','forecasts']})
    return {'Verb':verbs,'Noun':nouns,'Adjective':adjectives}

def build():
    for name, expected in HASHES.items():
        with (CACHE/name).open('rb') as data:
            if file_digest(data,'sha256').hexdigest()!=expected:
                raise ValueError('Periksa versi sumber '+name)
    known = defaultdict(set)
    tokens = set()
    extra = []
    rung = set()
    for en,pos,ind,source,note in supplements():
        en_key = norm(en)
        ind = list(dict.fromkeys(s.strip() for s in ind if s.strip()))
        if pos and ind:
            if source=='RUNG':
                key=(en_key,pos,tuple(ind))
                if key in rung:
                    continue
                rung.add(key)
            extra.append([en,pos,ind,source,note])
            known[en_key].update(map(norm,ind))
    for _,english,indo,_ in json.loads((ASSETS/'wordnet-ind.json').read_text('utf8')):
        for en in english:
            known[norm(en)].update(map(norm,indo))
    votes = panlex()
    for en, freq in sorted(votes.items()):
        if not freq or len(en)<3 or en in ('the','and','are','was','has','its','had','one','two','went','gone'):
            continue
        # Lower confidence singletons remain outside the app if we already have a translation.
        minimum = max(2,freq.most_common(1)[0][1]*.5)
        candidates = [w for w,n in freq.most_common() if w!=en and w not in known[en] and n>=minimum]
        if candidates:
            extra.append([en,'',candidates[:5],'PanLex',''])
    for en in known:
        tokens.update(en.split())
    for f in ['vocabulary-chapters.txt','vocabulary-extension.txt']:
        for term in re.findall(r'(?:^|[|,])([a-zA-Z ]+):', (SCRIPTS/f).read_text('utf8'),re.M):
            tokens.update(norm(term).split())
    for name in ['scenarios.js','vocab.js']:
        tokens.update(re.findall(r"[a-z]+", (ASSETS.parent/name).read_text('utf8')))
    forms = morphology(tokens)
    for data in forms.values():
        for values in data.values():
            tokens.update(values)
    wb = runpy.run_path(str(SCRIPTS/'build-workbook.py'))
    ipa = {w:wb['convert'](wb['WORDS'][w][0]) for w in sorted(tokens) if w in wb['WORDS']}
    ipa.update({'read':'ɹid','live':'lɪv','does':'dʌz','is':'ɪz','am':'æm','are':'ɑɹ','hello':'həˈloʊ','i':'aɪ','wi-fi':'ˈwaɪˌfaɪ','smartphone':'ˈsmɑɹtˌfoʊn','use':'juz'})
    data = dict(entries=extra,forms=forms,ipa=ipa,levels=levels(),examples=examples(known)|reviewed_examples())
    with (ASSETS/'dictionary.json').open('w',encoding='utf8',newline='\n') as out:
        out.write('{\n')
        for n,(key,part) in enumerate(data.items()):
            if n:
                out.write(',\n')
            out.write(json.dumps(key)+':')
            if isinstance(part,list):
                out.write('[\n'+',\n'.join(json.dumps(row,ensure_ascii=False,separators=(',',':')) for row in part)+'\n]')
            else:
                json.dump(part,out,ensure_ascii=False,separators=(',\n',':'))
        out.write('\n}\n')
    print(Counter(e[3] for e in extra),len(ipa),'IPA',len(data['examples']),'examples')

if __name__=='__main__':
    build()
