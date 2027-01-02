import {useLayoutEffect,useState} from 'react';
import {ChapterPractice} from './course.jsx';
import {ReadingContext,ReadingLink,Shelf} from './reading.jsx';
import {ListeningLink,AudioLibrary} from './listen.jsx';
import {PronunciationPractice,PronunciationPracticeLink} from './pronunciation.jsx';
import {WritingPractice,WritingPracticeLink,WritingResult} from './writing.jsx';
import {writingTask} from './writing-tasks.mjs';
import {countWords} from './writing-revisions.mjs';
import {SpeakingPractice,speakingTasks} from './speaking.jsx';
import {MockExam,MockResult,mockRows} from './mock-exam.jsx';
import {PersonalDictionary} from './personal-dictionary.jsx';
import {Classic,Go,Heading,Icon,Item} from './shared.jsx';

import {Guided,SkillMenu,Tryouts,guidedTitle,exams,ModeChoice} from './practice.jsx';

function Lookup(){
  // The offline index and its result list are shared with the printable dictionary.
  useLayoutEffect(()=>{wordLookup.mount()},[]);
  return <div className="classic wb-dict inset">
    <form className="wb-query">
      <label><Icon name="search" size={19}/><input type="search" aria-label="Cari di kamus" placeholder="Inggris atau Indonesia" maxLength={90}/></label>
      <select aria-label="Kelas kata"><option value="">Semua kelas kata</option></select>
    </form>
    <div className="wb-samples">Coba {['went','sikat gigi','break the ice','towel','bank','personal experience'].map(w=>
      <button key={w} data-example={w}>{w}</button>)}</div>
    <div className="wb-info">
      <div className="wb-stats"/>
      <details><summary>Rincian &amp; sumber</summary>
        <p className="wb-counts"/>
        <p>Hasil persis muncul lebih dulu. Periksa kelas kata dan konteks sebelum menyimpan kata.
          Padanan dari sumber terbuka belum semuanya ditinjau satu per satu. Bentuk turunan dan contoh kalimat dihitung terpisah dari kata dan frasa Inggris.
          Tingkat A1–C2, IPA Amerika dan contoh tampil jika tersedia.</p>
        <a href="./assets/dictionary-LICENSE.txt" target="_blank" rel="noopener">Sumber kamus dan contoh</a> ·{' '}
        <a href="./assets/vocabulary-LICENSE.txt" target="_blank" rel="noopener">WordNet dan CMUdict</a>
      </details>
    </div>
    <div className="wb-samples wb-suggest"/>
    <p className="loading-placeholder" role="status">Memuat kamus…</p>
    <div className="wb-results"/>
  </div>;
}
export function Dictionary({param}){
  const deck=study.currentDeck();
  const tab=deck?param:'cari';
  const chapter=deck?.chapter?.number??rungUI.chapter;
  const tabs=[['cari','#kamus','Cari arti','search'],['bab','#kamus/bab'+(chapter?'/'+chapter:''),'Per tema','layers'],
    ['mine','#kamus/mine','Kata saya','bookmark']];
  const print=deck?.chapter?'#kamus/cetak/'+deck.chapter.number:'#kamus/mine/cetak';
  return <div className="study-page dictionary">
    <Heading title="Kamus">
      <div className="seg wb-tabs" role="navigation" aria-label="Bagian Kamus">{tabs.map(([id,to,title,icon])=>
        <a key={id} href={to} aria-current={tab===id?'page':undefined}><Icon name={icon} size={17}/>{title}</a>)}</div>
      <div className="print-slot">{deck?.words.length>0&&<a className="small-btn" href={print}><Icon name="printer" size={18}/>Cetak / PDF</a>}</div>
    </Heading>
    {!deck&&<ReadingContext/>}
    {tab==='mine'?<PersonalDictionary deck={deck}/>:deck?<Classic className="inset" html={study.dictionaryBody(deck)}/>:<Lookup/>}
  </div>;
}

