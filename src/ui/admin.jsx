import {useEffect,useState} from 'react';
import {formats} from '../content/model.mjs';
import {Heading} from './shared.jsx';
import {Reports} from './reports.jsx';

const reviewKinds={dictionary:'Arti Kamus',question:'Soal',audio:'Audio',page:'Halaman'};
const reviewStates={reviewing:'Ditinjau',resolved:'Selesai'};
const count=new Intl.NumberFormat('id-ID');
const stats=[
  ['total','Akun terdaftar'],['online','Online'],['dau','Aktif hari ini'],
  ['wau','Aktif 7 hari'],['mau','Aktif 30 hari']
];
const lessonTitle=id=>lessons.find(l=>l.id===id)?.title||editorial?.get(id)?.title||
  (id.startsWith('read-')?rungUI.readingBySlug(id.slice(5))?.title:rungUI.audio().pack(id)?.title)||id;

export function AdminNav({active}){
  const tabs=[['','Statistik'],['laporan','Laporan'],['tinjauan','Tinjauan'],['konten','Konten']];
  return <div role="navigation" aria-label="Dasbor pengelola" className="admin-tabs">{tabs.map(([id,label])=>
    <a key={id} className="small-btn" aria-current={id===active?'page':undefined}
      href={'#admin'+(id?'/'+id:'')}>{label}</a>)}</div>;
}

function Rankings({title,rows,kind}){
  return <section className="glass admin-card"><h2>{title}</h2>
    {rows.length===0?<p>Belum ada data untuk pilihan ini.</p>:<ol className="admin-rank">
      {rows.map(row=><li key={row.content+'|'+row.topic+'|'+row.track}>
        <div><strong>{kind==='lessons'?lessonTitle(row.content):row.content}</strong>
          <small>{formats[row.track]}{row.topic&&kind!=='lessons'?' · '+row.topic:''}</small></div>
        <span>{kind==='wrong'?count.format(row.wrong)+' salah dari ':''}{count.format(row.total)} {kind==='lessons'?'kunjungan':'jawaban'}</span>
        {kind==='wrong'&&<a className="small-btn" href={'#admin/tinjauan/question/'+encodeURIComponent(row.content)}>Tinjau</a>}
      </li>)}
    </ol>}
  </section>;
}

function Dashboard(){
  const [days,setDays]=useState(30),[topic,setTopic]=useState(''),[track,setTrack]=useState('');
  const [request,refresh]=useState(0),[data,setData]=useState(null),[error,setError]=useState(false);
  useEffect(()=>{
    let live=true;
    setError(false);setData(null);
    rungAccount.admin('rung_admin_dashboard',{p_days:days,p_topic:topic,p_track:track})
      .then(value=>{if(live)setData(value)},()=>{if(live)setError(true)});
    return ()=>{live=false};
  },[days,topic,track,request]);
  return <>
    <div className="admin-fields admin-filters glass admin-card">
      <label>Periode<select value={days} onChange={e=>setDays(Number(e.target.value))}>
        {[7,30,90].map(n=><option key={n} value={n}>{n} hari (UTC)</option>)}</select></label>
      <label>Topik<select value={topic} onChange={e=>setTopic(e.target.value)}>
        <option value="">Semua topik</option>{lessons.map(l=><option key={l.id} value={l.id}>{l.title}</option>)}
        <option value="listening">Listening</option><option value="structure">Structure</option><option value="reading">Reading</option>
      </select></label>
      <label>Jalur<select value={track} onChange={e=>setTrack(e.target.value)}>
        <option value="">Semua jalur</option>{Object.entries(formats).map(([id,name])=><option key={id} value={id}>{name}</option>)}
      </select></label>
      <button type="button" className="small-btn" onClick={()=>refresh(n=>n+1)}>Perbarui statistik</button>
    </div>
    {error&&<p role="alert">Statistik gagal dimuat. Periksa akses pengelola atau perbarui.</p>}
    {!data&&!error&&<p role="status">Memuat statistik…</p>}
    {data&&<>
      <dl className="admin-metrics">{stats.map(([id,name])=><div key={id} className="glass admin-card">
        <dt>{name}</dt><dd data-metric={id}>{count.format(data[id])}</dd>
      </div>)}</dl>
      <p className="admin-hint">Akun online tercatat aktif di tab depan dalam 2 menit terakhir. Filter berlaku untuk materi, soal, dan pencarian.</p>
      {[data.lessons,data.popular,data.wrong].every(rows=>!rows.length)&&!Object.keys(data.misses).length?
        <p role="status" className="admin-hint">Belum ada data untuk filter ini.</p>:<div className="admin-rankings">
        <Rankings title="Materi terpopuler" rows={data.lessons} kind="lessons"/>
        <Rankings title="Soal terpopuler" rows={data.popular} kind="popular"/>
        <Rankings title="Soal sering salah" rows={data.wrong} kind="wrong"/>
        <section className="glass admin-card"><h2>Pencarian Kamus tanpa hasil</h2>
          {Object.keys(data.misses).length===0?<p>Belum ada pencarian tanpa hasil untuk pilihan ini.</p>:
            <dl className="admin-misses"><div><dt>Kata</dt><dd>{count.format(data.misses.word||0)}</dd></div>
              <div><dt>Frasa</dt><dd>{count.format(data.misses.phrase||0)}</dd></div></dl>}
        </section>
      </div>}
    </>}
  </>;
}

