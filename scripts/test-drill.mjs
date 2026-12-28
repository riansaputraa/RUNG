import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {audit,results} from './audit-drill.mjs';

function load(reorder=false, hostname='localhost') {
  const context=createContext({location:{hostname},window:{addEventListener(){}},localStorage:{getItem(){return null}}});
  for (const file of ['library','drive-links','reading','lessons','vocab','scenarios','drill-transfer','drill-bank','drill']){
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
const questions=[...drillBank.items.values()].filter(q=>q.id.startsWith('v1/'));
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
    const items=drilling.pool({track},new Map());
    assert.equal(items.filter(q=>q.version==='v1').length,n);
    assert.equal(items.length,n+n/10);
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
  for(const {id} of drilling.pool(cfg,seen))if(id!==second[0])seen.set(id,true);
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

const all=[...drillBank.items.values()];
const fresh=all.filter(q=>q.version==='v2');
test('R21 · 50 kelompok masing-masing tiga pola dan 220 soal, tanpa duplikat',()=>{
  const signature=q=>(q.context+' '+q.prompt).toLowerCase().replace(/[^\p{L}]/gu,'');
  assert.equal(new Set(all.map(signature)).size,11000);
  assert.equal(fresh.length,1000);
  const {cells}=audit(all),{patterns,summary}=audit(fresh);
  assert.equal(cells.length,50);
  assert.ok(cells.every(c=>c.count===220&&c.patterns===3&&c.scenes===40));
  assert.ok(patterns.every(p=>p.count===20&&p.answers>1&&p.scenes===20));
  assert.equal(patterns.length,50);
  assert.equal(summary.skills.reading,500);
  for(const q of fresh){
    checkQuestion(q);
    assert.equal(q.version,q.id.split('/')[0]);
    assert.match(q.source,/^RUNG · .+ · v2$/);
    assert.equal(q.reasons.length,q.options.length);
    assert.equal(new Set(q.reasons).size,q.options.length);
    assert.ok(q.why.startsWith(q.reasons[q.answer]));
    for(const [j,reason] of q.reasons.entries()){
      assert.ok(reason.trim().length>15,q.id);
      if(j!==q.answer)assert.ok(q.why.includes('ABCD'[j]+' · '+reason),q.id);
    }
    if(q.skill==='reading')assert.ok(q.context.length>=40,q.id);
  }
});

// A second key from the facts in each setting, independent of option order.
const fixtures=`pier test lampu isyarat
bakery clean mangkuk adonan
shelter inspect tangki air
clinic repair jam ruang tunggu
gallery polish lemari pajangan
arena install papan skor
market calibrate timbangan
ferry check mesin tiket
inn assemble rak bagasi
garden print label tanaman
hall adjust proyektor
lab disinfect baki sampel
station update peta rute
diner replace penggiling kopi
press service mesin cetak
museum paint papan penyambutan
camp mount panel surya
school varnish meja baca
stagehouse hang tirai panggung
rental wash kano`.split('\n');
const tasks=[
  'guide boats','mix the dough','store drinking water','show the time','display rare coins',
  'show the results','weigh fresh produce','sell boarding tickets','hold heavy bags','identify the plant',
  'show a short film','hold samples','help passengers','grind coffee','produce posters',
  'greet visitors','generate electricity','support large books','hide scene changes','carry two passengers'
];
const actions='menguji membersihkan memeriksa memperbaiki memoles memasang mengalibrasi mengecek merakit mencetak menyetel mendisinfeksi memperbarui mengganti merawat mengecat memasang memernis menggantung mencuci'.split(' ');
test('R21 · kunci 1.000 soal baru cocok dengan referensi terpisah setelah pengacakan',()=>{
  const claims=['False|Not Given|True|False|Not Given','Not Given|True|False|Not Given|True','True|False|Not Given|True|False'];
  const names='Ari Bella Chen Dina Evan Farah Gita Hugo Indra Jo Kai Lina'.split(' ');
  const rooms=['Blue Room','Green Room','Red Room','Gold Room'];
  fixtures.forEach((setting,i)=>{
    const [scene,v,...id]=setting.split(' ');
    const prefix='v2/'+scene+'/'+v+'/';
    const qs=fresh.filter(q=>q.id.startsWith(prefix));
    assert.equal(qs.length,50,scene);
    const pick=(...choices)=>choices[i%choices.length];
    const third=v+(/sh$|ch$/.test(v)?'es':'s');
    const ing=v.replace(/e$/,'')+'ing';
    const participle=v==='hang'?'hung':v+(v.endsWith('e')?'d':'ed');
    const [a,b,c,d]=[0,1,2,3].map(k=>names[(k+i)%12]);
    const item=qs.find(q=>q.code==='inventory').context.split('one ')[1].slice(0,-1);
    const keys={
      describer:pick('damaged','dirty','new','old'),command:v,'purpose-link':pick('so that','in order to'),
      'preposition-complement':ing,'perfect-infinitive':'to have '+participle,
      ready:pick('are','is'),'question-tag':pick("can't they","won't they"),number:pick('are','is'),
      'relative-head':pick('are','is'),fraction:pick('are','is'),
      routine:third,ended:v,duration:pick('have been ','has been ')+ing,'future-clause':pick(v,third),
      'wish-past':'had '+participle,receiver:'The '+item,'passive-command':'be '+participle,
      'past-progress':'was being '+participle,'past-perfect-passive':'had already been '+participle,
      reporting:'to have '+participle,inventory:id.join(' '),'work-note':(v==='mount'?'memasang pada penyangga':actions[i])+' '+id.join(' '),
      available:pick('sedang dipamerkan','sedang dipinjam','tersimpan di gudang','sudah dipesan'),
      defer:pick('ditunda','dimajukan','dibatalkan','diserahkan'),
      reservation:pick('memberi izin','mengesampingkan','tetap terbuka','menyampaikan keraguan'),
      desk:a,collection:rooms[(i+1)%4],substitute:c,amendment:pick('Tuesday','Wednesday'),minutes:c,
      handoff:b,stops:rooms[i%4],timeline:pick('Monday','Tuesday'),reassign:d,adjacent:c,
      use:'To '+tasks[i],label:pick('To prevent','To require','To get visitors','To set'),
      caution:pick('Unconvinced','Hopeful'),comparison:pick('Setup time','The groups received different'),
      nonresponse:pick('The user base','Enough nonrespondents'),
      reason:pick('The room was flooded','The tutor was sick'),eligibility:b,alternative:pick('Find a guide','The guide is sufficient'),
      contrapositive:pick('Its approval status is uncertain','The request has not been approved'),exceptions:b
    };
    for(const q of qs){
      const expected=q.topic==='proof'?claims[i%3].split('|')[q.level-1]:keys[q.code];
      const partial=['use','label','caution','comparison','nonresponse','reason','alternative','contrapositive','reservation','available','defer'].includes(q.code);
      const valid=q.options.filter(o=>partial?o.startsWith(expected):o===expected);
      assert.equal(valid.length,1,q.id+' '+expected);
      assert.equal(q.options[q.answer],valid[0],q.id);
      if(q.code==='work-note')assert.ok(valid[0].endsWith(id.join(' ')),q.id);
    }
  });
});

test('R21 · dua sesi per topik memakai 15 pola tanpa mengulang ID, sesi pendek berganti pola',()=>{
  for(const topic of Object.keys(drillBank.topics)){
    const cfg={topic,count:15,level:'up',mode:'fresh'},seen=new Map();
    for(let n=0;n<2;n++){
      const ids=drilling.select(cfg,seen);
      const rows=ids.map(id=>drillBank.items.get(id));
      assert.equal(new Set(rows.map(q=>q.code)).size,15,topic);
      assert.equal(rows.filter(q=>q.version==='v2').length,5);
      for(const q of rows){
        assert.ok(!seen.has(q.id));
        seen.set(q.id,true);
      }
    }
    const used=new Map();
    for(let n=0;n<3;n++){
      const [id]=drilling.select({...cfg,level:'3',count:1},used);
      used.set(id,true);
    }
    assert.equal(new Set([...used.keys()].map(id=>drillBank.items.get(id).code)).size,3);
  }
});

test('R21 · pisahkan percobaan pertama, pengulangan, penerapan dan sesi belum lengkap',()=>{
  const old=questions.find(q=>q.topic==='order'&&q.level===5);
  const next=drillBank.items.get('v2/pier/test/order/adjacent');
  const trial=(q,answer)=>({pack:'drill',order:[q.id],answers:[answer]});
  const history=[{pack:'drill',order:[next.id],answers:[]},trial(next,next.answer),
    trial(next,(next.answer+1)%4),trial(old,old.answer)];
  const row=results(drillBank,history)[4];
  assert.deepEqual({...row},{label:'Sangat sulit',attempts:2,first:1,correct:0,transfer:1,passed:0});
});
