import {useEffect,useState} from 'react';
import {Heading,Icon} from '../ui/shared.jsx';
import {readings} from '../ui/readings.mjs';
import {downloads,offlineOwner,removeDownload,saveDownload} from './storage.mjs';
import {install,installPrompt,worker} from './install.mjs';

function catalog(){
  const chapters=lessons.map(l=>({id:'bab-'+l.id,type:'Bab',title:l.title,summary:l.summary,
    paragraphs:[l.intro,l.rule,...l.examples.flat(),l.tip].filter(Boolean),
    practice:l.prompt&&l.answer?{prompt:l.prompt,solution:l.answer,why:l.why}:null}));
  const texts=readings.map(r=>({id:r.id,type:'Bacaan',title:r.title,summary:r.topic,paragraphs:r.passage,
    practice:{prompt:'Apa arti “'+r.terms[0][0]+'” dalam bacaan ini?',solution:r.terms[0][1]},source:r.source?.[0]}));
  const audio=rungUI.audio().topics.map(p=>({id:p.id,type:'Audio',title:p.title,summary:p.topic,
    paragraphs:p.lines.map(l=>l.speaker+' · '+l.text),
    practice:{prompt:'Tuliskan kalimat pembuka dari rekaman ini.',solution:p.lines[0].text},
    src:p.src,duration:p.duration}));
  return [...chapters,...texts,...audio].map(entry=>({
    ...entry,version:JSON.stringify([entry.paragraphs,entry.practice,entry.duration])
  }));
}
const bytes=value=>new Intl.NumberFormat('id-ID',{maximumFractionDigits:1}).format(value/1024)+' KiB';
export function OfflineLink(){
  return <a className="reading-link glass" href="#offline"><Icon name="download" size={21}/>
    <strong>Unduhan</strong><small>Belajar tanpa koneksi</small><Icon name="arrow" size={17}/></a>;
}
export function OfflineLibrary(){
  const owner=offlineOwner();
  const [items,setItems]=useState([]),[type,setType]=useState('Bab');
  const [busy,setBusy]=useState(''),[message,report]=useState(''),[prompt,setPrompt]=useState(installPrompt);
  const [ready,setReady]=useState(false),[sizes,setSizes]=useState({});
  const [entries]=useState(catalog);
  const active=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  useEffect(()=>{
    if(owner)downloads(owner).then(setItems,()=>report('Unduhan tidak dapat dibuka.'));
    worker.then(registration=>{
      if(!registration)return;
      if(registration.active)setReady(true);
      else navigator.serviceWorker.ready.then(()=>setReady(true));
    });
    const change=()=>setPrompt(installPrompt());
    window.addEventListener('rung-install',change);
    return ()=>window.removeEventListener('rung-install',change);
  },[owner]);
  useEffect(()=>{
    if(type!=='Audio')return;
    const request=new AbortController();
    Promise.all(entries.filter(entry=>entry.src).map(async entry=>{
      try{
        const response=await fetch(entry.src,{method:'HEAD',signal:request.signal});
        const length=Number(response.headers.get('content-length'));
        return [entry.id,response.ok&&length>0?length:0];
      }catch{return [entry.id,0]}
    })).then(pairs=>{if(!request.signal.aborted)setSizes(Object.fromEntries(pairs))});
    return ()=>request.abort();
  },[entries,type]);
  async function change(entry,remove=false){
    if(!owner||busy)return;
    setBusy(entry.id);report('');
    try{
      if(remove)await removeDownload(owner,entry.id);
      else{
        let audio;
        if(entry.src){
          const response=await fetch(entry.src);
          if(!response.ok)throw Error('audio');
          audio=await response.blob();
          if(!audio.size||audio.size>4*1024*1024)throw Error('audio');
        }
        const {src,...data}=entry;
        await saveDownload(owner,{...data,audio,size:new Blob([JSON.stringify(data)]).size+(audio?.size||0)});
      }
      setItems(await downloads(owner));report(remove?'Unduhan dihapus.':'Unduhan siap dibuka.');
    }catch{report('Perubahan gagal. Periksa koneksi dan ruang penyimpanan.')}
    finally{setBusy('')}
  }
  return <section className="offline-list">
    <Heading title="Unduhan"/>
    <div className="glass offline-card">
      <h2>{active?'RUNG terpasang':'Pasang RUNG'}</h2>
      {!active&&<p>Di Chrome atau Edge, pilih <strong>Instal aplikasi</strong> dari menu browser. Di Safari iPhone atau iPad, pilih <strong>Bagikan → Tambah ke Layar Utama</strong>.</p>}
      <div className="offline-actions">
        {prompt&&!active&&<button type="button" className="small-btn" onClick={()=>install().catch(()=>report('Buka menu browser untuk memasang RUNG.'))}>Pasang</button>}
        {ready&&owner&&<a className="small-btn" href="./offline.html">Buka unduhan · {items.length}</a>}
      </div>
      {!ready&&<p>Siapkan akses luring lewat browser yang mendukung pemasangan aplikasi.</p>}
      {!owner&&<p>Masuk ulang saat online untuk mengaktifkan unduhan.</p>}
    </div>
    <h2>Pilih materi</h2>
    <div className="seg" role="group" aria-label="Jenis unduhan">{['Bab','Bacaan','Audio'].map(k=>
      <button className="small-btn" type="button" key={k} aria-pressed={type===k} onClick={()=>setType(k)}>{k}</button>)}</div>
    <p role="status">{message}</p>
    <div className="offline-assets">{entries.filter(e=>e.type===type).map(entry=>{
      const saved=items.find(item=>item.id===entry.id);
      const size=saved?.size||(entry.src?(sizes[entry.id]||0):new Blob([JSON.stringify(entry)]).size);
      return <article className="glass offline-card" key={entry.id}>
        <h2>{entry.title}</h2><p>{entry.summary} · {size?bytes(size):'Ukuran tersedia setelah diunduh'}</p>
        <div className="offline-actions">
          {saved&&<a className="small-btn" href={'./offline.html#'+entry.id}>Buka unduhan</a>}
          {(!saved||saved.version!==entry.version)&&<button className="small-btn" type="button" disabled={!owner||!ready||!!busy}
            onClick={()=>change(entry)}>{busy===entry.id?'Mengunduh…':saved?'Perbarui unduhan':'Unduh'}</button>}
          {saved&&<button className="small-btn" type="button" disabled={!!busy} onClick={()=>change(entry,true)}>Hapus unduhan</button>}
        </div>
      </article>;
    })}</div>
  </section>;
}
