import {useEffect,useRef,useState} from 'react';
import {Heading,Icon} from './shared.jsx';
import {writingTask,writingTasks} from './writing-tasks.mjs';
import {addWritingVersion,applyWritingSuggestion,countWords,newWritingDraft,
  rejectWritingSuggestion,undoWritingSuggestion,writingSuggestions} from './writing-revisions.mjs';

const limit=8000;
const formats=['Semua',...new Set(writingTasks.map(task=>task.format))];
const shelf=()=>db.writing??={drafts:{},history:[]};
const writingUrl='#bank/menulis';

export function WritingPracticeLink(){
  return <a className="reading-link glass" href={writingUrl}>
    <Icon name="pen-line" size={21}/><strong>Latihan menulis</strong>
    <small>Kalimat, paragraf, dan esai</small><Icon name="arrow" size={17}/>
  </a>;
}

function WritingCatalog(){
  const [format,choose]=useState('Semua');
  const drafts=db.writing?.drafts||{};
  return <div className="writing-page">
    <a href="#bank/paket">← Paket soal</a>
    <Heading title="Latihan menulis"/>
    <div className="writing-actions" role="group" aria-label="Format tugas">{formats.map(item=>
      <button type="button" key={item} className="small-btn" aria-pressed={item===format} onClick={()=>choose(item)}>{item}</button>)}</div>
    <div className="writing-catalog">
      {writingTasks.filter(task=>format==='Semua'||format===task.format).map(task=>
        <a key={task.id} className="glass writing-card" href={writingUrl+'/'+task.id}>
          <small>{task.format} · {task.level}</small>
          <h2>{task.title}</h2>
          <span>{drafts[task.id]?.text?'Lanjut draf':'Buka tugas'} <Icon name="arrow" size={16}/></span>
        </a>)}
    </div>
  </div>;
}

function TaskPrompt({task}){
  return <section className="glass writing-card">
    <h2>Instruksi tugas</h2>
    <p lang="en">{task.prompt}</p>
    {task.cues&&<ul lang="en">{task.cues.map(cue=><li key={cue}>{cue}</li>)}</ul>}
    {task.chart&&<table className="writing-chart">
      <caption lang="en">{task.chart.title}</caption>
      <thead><tr><th scope="col">Ruang</th>{task.chart.years.map(year=><th key={year} scope="col">{year}</th>)}</tr></thead>
      <tbody>{task.chart.rows.map(([name,...values])=>
        <tr key={name}><th scope="row" lang="en">{name}</th>{values.map((n,i)=><td key={task.chart.years[i]}>{n}</td>)}</tr>)}</tbody>
    </table>}
    <details><summary>Contoh untuk tugas sejenis</summary><p lang="en">{task.example}</p></details>
  </section>;
}

function Criteria({task,checked,change}){
  return <section className="glass writing-card">
    <h2>Panduan peninjauan mandiri</h2>
    {task.criteria.map(([name,reason],i)=>{
      return <label key={name} className="writing-criterion">
        <input type="checkbox" checked={checked.includes(i)} onChange={e=>change(i,e.target.checked)}/>
        <span><strong>{name}</strong><small>{reason}</small></span>
      </label>;
    })}
  </section>;
}

function Compare({draft}){
  const [id,select]=useState('');
  const saved=draft.versions.find(version=>version.id===id)||draft.versions[0];
  if(!saved)return <p id="writing-compare">Belum ada versi. Simpan versi atau tinjau tulisan untuk mulai membandingkan.</p>;
  return <div className="writing-compare" id="writing-compare">
    <label>Versi pembanding<select value={saved.id} onChange={e=>select(e.target.value)}>
      {draft.versions.map((version,i)=><option key={version.id} value={version.id}>{i===0?'Awal':version.label} · versi {i+1}</option>)}
    </select></label>
    <div className="writing-pair">
      <section className="glass writing-card"><h3>Versi yang dipilih</h3><p lang="en" data-writing-before>{saved.text}</p></section>
      <section className="glass writing-card"><h3>Tulisan saat ini</h3><p lang="en" data-writing-after>{draft.text}</p></section>
    </div>
  </div>;
}