function Catalog({cat}){
  const query=rungUI.view.query||'';
  return <div className="catalog pack-catalog glass">
    <div className="pack-heading">
      <h2>{catalogPacks().length} paket latihan</h2>
      {account?.signedIn()&&<>
        {editorial.editor&&<a className="small-btn" href="#admin">Kelola konten</a>}
        <button className="text-link" data-reload-catalog=""><Icon name="refresh-cw" size={17}/>Perbarui katalog</button>
      </>}
    </div>
    {editorial?.failed&&<p role="alert">Katalog pengelola belum bisa dimuat. Periksa koneksi lalu coba lagi.</p>}
    <div className="controls">
      <div className="filters seg">{[{id:'',name:'Semua'},...categories].map(c=>
        <a key={c.id} href={'#bank/'+(c.id||'paket')} aria-current={cat===c.id?'true':undefined}>{c.name}</a>)}</div>
      <label className="search"><Icon name="search" size={21}/><input id="bank-search" aria-label="Cari paket latihan" type="search" placeholder="Cari paket latihan…" defaultValue={query}/></label>
    </div>
    <div id="listings" dangerouslySetInnerHTML={{__html:listings('bank',cat,query)}}/>
  </div>;
}

function QuickPractice(){
  const view=rungUI.view;
  const checks=study.checks.drafts;
  const pending=lessons.find(l=>checks['cek-'+l.id]);
  const [id,setId]=useState(view.checkTopic||pending?.id||lessons[0].id);
  const lesson=lessons.find(l=>l.id===id);
  const draft=checks['cek-'+id];
  const track=currentTrack();
  const placementDraft=study.placement[track.id]?.draft;
  return <div className="drill-shortcuts">
    <a className="small-btn" href="#latihan/daily"><Icon name="goal" size={18}/>
      {db.drafts.daily?'Lanjut tantangan harian':'Tantangan harian'} · 10 soal</a>
    <a className="small-btn" href={placementDraft?'#tes-awal/soal':'#tes-awal'}><Icon name="clipboard-list" size={18}/>
      {placementDraft?'Lanjut tes awal':'Tes awal'}</a>
    <details className="check-lesson" open={view.checkOpen} onToggle={event=>{view.checkOpen=event.currentTarget.open}}>
      <summary className="small-btn"><Icon name="target" size={18}/>Cek penguasaan &amp; hafalan<Icon name="chevron-down" size={16}/></summary>
      <div className="glass check-topic">
        <label>Materi
          <select value={id} onChange={event=>{view.checkTopic=event.target.value;setId(event.target.value)}}>
            {categories.map(c=><optgroup key={c.id} label={c.name}>
              {lessons.filter(l=>l.topic===c.name).map(l=><option key={l.id} value={l.id}>
                {l.title}{checks['cek-'+l.id]?' · Belum selesai':''}
              </option>)}
            </optgroup>)}
          </select>
        </label>
        <Go to={'latihan/cek-'+id} kind="cta">{draft?'Lanjut cek · '+draft.answers.length+'/5':'Kerjakan 5 soal'}</Go>
        <Go to={'bank/hafalan/'+id} kind="small-btn">Hafalan kata</Go>
        <details key={id} className="check-prompt"><summary>Uji diri · {lesson.prompt}</summary>
          <a href={'#'+curriculum.practice(id)}>Buka latihan terbimbing <Icon name="arrow" size={18}/></a>
        </details>
      </div>
    </details>
  </div>;
}

