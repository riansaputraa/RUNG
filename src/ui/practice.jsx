import {useEffect,useState} from 'react';
import {Go,Heading,Icon,Item} from './shared.jsx';
import {mockForms} from './mock-content.mjs';

export function ModeChoice({value,set,minutes,external=false}){
  return <div className="practice-choice" role="group" aria-label="Cara berlatih">
    <div className="seg">
      {['learn','test'].map(m=><button type="button" key={m} aria-pressed={value===m} onClick={()=>set(m)}>
        {m==='learn'?'Mode Belajar':'Mode Tes'}
      </button>)}
    </div>
    <small>{value==='learn'?(external?'Tanpa timer · Evaluasi mandiri di sumber latihan':'Tanpa timer · Pilihan pertama langsung dibahas'):
      (minutes?minutes+' menit':'1 menit per soal')+' · Pembahasan setelah selesai'}</small>
  </div>;
}

const ets='https://www.ets.org/pdfs/toefl/toefl-ibt-full-length-practice-test-1.pdf#page=';
const council='https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic/';
export const exams={
  itp:{title:'TOEFL ITP',sections:[
    {id:'listening',name:'Listening',detail:'50 soal · 35 menit'},
    {id:'structure',name:'Structure & Written Expression',detail:'40 soal · 25 menit'},
    {id:'reading',name:'Reading',detail:'50 soal · 55 menit'}
  ]},
  ibt:{title:'TOEFL iBT',source:'ETS · Practice Test 1',sections:[
    {id:'reading',name:'Reading',minutes:30,detail:'Dua modul · 20 + 20 soal',max:40,link:ets+2,key:ets+13},
    {id:'listening',name:'Listening',minutes:29,detail:'Dua modul · 18 + 16 soal',max:34,link:ets+15,key:ets+25,
      note:'PDF menyediakan naskah. Gunakan rekaman latihan ETS atau minta pendamping membacakan naskah tanpa memperlihatkannya.'},
    {id:'writing',name:'Writing',minutes:23,detail:'Susun kalimat, tulis email dan diskusi akademik',link:ets+27,key:ets+32,
      fields:['Build a Sentence · 10 jawaban','Write an Email','Write for an Academic Discussion']},
    {id:'speaking',name:'Speaking',minutes:8,detail:'Listen and Repeat dan Take an Interview',link:ets+33,
      note:'Minta pendamping membacakan instruksi. Jawab secara lisan dan catat umpan balik setelah selesai.'}
  ]},
  ielts:{title:'IELTS Academic',source:'British Council',sections:[
    {id:'listening',name:'Listening',minutes:30,detail:'4 bagian · 40 soal',max:40,link:council+'listening'},
    {id:'reading',name:'Reading',minutes:60,detail:'3 bagian · 40 soal',max:40,link:council+'reading'},
    {id:'writing',name:'Writing',minutes:60,detail:'Dua tugas menulis',link:council+'writing',fields:['Task 1 · Minimal 150 kata','Task 2 · Minimal 250 kata']},
    {id:'speaking',name:'Speaking',minutes:14,detail:'3 bagian · 11–14 menit',link:council+'speaking',
      note:'Kerjakan wawancara, monolog dan diskusi bersama pendamping. Catat evaluasinya setelah selesai.'}
  ]}
};
const chosen=(exam,skill)=>skill?exam.sections.filter(s=>s.id===skill):exam.sections;
export function guidedTitle(a){
  const exam=exams[a.exam];
  return exam.title+(a.skill?' · '+chosen(exam,a.skill)[0].name:'');
}
function Time({start,minutes,expire}){
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{
    const id=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(id);
  },[]);
  const left=minutes*60000-(now-start);
  useEffect(()=>{if(left<=0)expire()},[left,expire]);
  return <strong role="timer" aria-label="Sisa waktu latihan">{left>0?itpExam.clock(left):'Waktu acuan habis'}</strong>;
}
export function SkillMenu({examId}){
  const exam=Object.hasOwn(exams,examId)?exams[examId]:exams.itp;
  return <section className="glass list">
    <div className="seg exam-tabs">
      {Object.entries(exams).map(([id,e])=><a key={id} aria-current={e===exam?'page':undefined} href={'#bank/skill/'+id}>{e.title}</a>)}
    </div>
    {exam===exams.itp&&db.itpExam?.draft?
      <Item to="simulasi" icon="clock-3" title="Lanjutkan sesi ITP" detail="Tuntaskan sesi ini sebelum memulai bagian lain."/>:
      exam.sections.map(s=><Item key={s.id} to={(exam===exams.itp?'simulasi/':'bank/sesi/'+examId+'/')+s.id} icon={skillIcon(s.id)}
        title={s.name} detail={s.detail+(s.minutes?' · '+exam.source:'')}/>)}
  </section>;
}
const skillIcon=id=>({reading:'book-open',listening:'headphones',speaking:'volume',writing:'pen-line',structure:'pen-line'}[id]);
export function Tryouts(){
  const draft=db.itpExam?.draft;
  const current=['itp-02-full','ibt-02-full','ielts-ac-03-full','ielts-gt-03-full'];
  const drafts=db.mockExam?.drafts||{};
  const featured=current.map(id=>mockForms.find(form=>form.id===id)).filter(Boolean);
  const previous=mockForms.filter(form=>!current.includes(form.id)&&!drafts[form.id]);
  const resumable=mockForms.filter(form=>!current.includes(form.id)&&drafts[form.id]);
  const row=form=><Item key={form.id} to={'bank/tryout/'+form.id} icon="graduation-cap" title={form.title}
    detail={drafts[form.id]?'Lanjutkan sesi':form.pilot?'Paket ringkas':form.id==='ibt-02-full'?'90 menit · Soal tetap':
      form.id.includes('-03-')?'40 soal Listening · Audio 15:38':form.format}/>;
  const legacy=<Item to="simulasi" title={draft?'Lanjutkan sesi TOEFL ITP':'TOEFL ITP Level 1 · Paket 01'} icon="graduation-cap"
    detail={draft?.only!=null?'Selesaikan sesi yang sedang berjalan.':'140 soal · 115 menit'}/>;
  return <section className="glass list">
    {draft&&legacy}
    {resumable.map(row)}
    {featured.map(row)}
    <details className="tryout-archive">
      <summary>Paket lainnya</summary>
      {!draft&&legacy}
      {previous.map(row)}
      <Item to="bank/sesi/ibt" title="Panduan tryout TOEFL iBT" icon="book-open-text" detail="Contoh ETS"/>
      <Item to="bank/sesi/ielts" title="Panduan tryout IELTS Academic" icon="globe-2" detail="Contoh British Council"/>
    </details>
  </section>;
}
export function Guided({examId,skill}){
  const exam=Object.hasOwn(exams,examId)?exams[examId]:null;
  const sections=exam&&chosen(exam,skill);
  if(!sections?.length||examId==='itp')return <Go to="bank">Kembali ke Bank Soal</Go>;
  const pack=examId+'-'+(skill||'tryout');
  const [training,setTraining]=useState(skill?'learn':'test');
  const [session,set]=useState(()=>db.guided?.drafts[pack]);
  const section=sections[session?.index||0];
  const back=skill?'bank/skill/'+examId:'bank/tryout';
  const timed=session?.training==='test'&&!session.reviewing;
  const end=timed?session.sectionStart+section.minutes*60000:0;
  useEffect(()=>{
    if(!timed)return;
    const lock=()=>{
      if(Date.now()>=end&&db.guided?.drafts[pack]===session)seal(end);
    };
    lock();
    document.addEventListener('visibilitychange',lock);
    return ()=>document.removeEventListener('visibilitychange',lock);
  },[session]);
  function persist(next){
    const store=db.guided??={drafts:{},history:[]};
    store.drafts[pack]=next;
    set(next);
    save();
  }
  function start(){
    const now=Date.now();
    persist({kind:'guided',training,pack,exam:examId,skill:skill||'',started:now,updated:now,sectionStart:now,index:0,results:[],input:{}});
  }
  // Freeze every section before revealing any evaluation field or answer link.
  function seal(now){
    if(db.guided?.drafts[pack]!==session)return;
    const locked=[...(session.locked||[]),{...session.input,elapsed:now-session.sectionStart,timedOut:now>=end}];
    const reviewing=locked.length===sections.length;
    persist({...session,locked,reviewing,index:reviewing?0:session.index+1,
      sectionStart:now,updated:now,input:reviewing?locked[0]:{}});
    document.querySelector('.guided h1')?.focus();
  }
  function update(name,value){
    if(timed&&Date.now()>=end)return seal(end);
    persist({...session,updated:Date.now(),input:{...session.input,[name]:value}});
  }
  function submit(event){
    event.preventDefault();
    if(db.guided?.drafts[pack]!==session)return;
    if(timed)return seal(Math.min(Date.now(),end));
    const time=Date.now(),{input}=session;
    const result={id:section.id,name:section.name,elapsed:time-session.sectionStart,
      ...input,...(section.max?{right:Number(input.right),max:section.max}:{})};
    const results=[...session.results,result];
    if(results.length===sections.length){
      markActivity(time);
      const {locked,...summary}=session;
      if(!db.guided.history.some(h=>h.started===session.started))db.guided.history.unshift({...summary,input:{},results,time});
      delete db.guided.drafts[pack];
      save();
      location.replace('#progres/'+session.started);
    }else{
      persist({...session,input:session.locked?.[session.index+1]||{},results,index:session.index+1,sectionStart:time,updated:time});
      header('bank');
      document.querySelector('.guided h1')?.focus();
    }
  }
  const fields=section.fields||(section.max?['Lembar jawaban · satu nomor per baris']:[]);
  return <div className="guided">
    <a className="text-link" href={'#'+back}>Kembali ke Bank Soal</a>
    <div className="heading"><h1 tabIndex="-1">{skill?'Latihan':'Tryout'} {exam.title}</h1></div>
    {!session?<section className="glass list">
      <h2>{exam.source}</h2>
      <p>Buka soal resmi dari tiap bagian di tab baru. Kerjakan di sana atau gunakan lembar jawaban RUNG. Cocokkan dengan kunci atau masukkan evaluasi pendamping.</p>
      {examId==='ibt'&&<p>Paket PDF ETS versi 2026 memakai soal tetap. Jumlah soal berbeda dari ujian adaptif.</p>}
      {examId==='ielts'&&<p>Pilih paket lengkap Academic pada setiap bagian. Gunakan nomor paket yang sama sepanjang sesi.</p>}
      {sections.map(s=><div className="item" key={s.id}><Icon name={skillIcon(s.id)}/><span className="grow"><strong>{s.name}</strong><small>{s.detail}</small></span><small>{s.minutes} menit</small></div>)}
      {skill?<ModeChoice value={training} set={setTraining} minutes={section.minutes} external/>:<strong>Mode Tes · Waktu per bagian</strong>}
      <p>Latihan mandiri. RUNG tidak mengendalikan audio atau isi tautan eksternal. Nilai dan umpan balik diisi sendiri, tanpa skor resmi.</p>
      {training==='test'&&<p>Timer terus berjalan. Jawaban dikunci saat waktu bagian habis. Evaluasi dibuka setelah seluruh sesi selesai.</p>}
      <button className="cta" onClick={start}>{skill?'Mulai latihan':'Mulai tryout'}</button>
    </section>:<form key={section.id} className="glass list" onSubmit={submit}>
      <div className="row"><small>Bagian {session.index+1} dari {sections.length} · {exam.source}</small>{timed?<Time start={session.sectionStart} minutes={section.minutes} expire={()=>seal(end)}/>:<strong>{session.reviewing?'Evaluasi setelah tes':session.training?'Mode Belajar':'Evaluasi mandiri'}</strong>}</div>
      <h2>{section.name}</h2><p>{section.detail}</p>
      {section.note&&<p>{section.note}</p>}
      <div className="buttons">
        <a href={section.link} target="_blank" rel="noopener noreferrer" className="small-btn">Buka soal {section.name}</a>
        {!timed&&section.key&&<a href={section.key} target="_blank" rel="noopener noreferrer" className="text-link">Lihat kunci di ETS</a>}
      </div>
      {fields.map((title,i)=><label key={i}>{title}
        <textarea readOnly={session.reviewing} rows={5} maxLength={9000} placeholder="Opsional jika kamu menjawab di sumber resmi" value={session.input[i]||''} onChange={e=>update(i,e.target.value)}/>
        {section.fields&&<small>{(session.input[i]||'').trim().split(/\s+/).filter(Boolean).length} kata</small>}
      </label>)}
      {timed?<small>Waktu habis atau lanjut ke bagian berikutnya akan mengunci jawaban.</small>:section.max?<label>Jumlah benar menurut kunci (0–{section.max})
        <input required type="number" min="0" max={section.max} step="1" value={session.input.right??''} onChange={e=>update('right',e.target.value)}/>
      </label>:<label>Evaluasi mandiri atau umpan balik pendamping
        <textarea required rows={3} maxLength={1200} value={session.input.feedback||''} onChange={e=>update('feedback',e.target.value)} placeholder="Apa yang sudah baik dan perlu dilatih?"/>
      </label>}
      <small>Jawaban tersimpan otomatis. Hasil ini dicatat sebagai penilaian mandiri.</small>
      <button className="cta" disabled={!timed&&!section.max&&!session.input.feedback?.trim()}>{timed?(session.index+1===sections.length?'Selesaikan tes':'Kunci dan lanjut'):session.index+1===sections.length?'Simpan hasil':'Simpan dan lanjut'}</button>
    </form>}
  </div>;
}