function PublishSense({item,correction,onSave}){
  const [replacement,setReplacement]=useState(correction?.replacement||'');
  const [preview,setPreview]=useState(false),[saving,setSaving]=useState(false),[error,setError]=useState('');
  let identity;
  try{identity=JSON.parse(item.content)}catch{return null}
  if(!Array.isArray(identity)||identity.length!==5||!identity[4])return null;
  async function publish(e){
    e.preventDefault();
    if(!preview){setPreview(true);return}
    setSaving(true);setError('');
    try{
      await rungAccount.admin('rung_admin_publish_sense',{p_review:item.id,p_replacement:replacement.trim(),p_expected:correction?.revision||0});
      onSave();
    }catch{setError('Koreksi belum terbit. Muat ulang bila revisi sudah berubah.');setSaving(false)}
  }
  return <form className="glass admin-card admin-fields" onSubmit={publish}>
    <h2>Koreksi arti Kamus</h2>
    <label>Padanan Indonesia baru<input required maxLength={260} value={replacement}
      onChange={e=>{setReplacement(e.target.value);setPreview(false)}}/></label>
    {preview&&<section className="glass admin-card" aria-label="Pratinjau arti">
      <h3>{identity[1]}</h3><p>{identity[2]} · {identity[0]}</p>
      <p>Padanan sebelumnya · {correction?.replacement||identity[4]}</p>
      <p>Versi {1+(correction?.revision||0)} · <strong>{replacement.trim()}</strong></p>
    </section>}
    {error&&<p role="alert">{error}</p>}
    <button className="small-btn" type="submit"
      disabled={saving||!replacement.trim()||replacement.trim()===(correction?.replacement||identity[4])}>
      {preview?'Terbitkan koreksi':'Pratinjau arti'}
    </button>
  </form>;
}

