import React,{useEffect,useRef} from 'react';

let loading;
function identityServices(){
  if(window.google?.accounts?.id)return Promise.resolve(window.google.accounts.id);
  return loading??=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://accounts.google.com/gsi/client';
    script.async=true;
    function failed(){loading=null;script.remove();reject(new Error('Google Identity Services'))}
    script.onload=()=>window.google?.accounts?.id?resolve(window.google.accounts.id):failed();
    script.onerror=failed;
    document.head.append(script);
  });
}

// Only mounted on the sign-in screen when a public Google Web client ID is configured.
export function GoogleLogin({clientId,signIn,onBusy,onError}){
  const button=useRef(null);
  useEffect(()=>{
    let disposed=false,used=false,id;
    const target=button.current;
    async function init(){
      const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(nonce));
      const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
      const google=await identityServices();
      if(disposed)return;
      id=google;
      id.initialize({client_id:clientId,nonce:hash,auto_select:false,callback:async response=>{
        if(disposed||used||!response.credential)return;
        used=true;
        onBusy(true);
        onError('');
        try{
          const {error}=await signIn(response.credential,nonce);
          if(error)throw error;
        }catch{
          onError('Belum bisa masuk dengan Google. Coba lagi atau gunakan kata sandi.');
          onBusy(false);
        }
      }});
      id.renderButton(target,{type:'standard',theme:'outline',size:'large',text:'continue_with',
        locale:'id',width:Math.min(400,Math.floor(target.clientWidth))});
      id.prompt();
    }
    init().catch(()=>{
      if(!disposed)onError('Google tidak tersedia. Kamu tetap bisa memakai kata sandi atau tautan email.');
    });
    return ()=>{disposed=true;id?.cancel();target.replaceChildren()};
  },[clientId,signIn,onBusy,onError]);
  return <div ref={button} className="google-login"/>;
}
