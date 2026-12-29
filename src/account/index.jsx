import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {session} from './session.mjs';
import {GoogleLogin,GoogleRedirect} from './GoogleLogin.jsx';
import {Editor} from '../content/Editor.jsx';

const account=session(SUPABASE_URL,SUPABASE_KEY);
let root,editorRoot;
const accessTitles={
  password:'Masuk ke RUNG',link:'Masuk atau daftar',recover:'Pulihkan akses',
  signup:'Daftar ke RUNG',confirm:'Konfirmasi emailmu',code:'Periksa emailmu'
};
function accessMessage(error,mode){
  if(error.code==='email_address_not_authorized')return 'Pengiriman email masih terbatas untuk tim penguji RUNG. Kamu bisa lanjut sebagai tamu.';
  if(mode==='signup'||mode==='resend'){
    if(error.status===429||error.code==='over_email_send_rate_limit')
      return 'Batas pengiriman email tercapai. Periksa kotak masuk dan spam sebelum mencoba lagi nanti.';
    if(error.code==='weak_password')return 'Gunakan kata sandi yang lebih kuat dan sulit ditebak.';
    if(error.code==='signup_disabled')return 'Pendaftaran belum dibuka. Jika sudah punya akun, pilih Masuk.';
    if(['email_exists','user_already_exists'].includes(error.code))
      return 'Pendaftaran belum berhasil. Jika sudah punya akun, pilih Masuk atau Pulihkan akses.';
  }
  if(error.code==='over_email_send_rate_limit'||(error.status===429&&['link','recover'].includes(mode)))
    return 'Batas pengiriman email tercapai. Masuk dengan kata sandi atau coba lagi nanti. Jika masih masuk di perangkat lain, buka Akun dan sinkronisasi → Atur kata sandi di sana.';
  if(error.status===429)return 'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.';
  if(!navigator.onLine||error.name==='AuthRetryableFetchError')return 'Periksa koneksi internet lalu coba lagi.';
  if(mode==='signup')return 'Akun belum bisa dibuat. Periksa alamat email dan coba lagi nanti.';
  if(mode==='password')return 'Email atau kata sandi tidak cocok. Coba lagi atau pilih Pulihkan akses.';
  if(mode==='code')return 'Kode belum bisa diverifikasi. Periksa kode atau minta tautan baru.';
  return 'Email belum bisa dikirim. Periksa alamat dan koneksi, lalu coba lagi.';
}

function NewPasswordFields(){
  return <>
    <label>Kata sandi baru<input type="password" name="password" minLength={12} autoComplete="new-password" required/></label>
    <label>Ulangi kata sandi<input type="password" name="confirmation" minLength={12} autoComplete="new-password" required/></label>
  </>;
}

function passwordsMatch(fields,setError){
  if(fields.password.value===fields.confirmation.value)return true;
  setError('Kedua kata sandi belum sama.');
  fields.confirmation.focus();
  return false;
}

