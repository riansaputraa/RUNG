import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {session} from './session.mjs';
import {Editor} from '../content/Editor.jsx';

const account=session(SUPABASE_URL,SUPABASE_KEY);
let root,editorRoot;
function Access(){
  const [email,emailSet]=useState('');
  const [sent,setSent]=useState(false);
  const [recovery,setRecovery]=useState(false);
  const [error,setError]=useState(account.accessError);
  const [busy,setBusy]=useState(false);
  async function submit(event){
    event.preventDefault();
    if(busy)return;
    const form=event.currentTarget;
    setBusy(true);
    setError('');
    try{
      const {error}=sent?await account.verify(email.trim(),form.elements.token.value.trim()):
        await account.request(email.trim(),recovery);
      if(error)throw error;
      setSent(true);
    }catch(e){
      setError(e.status===429?'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.':
        sent?'Kode belum bisa diverifikasi. Periksa kode dan koneksi atau minta kode baru.':
        'Email belum bisa dikirim. Periksa alamat dan koneksi, lalu coba lagi.');
    }finally{setBusy(false)}
  }
  return <form onSubmit={submit} className="panel account-box">
    <h2>{sent?'Periksa emailmu':recovery?'Pulihkan akses':'Masuk atau daftar'}</h2>
    <p role="status">{sent?`Buka tautan masuk yang dikirim ke ${email} di browser ini. Jika kamu mendaftar, pilih tombol konfirmasi di email.`:
      recovery?'Masukkan email akunmu untuk meminta tautan masuk baru.':
      'Masuk lewat tautan di email tanpa kata sandi. Alamat baru akan membuat akun.'}</p>
    {!sent?<label>Email<input type="email" autoComplete="email" placeholder="nama@contoh.id" required
      value={email} onChange={e=>emailSet(e.target.value)}/></label>:
      <details className="code-option"><summary>Emailmu berisi kode?</summary>
        <label>Kode dari email<input name="token" type="text" inputMode="numeric" autoComplete="one-time-code"
          pattern="[0-9]{6,10}" required/></label>
        <button type="submit" className="btn primary" disabled={busy}>{busy?'Tunggu sebentar…':'Masuk'}</button>
      </details>}
    {error&&<p role="alert">{error}</p>}
    {!sent&&<button type="submit" className="btn primary" disabled={busy}>{busy?'Tunggu sebentar…':'Kirim email masuk'}</button>}
    <button type="button" className="purple" disabled={busy} onClick={()=>{
      setError('');if(sent)setSent(false);else setRecovery(!recovery);
    }}>{sent?'Ganti email atau minta tautan baru':recovery?'Kembali ke masuk':'Pulihkan akses'}</button>
  </form>;
}
function Panel({state}){
  const {user,guest,status,busy,dirty}=state;
  const [error,setError]=useState('');
  const [working,setWorking]=useState(false);
  async function perform(action){
    setWorking(true);setError('');
    try{await action()}
    catch{setError('Perubahan belum tersimpan. Periksa koneksi dan ruang penyimpanan sebelum mencoba lagi.')}
    finally{setWorking(false)}
  }
  return <div className="account-grid">
    {user?<section className="panel account-box">
      <h2>{user.email}</h2>
      {account.content.editor&&<a className="btn primary" href="#admin">Kelola konten</a>}
      <p role="status">{status}</p>
      {dirty&&<p>Perubahan masih di perangkat ini. Buka RUNG dengan akun yang sama saat kembali online.</p>}
      {guest&&<div className="guest-choice">
        <h3>Bawa progres tamu ke akun ini?</h3>
        <p>Gabungkan riwayat, catatan, kosakata dan target. Setelah tersimpan di akun, salinan tamu di sini akan dihapus. Pilih pisahkan jika perangkat ini dipakai bersama.</p>
        <button className="btn primary" disabled={busy||working} onClick={()=>perform(account.transfer)}>Gabungkan progres tamu</button>
        <button className="btn soft" disabled={working} onClick={account.separate}>Tetap pisahkan</button>
      </div>}
      {error&&<p role="alert">{error}</p>}
      <button className="btn soft" disabled={busy||working} onClick={()=>perform(account.sync)}>Sinkronkan sekarang</button>
      <button className="purple" disabled={busy||working} onClick={()=>perform(account.logout)}>Keluar dari akun</button>
    </section>:<Access/>}
    <aside className="account-info">
      <h2>{user?'Progres belajar':'Belajar di perangkat lain'}</h2>
      <p>{user?'Masuk dengan email yang sama di perangkat lain. Gunakan Sinkronkan sekarang untuk mengambil perubahan terbaru.':
        'Sebagai tamu, progresmu tersimpan di browser ini. Setelah masuk, kamu bisa memilih untuk menggabungkannya dengan akunmu.'}</p>
      <a className="btn soft" href={user?'#progres':'#beranda'}>{user?'Lihat progres':'Lanjut sebagai tamu'}</a>
    </aside>
  </div>;
}
function update(state){
  const el=document.getElementById('account-status');
  if(el){
    el.hidden=!state.user||(!state.dirty&&['Tersinkron di akun','Menyinkronkan progres…'].includes(state.status));
    el.textContent=state.status;
  }
  root?.render(<Panel state={state}/>);
}
globalThis.rungAccount={
  store:account.store,
  content:account.content,
  async init(reload,lessons){
    await account.init(reload,update);
    if(account.snapshot().user)await account.content.init(lessons);
  },
  signedIn:()=>!!account.snapshot().user,
  unmount(){root?.unmount();root=undefined;editorRoot?.unmount();editorRoot=undefined},
  edit(node,lessons){
    editorRoot=createRoot(node);
    editorRoot.render(<Editor api={account.content} lessons={lessons}/>);
  },
  mount(node){root=createRoot(node);update(account.snapshot())}
};
