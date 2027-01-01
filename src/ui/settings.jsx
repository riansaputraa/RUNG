import {useEffect,useRef,useState} from 'react';
import {Heading,Icon} from './shared.jsx';
import {defaults,prefs,setPreferences,pronounce} from './preferences.mjs';

const fallback='./assets/profile.svg';
export function Avatar({size=38}){
  const owner=globalThis.rungAccount?.identity?.();
  const version=owner&&db.avatarVersion;
  const [photo,show]=useState(null);
  useEffect(()=>{
    if(!version)return;
    let active=true,url;
    rungAccount.readAvatar().then(blob=>{
      if(!active||rungAccount.identity()!==owner)return;
      url=URL.createObjectURL(blob);
      show({owner,version,url});
    }).catch(()=>{});
    return ()=>{active=false;if(url)URL.revokeObjectURL(url)};
  },[owner,version]);
  const src=photo?.owner===owner&&photo?.version===version?photo?.url:fallback;
  return <img className="avatar-photo" alt="" src={src||fallback} width={size} height={size}/>;
}

async function preparePhoto(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)
    throw Error('Gunakan JPG, PNG, atau WebP maksimal 5 MB.');
  const image=await createImageBitmap(file).catch(()=>{throw Error('Gambar tidak bisa dibuka.')});
  try{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const context=canvas.getContext('2d');
    context.fillStyle='#fff';context.fillRect(0,0,256,256);
    const edge=Math.min(image.width,image.height);
    context.drawImage(image,(image.width-edge)/2,(image.height-edge)/2,edge,edge,0,0,256,256);
    return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob&&blob.size<=262144?resolve(blob):reject(Error('Foto tidak bisa disiapkan.')),'image/jpeg',.88));
  }finally{image.close()}
}

export function Profile({close}){
  const owner=globalThis.rungAccount?.identity?.();
  const [photo,setPhoto]=useState(undefined),[preview,setPreview]=useState('');
  const [busy,working]=useState(false),[error,report]=useState('');
  const operation=useRef(false);
  useEffect(()=>{
    if(!photo){setPreview('');return}
    const url=URL.createObjectURL(photo);
    setPreview(url);
    return ()=>URL.revokeObjectURL(url);
  },[photo]);
  async function choose(event){
    const file=event.target.files?.[0];
    if(!file)return;
    event.target.value='';
    operation.current=true;working(true);report('');
    try{setPhoto(await preparePhoto(file))}
    catch(error){report(error.message)}
    finally{operation.current=false;working(false)}
  }
  async function submit(event){
    event.preventDefault();
    if(operation.current)return;
    const name=new FormData(event.currentTarget).get('nickname').trim();
    operation.current=true;working(true);report('');
    try{
      if(owner!==globalThis.rungAccount?.identity?.())throw Error('identity');
      if(owner&&photo!==undefined){
        await rungAccount.writeAvatar(photo);
        if(owner!==rungAccount.identity())return;
        db.avatarVersion=photo?crypto.randomUUID():null;
      }
      db.name=name;
      save();close();
      header(route()[0]);
      toast('Profil tersimpan');
    }catch{report('Profil belum tersimpan. Coba lagi saat terhubung.')}
    finally{operation.current=false;working(false)}
  }
  return <>
    <div className="section-head"><h2 id="modal-title">Profil belajar</h2>
      <a href="#pengaturan" className="plain" aria-label="Pengaturan"><Icon name="settings"/></a>
      <button className="plain" aria-label="Tutup" onClick={close}><Icon name="x"/></button></div>
    <form className="profile-fields" onSubmit={submit}>
      <div className="profile-picture">{photo===undefined?<Avatar size={80}/>:
        <img alt="" className="avatar-photo" src={preview||fallback} width="80" height="80"/>}
        {owner&&<div>
          <label className="btn soft avatar-pick">{photo||db.avatarVersion?'Ganti foto':'Unggah foto'}
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={choose}/></label>
          {(photo||photo===undefined&&db.avatarVersion)&&<button className="plain" type="button" onClick={()=>{setPhoto(null);report('')}} disabled={busy}>Hapus foto</button>}
        </div>}
      </div>
      <label>Nama panggilan<input name="nickname" defaultValue={db.name||''} autoComplete="nickname" maxLength={24}/></label>
      {error&&<p role="alert">{error}</p>}
      <button className="btn primary" type="submit" disabled={busy}>{busy?'Memproses…':'Simpan'}</button>
    </form>
  </>;
}

