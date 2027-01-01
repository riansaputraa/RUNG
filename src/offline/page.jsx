import {createRoot} from 'react-dom/client';
import {useEffect,useState} from 'react';
import {downloads,offlineOwner,pendingOffline,removeDownload,queueOfflineResult} from './storage.mjs';

const normalize=text=>text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const formatSize=size=>(size/1024).toLocaleString('id-ID',{maximumFractionDigits:1})+' KiB';
function Player({blob}){
  const [src,set]=useState('');
  useEffect(()=>{
    const url=URL.createObjectURL(blob);set(url);
    return ()=>URL.revokeObjectURL(url);
  },[blob]);
  return <audio controls src={src||undefined} aria-label="Audio unduhan"/>;
}
function Lesson({item,owner,refresh}){
  const [answer,setAnswer]=useState(''),[result,setResult]=useState(null),[error,report]=useState('');
  const [attempt]=useState(()=>crypto.randomUUID());
  function finish(good){
    if(result!==null)return;
    try{
      queueOfflineResult(owner,{id:attempt,title:item.title,time:Date.now(),score:good?100:0});
      setResult(good);refresh();
    }catch{report('Hasil belum disimpan. Periksa sesi dan ruang penyimpanan.')}
  }
  return <>
    <a href="./offline.html">← Unduhan saya</a>
    <h1>{item.title}</h1>
    <article className="offline-card">
      {item.audio&&<Player blob={item.audio}/>}
      <div lang={item.type==='Bab'?'id':'en'}>{item.paragraphs.map((line,i)=><p key={i}>{line}</p>)}</div>
      {item.source&&<small>Sumber fakta · {item.source}</small>}
    </article>
    {item.practice&&<form className="offline-card" style={{marginTop:12}} onSubmit={e=>{
      e.preventDefault();finish(normalize(answer)===normalize(item.practice.solution));
    }}>
      <h2>Latihan belajar</h2>
      <p>{item.practice.prompt}</p>
      {item.type==='Bab'?<>
        <details><summary>Lihat jawaban</summary><p>{item.practice.solution}</p><p>{item.practice.why}</p>
          <div className="offline-actions">
            <button type="button" disabled={result!==null} onClick={()=>finish(true)}>Sudah paham</button>
            <button type="button" disabled={result!==null} onClick={()=>finish(false)}>Perlu ulang</button>
          </div>
        </details>
      </>:<>
        <label>Jawaban <input required maxLength={420} value={answer} disabled={result!==null} onChange={e=>setAnswer(e.target.value)}/></label>
        <button className="offline-action" disabled={result!==null}>Cek jawaban</button>
        {result!==null&&<p>Jawaban acuan · {item.practice.solution}</p>}
      </>}
      {result!==null&&<p role="status">Hasil tersimpan di perangkat. Buka RUNG saat online untuk sinkronisasi.</p>}
      {error&&<p role="alert">{error}</p>}
    </form>}
  </>;
}
function OfflinePage(){
  const [owner,setOwner]=useState(offlineOwner),[items,setItems]=useState(null);
  const [id,setId]=useState(location.hash.slice(1)),[notice,report]=useState('');
  const [online,setOnline]=useState(navigator.onLine),[queued,setQueued]=useState(0);
  function load(ownerNow){
    setQueued(ownerNow?pendingOffline(ownerNow).length:0);
    if(ownerNow)downloads(ownerNow).then(data=>{
      if(ownerNow===offlineOwner())setItems(data);
    },()=>report('Unduhan gagal dibuka. Periksa ruang penyimpanan browser.'));
  }
  useEffect(()=>{
    const sync=()=>{const next=offlineOwner();setOwner(next);if(!next)setItems(null);else load(next)};
    const hash=()=>setId(location.hash.slice(1));
    const connectivity=()=>setOnline(navigator.onLine);
    sync();
    // Expired sessions and changes in a second tab must lock an open page.
    const refresh=setInterval(()=>setOwner(offlineOwner()),5000);
    addEventListener('storage',sync);addEventListener('pageshow',sync);addEventListener('hashchange',hash);
    addEventListener('online',connectivity);addEventListener('offline',connectivity);
    return ()=>{
      clearInterval(refresh);removeEventListener('storage',sync);removeEventListener('pageshow',sync);
      removeEventListener('hashchange',hash);removeEventListener('online',connectivity);removeEventListener('offline',connectivity);
    };
  },[]);
  const item=items?.find(row=>row.id===id&&row.owner===owner);
  if(!owner)return <><h1>Masuk untuk membuka unduhan</h1>
    <p>Sesi akun belum tersedia atau sudah berakhir. Sambungkan internet, lalu masuk kembali.</p><a href="./#akun">Ke halaman masuk</a></>;
  return <>
    <p role="status">{online?'Terhubung':'Sedang luring'}{queued?' · '+queued+' hasil menunggu sinkronisasi':''}</p>
    {notice&&<p role="alert">{notice}</p>}
    {item?<Lesson key={item.id} item={item} owner={owner} refresh={()=>setQueued(pendingOffline(owner).length)}/>:<>
      <h1>Unduhan saya</h1>
      <p>{items===null?'Memuat unduhan…':items.length?items.length+' materi tersedia':'Belum ada materi tersimpan. Unduh materi pilihan melalui RUNG saat online.'}</p>
      <div className="offline-assets">{items?.filter(row=>row.owner===owner).map(row=><article className="offline-card" key={row.id}>
        <h2>{row.title}</h2><p>{row.type} · {formatSize(row.size)}</p>
        <div className="offline-actions"><a href={'#'+row.id}>Buka materi</a>
          <button type="button" onClick={async()=>{
            try{await removeDownload(owner,row.id);load(owner)}
            catch{report('Unduhan belum berhasil dihapus.')}
          }}>Hapus unduhan</button></div>
      </article>)}</div>
    </>}
  </>;
}
let theme;
try{theme=localStorage.getItem('rung.offline.theme')}catch{}
document.documentElement.dataset.theme=theme==='light'?'light':'dark';
createRoot(document.getElementById('offline-root')).render(<OfflinePage/>);
