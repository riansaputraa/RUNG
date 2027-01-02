import {createClient} from '@supabase/supabase-js';
import {contentCatalog} from '../content/catalog.mjs';
import {watchActivity} from './activity.mjs';
import {usage} from './usage.mjs';
import {empty,guestData,hasGuest,keys,exchange,mergeProgress,same} from './progress.mjs';
import {clearDownloads,pendingOffline,verifyOfflineAccess} from '../offline/storage.mjs';

export function session(url,key){
  const callback=new URLSearchParams(location.search);
  const fragment=new URLSearchParams(location.hash.slice(1));
  const code=callback.get('code');
  const failed=callback.has('error')||fragment.has('error');
  // PKCE flows share one callback. These per-tab hints affect the UI only.
  const resetHint='rung.password.reset';
  let recovering=false;
  try{
    recovering=sessionStorage.getItem(resetHint)==='1';
    sessionStorage.removeItem(resetHint);
  }catch{}
  const googlePending='rung.google.pending';
  let fromGoogle=false;
  function clearGooglePending(){
    try{sessionStorage.removeItem(googlePending)}catch{}
  }
  try{fromGoogle=sessionStorage.getItem(googlePending)==='1'}catch{}
  clearGooglePending();
  // Remove callbacks before any hash navigation. Only the SDK exchanges the one-use code.
  if(code||failed)history.replaceState(null,'',location.pathname+'#akun');
  const storageKey='rung.auth.'+new URL(url).host;
  const client=createClient(url,key,{auth:{
    flowType:'pkce',detectSessionInUrl:false,storageKey
  }});
  const redirectTo=new URL('./',location.href).href;
  let accessError='';
  let user,cacheKey,state,reload,notify=()=>{},pending,timer,stopActivity,stopped=false,signingOut=false;
  let status='',guest=false;
  const shared=()=>JSON.parse(localStorage.getItem(cacheKey)||'null')||{base:empty(),data:empty()};
  const dirty=()=>!!state&&!same(state.data,state.base);
  const snapshot=()=>({user,status,guest,busy:!!pending,dirty:dirty(),cached:!!cacheKey&&!!localStorage.getItem(cacheKey)});
  const current=()=>!stopped&&!!user&&JSON.parse(localStorage.getItem(storageKey)||'null')?.user?.id===user.id;
  function report(message){
    status=message;
    notify(snapshot());
  }
  function persist(next){
    if(!current())return;
    localStorage.setItem(cacheKey,JSON.stringify(next));
    state=next;
  }
  function showPending(){
    const areas=[['learn','latihan dan profil'],['study','materi, kosakata dan catatan'],['drill','drilling']]
      .filter(([field])=>!same(state.base[field],state.data[field])).map(([,name])=>name);
    report(areas.length?'Belum tersinkron · '+areas.join(' · '):'Koneksi terputus. Salinan terakhir tersedia di perangkat ini.');
  }
  function queue(){
    clearTimeout(timer);
    showPending();
    if(navigator.onLine)timer=setTimeout(sync,600);
  }
  const store={
    getItem(key){
      if(!user||!state)return null;
      const value=state.data[keys[key]];
      return Object.keys(value).length?JSON.stringify(value):null;
    },
    setItem(key,raw){
      if(!current()||!state)return;
      const field=keys[key],value=JSON.parse(raw);
      if(same(value,state.data[field]))return;
      const latest=shared();
      const data=mergeProgress(state.data,{...state.data,[field]:value},latest.data);
      persist({...latest,data});
      queue();
    }
  };
  function collectOffline(){
    if(!current())return;
    const queued=pendingOffline(user.id);
    if(queued.length){
      const latest=shared(),learn=latest.data.learn;
      const results=new Map((learn.offlineHistory||[]).map(result=>[result.id,result]));
      const days={...learn.activeDays};
      for(const [,result] of queued){
        results.set(result.id,result);
        const date=new Date(result.time);
        const day=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
        days[day]=true;
      }
      const offlineHistory=[...results.values()].sort((a,b)=>b.time-a.time);
      persist({...latest,data:{...latest.data,learn:{...learn,activeDays:days,offlineHistory}}});
      if(current())for(const [key] of queued)localStorage.removeItem(key);
      reload();
    }
  }
  async function send(){
    const start=shared();
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),15000);
    try{
      const session=await client.rpc('rung_session_status').abortSignal(controller.signal);
      if(!current())return;
      if(session.data==='inactive')return await endSession();
      if(session.error)throw session.error;
      let revision;
      const saved=await exchange(client,user.id,start,value=>{revision=value},controller.signal);
      if(!current())return;
      const latest=shared();
      // Another tab can finish a newer write while our request is in flight.
      if(latest.revision>revision)return;
      const data=mergeProgress(start.data,latest.data,saved);
      const next={...latest,base:saved,data,revision};
      const changed=!same(state.data,data);
      if(start.transfer&&same(start.transfer,latest.transfer)){
        // Only clear exactly the guest snapshot that was acknowledged.
        if(same(guestData(localStorage),start.transfer)){
          for(const key of Object.keys(keys))localStorage.removeItem(key);
        }
        delete next.transfer;
        guest=hasGuest(guestData(localStorage));
      }
      persist(next);
      if(changed)reload();
      if(dirty()||next.transfer)queue();
      else report('Tersinkron di akun');
    }catch{
      if(stopped)return;
      if(dirty())showPending();
      else report('Belum bisa memuat progres akun. Periksa koneksi lalu coba lagi.');
    }finally{
      clearTimeout(timeout);
    }
  }
  function sync(){
    if(!user||stopped)return;
    if(pending)return pending;
    clearTimeout(timer);
    collectOffline();
    if(!navigator.onLine){showPending();return}
    pending=send().finally(()=>{pending=null;notify(snapshot())});
    report('Menyinkronkan progres…');
    return pending;
  }
  function watch(){
    if(!current())return;
    stopActivity?.();
    const owner=user.id;
    stopActivity=watchActivity(client,owner,current,async revision=>{
      if(!Number.isSafeInteger(revision)||revision<1)return;
      // Coalesce our own notification and any other writes during a pending save.
      if(pending)await pending;
      if(current()&&user.id===owner&&revision>(state.revision??0))await sync();
    });
    return stopActivity;
  }
  function switchIdentity(destination='akun'){
    if(stopped)return;
    stopped=true;
    stopActivity?.();
    clearTimeout(timer);
    if(cacheKey)localStorage.removeItem(cacheKey);
    document.body.replaceChildren();
    try{sessionStorage.removeItem('rung.suggestion.v1')}catch{}
    history.replaceState(null,'',location.pathname+'#'+destination);
    location.reload();
  }
  async function init(refresh,listener){
    reload=refresh;
    notify=listener;
    const {data,error}=await client.auth.getSession();
    if(error)throw error;
    user=data.session?.user;
    if(!user&&(code||failed)){
      if(code&&!failed){
        try{
          const result=await client.auth.exchangeCodeForSession(code);
          if(!result.error){
            user=result.data.session?.user;
            recovering=result.data.redirectType==='recovery';
            if(user&&!recovering)history.replaceState(null,'',location.pathname+'#beranda');
          }
        }catch{/* Preserve the existing local data if a one-use code fails. */}
      }
      if(!user)accessError=fromGoogle
        ?'Masuk dengan Google belum selesai. Coba lagi atau gunakan email.'
        :'Tautan tidak bisa digunakan. Minta ulang email konfirmasi atau pemulihan, lalu buka di browser yang sama.';
    }
    // Verify the identity with Auth before reading any cached account payload.
    if(user){
      const checked=await client.auth.getUser();
      if(checked.error&&![401,403].includes(checked.error.status))throw checked.error;
      if(!checked.data.user||checked.data.user.id!==user.id){
        await client.auth.signOut({scope:'local'});
        user=undefined;
        accessError='Sesi berakhir. Silakan masuk kembali.';
      }else {
        user=checked.data.user;
        try{verifyOfflineAccess(storageKey,user.id)}catch{/* Storage may be unavailable. */}
      }
    }
    client.auth.onAuthStateChange((event,session)=>{
      // Local sign-out emits SIGNED_OUT before the SDK sends /logout. Let
      // endSession reload after that request, otherwise navigation can cancel it.
      if(signingOut&&event==='SIGNED_OUT')return;
      if(event==='PASSWORD_RECOVERY'&&session?.user&&session.user.id!==user?.id){
        try{sessionStorage.setItem(resetHint,'1')}catch{}
      }
      // Never move an existing session on refresh, focus or a token renewal.
      if(session?.user?.id!==user?.id){
        switchIdentity(event==='SIGNED_IN'&&session?.user?'beranda':'akun');
      }
    });
    // A session may expire while this browser is closed. Preserve any unsent
    // edits from older versions for the original owner on next sign-in.
    const cachePrefix='rung.progress.v1.'+new URL(url).host+'.';
    for(const key of Object.keys(localStorage)){
      if(!key.startsWith(cachePrefix)||key===cachePrefix+user?.id)continue;
      try{
        const old=JSON.parse(localStorage.getItem(key));
        if(!old.transfer&&same(old.base,old.data))localStorage.removeItem(key);
      }catch{/* Leave unknown formats intact. */}
    }
    if(!user)return;
    cacheKey=cachePrefix+user.id;
    state=shared();
    guest=hasGuest(guestData(localStorage))&&!state.transfer&&!state.separate;
    report('Memuat progres akun…');
    await sync();
    window.addEventListener('online',sync);
    window.addEventListener('offline',showPending);
    window.addEventListener('focus',sync);
    window.addEventListener('storage',event=>{
      if((event.key===storageKey||event.key===null)&&!current())return switchIdentity();
      if(event.key!==cacheKey||!current())return;
      const latest=shared(),changed=!same(state.data,latest.data);
      state=latest;
      if(changed)reload();
      if(dirty())queue();
      else report('Tersinkron di akun');
    });
  }
  async function transfer(){
    if(pending)await pending;
    const source=guestData(localStorage);
    const latest=shared();
    const data=mergeProgress(empty(),source,latest.data,true);
    persist({...latest,data,transfer:source});
    guest=false;
    reload();
    await sync();
  }
  async function logout(){
    if(pending)await pending;
    if(dirty()||state.transfer||pendingOffline(user?.id).length)await sync();
    if(!current())return;
    if((dirty()||state.transfer)&&!window.confirm('Progres belum tersinkron. Keluar akan membuang perubahan di perangkat ini. Pilih Batal untuk mengekspor progres terlebih dahulu. Tetap keluar?'))return;
    await endSession();
  }
  async function endSession(){
    if(!current()||signingOut)return;
    signingOut=true;
    stopActivity?.();
    try{await clearDownloads(user.id)}catch{/* Identity checks still lock the downloads. */}
    // Even if Auth is unreachable or the user has already been removed,
    // no account cache or refresh token should remain on a shared device.
    try{await client.auth.signOut({scope:'local'})}finally{
      if(current()){
        localStorage.removeItem(storageKey);
        localStorage.removeItem(storageKey+'-user');
        localStorage.removeItem(storageKey+'-code-verifier');
      }
      switchIdentity();
    }
  }
  function exportProgress(){
    if(!current()||!localStorage.getItem(cacheKey))return;
    const {data:{learn,study,drill},base}=shared();
    const exportedAt=new Date().toISOString();
    const file={version:1,exportedAt,pending:!same({learn,study,drill},base),progress:{learn,study,drill}};
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(file,null,2)],{type:'application/json'}));
    link.download='rung-progres-'+exportedAt.slice(0,10)+'.json';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  async function deleteAccount(confirmation,acknowledged){
    if(!current())throw Error('identity');
    const {data,error}=await client.functions.invoke('rung-delete-account',{
      body:{expectedUser:user.id,confirmation,acknowledged}
    });
    if(error){
      const response=await error.context?.json?.().catch(()=>null);
      throw Error(response?.code||'unavailable');
    }
    if(data?.code!=='deleted')throw Error('unavailable');
    await endSession();
  }
  function avatar(){
    if(!current())throw Error('identity');
    return {bucket:client.storage.from('rung-avatars'),path:user.id+'/avatar.jpg'};
  }
  async function reports(moderate=false){
    if(!current())throw Error('identity');
    const records=client.from('rung_reports').select('*').order('created_at',{ascending:false}).limit(100);
    if(!moderate)records.eq('owner',user.id);
    const {data,error}=await records;
    if(error)throw error;
    return data;
  }
  async function submitReport(payload){
    if(!current())throw Error('identity');
    const owner=user.id;
    try{
      const result=await client.from('rung_reports').insert(payload).select('id,status').single();
      if(!result.error&&current()&&user.id===owner)return result.data;
    }catch{/* A lost response can follow a successful insert. */}
    if(!current()||user.id!==owner)throw Error('identity');
    const result=await client.from('rung_reports').select('id,status').eq('id',payload.id).eq('owner',owner).maybeSingle();
    if(result.error||!result.data||!current()||user.id!==owner)throw Error('report');
    return result.data;
  }
  async function moderateReport(id,changes){
    if(!current())throw Error('identity');
    const result=await client.from('rung_reports').update(changes).eq('id',id).select().single();
    if(result.error)throw result.error;
    return result.data;
  }
  const analytics=usage(client,current,()=>user?.id);
  async function admin(name,params){
    if(!current())throw Error('identity');
    const actor=user.id;
    const {data,error}=await client.rpc(name,params);
    if(error||!current()||user.id!==actor)throw error||Error('identity');
    return data;
  }
  return {store,init,sync,transfer,snapshot,current,logout,exportProgress,deleteAccount,watch,avatar,reports,submitReport,moderateReport,analytics,admin,content:contentCatalog(client),
    separate(){persist({...shared(),separate:true});guest=false;notify(snapshot())},
    accessError:()=>accessError,
    signIn:(email,password)=>client.auth.signInWithPassword({email,password}),
    signUp:(email,password)=>client.auth.signUp({email,password,options:{emailRedirectTo:redirectTo}}),
    resendConfirmation:email=>client.auth.resend({type:'signup',email,options:{emailRedirectTo:redirectTo}}),
    async startGoogle(){
      const {data,error}=await client.auth.signInWithOAuth({
        provider:'google',options:{redirectTo,skipBrowserRedirect:true}
      });
      if(error||!data.url)throw error||new Error('Google OAuth');
      try{sessionStorage.setItem(googlePending,'1')}catch{}
      location.assign(data.url);
    },
    clearGooglePending,
    google:(token,nonce)=>client.auth.signInWithIdToken({provider:'google',token,nonce}),
    setPassword:password=>client.auth.updateUser({password}),
    takeRecovery(){const open=recovering;recovering=false;return open},
    resetPassword:email=>client.auth.resetPasswordForEmail(email,{redirectTo}),
    verify:(email,token,type)=>client.auth.verifyOtp({email,token,type})};
}
