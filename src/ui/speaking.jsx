import {useRef,useState} from 'react';
import {Heading} from './shared.jsx';
import {Recorder} from './pronunciation.jsx';

const route='#bank/berbicara';
export const speakingTasks=[
  {id:'daily',title:'Mengubah pesanan',level:'Dasar',role:'Pelanggan',goal:'Jelaskan perubahan pada pesanan.',
    turns:[['What would you like to change in your order?','Could I have tea instead of coffee?'],['Would you prefer it hot or cold?','Hot tea, please.']]},
  {id:'campus',title:'Memesan ruang belajar',level:'Dasar',role:'Mahasiswa',goal:'Sepakati ruang tenang dan waktu pemesanan.',
    turns:[['Which quiet study room would you like, and at what time?','I’d like Room Two at three in the afternoon.'],['That time is unavailable. What alternative time works for you?','Four thirty would work for me.']]},
  {id:'interview',title:'Wawancara kampus',level:'Menengah',role:'Peserta wawancara',goal:'Jawab pertanyaan lanjutan dengan contoh.',
    turns:[['Tell me about a time you helped a group solve a problem.','I organised a short meeting when our group missed a deadline.'],['What would you do differently next time?','I would agree on smaller deadlines at the start.']]},
  {id:'work',title:'Menyepakati jadwal kerja',level:'Lanjut',role:'Anggota tim',goal:'Usulkan jadwal baru dan jelaskan alasannya.',
    turns:[['Can we move the workshop to Monday?','Monday conflicts with an existing training session.'],['What time should we offer instead?','Tuesday morning would give the team more time to prepare.']]}
];
const review=['Jawaban menanggapi pertanyaan','Lancar dengan jeda yang membantu','Ucapan cukup jelas untuk dipahami'];

function Session({task}){
  const example=useRef(null);
  const [draft,setDraft]=useState(()=>db.speaking?.drafts[task.id]||
    {id:crypto.randomUUID(),kind:'speaking',pack:task.id,started:Date.now(),updated:0,index:0,checks:[]});
  const last=task.turns.length-1;
  const store=()=>db.speaking??={drafts:{},history:[]};
  function update(next){
    if(store().history.some(x=>x.id===draft.id))return;
    const value={...draft,...next,updated:Date.now()};
    store().drafts[task.id]=value;
    save();
    setDraft(value);
  }
  function finish(){
    const data=store();
    if(draft.index!==last||data.history.some(x=>x.id===draft.id))return;
    const time=Date.now();
    data.history.unshift({...draft,time});
    delete data.drafts[task.id];
    markActivity(time);
    save();
    location.replace('#progres');
  }
  return <div className="writing-page">
    <a href={route}>← Latihan berbicara</a>
    <Heading title={task.title}/>
    <p>{task.level} · Peranmu {task.role}. {task.goal}</p>
    <p>Rekaman tinggal di tab ini selama latihan terbuka. Muat ulang atau keluar akan membuang semua klip. Posisi giliran tetap tersimpan.</p>
    {task.turns.map(([prompt,sample],i)=><section key={prompt} hidden={i!==draft.index} className="glass writing-card writing-stack">
      <h2>Giliran {i+1} dari {task.turns.length}</h2>
      <p lang="en">{prompt}</p>
      <details><summary>Contoh tanggapan</summary><p lang="en">{sample}</p></details>
      <Recorder example={example} visible={i===draft.index} session/>
    </section>)}
    {draft.index===last&&<fieldset className="glass writing-card">
      <legend>Tinjauan mandiri</legend>
      {review.map((label,i)=><label className="writing-criterion" key={label}>
        <input type="checkbox" checked={draft.checks.includes(i)}
          onChange={e=>update({checks:e.target.checked?[...draft.checks,i]:draft.checks.filter(n=>n!==i)})}/>
        {label}
      </label>)}
    </fieldset>}
    <div className="writing-actions">
      {draft.index>0&&<button className="small-btn" onClick={()=>update({index:draft.index-1})}>Giliran sebelumnya</button>}
      {draft.index<last?<button className="small-btn" onClick={()=>update({index:draft.index+1})}>Giliran berikutnya</button>:
        <button className="small-btn" onClick={finish}>Selesaikan percakapan</button>}
    </div>
  </div>;
}
export function SpeakingPractice({id}){
  const task=speakingTasks.find(x=>x.id===id);
  if(task)return <Session key={id} task={task}/>;
  return <div className="writing-page"><a href="#bank/paket">← Paket soal</a><Heading title="Latihan berbicara"/>
    <div className="writing-catalog">{speakingTasks.map(x=><a className="glass writing-card" key={x.id} href={route+'/'+x.id}>
      <small>{x.level}</small><h2>{x.title}</h2><span>{x.goal}</span></a>)}</div></div>;
}
