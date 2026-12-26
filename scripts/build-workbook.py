"""Compile the hand-written RUNG chapters. Run build-lexicon.py first for CMUdict."""
from pathlib import Path
from collections import defaultdict
import re
import json

ROOT = Path(__file__).resolve().parents[1]
WORDS = defaultdict(list)
for entry in (ROOT/'tmp/r16-sources/cmu.dict').read_text(encoding='utf8').splitlines():
    key, phones = entry.split(' ', 1)
    WORDS[key.split('(')[0]].append(phones.split('#')[0].split())

# Base form, simple past, past participle. Short phrases inflect the first verb only.
IRREGULAR = {v: (past,part) for v,past,part in (line.split() for line in """
take took taken
get got gotten
wake woke woken
sleep slept slept
make made made
lie lay lain
eat ate eaten
drink drank drunk
spread spread spread
bite bit bitten
cut cut cut
wear wore worn
put put put
choose chose chosen
hang hung hung
leave left left
sit sat sat
stand stood stood
meet met met
read read read
write wrote written
speak spoke spoken
draw drew drawn
teach taught taught
run ran run
ride rode ridden
throw threw thrown
catch caught caught
fall fell fallen
buy bought bought
sell sold sold
pay paid paid
give gave given
bring brought brought
cost cost cost
sweep swept swept
drive drove driven
split split split
shine shone shone
blow blew blown
freeze froze frozen
rise rose risen
hurt hurt hurt
feel felt felt
swim swam swum
dive dove dived
build built built
dig dug dug
grow grew grown
feed fed fed
ring rang rung
send sent sent
hear heard heard
fly flew flown
spend spent spent
withdraw withdrew withdrawn
lend lent lent
repay repaid repaid
find found found
win won won
lose lost lost
beat beat beaten
lead led led
sing sang sung
breed bred bred
forgive forgave forgiven
hide hid hidden
broadcast broadcast broadcast
bend bent bent
break broke broken
rebuild rebuilt rebuilt
forbid forbade forbidden
do did done
go went gone
have had had
set set set
see saw seen
keep kept kept
hold held held
let let let
come came come
tell told told
say said said
light lit lit
shake shook shaken
show showed shown
lay laid laid
seek sought sought
deal dealt dealt
think thought thought
cast cast cast
tear tore torn
bind bound bound
weave wove woven
strike struck struck
slide slid slid
bear bore borne
stick stuck stuck
spit spat spat
shoot shot shot
forecast forecast forecast
""".strip().splitlines())}
DOUBLE = set('run get sit put swim dig mop stop drop plan tip trim regret hum win submit wrap drag admit refer infer split chop clap cut fit forbid hug prefer scan scrub stir ban map plot set spit spot'.split())

def forms(phrase):
    base, space, tail = phrase.partition(' ')
    stem = base + (base[-1] if base in DOUBLE or base=='wag' else '')
    past = (base[:-1]+'ied' if re.search('[^aeiou]y$',base) else
            stem+('d' if base.endswith('e') else 'ed'))
    ing = base[:-2]+'ying' if base.endswith('ie') else (stem[:-1] if stem.endswith('e') and not stem.endswith('ee') else stem)+'ing'
    return [s+space+tail for s in [base,*IRREGULAR.get(base,(past,past)),ing]]

# Broad General American notation. Choose the pronunciation for the intended sense.
IPA = dict(pair.split(':') for pair in """
AA:ɑ AE:æ AH:ʌ AO:ɔ AW:aʊ AY:aɪ B:b CH:tʃ D:d DH:ð EH:ɛ ER:ɝ EY:eɪ F:f G:ɡ HH:h IH:ɪ IY:i JH:dʒ K:k L:l M:m N:n NG:ŋ OW:oʊ OY:ɔɪ P:p R:ɹ S:s SH:ʃ T:t TH:θ UH:ʊ UW:u V:v W:w Y:j Z:z ZH:ʒ AH0:ə ER0:ɚ
""".split())
ONSETS=set('S+T S+K S+P P+L K+L B+L F+L G+L P+R B+R T+R D+R K+R G+R F+R TH+R SH+R T+W K+W S+W S+M S+N S+L S+P+R S+T+R S+K+R S+P+L'.split())

def convert(phones):
    result=[IPA[p] if p in IPA else IPA[p[:-1]] for p in phones]
    vowels=[i for i,p in enumerate(phones) if p[-1].isdigit()]
    for number,idx in enumerate(vowels):
        if len(vowels)==1 or phones[idx][-1]=='0':
            continue
        start=0
        if number:
            start=idx
            for i in range(idx-1,vowels[number-1],-1):
                if phones[i]=='NG' or (i!=idx-1 and '+'.join(phones[i:idx]) not in ONSETS):
                    break
                start=i
        result[start]=('ˈ' if phones[idx][-1]=='1' else 'ˌ')+result[start]
    return ''.join(result)

