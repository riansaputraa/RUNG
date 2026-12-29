import React,{useEffect,useRef} from 'react';

// Google G from the Sign in with Google HTML button (identity/branding-guidelines).
export function GoogleRedirect({disabled,onClick}){
  return <button type="button" className="google-continue" disabled={disabled} onClick={onClick} lang="en">
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65Z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19A23.87 23.87 0 0 0 0 24c0 3.88.93 7.54 2.56 10.78l7.97-6.19Z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/>
    </svg>
    Continue with Google
  </button>;
}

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
    let disposed=false,used=false,id,observer;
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
      function render(){
        target.replaceChildren();
        const dark=document.documentElement.dataset.theme==='dark';
        id.renderButton(target,{type:'standard',theme:dark?'filled_black':'outline',size:'large',text:'continue_with',
          locale:'en',width:Math.min(400,Math.floor(target.clientWidth))});
      }
      render();
      observer=new MutationObserver(render);
      observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
      id.prompt();
    }
    init().catch(()=>{
      if(!disposed)onError('Google tidak tersedia. Kamu tetap bisa memakai email dan kata sandi.');
    });
    return ()=>{disposed=true;observer?.disconnect();id?.cancel();target.replaceChildren()};
  },[clientId,signIn,onBusy,onError]);
  return <div ref={button} className="google-login"/>;
}