import {modeLabel} from './training.js';
function DrillMenu(){
  const [training,setTraining]=useState('learn');
  const {topics,levels}=drillBank;
  const [count,setCount]=useState('10');
  const [level,setLevel]=useState('up');
  const total=Number(count);
  const valid=Number.isInteger(total)&&total>=1&&total<=100;
  const difficulty=level==='up'?'Bertahap':level==='mix'?'Acak':levels[Number(level)-1];
  const draft=drilling.draft;
  const groups=[{title:'Grammar & kosakata',icon:'book-a',topics:[]},{title:'Reading',icon:'book-open',topics:[]}];
  const byTopic=new Map();
  for(const q of drillBank.items.values()){
    if(!byTopic.has(q.topic)){
      const row={id:q.topic,name:topics[q.topic],size:0};
      byTopic.set(q.topic,row);
      groups[q.skill==='reading'?1:0].topics.push(row);
    }
    if(!Number(level)||q.level===Number(level))byTopic.get(q.topic).size++;
  }
  function begin(topic){
    if(valid)drilling.start({track:'',topic,level,count:total,mode:'fresh',mixed:!topic},training);
  }
  return <div className="drill-menu">
    {draft&&<div className="glass drill-resume"><Item to="latihan/drill" icon="play" title="Lanjut drilling"
      detail={drilling.title(draft.config)+' · '+draft.answers.length+' dari '+draft.order.length+' soal terjawab'}/></div>}
    <div className="drill-toolbar">
      <h2>Pilih latihan</h2>
      <details className="drill-options">
        <summary><Icon name="settings" size={17}/>Atur sesi · {valid?total+' soal':'Periksa jumlah'} · {difficulty}<Icon name="chevron-down" size={16}/></summary>
        <div className="glass drill-controls">
          <label>Jumlah soal<input name="count" type="number" min="1" max="100" required value={count}
            onChange={e=>setCount(e.target.value)} aria-invalid={!valid}/></label>
          <label>Tingkat kesulitan<select value={level} name="level" onChange={e=>setLevel(e.target.value)}>
            <option value="up">Bertahap</option><option value="mix">Acak semua tingkat</option>
            {levels.map((label,i)=><option key={label} value={i+1}>{label}</option>)}
          </select></label>
        </div>
      </details>
    </div>
    <ModeChoice value={training} set={setTraining} minutes={valid?total:null}/>
    {!valid&&<p role="alert">Masukkan jumlah soal dari 1 sampai 100.</p>}
    <button className="glass drill-mixed" data-topic="" disabled={!valid} onClick={()=>begin('')}>
      <span className="badge"><Icon name="layers" size={24}/></span>
      <span className="grow"><strong>Campuran semua materi</strong><small>
        {total===byTopic.size?'Satu soal dari setiap submateri.':'Soal acak dari grammar, kosakata, dan reading.'}
      </small></span>
      <span className="cta"><Icon name="play" size={17}/>Mulai</span>
    </button>
    <div className="drill-topics">
      {groups.map(group=><section className="glass list" key={group.title}>
        <h2><Icon name={group.icon}/>{group.title}</h2>
        {group.topics.map(({id,name,size},i)=><button key={id} data-topic={id} disabled={!valid||!size}
          onClick={()=>begin(id)} aria-label={'Mulai '+name}>
          <span className="number">{i+1}</span>
          <span className="grow">{name.replace(/^Reading · /,'')}<small>{size.toLocaleString('id-ID')} variasi</small></span>
          <Icon name="circle-play" size={22}/>
        </button>)}
      </section>)}
    </div>
    <QuickPractice/>
  </div>;
}