OVERRIDES = {
    'close-knit':'ˌkloʊsˈnɪt', 'fizzy':'ˈfɪzi', 'sustainably':'səˈsteɪnəbli', 'walkable':'ˈwɔkəbəl',
    'TV':'ˌtiˈvi', 'kneaded':'ˈnidɪd', 'sourced':'sɔɹst',
    'wind':'wɪnd', 'close':'kloʊz', 'lead':'lid', 'present':'pɹɪˈzɛnt', 'record':'ɹɪˈkɔɹd',
    'produce':'pɹəˈdus', 'import':'ɪmˈpɔɹt', 'export':'ɪkˈspɔɹt', 'contrast':'kənˈtɹæst',
    'estimate':'ˈɛstəˌmeɪt', 'dove':'doʊv', 'refund':'ɹiˈfʌnd','online':'ˈɑnˌlaɪn',
    'tomorrow':'təˈmɑɹoʊ', 'live':'laɪv', 'use':'juz', 'rehearse':'ɹɪˈhɝs',
    'buttoning':'ˈbʌtənɪŋ', 'hummed':'hʌmd', 'paraphrased':'ˈpæɹəˌfɹeɪzd',
    'queued':'kjud', 'rinsed':'ɹɪnst', 'tidied':'ˈtaɪdid', 'tidying':'ˈtaɪdiɪŋ',
    'abstract':'ˈæbˌstɹækt', 'combine':'kəmˈbaɪn', 'conduct':'kənˈdʌkt',
    'discount':'ˈdɪskaʊnt', 'graduate':'ˈɡɹædʒuˌeɪt', 'putting':'ˈpʊtɪŋ',
    'survey':'ˈsɝˌveɪ', 'reuse':'ɹiˈjuz', 'refuse':'ɹɪˈfjuz',
}
missing=set()
def phonetic(form, column):
    result=[]
    for w in form.split():
        if w=='read':
            result.append('ɹɛd' if column in (1,2) else 'ɹid')
        elif w in OVERRIDES:
            result.append(OVERRIDES[w])
        elif w in WORDS:
            result.append(convert(WORDS[w][0]))
        else:
            missing.add(w)
    return ' '.join(result)

def extension(base):
    # Each topic has five nouns, three actions and topic-specific modifiers.
    # Revisit verbs by chapter and position (0 = tenth verb), then modifiers.
    for line in (ROOT/'scripts/vocabulary-extension.txt').read_text('utf8').splitlines():
        if not line or line.startswith('#'):
            continue
        title,nouns,actions,review,modifiers,adjectives,adverbs=line.split('|')
        verbs=actions.split(',')
        for part in review.split():
            chapter,indexes=part.split('.')
            source=base[int(chapter)-1].splitlines()[1].split('|')
            verbs.extend(source[int(i)-1] for i in indexes)
        first,second=[base[int(n)-1].splitlines() for n in modifiers.split()]
        def mix(n,local):
            left,right=first[n].split('|'),second[n].split('|')
            pairs=dict(p.split(':') for p in local.split(','))
            for group in zip(left,right):
                for p in group:
                    word,meaning=p.split(':')
                    pairs.setdefault(word,meaning)
            return '|'.join(k+':'+v for k,v in list(pairs.items())[:5])
        assert len(set(v.split(':')[0] for v in verbs))==10, title
        yield '\n'.join([title.replace(':','|'),'|'.join(verbs),nouns.replace(',','|'),mix(3,adjectives),mix(4,adverbs)])


def build():
    lines=(ROOT/'scripts/vocabulary-chapters.txt').read_text(encoding='utf8').strip().split('\n\n')
    lines+=list(extension(lines))
    chapters=[]
    for num, raw in enumerate(lines,1):
        heading,*parts=raw.splitlines()
        section=[heading.split('|')]
        assert [len(part.split('|')) for part in parts]==[10,5,5,5], num
        for n,part in enumerate(parts):
            items=[]
            for pair in part.split('|'):
                en,meaning=pair.split(':')
                variants=forms(en) if n==0 else [en]
                items.append([meaning,*[[v,phonetic(v,i)] for i,v in enumerate(variants)]])
            section.append(items)
        chapters.append(section)
    if missing:
        raise SystemExit('Perlu dicek: '+', '.join(sorted(missing)))
    with (ROOT/'rung/dist/chapter-data.js').open('w',encoding='utf8',newline='\n') as out:
        out.write('// Generated from scripts/vocabulary-{chapters,extension}.txt by scripts/build-workbook.py.\n')
        out.write('const chapterData = [\n')
        out.write(',\n'.join(json.dumps(c, ensure_ascii=False,separators=(',',':')) for c in chapters))
        out.write('\n];\n')
    print(len(chapters),'bab')

if __name__ == "__main__":
    build()
