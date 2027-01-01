import React,{useEffect,useState} from 'react';
import {formats,levels,states,newPack,newQuestion,parsePack,template,validate,validAudio} from './model.mjs';

const letters='ABCD';
const download='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(template,null,2));
const status=item=>item?states[item.status]+` · v${item.revision}`:'Paket baru';

function Preview({doc,q,number}){
  return <section className="panel ed-preview">
    <div className="ed-kicker">Pratinjau pelajar</div>
    <h2>{doc.title||'Judul paket'}</h2>
    <small>{formats[doc.track]} · {levels[doc.level-1]} · {doc.questions.length} soal</small>
    {doc.material&&<p className="ed-copy">{doc.material}</p>}
    {validAudio(doc.audio)&&<>
      <audio controls preload="none" src={doc.audio} aria-label="Pratinjau audio"/>
      <details><summary>Transkrip</summary><p>{doc.transcript}</p></details>
    </>}
    {q&&<div className="ed-example">
      <small>Soal {number} dari {doc.questions.length}</small>
      {q.context&&<p>{q.context}</p>}
      <h3>{q.prompt||'Teks pertanyaan'}</h3>
      {q.options.map((text,i)=><div key={i} className={q.answer===i?'ed-correct':''}>
        <b>{letters[i]}</b> {text||'…'} {q.answer===i&&<strong>✓ Kunci</strong>}
      </div>)}
      {q.why&&<p>{q.why}</p>}
    </div>}
    {doc.source&&<small>Sumber · {doc.source}</small>}
  </section>;
}

function Question({q,change}){
  function option(i,value){
    const options=q.options.slice();
    options[i]=value;
    change({options});
  }
  return <div className="ed-form">
    <label>ID soal<input name="question-id" value={q.id} placeholder="pagi-01" onChange={e=>change({id:e.target.value})}/></label>
    <label>Teks bacaan (opsional)<textarea rows="2" value={q.context} onChange={e=>change({context:e.target.value})}/></label>
    <label>Pertanyaan<textarea name="prompt" rows="2" value={q.prompt} onChange={e=>change({prompt:e.target.value})}/></label>
    <div className="ed-row"><strong>Pilihan jawaban</strong>
      {q.options.length<4&&<button className="ed-link" onClick={()=>change({options:[...q.options,'']})}>+ Pilihan</button>}
      {q.options.length>2&&<button className="ed-link" onClick={()=>change({options:q.options.slice(0,-1),
        answer:q.answer===q.options.length-1?null:q.answer})}>Hapus terakhir</button>}
    </div>
    {q.options.map((v,i)=><label className="ed-option" key={i}>{letters[i]||i+1}
      <input aria-label={'Pilihan '+(letters[i]||i+1)} value={v} onChange={e=>option(i,e.target.value)}/>
    </label>)}
    <label>Kunci jawaban<select name="answer" value={q.answer??''} onChange={e=>change({answer:e.target.value===''?null:Number(e.target.value)})}>
      <option value="">Pilih kunci</option>
      {q.options.slice(0,4).map((v,i)=><option key={i} value={i}>{letters[i]} · {v}</option>)}
    </select></label>
    <label>Pembahasan<textarea name="why" rows="3" value={q.why} onChange={e=>change({why:e.target.value})}/></label>
  </div>;
}

function Metadata({doc,change,lessons,editing}){
  const field=name=>({name,value:doc[name],onChange:e=>change({[name]:e.target.value})});
  return <div className="ed-form">
    <label>Judul paket atau materi<input {...field('title')} placeholder="Contoh · Daily routines"/></label>
    <label>ID paket<input {...field('id')} disabled={editing} placeholder="rutinitas"/></label>
    <div className="ed-pair">
      <label>Jalur<select {...field('track')}>{Object.entries(formats).map(([id,t])=><option key={id} value={id}>{t}</option>)}</select></label>
      <label>Tingkat<select name="level" value={doc.level} onChange={e=>change({level:Number(e.target.value)})}>
        {levels.map((v,i)=><option key={v} value={i+1}>{v}</option>)}</select></label>
    </div>
    <label>Topik untuk progres<select {...field('lesson')}>{lessons.map(l=>
      <option key={l.id} value={l.id}>{l.topic} · {l.title}</option>)}</select></label>
    <label>Materi<textarea {...field('material')} rows="4" placeholder="Materi tanpa soal akan muncul di Pustaka materi."/></label>
    <label>Sumber<input {...field('source')} placeholder="Penulis, izin atau rujukan materi"/></label>
    <label>URL audio (opsional)<input {...field('audio')} placeholder="https://… atau ./assets/rekaman.mp3"/></label>
    {doc.audio&&<label>Transkrip audio<textarea {...field('transcript')} rows="3"/></label>}
  </div>;
}