const modes=[
  ['drill','Drilling','target'],['skill','Keterampilan','headphones'],['tryout','Tryout','graduation-cap'],['paket','Paket soal','notebook-pen']
];
export function Bank({param,cat}){
  const [, ,sub,skill]=location.hash.split('/');
  if(param==='bab'&&curriculum.get(sub))return <ChapterPractice unit={curriculum.get(sub)}/>;
  if(param==='sesi')return <Guided examId={sub} skill={skill}/>;
  if(param==='menulis')return <WritingPractice id={sub}/>;
  if(param==='berbicara')return <SpeakingPractice id={sub}/>;
  if(param==='tryout'&&sub)return <MockExam formId={sub}/>;
  const mode=cat||['reading','listening','pelafalan'].includes(param)?'paket':modes.find(([key])=>key===param)?.[0]||'drill';
  return <div className="bank">
    <Heading title="Bank Soal">{mode==='drill'&&<span className="date">{drillBank.items.size.toLocaleString('id-ID')} variasi soal</span>}</Heading>
    <div className="bank-modes">{modes.map(([id,title,icon])=><a key={id} className="glass" href={'#bank/'+id}
      aria-current={mode===id?'page':undefined}><Icon name={icon} size={21}/>{title}</a>)}</div>
    {mode==='drill'&&<DrillMenu/>}
    {mode==='skill'&&<SkillMenu examId={Object.hasOwn(exams,sub)?sub:'itp'}/>}
    {mode==='tryout'&&<Tryouts/>}
    {param==='reading'?<Shelf practice/>:param==='listening'?<AudioLibrary practice/>:param==='pelafalan'?<PronunciationPractice/>:mode==='paket'&&<>
      <div className="study-libraries"><ReadingLink practice/><ListeningLink practice/><PronunciationPracticeLink/><WritingPracticeLink/>
        <a className="reading-link glass" href="#bank/berbicara"><Icon name="audio-lines"/><strong>Latihan berbicara</strong><small>Percakapan bergiliran</small></a></div>
      <Catalog cat={cat}/></>}
  </div>;
}

const stamp=time=>time?new Date(time).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}):'';
const modeName=a=>(a.pack==='drill'?'Drilling':a.pack===listening.id?'Listening':practiceLabel(a.pack))+(a.training?' · '+modeLabel(a):'');
export function sessionRows(attempts){
  const rows=attempts.map(a=>({time:a.time,type:modeName(a),timedOut:a.timedOut,title:titleFor(a.pack,a),score:a.score+'%',to:'hasil/'+a.time}));
  rows.push(...mockRows());
  for(const a of db.speaking?.history||[])rows.push({
    time:a.time,type:'Latihan berbicara · Tinjauan mandiri',title:speakingTasks.find(t=>t.id===a.pack)?.title||'Latihan berbicara',
    score:a.checks.length+' kriteria ditinjau',to:'progres/berbicara/'+a.id
  });
  for(const a of db.writing?.history||[])rows.push({
    time:a.time,type:'Latihan menulis · Tinjauan mandiri',title:writingTask(a.pack)?.title||'Latihan menulis',
    score:countWords(a.text)+' kata',to:'progres/menulis/'+a.id
  });
  for(const a of db.offlineHistory||[])rows.push({time:a.time,type:'Latihan luring',title:a.title,score:a.score+'%',to:'offline'});
  const exam=db.itpExam||{};
  for(const a of [...(exam.history||[]),...(exam.draft?[exam.draft]:[])]){
    const indices=a.only==null?[0,1,2]:[a.only];
    const right=indices.reduce((n,i)=>n+itpExam.stats(a,i).right,0);
    const total=a.subset?.length||indices.reduce((n,i)=>n+itpExam.sections[i].count,0);
    rows.push({time:a.time||a.started,type:(a.only==null?'Tryout':'Keterampilan')+' · '+(a.training==='learn'?'Mode Belajar':'Mode Tes'),
      title:'TOEFL ITP'+(a.only==null?'':' · '+itpExam.sections[a.only].name),
      score:a.time?right+'/'+total+' benar':a.answers.filter(v=>v!==null).length+'/'+total+' dijawab',
      to:a.time?'simulasi/'+a.started:'simulasi',pending:!a.time,timedOut:a.timeouts?.length>0});
  }
  for(const a of [...(db.guided?.history||[]),...Object.values(db.guided?.drafts||{})]){
    const title=guidedTitle(a);
    rows.push({time:a.time||a.started,type:(a.skill?'Keterampilan':'Tryout')+(a.training?' · '+modeLabel(a):''),title,
      score:a.time?'Evaluasi mandiri':a.results.length+' bagian selesai',
      to:a.time?'progres/'+a.started:'bank/sesi/'+a.exam+(a.skill?'/'+a.skill:''),pending:!a.time});
  }
  const drafts=[drilling.draft,...[db,study.checks,study.listening,study.retries].flatMap(s=>Object.values(s.drafts||{}))];
  for(const a of drafts){
    if(!a||!a.order?.length||!canReview(a))continue;
    rows.push({time:a.started,type:modeName(a),title:titleFor(a.pack,a),pending:true,
      score:a.answers.filter(n=>n>=0).length+'/'+a.order.length+' dijawab',to:'latihan/'+a.pack});
  }
  return rows.sort((a,b)=>(b.time||0)-(a.time||0));
}

