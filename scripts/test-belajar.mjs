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

test('Alamat kategori dan materi unik, dengan sumber dan flashcard yang tersedia', () => {
  const paths = new Set(categories.map(c => c.id));
  for (const lesson of lessons) {
    assert.ok(!paths.has(lesson.id), lesson.id);
    paths.add(lesson.id);
    assert.ok(categories.some(c => c.name === lesson.topic), lesson.title);
    assert.ok(books[lesson.source]?.url, lesson.title);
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
const entries = vocabDecks.flatMap(d=>d.cards.map(([en,,id,,,level])=>({en,id,level,key:d.id+'/'+en})));
test('Setiap kartu muncul sekali dan nomor cetak sama pada semua filter', () => {
  const remembered = w=>w.en.startsWith('a');
  const all = vocabulary.collection(entries,'semua',{},remembered);
  assert.deepEqual(Array.from(all.sections,g=>g.code),['A1','A2','B1','B2','C1','C2']);
  assert.equal(all.words.length,entries.length);
  assert.deepEqual(new Set(all.words.map(w=>w.key)),new Set(entries.map(w=>w.key)));
  for (const group of all.groups) {
    const book = vocabulary.collection(entries,group.code,{},remembered);
    for (const pending of [false,true]) {
      const pages = vocabulary.pages(book.sections,pending);
      const printed = pages.flatMap(p=>p.words.map(({word})=>word));
      assert.deepEqual(printed,group.words.filter(w=>!pending||!remembered(w)));
      for (const w of printed) assert.equal(w.key,all.words[w.number-1].key);
      for (const p of pages) assert.ok(p.words.length>0 && p.words.length<=15);
    }
  }
  assert.equal(vocabulary.pages(vocabulary.collection(entries,'A1',{},()=>true).sections,true).length,0);
});

test('Posisi hafalan mengikuti kunci kata pribadi saat isi koleksi berubah', () => {
  const sessions = {};
  const mine = (...keys)=>vocabulary.collection([...entries,...keys.map(key=>({key,en:key,id:key}))],'mine',sessions,()=>false);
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
