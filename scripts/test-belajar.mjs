// Jalankan dari akar proyek dengan node --test scripts/test-belajar.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';

const folder = new URL('../rung/dist/', import.meta.url);
const clock = { day: '2026-12-25' };
class TestDate extends Date {
  constructor(...args) {
    if (!args.length) args = [clock.day + 'T23:55:00'];
    super(...args);
  }
}
const context = createContext({ Date: TestDate });
for (const file of ['icons', 'library', 'drive-links', 'reading', 'lessons', 'vocab', 'recall', 'vocabulary']) {
  runInContext(readFileSync(new URL(file + '.js', folder), 'utf8'), context, { filename: file + '.js' });
}
const { categories, lessons, vocabDecks, books, icons, recall } =
  runInContext('({categories, lessons, vocabDecks, books, icons, recall})', context);

test('Alamat kategori dan materi unik, dengan sumber dan kosakata yang tersedia', () => {
  const paths = new Set(categories.map(c => c.id));
  for (const lesson of lessons) {
    assert.ok(!paths.has(lesson.id), lesson.id);
    paths.add(lesson.id);
    assert.ok(categories.some(c => c.name === lesson.topic), lesson.title);
    if (['sentence','introductions','requests','conditionals','relative-clauses','synthesis'].includes(lesson.id)) assert.equal(lesson.sourceName,'Materi RUNG');
    else assert.ok(books[lesson.source]?.url, lesson.title);
    assert.ok(vocabDecks.some(d => d.id === lesson.deck), lesson.title);
    assert.ok(lesson.prompt && lesson.answer && lesson.why, lesson.title);
    assert.ok(lesson.examples.every(e => e.length === 3 && e.every(Boolean)), lesson.title);
  }
});

test('Kartu memiliki kunci unik dan contoh dua bahasa', () => {
  const paths = new Set(['due', 'mine']);
  for (const deck of vocabDecks) {
    assert.ok(icons[deck.icon], deck.name);
    assert.ok(!paths.has(deck.id), deck.id);
    paths.add(deck.id);
    const keys = new Set();
    for (const card of deck.cards) {
      assert.ok(card.length === 6 && card.every(Boolean), card[0]);
      assert.match(card[5], /^[ABC][12]$/);
      const key = card[0].toLowerCase();
      assert.ok(!keys.has(key), key);
      keys.add(key);
    }
  }
});

test('Jeda mengikuti tanggal lokal, melewati tahun baru dan tidak berlipat pada hari yang sama', () => {
  clock.day = '2026-12-25';
  let record;
  for (const due of ['2026-12-26','2026-12-29','2027-01-05','2027-01-19','2027-02-18','2027-03-20']) {
    record = recall.rate(record, true);
    assert.equal(record.due, due);
    assert.equal(recall.rate(record, true).due, due);
    clock.day = due;
    assert.equal(recall.status(record), 'due');
  }
  const missed = recall.rate(record, false);
  assert.equal(missed.level, 0);
  assert.equal(missed.due, clock.day);
  assert.equal(recall.rate(missed, true).due, '2027-03-21');
});

const vocabulary = runInContext('vocabulary',context);
const entries = vocabDecks.flatMap(deck=>deck.cards.map(([en,,id,,,level])=>({deck,en,id,level,key:deck.id+'/'+en})));
test('Kata tiap pelajaran tetap utuh dan hanya kata pribadi muncul di lembar Kata saya', () => {
  const personal=Array.from({length:35},(_,i)=>({deck:{id:'mine'},key:'mine/'+i,en:'word '+i,id:'arti '+i}));
  const source=[...entries,...personal];
  const sessions={'words-A2':{key:entries[0].key},'words-semua':{key:personal[0].key}};
  const remembered=w=>w.en.endsWith('1');
  const topics=vocabDecks.flatMap(d=>vocabulary.collection(source,d,sessions,remembered).words);
  assert.deepEqual(topics.map(w=>w.key),entries.map(w=>w.key));
  const book=vocabulary.collection(source,null,sessions,remembered);
  assert.equal(book.started,false);
  assert.deepEqual(book.words.map(w=>w.key),personal.map(w=>w.key).reverse());
  for (const pending of [false,true]) {
    const pages=vocabulary.pages(book,pending);
    const printed=pages.flatMap(p=>p.words.map(({word})=>word));
    assert.deepEqual(Array.from(printed),book.words.filter(w=>!pending||!remembered(w)));
    for (const w of printed) assert.equal(w.key,book.words[w.number-1].key);
    for (const p of pages) assert.ok(p.words.length>0 && p.words.length<=15);
  }
  assert.equal(vocabulary.pages(vocabulary.collection(source,null,{},()=>true),true).length,0);
});

test('Posisi hafalan materi berbeda dari jumlah hafal dan urutan acak yang belum dimulai', () => {
  const daily=vocabDecks.find(d=>d.id==='daily');
  const topic=sessions=>vocabulary.collection(entries,daily,sessions,()=>false);
  const order=topic({}).words.map(w=>w.key).reverse();
  const unopened=topic({daily:{order,index:0}});
  assert.equal(unopened.index,0);
  assert.equal(vocabulary.actionLabel(unopened),'Latih 10 kata');
  const saved=topic({'words-topik/daily':{key:'daily/remind',finished:false}});
  assert.equal(saved.count,0);
  assert.equal(saved.index,9);
  assert.equal(vocabulary.actionLabel(saved),'Lanjut dari kata ke-10');
  assert.equal(topic({daily:{order,index:1}}).index,8);
});

test('Posisi hafalan mengikuti kunci kata pribadi saat isi koleksi berubah', () => {
  const sessions = {};
  const mine = (...keys)=>vocabulary.collection([...entries,...keys.map(key=>({deck:{id:'mine'},key,en:key,id:key}))],null,sessions,()=>false);
  const first=mine('newer','older');
  sessions[first.id]=vocabulary.position(first.words,1);
  const changed=mine('added','newer');
  assert.equal(changed.words[changed.index].key,'newer');
  sessions[first.id]=vocabulary.position(changed.words,changed.words.length);
  assert.equal(mine('added','newer').index,2);
  assert.equal(mine('final','added','newer').words[2].key,'final');
  assert.equal(mine('newer').index,0);
  assert.equal(mine().words.length,0);
});

test('Review mendahulukan kata yang sulit dan hanya memuat kartu yang sudah waktunya', () => {
  clock.day = '2026-12-25';
  const records = {
    borrow: recall.rate(undefined, false),
    lend: recall.rate(undefined, true),
    study: { level: 2, due: '2026-12-24' }
  };
  const keys = ['new', 'lend', 'study', 'borrow'];
  assert.deepEqual([...recall.queue(keys, records, 'due')], ['borrow', 'study']);
  clock.day = '2026-12-26';
  assert.deepEqual([...recall.queue(keys, records, 'due')], ['borrow', 'study', 'lend']);
});