function errorText(e){
  const code=e.message||'';
  if(code.includes('EDITOR_ONLY'))return 'Akses pengelola diperlukan.';
  if(code.includes('STALE_REVISION'))return 'Versi sudah berubah. Kembali ke daftar dan muat ulang sebelum menyunting.';
  const row=code.match(/(INVALID_ROW|DUPLICATE_ROW) (\d+)/);
  if(row)return `Baris ${row[2]} · ${row[1]==='DUPLICATE_ROW'?'ID soal sudah digunakan.':'Periksa soal dan kunci jawaban.'}`;
  if(code.includes('REVIEW_REQUIRED'))return 'Lengkapi catatan peninjauan.';
  return 'Belum bisa menyimpan. Periksa isian dan koneksi, lalu coba lagi.';
}

export function Editor({api,lessons,pack}){
  const [index,setIndex]=useState(null);
  const [doc,setDoc]=useState(null);
  const [item,setItem]=useState(null);
  const [notes,setNotes]=useState('');
  const [current,select]=useState(0);
  const [tab,setTab]=useState('pack');
  const [busy,setBusy]=useState(false);
  const [dirty,setDirty]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');
  const [confirmArchive,askArchive]=useState(false);
  function load(openLinked=true){
    setError('');
    api.list().then(next=>{
      setIndex(next);
      const entry=openLinked&&next.items.find(row=>row.document.id===pack);
      if(entry)open(entry.document,entry,false,next);
    }).catch(()=>setError('Daftar tidak bisa dimuat. Periksa koneksi dan akses pengelola.'));
  }
  useEffect(load,[]);
  useEffect(()=>{
    if(!dirty)return;
    const warn=e=>{e.preventDefault();e.returnValue=true};
    window.addEventListener('beforeunload',warn);
    return ()=>window.removeEventListener('beforeunload',warn);
  },[dirty]);
  function open(document,entry=null,imported=false,catalog=index){
    const check=validate(document,catalog,entry?.document.id);
    const bad=check.rows.findIndex(r=>r.length);
    setDoc(document);setItem(entry);setNotes(entry?.notes||'');setDirty(imported);
    setMessage(imported?'Impor siap ditinjau. Belum ada perubahan di server.':'');
    setError('');askArchive(false);select(Math.max(0,bad));
    setTab(imported&&document.questions.length&&!check.errors.length?'questions':'pack');
  }
  async function readFile(e){
    const file=e.target.files[0];if(!file)return;
    e.target.value='';
    try{open(parsePack(await file.text(),lessons),null,true)}
    catch(e){setError(e.message)}
  }
  if(!index)return <section className="panel ed-box"><p role="status">{error||'Memuat daftar…'}</p>
    {error&&<button className="btn soft" onClick={load}>Coba lagi</button>}</section>;
  if(!doc)return <>
    <div className="ed-row ed-actions">
      <button className="btn primary" onClick={()=>open(newPack())}>+ Paket baru</button>
      <label className="btn soft ed-upload">Impor JSON<input type="file" accept=".json,application/json" onChange={readFile}/></label>
      <a className="ed-link" download="templat-rung.json" href={download}>Unduh templat</a>
    </div>
    {error&&<p role="alert">{error}</p>}
    {message&&<p role="status">{message}</p>}
    <div className="section-head"><h2>Koleksi pengelola</h2><a href="#bank">Lihat Bank Soal</a></div>
    {!index.items.length?<div className="panel ed-empty"><h2>Mulai dengan paket pertama</h2>
      <p>Tambahkan materi, soal dan audio. Tinjau hasilnya sebelum dibagikan ke pelajar.</p>
      <button className="btn soft" onClick={()=>open(template,null,true)}>Coba paket contoh</button></div>:
      <div className="rows">{index.items.map(row=><article key={row.document.id} className="panel ed-list">
        <div><small>{formats[row.document.track]} · {row.document.questions.length} soal · {row.document.id}</small>
          <h3>{row.document.title}</h3></div>
        <span className={'ed-status '+row.status}>{status(row)}</span>
        <button className="btn soft" onClick={()=>open(row.document,row)}>Sunting</button>
      </article>)}</div>}
  </>;
  const check=validate(doc,index,item?.document.id);
  const q=doc.questions[current];
  function markDirty(){setDirty(true);setError('');setMessage('');askArchive(false)}
  function change(patch){setDoc({...doc,...patch});markDirty()}
  function goTo(section){
    setTab(section);
    const tabs=document.querySelector('.ed-tabs');
    if(tabs.getBoundingClientRect().top<0)tabs.scrollIntoView({block:'start'});
  }
  function add(){
    select(doc.questions.length);goTo('questions');
    change({questions:[...doc.questions,newQuestion()]});
  }
  function remove(){
    if(!window.confirm('Hapus soal ini dari suntingan?'))return;
    change({questions:doc.questions.filter((_,i)=>i!==current)});
    select(Math.max(0,current-1));
  }
  async function save(action){
    if(busy)return;
    setBusy(true);setError('');setMessage('');
    try{
      const revision=await api.save(doc,notes,item?.revision||0,action);
      const updated={revision,status:action,document:doc,notes,
        published:action==='published'?revision:action==='archived'?null:item?.published};
      setItem(updated);setDirty(false);askArchive(false);
      const reserved={...index.reserved};
      for(const row of doc.questions)reserved[row.id]=doc.id;
      setIndex({items:[updated,...index.items.filter(i=>i.document.id!==doc.id)],reserved});
      setMessage(action==='published'?'Versi '+revision+' sudah terbit.':action==='draft'?'Draf tersimpan.':'Paket diarsipkan.');
    }catch(e){setError(errorText(e))}
    finally{setBusy(false)}
  }
  const bad=check.rows.filter(r=>r.length).length;
  return <fieldset disabled={busy} className="ed-edit" data-dirty={dirty}>
    <div className="ed-row ed-actions">
      <button className="ed-link" onClick={()=>{
        if(dirty&&!window.confirm('Tinggalkan suntingan yang belum disimpan?'))return;
        setDoc(null);setDirty(false);setMessage('');
        if(pack)history.replaceState(null,'','#admin/konten');
        load(false);
      }}>← Daftar paket</button>
      <span className={'ed-status '+(item?.status||'')}>{status(item)}</span>
      {dirty&&<small>Perubahan belum disimpan</small>}
      {item?.status==='draft'&&item.published&&<small>Pelajar masih melihat v{item.published}</small>}
    </div>
    <div className="ed-layout">
      <section className="panel ed-box">
        <div className="ed-tabs">
          <button aria-pressed={tab==='pack'} onClick={()=>setTab('pack')}>Paket & audio</button>
          <button aria-pressed={tab==='questions'} onClick={()=>setTab('questions')}>Soal ({doc.questions.length})</button>
        </div>
        {tab==='pack'?<>
          <Metadata doc={doc} lessons={lessons} change={change} editing={!!item}/>
          <button className="ed-link" onClick={add}>+ Tambah soal</button>
        </>:<>
          <div className="ed-row ed-numbers">{doc.questions.map((_,i)=>
            <button key={i} aria-label={'Baris '+(i+1)} aria-pressed={i===current}
              className={check.rows[i].length?'ed-issue':''} onClick={()=>select(i)}>{i+1}</button>)}
            <button className="ed-link" onClick={add}>+ Soal</button></div>
          {q?<><Question q={q} change={patch=>change({questions:doc.questions.map((row,i)=>i===current?{...q,...patch}:row)})}/>
            <button className="ed-remove" onClick={remove}>Hapus soal {current+1}</button></>:
            <p>Tambahkan soal pertama atau simpan paket ini sebagai materi bacaan.</p>}
        </>}
      </section>
      <div className="ed-side">
        <section className="panel ed-box ed-form">
          <h2>Peninjauan</h2>
          {check.errors.length>0&&<button className="ed-issue" onClick={()=>goTo('pack')}>{check.errors.join(' ')}</button>}
          {bad>0&&<div className="ed-errors"><strong>{bad} baris perlu diperbaiki</strong>
            {check.rows.map((issues,i)=>issues.length>0&&<button key={i} onClick={()=>{select(i);goTo('questions')}}>
              Baris {i+1} · {issues.join(' ')}</button>)}</div>}
          <label>Catatan peninjauan (internal)<textarea name="notes" rows="2" placeholder="Wajib sebelum terbit. Periksa kunci dan izin sumber."
            value={notes} onChange={e=>{setNotes(e.target.value);markDirty()}}/></label>
          {error&&<p role="alert">{error}</p>}
          {message&&<p role="status">{message}</p>}
          <div className="ed-row">
            <button className="btn soft" disabled={!check.valid} onClick={()=>save('draft')}>Simpan draf</button>
            <button className="btn primary" disabled={!check.valid||!notes.trim()} onClick={()=>save('published')}>Terbitkan</button>
          </div>
          {item&&item.status!=='archived'&&(confirmArchive?<div className="ed-row">
            <p>Paket akan hilang dari katalog. Riwayat pelajar tetap tersedia.</p>
            <button className="ed-remove" onClick={()=>save('archived')}>Ya, arsipkan</button>
            <button onClick={()=>askArchive(false)}>Batal</button>
          </div>:<button className="ed-remove" disabled={dirty} onClick={()=>askArchive(true)}>Arsipkan</button>)}
        </section>
        <Preview doc={doc} q={q} number={current+1}/>
      </div>
    </div>
  </fieldset>;
}
