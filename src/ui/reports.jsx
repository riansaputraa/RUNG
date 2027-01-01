import {useEffect,useRef,useState} from 'react';
import {Heading,Icon} from './shared.jsx';

const statuses={received:'Diterima',reviewing:'Ditinjau',details:'Perlu rincian',resolved:'Selesai'};
const labels={page:'Halaman',question:'Soal',audio:'Audio','dictionary-sense':'Arti Kamus'};
const reference=id=>'RUNG-'+id;
const contextLabels={term:'Kata',meaning:'Arti',source:'Sumber',pos:'Kelas kata',seconds:'Detik',page:'Halaman'};

export function ReportForm({kind,contentId,version,time,close}){
  const [receipt,setReceipt]=useState(null),[busy,setBusy]=useState(false),[error,report]=useState('');
  const attempt=useRef(null),running=useRef(false);
  async function send(event){
    event.preventDefault();
    if(running.current||receipt)return;
    const form=new FormData(event.currentTarget);
    const note=form.get('note').trim();
    if(!note){report('Jelaskan masalahnya dulu.');return}
    const context=kind==='audio'?{seconds:Number(form.get('seconds'))}:{};
    attempt.current??={id:crypto.randomUUID(),kind,content_id:contentId,version,context,note};
    running.current=true;setBusy(true);report('');
    try{setReceipt(await rungAccount.submitReport(attempt.current))}
    catch{report('Pengiriman belum terkonfirmasi. Coba lagi dengan nomor yang sama.')}
    finally{running.current=false;setBusy(false)}
  }
  return <>
    <div className="section-head"><h2 id="modal-title">Laporkan {labels[kind].toLowerCase()}</h2>
      <button type="button" className="plain" aria-label="Tutup laporan" onClick={close}><Icon name="x"/></button></div>
    {receipt?<div className="report-fields">
      <p role="status">Laporan diterima. <strong>{reference(receipt.id)}</strong></p>
      <a className="small-btn" href="#laporan">Lihat status laporan</a>
      <button className="small-btn" type="button" onClick={close}>Lanjut belajar</button>
    </div>:<form className="report-fields" onSubmit={send}>
      <p>Informasi yang dikirim</p>
      <dl><div><dt>Jenis</dt><dd>{labels[kind]}</dd></div><div><dt>ID</dt><dd>{contentId}</dd></div><div><dt>Versi</dt><dd>{version}</dd></div></dl>
      {kind==='audio'&&<label>Waktu kejadian (detik)<input name="seconds" type="number" min="0" max="86400" step="1" defaultValue={time} disabled={busy||!!attempt.current}/></label>}
      <label>Apa yang perlu diperbaiki?<textarea name="note" rows={4} required maxLength={700} disabled={busy||!!attempt.current}/></label>
      <p>Hindari data pribadi. Hanya informasi dan teks di formulir ini yang dikirim.</p>
      {error&&<p role="alert">{error}</p>}
      <button type="submit" className="btn primary" disabled={busy}>{busy?'Mengirim…':attempt.current?'Coba lagi':'Kirim laporan'}</button>
    </form>}
  </>;
}
function Moderator({row,update}){
  const [message,report]=useState(''),busy=useRef(false);
  return <form className="report-fields" onSubmit={async e=>{
    e.preventDefault();if(busy.current)return;
    const form=new FormData(e.currentTarget);
    busy.current=true;report('Menyimpan…');
    try{
      const next=await rungAccount.moderateReport(row.id,{
        status:form.get('status'),group_code:form.get('group').trim(),editor_note:form.get('message').trim()
      });
      update(next);report('Perubahan disimpan.');
    }catch{report('Perubahan belum disimpan.')}
    finally{busy.current=false}
  }}>
    <label>Status<select name="status" defaultValue={row.status}>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
    <label>Kelompok laporan<input name="group" maxLength={80} defaultValue={row.group_code}/></label>
    <label>Pesan untuk pelapor<textarea name="message" maxLength={700} rows={2} defaultValue={row.editor_note}/></label>
    <button className="small-btn" type="submit">Simpan penanganan</button>
    <p role="status">{message}</p>
  </form>;
}
export function Reports({param,embedded=false}){
  const moderate=param==='kelola'&&!!editorial?.editor;
  const [rows,setRows]=useState(null),[status,setStatus]=useState(''),[group,setGroup]=useState('');
  const [revision,refresh]=useState(0),[error,report]=useState(false);
  useEffect(()=>{
    let active=true;report(false);
    rungAccount.reports(moderate).then(data=>{if(active)setRows(data)},()=>{if(active)report(true)});
    return ()=>{active=false};
  },[moderate,revision]);
  const filtered=rows?.filter(row=>(!status||row.status===status)&&(!group||row.group_code===group));
  return <div className="reports-page">
    <Heading title={moderate?'Kelola laporan':'Laporan saya'}/>
    <div className="report-actions">
      <button type="button" className="small-btn" onClick={()=>refresh(i=>i+1)}>Perbarui</button>
      {editorial?.editor&&<a className="small-btn" href={moderate?'#laporan':'#laporan/kelola'}>{moderate?'Laporan saya':'Kelola laporan'}</a>}
    </div>
    {error?<p role="alert">Laporan gagal dimuat. Coba perbarui.</p>:!rows&&<p role="status">Memuat laporan…</p>}
    {rows?.length>0&&<div className="glass report-card report-filters">
      <label>Status<select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Semua</option>{Object.entries(statuses).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      {moderate&&<label>Kelompok<select value={group} onChange={e=>setGroup(e.target.value)}><option value="">Semua</option>
        {[...new Set(rows.map(row=>row.group_code).filter(Boolean))].map(value=><option key={value}>{value}</option>)}</select></label>}
    </div>}
    {filtered?.length===0&&<p>Belum ada laporan untuk pilihan ini.</p>}
    {filtered?.map(row=><article className="glass report-card" key={row.id}>
      <h2>{labels[row.kind]} · {statuses[row.status]}</h2>
      <p className="report-number">{reference(row.id)}</p>
      <p>{row.note}</p>
      {row.editor_note&&<p><strong>Pesan pengelola</strong> · {row.editor_note}</p>}
      <details><summary>Rincian laporan</summary><dl>
        <div><dt>ID konten</dt><dd>{row.content_id}</dd></div><div><dt>Versi</dt><dd>{row.version}</dd></div>
        {Object.entries(row.context||{}).filter(([k,v])=>Object.hasOwn(contextLabels,k)&&['string','number'].includes(typeof v)).map(([k,v])=>
          <div key={k}><dt>{contextLabels[k]}</dt><dd>{v}</dd></div>)}</dl></details>
      {moderate&&<Moderator row={row} update={next=>setRows(all=>all.map(r=>r.id===next.id?next:r))}/>}
      {embedded&&moderate&&<a className="small-btn" href={'#admin/tinjauan/report/'+row.id}>Buka tinjauan</a>}
    </article>)}
  </div>;
}