function Access({mode,setMode,showGoogle}){
  const [email,setEmail]=useState('');
  const [error,setError]=useState(account.accessError);
  const [busy,setBusy]=useState(false);
  const [resent,setResent]=useState(false);
  const signup=mode==='signup',confirm=mode==='confirm',sent=mode==='code'||confirm;
  const password=mode==='password',recovery=mode==='recover';
  useEffect(()=>{
    function restore(event){
      if(event.persisted){
        account.clearGooglePending();
        setBusy(false);
      }
    }
    window.addEventListener('pageshow',restore);
    return ()=>window.removeEventListener('pageshow',restore);
  },[]);
  async function continueWithGoogle(){
    if(busy)return;
    setBusy(true);
    setError('');
    try{
      if(!navigator.onLine)throw new Error('offline');
      await account.startGoogle();
    }catch{
      setBusy(false);
      setError('Google belum bisa dibuka. Periksa koneksi atau gunakan email.');
      account.clearGooglePending();
    }
  }
  function change(next){
    setError('');
    setResent(false);
    setMode(next);
  }
  async function resend(){
    if(busy)return;
    setBusy(true);
    setError('');
    try{
      const {error}=await account.resendConfirmation(email.trim());
      if(error)throw error;
      setResent(true);
    }catch(e){setError(accessMessage(e,'resend'))}
    finally{setBusy(false)}
  }
  async function submit(event){
    event.preventDefault();
    if(busy)return;
    const fields=event.currentTarget.elements;
    if(signup&&!passwordsMatch(fields,setError))return;
    setBusy(true);
    setError('');
    try{
      const address=email.trim();
      let result;
      if(signup)result=await account.signUp(address,fields.password.value);
      else if(password)result=await account.signIn(address,fields.password.value);
      else if(sent)result=await account.verify(address,fields.token.value.trim());
      else result=await account.request(address,recovery);
      if(result.error)throw result.error;
      if(signup){
        if(!result.data.session)change('confirm');
      }else if(!password&&!sent)change('code');
    }catch(e){
      if(password&&e.code==='email_not_confirmed')change('confirm');
      else setError(accessMessage(e,sent?'code':mode));
    }finally{setBusy(false)}
  }
  return <form onSubmit={submit} className="panel account-box" method="post">
    <h2 aria-live="polite">{accessTitles[mode]}</h2>
    {showGoogle&&<>
      {GOOGLE_OAUTH_ENABLED
        ?<GoogleRedirect disabled={busy} onClick={continueWithGoogle}/>
        :!busy&&<GoogleLogin clientId={GOOGLE_WEB_CLIENT_ID}
          signIn={account.google} onBusy={setBusy} onError={setError}/>}
      <div className="auth-divider">atau gunakan email</div>
    </>}
    {(password||mode==='link')&&<div className="auth-methods" role="group" aria-label="Cara masuk">
      <button type="button" aria-pressed={password} disabled={busy} onClick={()=>change('password')}>Kata sandi</button>
      <button type="button" aria-pressed={!password} disabled={busy} onClick={()=>change('link')}>Tautan email</button>
    </div>}
    {signup&&<p>Gunakan minimal 12 karakter untuk kata sandi. Konfirmasi email setelah mendaftar.</p>}
    {confirm&&<p role="status">{resent?'Periksa email terbaru. ':''}Buka tautan konfirmasi untuk <strong>{email}</strong> di browser ini. Jika belum ada, periksa folder spam. Sudah punya akun? Masuk dengan kata sandimu.</p>}
    {mode==='code'&&<p role="status">Buka tautan yang dikirim ke {email} di browser ini. Setelah masuk, pilih Atur kata sandi untuk masuk tanpa email berikutnya.</p>}
    {recovery&&<p role="status">Minta tautan untuk masuk kembali. Setelah masuk, pilih Atur kata sandi.</p>}
    {mode==='link'&&<p role="status">Buka tautan di browser ini. Alamat baru akan membuat akun setelah dikonfirmasi.</p>}
    {!sent?<label>Email<input type="email" name="email" autoComplete="username" placeholder="nama@contoh.id" required
      value={email} readOnly={busy} onChange={e=>setEmail(e.target.value)}/></label>:
      <details className="code-option"><summary>Emailmu berisi kode?</summary>
        <label>Kode dari email<input name="token" type="text" inputMode="numeric" autoComplete="one-time-code"
          pattern="[0-9]{6,10}" required/></label>
        <button type="submit" className="btn primary" disabled={busy}>{busy?'Tunggu sebentar…':'Masuk'}</button>
      </details>}
    {password&&<label>Kata sandi<input type="password" name="password" autoComplete="current-password" required/></label>}
    {signup&&<NewPasswordFields/>}
    {error&&<p role="alert">{error}</p>}
    {!sent&&<button type="submit" className="btn primary" disabled={busy}>{busy?'Tunggu sebentar…':signup?'Buat akun':password?'Masuk':'Kirim email masuk'}</button>}
    {confirm&&!resent&&<button type="button" className="btn soft" disabled={busy} onClick={resend}>Kirim ulang konfirmasi</button>}
    {password?<div className="auth-help">
      <button type="button" className="purple" disabled={busy} onClick={()=>change('recover')}>Pulihkan akses</button>
      <button type="button" className="purple" disabled={busy} onClick={()=>change('signup')}>Daftar akun</button>
    </div>:<button type="button" className="purple" disabled={busy} onClick={()=>change('password')}>Kembali ke masuk</button>}
    {mode==='code'&&<button type="button" className="purple" disabled={busy} onClick={()=>change('link')}>Ganti email atau minta tautan baru</button>}
  </form>;
}