const fields={
  theme:['Tema',{dark:'Gelap',light:'Terang',system:'Ikuti perangkat'}],
  size:['Ukuran teks',{100:'Standar',112:'Besar',125:'Terbesar'}],
  spacing:['Jarak antarbaris',{normal:'Standar',longgar:'Longgar'}],
  accent:['Aksen pelafalan',{US:'Inggris Amerika',UK:'Inggris Britania'}],
  speed:['Kecepatan latihan',{.75:'0,75×',1:'1×',1.25:'1,25×',1.5:'1,5×'}]
};
export function Settings({param}){
  const [value,setValue]=useState(prefs),[notice,setNotice]=useState('');
  const tab=param==='audio'?'audio':'tampilan';
  const owner=globalThis.rungAccount?.identity?.();
  function update(next){setPreferences(next);setValue(prefs())}
  useEffect(()=>{
    const read=()=>setValue(prefs());
    window.addEventListener('rung-preferences',read);
    return ()=>window.removeEventListener('rung-preferences',read);
  },[]);
  function field(key){
    const [label,names]=fields[key];
    return <div className="settings-field" key={key}><label htmlFor={'setting-'+key}>{label}</label><select id={'setting-'+key} value={value[key]} onChange={e=>{
      const raw=e.target.value;
      update({...value,[key]:typeof value[key]==='number'?Number(raw):raw});
      setNotice('');
    }}>{Object.entries(names).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></div>;
  }
  return <section className="settings-page">
    <Heading title="Pengaturan"/>
    <SettingsTabs current={tab} guest={!owner}/>
    <div className="glass settings-card">
      {tab==='tampilan'?<>
        {['theme','size','spacing'].map(field)}
        <label className="motion-option"><input type="checkbox" checked={value.motion}
          onChange={e=>update({...value,motion:e.target.checked})}/>Efek animasi</label>
        <p className="settings-preview">Pratinjau teks. Belajar dengan ukuran dan jarak yang nyaman untukmu.</p>
      </>:<>
        {['accent','speed'].map(field)}
        <button className="small-btn" onClick={()=>setNotice(pronounce('The next train leaves in five minutes.')?
          'Memutar contoh pelafalan.':'Suara pilihan belum tersedia. RUNG mencoba suara bahasa Inggris bawaan perangkat.')}>Dengarkan contoh</button>
        <p role="status">{notice}</p>
      </>}
      <div className="settings-footer"><small>{owner?'Tersimpan untuk akun ini':'Tersimpan di perangkat ini'}</small>
        <button className="small-btn" onClick={()=>{update({...defaults});setNotice('')}}>Kembalikan pengaturan awal</button></div>
    </div>
  </section>;
}
export function SettingsTabs({current,guest=false}){
  return <div className="settings-tabs seg" role="navigation" aria-label="Bagian pengaturan">
    {[['tampilan','Tampilan','#pengaturan'],['audio','Audio','#pengaturan/audio'],
      ['akun','Akun & keamanan','#pengaturan/akun'],['privasi','Privasi & data','#pengaturan/privasi']]
      .filter(([id])=>!guest||id==='tampilan'||id==='audio')
      .map(([id,label,url])=><a key={id} href={url} aria-current={current===id?'page':undefined}>{label}</a>)}
  </div>;
}
