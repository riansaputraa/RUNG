// Reproduce the inventory, the stratified sample and the independent answer check.
// Node scripts/test-drill.mjs also checks the answer rules against separate fixtures.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {loadBank,audit} from './audit-drill.mjs';

const read=name=>readFileSync(new URL('../rung/dist/'+name+'.js',import.meta.url),'utf8');
const lessons=runInNewContext(read('lessons')+'\nlessons');
const bank=[...loadBank().drillBank.items.values()];
const map={
  forms:'General/forms',agreement:'General/agreement',tense:'General/tense',voice:'General/voice',
  vocab:'General/vocabulary',detail:'Reading/detail',order:'Reading/sequence',
  proof:'IELTS Reading/True False Not Given',infer:'Reading/inference',logic:'General/reasoning'
};
const groups=Map.groupBy(bank,q=>q.topic+'/'+q.code);
const sample=[...groups.values()].map((qs,i)=>qs[(7*i+3)%qs.length]);
if(process.argv.includes('--blind')){
  for(const {id,prompt,context,options} of sample)console.log(JSON.stringify({id,context,prompt,options}));
  process.exit(0);
}
if(process.argv.includes('--map')){
  for(const q of bank)console.log([q.id,q.lesson,q.topic,q.level,q.code,map[q.topic]].join('\t'));
  process.exit(0);
}
// Choices recorded from stems, passages and shuffled options only. This is
// a regression fixture for one item per template, not an expert certification.
const choices='CCCBCCCDDBCDBBBDCACBABCBADCBBBDCCACDACBADDBABCCBADABBCADAAABBBBDBCDCCDCACACACABCAABACACDACBDAABDCBCBACDDDDDDCBBABAABDBABCBCDDDABCBACDBBACCBABCBBCADBAD';
const {summary,cells}=audit(bank);
assert.equal(lessons.length,25);
assert.equal(new Set(lessons.map(l=>l.id)).size,25);
assert.equal(bank.length,11000);
assert.equal(groups.size,150);
assert.equal(sample.length,choices.length);
assert.equal(cells.length,50);
assert.equal(new Set(bank.map(q=>q.id)).size,11000);
const clean=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim();
const seen=new Set();
for(const q of bank){
  const stem=clean((q.context||'')+' '+q.prompt);
  assert.ok(!seen.has(stem),'Repeated prompt and context '+q.id);
  seen.add(stem);
  assert.ok(lessons.some(l=>l.id===q.lesson)&&Object.hasOwn(map,q.topic),q.id);
  assert.ok(q.source&&q.why.length>15&&q.skill&&q.level>=1&&q.level<=5,q.id);
  assert.doesNotMatch(JSON.stringify(q),/\b(?:undefined|NaN|TODO|lorem ipsum)\b|\$\{/i,q.id);
  assert.ok(q.options.length===(q.topic==='proof'?3:4)&&q.options.every(s=>s.trim()),q.id);
  assert.equal(new Set(q.options.map(s=>s.trim().toLowerCase())).size,q.options.length,q.id);
  assert.ok(Number.isInteger(q.answer)&&q.options[q.answer],q.id);
  if(q.skill==='reading')assert.ok(q.context?.trim(),q.id);
  if(q.reasons){
    assert.ok(q.reasons.length===q.options.length&&q.reasons.every(s=>s.trim()),q.id);
    assert.ok(q.why.startsWith(q.reasons[q.answer]),q.id);
  }
}
for(const [i,q] of sample.entries())assert.equal('ABCD'[q.answer],choices[i],q.id);
for(const cell of cells){
  assert.equal(cell.count,220);
  assert.equal(cell.patterns,3);
}
const topics=Object.fromEntries([...Map.groupBy(bank,q=>q.topic)].map(([k,qs])=>[k,qs.length]));
console.log(JSON.stringify({lessons:lessons.length,...summary,topics,distinctStems:seen.size,
  reasons:bank.filter(q=>q.reasons).length,sample:sample.length}));