function PasswordSettings({email}){
  const [open,setOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [saved,setSaved]=useState(false);
  async function save(event){
    event.preventDefault();
    if(busy)return;
    const fields=event.currentTarget.elements;
    const password=fields.password.value;
    if(!passwordsMatch(fields,setError))return;
    setBusy(true);
    setError('');
    try{
      const {error}=await account.setPassword(password);
      if(error)throw error;
      setOpen(false);
      setSaved(true);
    }catch(e){
      const messages={
        weak_password:'Gunakan kata sandi yang lebih kuat dan sulit ditebak.',
        same_password:'Pilih kata sandi yang berbeda dari sebelumnya.',
        reauthentication_needed:'Masuk lagi dari tautan email baru untuk mengubah kata sandi.',
        reauthentication_not_valid:'Verifikasi ulang diperlukan. Gunakan tautan email baru.'
      };
      setError(messages[e.code]||'Kata sandi belum tersimpan. Periksa koneksi atau masuk kembali lalu coba lagi.');
    }finally{setBusy(false)}
  }
  if(!open)return <>
    <button type="button" className="btn soft" onClick={()=>{setOpen(true);setSaved(false);setError('')}}>Atur kata sandi</button>
    {saved&&<p role="status">Kata sandi tersimpan. Gunakan email yang sama dan kata sandi ini di perangkat lain.</p>}
  </>;
  return <form className="password-settings" onSubmit={save} method="post">
    <h3>Atur kata sandi</h3>
    <p>Gunakan minimal 12 karakter. Perangkat lain mungkin perlu masuk lagi.</p>
    <input type="hidden" name="email" autoComplete="username" value={email}/>
    <NewPasswordFields/>
    {error&&<p role="alert">{error}</p>}
    <button type="submit" className="btn primary" disabled={busy}>{busy?'Menyimpan…':'Simpan kata sandi'}</button>
    <button type="button" className="purple" disabled={busy} onClick={()=>setOpen(false)}>Batal</button>
  </form>;
}
function Panel({state}){
  const {user,guest,status,busy,dirty}=state;
  const [mode,setMode]=useState('password');
  const showGoogle=(mode==='password'||mode==='signup')&&(GOOGLE_OAUTH_ENABLED||GOOGLE_WEB_CLIENT_ID);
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
      <PasswordSettings email={user.email}/>
      <button className="purple" disabled={busy||working} onClick={()=>perform(account.logout)}>Keluar dari akun</button>
    </section>:<Access mode={mode} setMode={setMode} showGoogle={showGoogle}/>}
    <aside className="account-info">
      <h2>{user?'Progres belajar':'Belajar di perangkat lain'}</h2>
      <p>{user?'Masuk dengan email yang sama di perangkat lain. Gunakan Sinkronkan sekarang untuk mengambil perubahan terbaru.':
        showGoogle?'Pilih akun Google untuk masuk atau mendaftar tanpa tautan email. Sudah punya akun RUNG? Pilih alamat email yang sama agar progresmu tetap terhubung.':
        'Sudah masuk di perangkat lain? Buka Akun dan sinkronisasi di sana, lalu pilih Atur kata sandi. Gunakan email yang sama di sini.'}</p>
      {!user&&<p>Progres tamu tersimpan di browser ini. Setelah masuk, kamu bisa memilih untuk menggabungkannya.</p>}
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