export function Progress({attempts,param}){
  if(param==='tryout')return <MockResult id={location.hash.split('/')[2]}/>;
  if(param==='menulis')return <WritingResult id={location.hash.split('/')[2]}/>;
  if(param==='berbicara'){
    const result=db.speaking?.history.find(x=>x.id===location.hash.split('/')[2]);
    return <div className="writing-page"><Heading title={result?'Percakapan selesai':'Hasil belum tersedia'}/>
      {result&&<p>{speakingTasks.find(t=>t.id===result.pack)?.title} · {result.checks.length} kriteria ditinjau mandiri.</p>}
      <a href="#progres">Kembali ke Progres</a></div>;
  }
  const rows=sessionRows(attempts);
  const report=db.guided?.history.find(a=>String(a.started)===param);
  if(report)return <div className="guided">
    <Heading title={guidedTitle(report)}><Go to="progres" kind="small-btn">Semua hasil</Go></Heading>
    <p>Evaluasi mandiri · {modeLabel(report)} · {stamp(report.time)}</p>
    {report.results.map(r=><section key={r.id} className="glass list">
      <h2>{r.name}</h2>{r.timedOut&&<small>Waktu bagian habis</small>}<p>{r.max?r.right+' dari '+r.max+' benar':r.feedback}</p>
      {[r[0],r[1],r[2]].filter(Boolean).map((text,i)=><p key={i}>{text}</p>)}
    </section>)}
  </div>;
  const tests=attempts.filter(a=>a.training==='test');
  const learn=attempts.filter(a=>a.training!=='test');
  const average=list=>Math.round(list.reduce((s,h)=>s+h.score,0)/list.length);
  const avg=learn.length?average(learn):null;
  const stats=[['Sesi selesai',rows.filter(a=>!a.pending).length,'list-checks'],['Belum selesai',rows.filter(a=>a.pending).length,'clock-3'],['Rata-rata latihan',avg===null?'Belum ada nilai':avg+'%','trophy']];
  return <>
    <Heading title="Progres belajar"/>
    <div className="summaries">{stats.map(([label,value,icon])=>
      <div key={label} className="glass list"><Icon name={icon} size={24}/><div><small>{label}</small><h2>{value}</h2></div></div>)}</div>
    {attempts.length>0&&<p className="hint">{learn.length>0&&'Latihan mandiri dan sesi lama: '+learn.length+'. '}{tests.length>0&&'Mode Tes: '+tests.length+' sesi, rata-rata '+average(tests)+'%.'}</p>}
    {attempts.length<histories().reduce((n,list)=>n+list.length,0)&&<p>Sebagian riwayat disimpan, tetapi paketnya tidak tersedia di versi ini.</p>}
    {attempts.length>0&&<section className="glass list trend">
      <h2>Akurasi latihan terakhir</h2>
      {attempts.slice(0,7).reverse().map(a=><div key={a.time}><span>{titleFor(a.pack,a)} · {modeLabel(a)}</span><progress max="100" value={a.score}/><b>{a.score}%</b></div>)}
    </section>}
    <section className="glass list progress exam-records">
      <h2>Riwayat sesi</h2>
      {rows.map((r,i)=><Item key={r.to+i} to={r.to} icon={r.pending?'clock-3':'list-checks'} title={r.title}
        detail={[r.type,stamp(r.time),r.pending?'Belum selesai':r.timedOut?'Selesai · Waktu habis':'Selesai'].filter(Boolean).join(' · ')} side={r.score}/>)}
      {!rows.length&&<p>Hasil latihan dan tryout akan muncul di sini.</p>}
    </section>
  </>;
}