function WritingEditor({task}){
  const [draft,setDraft]=useState(()=>db.writing?.drafts[task.id]||newWritingDraft(task.id));
  const [review,setReview]=useState(false),[compare,setCompare]=useState(false),[status,setStatus]=useState('');
  const suggestionTitle=useRef(null);
  useEffect(()=>{if(review)suggestionTitle.current?.focus()},[review]);
  const suggestions=review?writingSuggestions(draft.text,draft.dismissed,task.level):[];
  function currentDraft(){
    const store=shelf();
    const current=store.drafts[task.id];
    if(store.history.some(result=>result.id===draft.id)){
      location.replace('#progres/menulis/'+draft.id);
      return false;
    }
    if(current&&(current.id!==draft.id||current.updated>draft.updated&&current.text!==draft.text)){
      setDraft(current);setStatus('Draf terbaru dimuat dari akun. Periksa tulisannya sebelum melanjutkan.');
      return false;
    }
    return true;
  }
  function persist(next,message='Draf tersimpan di perangkat.'){
    if(!next||!currentDraft())return;
    const current={...next,updated:Math.max(Date.now(),draft.updated+1)};
    shelf().drafts[task.id]=current;
    save();
    setDraft(current);
    setStatus(canSave?message:'Penyimpanan perangkat tidak tersedia.');
  }
  function finish(){
    if(!draft.text.trim()||!currentDraft())return;
    const store=shelf(),time=Date.now();
    const {undo,dismissed,updated,...result}=draft;
    store.history.unshift({...result,time});
    delete store.drafts[task.id];
    markActivity(time);
    save();
    location.replace('#progres/menulis/'+draft.id);
  }
  return <div className="writing-page">
    <a href={writingUrl}>← Latihan menulis</a>
    <Heading title={task.title}><span>{task.format} · {task.level}</span></Heading>
    <div className="writing-layout">
      <div className="writing-stack">
        <TaskPrompt task={task}/>
        <section className="glass writing-card">
          <label className="writing-response"><strong>Tulisanmu</strong>
            <textarea lang="en" maxLength={limit} value={draft.text} rows={10} spellCheck={false}
              onChange={e=>persist({...draft,text:e.target.value,undo:null})} />
          </label>
          <div className="writing-actions">
            <span>{countWords(draft.text)} kata</span>
            <button className="small-btn" type="button" disabled={!draft.text.trim()} onClick={()=>{
              persist({...draft,versions:addWritingVersion(draft,'Versi tersimpan')},'Versi tersimpan.');
            }}>Simpan versi</button>
            <button className="small-btn" type="button" disabled={!draft.text.trim()} onClick={()=>{
              if(!draft.versions.length)persist({...draft,versions:addWritingVersion(draft,'Versi awal')});
              if(review)suggestionTitle.current?.focus();
              else setReview(true);
            }}>Tinjau tulisan</button>
            <button className="small-btn" type="button" aria-expanded={compare} aria-controls="writing-compare"
              onClick={()=>setCompare(!compare)}>Bandingkan versi</button>
          </div>
          <p role="status" className="writing-status">{status}</p>
        </section>
        {compare&&<Compare draft={draft}/>}
      </div>
      <div className="writing-stack">
        <Criteria task={task} checked={draft.criteria} change={(i,checked)=>
          persist({...draft,criteria:checked?[...draft.criteria,i]:draft.criteria.filter(index=>index!==i)})}/>
        {review&&<section className="glass writing-card writing-suggestions">
          <h2 tabIndex={-1} ref={suggestionTitle}>Saran revisi</h2>
          <p>Saran berasal dari pola bahasa terbatas. Gunakan panduan tugas untuk meninjau isi dan alur.</p>
          {suggestions.map(suggestion=><article className="writing-suggestion" key={suggestion.id}>
            <h3>{suggestion.type}</h3>
            <p lang="en"><del>{suggestion.before}</del> <span aria-hidden="true">→</span> <ins>{suggestion.after}</ins></p>
            <p>{suggestion.reason}</p>
            <div className="writing-actions">
              <button className="small-btn" type="button" onClick={()=>persist(applyWritingSuggestion(draft,suggestion),'Saran diterapkan.')}>Terima saran</button>
              <button className="small-btn" type="button" onClick={()=>persist(rejectWritingSuggestion(draft,suggestion.id),'Saran dilewati.')}>Tolak saran</button>
            </div>
          </article>)}
          {!suggestions.length&&<p>Tidak ada saran tambahan. Baca kembali tulisan dengan panduan tugas.</p>}
          {draft.undo&&<button className="small-btn" type="button"
            onClick={()=>persist(undoWritingSuggestion(draft),'Tindakan terakhir dibatalkan.')}>Batalkan tindakan terakhir</button>}
        </section>}
        <section className="glass writing-card">
          <h2>Selesaikan latihan</h2>
          <p>Progres mencatat sesi latihan dan hasil peninjauan mandiri. Tidak ada skor ujian resmi.</p>
          <button className="small-btn writing-primary" type="button" disabled={!draft.text.trim()} onClick={finish}>Selesaikan latihan</button>
        </section>
      </div>
    </div>
  </div>;
}

export function WritingPractice({id}){
  const task=writingTask(id);
  return task?<WritingEditor key={task.id} task={task}/>:<WritingCatalog/>;
}

export function WritingResult({id}){
  const result=db.writing?.history.find(item=>item.id===id);
  if(!result)return <div className="writing-page"><Heading title="Hasil menulis belum tersedia"/><a href="#progres">Kembali ke Progres</a></div>;
  const task=writingTask(result.pack);
  return <div className="writing-page">
    <a href="#progres">← Progres</a>
    <Heading title={task?.title||'Latihan menulis'}/>
    <section className="glass writing-card">
      <h2>Latihan menulis selesai</h2>
      <p>{countWords(result.text)} kata · {result.criteria.length} kriteria ditinjau</p>
      <p lang="en" className="writing-final">{result.text}</p>
    </section>
    {task?.modelAnswer&&<details className="glass writing-card"><summary>Contoh susunan yang memenuhi tugas</summary>
      <p lang="en">{task.modelAnswer}</p></details>}
    <Compare draft={result}/>
    <a className="small-btn" href={writingUrl}>Pilih latihan menulis</a>
  </div>;
}
