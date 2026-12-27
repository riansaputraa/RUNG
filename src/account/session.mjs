import {createClient} from '@supabase/supabase-js';
import {contentCatalog} from '../content/catalog.mjs';
import {empty,guestData,hasGuest,keys,exchange,mergeProgress,same} from './progress.mjs';

export function session(url,key){
  const client=createClient(url,key,{auth:{detectSessionInUrl:false,storageKey:'rung.auth.'+new URL(url).host}});
  let user,cacheKey,state,reload,notify=()=>{},pending,timer,stopped=false;
  let status='',guest=false;
  const shared=()=>JSON.parse(localStorage.getItem(cacheKey)||'null')||{base:empty(),data:empty()};
  const dirty=()=>!!state&&!same(state.data,state.base);
  const snapshot=()=>({user,status,guest,busy:!!pending,dirty:dirty()});
  function report(message){
    status=message;
    notify(snapshot());
  }
  function persist(next){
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
      if(!user)return localStorage.getItem(key);
      const value=state.data[keys[key]];
      return Object.keys(value).length?JSON.stringify(value):null;
    },
    setItem(key,raw){
      if(stopped)return;
      if(!user)return localStorage.setItem(key,raw);
      const field=keys[key],value=JSON.parse(raw);
      if(same(value,state.data[field]))return;
      const latest=shared();
      const data=mergeProgress(state.data,{...state.data,[field]:value},latest.data);
      persist({...latest,data});
      queue();
    }
  };
  async function send(){
    const start=shared();
    try{
      const saved=await exchange(client,user.id,start);
      if(stopped)return;
      const latest=shared();
      const data=mergeProgress(start.data,latest.data,saved);
      const next={...latest,base:saved,data};
      if(start.transfer&&same(start.transfer,latest.transfer)){
        // Only clear exactly the guest snapshot that was acknowledged.
        if(same(guestData(localStorage),start.transfer)){
          for(const key of Object.keys(keys))localStorage.removeItem(key);
        }
        delete next.transfer;
        guest=hasGuest(guestData(localStorage));
      }
      persist(next);
      if(!same(latest.data,data))reload();
      if(dirty()||next.transfer)queue();
      else report('Tersinkron di akun');
    }catch{
      if(stopped)return;
      if(dirty())showPending();
      else report('Belum bisa memuat progres akun. Periksa koneksi lalu coba lagi.');
    }
  }
  function sync(){
    if(!user||stopped)return;
    if(pending)return pending;
    clearTimeout(timer);
    if(!navigator.onLine){showPending();return}
    pending=send().finally(()=>{pending=null;notify(snapshot())});
    report('Menyinkronkan progres…');
    return pending;
  }
  function switchIdentity(){
    if(stopped)return;
    stopped=true;
    clearTimeout(timer);
    document.body.replaceChildren();
    try{sessionStorage.removeItem('rung.suggestion.v1')}catch{}
    history.replaceState(null,'','#akun');
    location.reload();
  }
  async function init(refresh,listener){
    reload=refresh;
    notify=listener;
    const {data,error}=await client.auth.getSession();
    if(error)throw error;
    user=data.session?.user;
    client.auth.onAuthStateChange((event,session)=>{
      if(session?.user?.id!==user?.id)switchIdentity();
    });
    if(!user)return;
    cacheKey='rung.progress.v1.'+new URL(url).host+'.'+user.id;
    state=shared();
    guest=hasGuest(guestData(localStorage))&&!state.transfer&&!state.separate;
    report('Memuat progres akun…');
    await sync();
    window.addEventListener('online',sync);
    window.addEventListener('offline',showPending);
    window.addEventListener('focus',sync);
    window.addEventListener('storage',event=>{
      if(event.key!==cacheKey||stopped)return;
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
    if(dirty())await sync();
    const {error}=await client.auth.signOut({scope:'local'});
    if(error)throw error;
    if(!dirty()&&!state.transfer)localStorage.removeItem(cacheKey);
    switchIdentity();
  }
  return {store,init,sync,transfer,snapshot,logout,content:contentCatalog(client),
    separate(){persist({...shared(),separate:true});guest=false;notify(snapshot())},
    request:(email,recovery)=>client.auth.signInWithOtp({email,options:{shouldCreateUser:!recovery}}),
    verify:(email,token)=>client.auth.verifyOtp({email,token,type:'email'})};
}
