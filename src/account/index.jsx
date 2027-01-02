import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {session} from './session.mjs';
import {GoogleLogin,GoogleRedirect} from './GoogleLogin.jsx';
import {Editor} from '../content/Editor.jsx';
import {AdminNav} from '../ui/admin.jsx';
import {SettingsTabs} from '../ui/settings.jsx';

const account=session(SUPABASE_URL,SUPABASE_KEY);
let root,editorRoot,settingsSection='';
const accessTitles={
  password:'Masuk ke RUNG',recover:'Pulihkan akses',
  signup:'Daftar ke RUNG',confirm:'Konfirmasi emailmu',code:'Periksa emailmu'
};
function accessMessage(error,mode){
  if(error.code==='email_address_not_authorized')return 'Pengiriman email masih terbatas untuk tim penguji RUNG. Gunakan Google atau akun yang sudah terdaftar.';
  if(mode==='signup'||mode==='resend'){
    if(error.status===429||error.code==='over_email_send_rate_limit')
      return 'Batas pengiriman email tercapai. Periksa kotak masuk dan spam sebelum mencoba lagi nanti.';
    if(error.code==='weak_password')return 'Gunakan kata sandi yang lebih kuat dan sulit ditebak.';
    if(error.code==='signup_disabled')return 'Pendaftaran belum dibuka. Jika sudah punya akun, pilih Masuk.';
    if(['email_exists','user_already_exists'].includes(error.code))
      return 'Pendaftaran belum berhasil. Jika sudah punya akun, pilih Masuk atau Pulihkan akses.';
  }
  if(error.code==='over_email_send_rate_limit'||(error.status===429&&mode==='recover'))
    return 'Batas pengiriman email tercapai. Coba lagi nanti atau atur kata sandi dari perangkat yang masih masuk.';
  if(error.status===429)return 'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.';
  if(!navigator.onLine||error.name==='AuthRetryableFetchError')return 'Periksa koneksi internet lalu coba lagi.';
  if(mode==='signup')return 'Akun belum bisa dibuat. Periksa alamat email dan coba lagi nanti.';
  if(mode==='password')return 'Email atau kata sandi tidak cocok. Coba lagi atau pilih Pulihkan akses.';
  if(mode==='code')return 'Kode belum bisa diverifikasi. Periksa kode terbaru atau minta email baru.';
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
  const password=mode==='password';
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
      else if(sent)result=await account.verify(address,fields.token.value.trim(),confirm?'email':'recovery');
      else result=await account.resetPassword(address);
      if(result.error)throw result.error;
      if(signup){
        if(!result.data.session)change('confirm');
      }else if(mode==='recover')change('code');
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
    {signup&&<p>Kata sandi minimal 12 karakter. Konfirmasi email setelah daftar.</p>}
    {confirm&&<p role="status">{resent?'Periksa email terbaru. ':''}Buka tautan konfirmasi untuk <strong>{email}</strong> di browser ini. Jika belum ada, periksa folder spam. Sudah punya akun? Masuk dengan kata sandimu.</p>}
    {mode==='code'&&<p role="status">Jika <strong>{email}</strong> terdaftar, buka email pemulihan di browser ini untuk membuat kata sandi baru.</p>}
    {mode==='recover'&&<p>Masukkan alamat email akun RUNG untuk mengatur ulang kata sandi.</p>}
    {!sent?<label>Email<input type="email" name="email" autoComplete="username" placeholder="nama@contoh.id" required
      value={email} readOnly={busy} onChange={e=>setEmail(e.target.value)}/></label>:
      <details className="code-option"><summary>Emailmu berisi kode?</summary>
        <label>Kode dari email<input name="token" type="text" inputMode="numeric" autoComplete="one-time-code"
          pattern="[0-9]{6,10}" required/></label>
        <button type="submit" className="btn primary" disabled={busy}>{busy?'Tunggu sebentar…':confirm?'Konfirmasi email':'Verifikasi kode'}</button>
      </details>}
    {password&&<label>Kata sandi<input type="password" name="password" autoComplete="current-password" required/></label>}
    {signup&&<NewPasswordFields/>}
    {error&&<p role="alert">{error}</p>}
    {!sent&&<button type="submit" className="btn primary" disabled={busy}>{busy?'Tunggu sebentar…':signup?'Buat akun':password?'Masuk':'Kirim email pemulihan'}</button>}
    {confirm&&!resent&&<button type="button" className="btn soft" disabled={busy} onClick={resend}>Kirim ulang konfirmasi</button>}
    {password?<div className="auth-help">
      <button type="button" className="purple" disabled={busy} onClick={()=>change('recover')}>Pulihkan akses</button>
      <button type="button" className="purple" disabled={busy} onClick={()=>change('signup')}>Daftar akun</button>
    </div>:<button type="button" className="purple" disabled={busy} onClick={()=>change('password')}>Kembali ke masuk</button>}
    {mode==='code'&&<button type="button" className="purple" disabled={busy} onClick={()=>change('recover')}>Ganti email atau kirim ulang</button>}
  </form>;
}

