let prompt;
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();prompt=event;window.dispatchEvent(new Event('rung-install'));
});
window.addEventListener('appinstalled',()=>{
  prompt=null;window.dispatchEvent(new Event('rung-install'));
});
export const installPrompt=()=>prompt;
export async function install(){
  const current=prompt;
  if(!current)return;
  prompt=null;
  try{await current.prompt();await current.userChoice}
  finally{window.dispatchEvent(new Event('rung-install'))}
}
export const worker='serviceWorker' in navigator&&window.isSecureContext?
  navigator.serviceWorker.register('./rung-worker.js',{updateViaCache:'none'}).catch(()=>null):Promise.resolve(null);