function ReviewForm({item,report,kind,content,published,correction,onSave,cancel}){
  const [message,setMessage]=useState(''),[saving,setSaving]=useState(false);
  const linkedKind=report?.kind==='dictionary-sense'?'dictionary':report?.kind;
  async function save(e){
    e.preventDefault();
    const values=new FormData(e.currentTarget);
    const currentPack=published.find(p=>p.document.id===values.get('pack'));
    setSaving(true);setMessage('');
    try{
      await rungAccount.admin('rung_admin_save_review',{
        p_id:item?.id||null,p_report:report?.id||null,p_kind:values.get('kind')||linkedKind||item?.kind,
        p_content:values.get('content')||report?.content_id||item?.content,p_source:values.get('source').trim(),
        p_version:values.get('version')||report?.version||item?.base_version,p_status:values.get('status'),
        p_reason:values.get('reason').trim(),p_pack:currentPack?.document.id||null,p_revision:currentPack?.published||null
      });
      onSave();
    }catch{setMessage('Tinjauan belum disimpan. Muat ulang jika versi terbit sudah berubah.');setSaving(false)}
  }
  return <><form className="glass admin-card admin-fields" onSubmit={save}>
    <h2>{item?'Sunting tinjauan':'Tinjauan baru'}</h2>
    {report&&<p>Laporan RUNG-{report.id}</p>}
    {item||report?<p>{reviewKinds[item?.kind||linkedKind]} · {item?.content||report.content_id} · v{item?.base_version||report.version}</p>:<>
      <label>Jenis konten<select name="kind" defaultValue={kind||'dictionary'}>
        {Object.entries(reviewKinds).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      <label>ID konten<input name="content" required maxLength={700} defaultValue={content||''}/></label>
      <label>Versi asal<input name="version" required maxLength={100} defaultValue={kind==='question'?'R21':undefined}/></label>
    </>}
    <label>Sumber<input name="source" required maxLength={260} defaultValue={item?.source||report?.context?.source||''}/></label>
    <label>Status<select name="status" defaultValue={item?.status||'reviewing'}>
      {Object.entries(reviewStates).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
    <label>Alasan perubahan<textarea name="reason" required maxLength={700} rows={3} defaultValue={item?.reason||''}/></label>
    <label>Paket koreksi terbit<select name="pack" defaultValue={item?.pack||''}>
      <option value="">Belum ditautkan</option>{published.map(p=><option key={p.document.id} value={p.document.id}>{p.document.title} · v{p.published}</option>)}
    </select></label>
    {item?.pack&&<a href={'#admin/konten/'+encodeURIComponent(item.pack)}>Buka editor dan pratinjau paket</a>}
    <div className="admin-actions"><button className="small-btn" type="submit" disabled={saving}>Simpan tinjauan</button>
      <button className="small-btn" type="button" onClick={cancel}>Batal</button></div>
    {message&&<p role="alert">{message}</p>}
  </form>{item?.kind==='dictionary'&&<PublishSense item={item} correction={correction} onSave={onSave}/>}</>;
}

function Reviews(){
  const [, ,kind,encoded]=location.hash.split('/');
  let content='';
  try{content=decodeURIComponent(encoded||'')}catch{/* Keep invalid deep links inert. */}
  const [data,setData]=useState(null),[error,setError]=useState(false);
  const [request,refresh]=useState(0),[editing,setEditing]=useState(null),[status,setStatus]=useState('');
  useEffect(()=>{
    let live=true;
    setError(false);
    Promise.all([rungAccount.admin('rung_admin_reviews'),rungAccount.reports(true),editorial.list(),rungAccount.admin('rung_lexicon_corrections')])
      .then(([items,reports,catalog,corrections])=>{if(live)setData({items,reports,catalog,corrections})},()=>{if(live)setError(true)});
    return ()=>{live=false};
  },[request]);
  if(error)return <div role="alert">Antrean gagal dimuat. <button className="small-btn" onClick={()=>refresh(n=>n+1)}>Coba lagi</button></div>;
  if(!data)return <p role="status">Memuat antrean tinjauan…</p>;
  const report=kind==='report'?data.reports.find(row=>row.id===content):null;
  const selected=editing||(report&&data.items.find(row=>row.report===report.id));
  const open=!!(selected||report||Object.hasOwn(reviewKinds,kind)||editing==='new');
  function dismiss(){
    setEditing(null);
    if(kind)location.hash='admin/tinjauan';
  }
  if(open)return <ReviewForm item={selected&&selected!=='new'?selected:null} report={report}
    kind={kind} content={content} published={data.catalog.items.filter(row=>row.published)}
    correction={data.corrections.find(row=>row.sense===selected?.content)}
    cancel={dismiss} onSave={()=>{dismiss();refresh(n=>n+1)}}/>;
  return <>
    <div className="admin-actions"><button type="button" className="small-btn" onClick={()=>setEditing('new')}>Buat tinjauan</button>
      <a className="small-btn" href="#admin/konten">Buka editor konten</a>
      <a className="small-btn" href="#admin/laporan">Pilih dari laporan</a>
      <label>Status <select value={status} onChange={e=>setStatus(e.target.value)}>
        <option value="">Semua</option>{Object.entries(reviewStates).map(([id,label])=><option key={id} value={id}>{label}</option>)}
      </select></label></div>
    <div className="admin-actions"><a href="./assets/dictionary-reviews.json" target="_blank" rel="noopener">Data tinjauan R20</a>
      <a href="#admin">Pilih soal R21 dari statistik</a></div>
    {data.items.filter(i=>!status||i.status===status).map(item=><article key={item.id} className="glass admin-card">
      <h2>{reviewKinds[item.kind]} · {reviewStates[item.status]}</h2>
      <p>{item.content}</p><p>{item.source} · v{item.base_version}</p>
      <p>{item.reason}</p><p>Penanggung jawab · {item.owner===rungAccount.identity()?'Saya':item.owner||'Belum ditetapkan'}</p>
      {item.pack&&<p>Paket koreksi · {item.pack} · v{item.revision}</p>}
      <button className="small-btn" type="button" onClick={()=>setEditing(item)}>Sunting tinjauan</button>
    </article>)}
    {data.items.every(i=>status&&i.status!==status)&&<p>Belum ada tinjauan untuk pilihan ini.</p>}
  </>;
}

export function Admin({param}){
  if(!editorial?.editor)return <div className="admin-page"><Heading title="Akses pengelola diperlukan"/>
    <a className="small-btn" href="#beranda">Kembali ke Beranda</a></div>;
  return <div className="admin-page">
    <Heading title="Dasbor pengelola"/>
    <AdminNav active={param}/>
    {param==='laporan'?<Reports param="kelola" embedded/>:param==='tinjauan'?<Reviews/>:<Dashboard/>}
  </div>;
}
