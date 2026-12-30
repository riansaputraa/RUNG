import {useEffect,useState} from 'react';
import {Go,Heading,Icon,Item} from './shared.jsx';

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
function Time({start,minutes}){
  const [now,setNow]=useState(Date.now);
  useEffect(()=>{
    const id=setInterval(()=>setNow(Date.now()),1000);
    return ()=>clearInterval(id);
  },[]);
  const left=minutes*60000-(now-start);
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
  return <section className="glass list">
    <Item to="simulasi" title={draft?'Lanjutkan sesi TOEFL ITP':'TOEFL ITP · Level 1'} icon="graduation-cap"
      detail={draft?.only!=null?'Selesaikan latihan sebelum memulai tryout.':'140 soal RUNG · 115 menit · Koreksi otomatis'}/>
    <Item to="bank/sesi/ibt" title="TOEFL iBT" icon="book-open-text" detail="4 bagian · Practice Test 1 dari ETS · Koreksi mandiri"/>
    <Item to="bank/sesi/ielts" title="IELTS Academic" icon="globe-2" detail="4 bagian · British Council · Koreksi mandiri"/>
  </section>;
}
export function Guided({examId,skill}){
  const exam=Object.hasOwn(exams,examId)?exams[examId]:null;
  const sections=exam&&chosen(exam,skill);
  if(!sections?.length||examId==='itp')return <Go to="bank">Kembali ke Bank Soal</Go>;
  const pack=examId+'-'+(skill||'tryout');
  const [session,set]=useState(()=>db.guided?.drafts[pack]);
  const section=sections[session?.index||0];
  const back=skill?'bank/skill/'+examId:'bank/tryout';
  function persist(next){
    const store=db.guided??={drafts:{},history:[]};
    store.drafts[pack]=next;
    set(next);
    save();
  }
  function start(){
    const now=Date.now();
    persist({kind:'guided',pack,exam:examId,skill:skill||'',started:now,updated:now,sectionStart:now,index:0,results:[],input:{}});
  }
  function update(name,value){
    persist({...session,updated:Date.now(),input:{...session.input,[name]:value}});
  }
  function submit(event){
    event.preventDefault();
    const time=Date.now(),{input}=session;
    const result={id:section.id,name:section.name,elapsed:time-session.sectionStart,
      ...input,...(section.max?{right:Number(input.right),max:section.max}:{})};
    const results=[...session.results,result];
    if(results.length===sections.length){
      markActivity(time);
      db.guided.history.unshift({...session,input:{},results,time});
      delete db.guided.drafts[pack];
      save();
      location.replace('#progres/'+session.started);
    }else{
      persist({...session,input:{},results,index:session.index+1,sectionStart:time,updated:time});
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
      <p>Waktu sebagai panduan. Jawaban tetap bisa disimpan setelah waktu habis. RUNG tidak menghitung skor resmi.</p>
      <button className="cta" onClick={start}>{skill?'Mulai latihan':'Mulai tryout'}</button>
    </section>:<form key={section.id} className="glass list" onSubmit={submit}>
      <div className="row"><small>Bagian {session.index+1} dari {sections.length} · {exam.source}</small><Time start={session.sectionStart} minutes={section.minutes}/></div>
      <h2>{section.name}</h2><p>{section.detail}</p>
      {section.note&&<p>{section.note}</p>}
      <div className="buttons">
        <a href={section.link} target="_blank" rel="noopener noreferrer" className="small-btn">Buka soal {section.name}</a>
        {section.key&&<a href={section.key} target="_blank" rel="noopener noreferrer" className="text-link">Lihat kunci di ETS</a>}
      </div>
      {fields.map((title,i)=><label key={i}>{title}
        <textarea rows={5} maxLength={9000} placeholder="Opsional jika kamu menjawab di sumber resmi" value={session.input[i]||''} onChange={e=>update(i,e.target.value)}/>
        {section.fields&&<small>{(session.input[i]||'').trim().split(/\s+/).filter(Boolean).length} kata</small>}
      </label>)}
      {section.max?<label>Jumlah benar menurut kunci (0–{section.max})
        <input required type="number" min="0" max={section.max} step="1" value={session.input.right??''} onChange={e=>update('right',e.target.value)}/>
      </label>:<label>Evaluasi mandiri atau umpan balik pendamping
        <textarea required rows={3} maxLength={1200} value={session.input.feedback||''} onChange={e=>update('feedback',e.target.value)} placeholder="Apa yang sudah baik dan perlu dilatih?"/>
      </label>}
      <small>Jawaban tersimpan otomatis. Hasil ini dicatat sebagai penilaian mandiri.</small>
      <button className="cta" disabled={!section.max&&!session.input.feedback?.trim()}>{session.index+1===sections.length?'Simpan hasil':'Simpan dan lanjut'}</button>
    </form>}
  </div>;
}