function PasswordSettings({email}){
  const [open,setOpen]=useState(account.takeRecovery);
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
        reauthentication_needed:'Masuk kembali sebelum mengubah kata sandi.',
        reauthentication_not_valid:'Verifikasi ulang diperlukan. Masuk kembali dan coba lagi.'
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
function ExportProgress({state}){
  return <>
    <p>File JSON berisi progres dan catatan pribadi di perangkat ini. Simpan di tempat aman.</p>
    <button type="button" className="btn soft" disabled={!state.cached} onClick={account.exportProgress}>Ekspor progres</button>
  </>;
}
function DeleteAccount({state,cancel}){
  const [text,setText]=useState('');
  const [ack,setAck]=useState(false);
  const [working,setWorking]=useState(false);
  const [error,setError]=useState('');
  useEffect(()=>{document.getElementById('delete-title')?.focus()},[]);
  async function remove(event){
    event.preventDefault();
    if(working||!ack||text!=='HAPUS AKUN')return;
    setWorking(true);
    setError('');
    try{await account.deleteAccount(text,ack)}
    catch(e){
      setError(['reauth_required','unauthorized','identity_changed'].includes(e.message)
        ?'Batal dulu, lalu keluar dan masuk kembali untuk memastikan identitasmu.'
        :'Penghapusan belum bisa dikonfirmasi. Periksa koneksi dan muat ulang halaman untuk mengecek akun.');
      setWorking(false);
    }
  }
  return <div className="account-grid">
    <form className="panel account-box" aria-labelledby="delete-title" onSubmit={remove} method="post">
      <h2 id="delete-title" tabIndex={-1}>Hapus akun RUNG?</h2>
      <p>Akun <strong>{state.user.email}</strong>, profil, riwayat latihan, catatan, kosakata pribadi dan jadwal Review akan dihapus permanen.</p>
      <p>Demi keamanan, konfirmasi hanya berlaku dalam 15 menit sejak masuk.</p>
      <label htmlFor="delete-phrase">Ketik HAPUS AKUN untuk melanjutkan</label>
      <input id="delete-phrase" autoComplete="off" spellCheck={false} required disabled={working}
        value={text} onChange={e=>setText(e.target.value)}/>
      <label className="account-ack"><input type="checkbox" required disabled={working} checked={ack}
        onChange={e=>setAck(e.target.checked)}/>Saya paham akun ini tidak bisa dipulihkan.</label>
      {error&&<p role="alert">{error}</p>}
      <button className="btn account-danger" type="submit" disabled={working||state.busy||text!=='HAPUS AKUN'||!ack}>
        {working?'Menghapus…':'Hapus akun permanen'}
      </button>
      <button className="btn soft" type="button" disabled={working} onClick={cancel}>Batal</button>
    </form>
    <aside className="account-info">
      <h2>Simpan salinan dulu</h2>
      <ExportProgress state={state}/>
      <p>Akun Google, progres tamu yang terpisah, konten terbit dan file unduhan tetap ada. Perangkat lain perlu terhubung kembali untuk membersihkan salinan lokal.</p>
    </aside>
  </div>;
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
  if(user&&mode==='delete')return <DeleteAccount state={state} cancel={()=>{
    setMode('password');requestAnimationFrame(()=>document.getElementById('open-delete')?.focus());
  }}/>;
  return <>{settingsSection&&<SettingsTabs current={settingsSection}/>}
    <div className={'account-grid'+(settingsSection==='akun'?' settings-security':settingsSection==='privasi'?' settings-privacy':'')}>
    {user?<section className="panel account-box">
      <h2>{settingsSection==='privasi'?'Sinkronisasi progres':user.email}</h2>
      {settingsSection!=='privasi'&&account.content.editor&&<a className="btn primary" href="#admin">Dasbor pengelola</a>}
      {settingsSection!=='akun'&&<p role="status">{status}</p>}
      {settingsSection!=='akun'&&dirty&&<p>Perubahan masih di perangkat ini. Buka RUNG dengan akun yang sama saat kembali online.</p>}
      {settingsSection!=='akun'&&guest&&<div className="guest-choice">
        <h3>Bawa progres tamu ke akun ini?</h3>
        <p>Gabungkan riwayat, catatan, kosakata dan target. Setelah tersimpan di akun, salinan tamu di sini akan dihapus. Pilih pisahkan jika perangkat ini dipakai bersama.</p>
        <button className="btn primary" disabled={busy||working} onClick={()=>perform(account.transfer)}>Gabungkan progres tamu</button>
        <button className="btn soft" disabled={working} onClick={account.separate}>Tetap pisahkan</button>
      </div>}
      {error&&<p role="alert">{error}</p>}
      {settingsSection!=='akun'&&<button className="btn soft" disabled={busy||working} onClick={()=>perform(account.sync)}>Sinkronkan sekarang</button>}
      {settingsSection!=='privasi'&&<><PasswordSettings email={user.email}/>
      <button className="purple" disabled={busy||working} onClick={()=>perform(account.logout)}>Keluar dari akun</button></>}
    </section>:<Access mode={mode} setMode={setMode} showGoogle={showGoogle}/>}
    {settingsSection!=='akun'&&<aside className="account-info">
      <h2>{user?'Data akun':'Belajar di perangkat lain'}</h2>
      <p>{user?'Masuk dengan email yang sama di perangkat lain. Untuk mengambil perubahan dari perangkat lain, tekan Sinkronkan sekarang.':
        'Gunakan alamat email yang sama di HP dan laptop agar progres belajarmu tetap terhubung.'}</p>
      {user&&<a className="btn soft" href="#progres">Lihat progres</a>}
      {user&&<>
        <ExportProgress state={state}/>
        <button id="open-delete" className="btn account-danger" disabled={working} onClick={()=>setMode('delete')}>Hapus akun</button>
      </>}
    </aside>}
  </div></>;
}
function update(state){
  account.analytics.identityChanged();
  const el=document.getElementById('account-status');
  if(el){
    el.hidden=!state.user||(!state.dirty&&['Tersinkron di akun','Menyinkronkan progres…'].includes(state.status));
    el.textContent=state.status;
    if(globalThis.rungUI)el.href='#pengaturan/privasi';
  }
  root?.render(<Panel state={state}/>);
}
globalThis.rungAccount={
  identity:()=>account.snapshot().user?.id,
  reports:account.reports,
  submitReport:account.submitReport,
  moderateReport:account.moderateReport,
  trackUsage:account.analytics.record,
  admin:account.admin,
  async readAvatar(){
    const {bucket,path}=account.avatar();
    const result=await bucket.download(path,{cache:'no-store'});
    if(result.error)throw result.error;
    return result.data;
  },
  async writeAvatar(photo){
    const {bucket,path}=account.avatar();
    const result=photo?await bucket.upload(path,photo,{upsert:true,contentType:'image/jpeg',cacheControl:'0'}):
      await bucket.remove([path]);
    if(result.error)throw result.error;
  },
  store:account.store,
  watchActivity:account.watch,
  content:account.content,
  async init(reload,lessons){
    await account.init(reload,update);
    if(account.snapshot().user)await account.content.init(lessons);
    account.analytics.init();
  },
  signedIn:account.current,
  guestPending:()=>account.snapshot().guest,
  unmount(){root?.unmount();root=undefined;editorRoot?.unmount();editorRoot=undefined},
  edit(node,lessons,pack){
    editorRoot=createRoot(node);
    editorRoot.render(<><AdminNav active="konten"/><Editor api={account.content} lessons={lessons} pack={pack}/></>);
  },
  mount(node,section=''){settingsSection=section;root=createRoot(node);update(account.snapshot())}
};
