import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';

function load(reorder=false, hostname='localhost') {
  const context=createContext({location:{hostname},window:{addEventListener(){}},localStorage:{getItem(){return null}}});
  for (const file of ['library','drive-links','reading','lessons','vocab','scenarios','drill-bank','drill']){
    const url=new URL('../rung/dist/'+file+'.js',import.meta.url);
    runInContext(readFileSync(url,'utf8'),context,{filename:file+'.js'});
  }
  if(reorder)runInContext(`
    for(const pack of packs.reverse())pack.questions.reverse();
    for(const scene of drillScenes.reverse())scene.events.reverse();
    for(const deck of vocabDecks.reverse())deck.cards.reverse();
  `,context);
  return runInContext('({packs,books,lessons,vocabDecks,drillScenes,availablePacks,legacyQuestions,drillBank,drilling})',context);
}
const {packs,books,lessons,vocabDecks,drillScenes,legacyQuestions,drillBank,drilling}=load();
const questions=[...drillBank.items.values()];
const checkQuestion=q=>{
  assert.ok(q.source&&q.skill&&q.level&&q.topic&&q.prompt&&q.why.length>15,q.id);
  assert.ok(lessons.some(l=>l.id===q.lesson),q.id);
  assert.ok(q.options.length>=3 && q.options.every(o=>o.trim()),q.id);
  assert.equal(q.options.length,new Set(q.options.map(o=>o.toLowerCase().trim())).size,q.id);
  assert.ok(Number.isInteger(q.answer)&&q.options[q.answer],q.id);
  assert.doesNotMatch(JSON.stringify(q),/undefined|NaN|\$\{/,q.id);
};

test('13 paket dan 123 kunci lama tetap dapat dirujuk, dengan enam adaptasi terpisah',()=>{
  const keys={
    present:'BCDAACDBCA','daily-words':'BDACBADCBA','toefl-words':'BDBACBDCBA',
    parts:'CABDCABDCA',tenses:'BDACBDACBD',idioms:'BCADBCADBC',affixes:'BACDBACDBA',
    'itp-structure':'BDA',tourism:'CADBCADBCA',dinosaurs:'DCBAADBDBC',
    mediterranean:'CBAABAABDC',boredom:'BACBACDBAC',artists:'BCCDADABCB'
  };
  assert.equal(packs.length,13);
  assert.equal(legacyQuestions.size,123);
  for(const p of packs){
    if(!p.mini)assert.ok(books[p.book]?.url,p.id);
    for(const q of p.questions){
      checkQuestion(q);
      assert.equal(legacyQuestions.get(q.id),q);
      assert.equal('ABCD'[q.answer],keys[p.id][q.slot],q.id);
      assert.equal(q.publication,p.adapted?'review':'original');
      assert.ok(['general','itp','ibt','ielts'].includes(q.track),q.id);
    }
  }
  const published=load(false,'rung.example').availablePacks;
  assert.equal(published.length,7);
  assert.equal(published.flatMap(p=>p.questions).length,63);
  assert.ok(published.every(p=>!p.adapted));
});

test('10.000 kombinasi unik tanpa menghitung opsi, angka atau tanda baca',()=>{
  assert.equal(questions.length,10000);
  const signatures=new Set();
  const matrix=new Map();
  const patterns=new Map();
  for(const q of questions){
    checkQuestion(q);
    assert.equal(q.publication,'original',q.id);
    assert.ok(q.tracks.length&&drillBank.topics[q.topic]&&drillBank.levels[q.level-1],q.id);
    const signature=(q.context+' '+q.prompt).toLowerCase().replace(/[^\p{L}]/gu,'');
    assert.ok(!signatures.has(signature),q.id);
    signatures.add(signature);
    const cell=q.topic+'/'+q.level;
    matrix.set(cell,(matrix.get(cell)||0)+1);
    patterns.set(q.code,(patterns.get(q.code)||0)+1);
  }
  assert.equal(matrix.size,50);
  assert.ok([...matrix.values()].every(n=>n===200));
  assert.equal(patterns.size,100);
  assert.ok([...patterns.values()].every(n=>n===100));
  for(const [track,n] of Object.entries({general:5000,itp:9000,ibt:5000,ielts:6000})){
    assert.equal(drilling.pool({track},new Map()).length,n);
  }
});

test('ID, pilihan, kunci dan pembahasan tidak berubah jika sumber diurutkan ulang',()=>{
  const shuffled=load(true);
  for(const [id,q] of [...legacyQuestions,...drillBank.items]){
    const after=shuffled.legacyQuestions.get(id) || shuffled.drillBank.items.get(id);
    assert.equal(JSON.stringify(after),JSON.stringify(q),id);
  }
});

test('Dua putaran tanpa pengulangan, stok habis, prioritas baru dan pengulangan kesalahan',()=>{
  const cfg={level:'2',topic:'tense',track:'general',count:100,mode:'fresh'};
  const first=drilling.select(cfg,new Map());
  const seen=new Map(first.map(id=>[id,true]));
  const second=drilling.select(cfg,seen);
  assert.equal(new Set([...first,...second]).size,200);
  for(const id of second.slice(1))seen.set(id,true);
  const last=drilling.select(cfg,seen);
  assert.equal(last[0],second[0]);
  assert.equal(new Set(last).size,100);
  const id=first[0], answer=drillBank.items.get(id).answer;
  const bad={order:[id],answers:[(answer+1)%4]},good={order:[id],answers:[answer]};
  cfg.mode='wrong';
  assert.deepEqual([...drilling.select(cfg,drilling.stats([bad,good]))],[id]);
  assert.equal(drilling.select(cfg,drilling.stats([good,bad])).length,0);
  const levels=drilling.select({level:'up',count:100},new Map()).map(id=>drillBank.items.get(id).level);
  assert.deepEqual([...levels],Array.from({length:100},(_,i)=>1+Math.floor(i/20)));
});

// Independent references for the current 100 verbs, including US spellings.
// Check the answer text after shuffling, not merely the index bounds.
function expected(e,next,card) {
  const {verb:v,role,object}=e;
  const exceptions={
    write:'wrote written',lead:'led',sweep:'swept',read:'read',cut:'cut',teach:'taught',
    draw:'drew drawn',choose:'chose chosen',hang:'hung',sell:'sold',
    scan:'scanned',submit:'submitted',carry:'carried',fit:'fitted',verify:'verified',
    wrap:'wrapped',plan:'planned'
  };
  const [past,pp=past]=(exceptions[v]||v+(v.endsWith('e')?'d':'ed')).split(' ');
  const g=({tie:'tying',scan:'scanning',submit:'submitting',fit:'fitting',
    cut:'cutting',wrap:'wrapping',plan:'planning'})[v]||v.replace(/e$/,'')+'ing';
  const s=({carry:'carries',verify:'verifies',teach:'teaches',polish:'polishes',fix:'fixes'})[v]||v+'s';
  const task=v+' '+object, action=e.meaning+' '+e.what;
  return {
    noun:'The '+role,verb:v,object,gerund:g,infinitive:'to '+v,relative:'whose',parallel:g,'look-forward':g,
    habit:s,they:v,does:'Does',negative:v,both:'are',every:'knows',aside:'has',each:'is',clause:'remains',inversion:'does',
    yesterday:past,tomorrow:v,now:'is '+g,did:v,promise:'will '+v,interrupted:'was '+g,already:'had … '+pp,
    deadline:'will have '+pp,counterfactual:'would have '+pp,reported:'would '+v,
    agent:'the '+role,by:'by',be:'was',participle:pp,modal:'must be '+pp,'future-passive':'will be '+pp,
    being:'is being '+pp,'perfect-passive':'been '+pp,reduced:pp,'past-modal':'should have been '+pp,
    job:e.who,thing:e.what,action:e.meaning,word:card[0],'object-en':object,translate:card[2],
    replace:action,example:card[3],change:'The '+next.role+' will '+task+'.',contrast:'Membantu '+e.who+' '+action,
    person:'The '+role,task:v[0].toUpperCase()+task.slice(1),activity:g+' '+object,completed:past+' '+object
  };
}

// In each column the passage supports, contradicts, or does not address the claim.
const claims={
  match:['before lunch','after lunch','had help'],
  absent:['came to','attended the meeting','chaired'],
  cost:['recorded in writing','purely verbal','extra pay'],
  neither:['assigned work','worked on Sunday','Saturday'],
  prior:['same month','a year earlier','never held'],
  'exception-rule':['optional','compulsory','attended voluntarily'],
  necessary:['showed a pass','without showing','bought'],
  enough:['fulfilled','without submitting','guaranteed'],
  qualifier:['At least one','Every trial','Most trials'],
  causality:['same week','separate contribution','entire increase']
};

test('Kunci untuk 100 pola sesuai bentuk kata, tugas, kartu atau pernyataan yang dinilai',()=>{
  const cards=new Map(vocabDecks.flatMap(d=>d.cards.map(c=>[d.id+'/'+c[0],c])));
  const answers=new Map();
  for(const scene of drillScenes){
    const events=scene.events.slice().sort((a,b)=>a.slot-b.slot);
    events.forEach((e,i)=>answers.set(scene.code+'/'+e.verb,expected(e,events[(i+1)%5],cards.get(e.card))));
  }
  const adjectives=['careful','skillful','patient','efficient','confident','competent','diligent','professional'];
  const proofs=new Set();
  for(const q of questions){
    const ref=answers.get(q.id.split('/').slice(1,3).join('/'));
    const answer=q.options[q.answer];
    let key=ref[q.code];
    if(q.code==='does')key=q.prompt.includes('and a trainee')?'Do':'Does';
    else if(q.code==='both')key=q.prompt.startsWith('Both')?'are':'is';
    else if(q.code==='aside')key=q.prompt.startsWith('Two trainees')?'have':'has';
    else if(q.code==='inversion')key=q.prompt.includes('assistants working')?'do':'does';
    else if(q.code==='be')key=q.prompt.includes('every week')?'is':'was';
    else if(q.code==='adj'||q.code==='adverb'){
      const possible=adjectives.map(w=>q.code==='adj'?w:w+'ly').filter(w=>q.options.includes(w));
      assert.equal(possible.length,1,q.id);
      key=possible[0];
      assert.ok(q.why.includes(key),q.id);
    } else if(q.topic==='proof'){
      const match=claims[q.code].map(phrase=>q.prompt.includes(phrase));
      assert.equal(match.filter(Boolean).length,1,q.id);
      key=['True','False','Not Given'][match.indexOf(true)];
      proofs.add(q.code+'/'+key);
    } else if(q.skill==='reading'){
      const tasks=['assignment','correction','reversal','request','purpose','priority','dependency','deduce'];
      const activities=['scope','before','delay','reverse-log'];
      key=tasks.includes(q.code)?ref.task:activities.includes(q.code)?ref.activity:ref.person;
      const evidence=q.code==='before'?ref.completed:q.code==='delay'?ref.task:key;
      assert.ok(q.context.toLowerCase().includes(evidence.toLowerCase()),q.id);
    }
    assert.equal(answer,key,q.id);
  }
  assert.equal(proofs.size,30);
});
