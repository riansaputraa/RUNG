const systemDark=matchMedia('(prefers-color-scheme: dark)');
export const defaults={theme:'dark',size:100,spacing:'normal',motion:true,accent:'US',speed:1};
const options={theme:['dark','light','system'],size:[100,112,125],spacing:['normal','longgar'],motion:[true,false],accent:['UK','US'],speed:[.75,1,1.25,1.5]};
const guestKey='rung.preferences';
export function prefs(){
  let guest={};
  try{guest=JSON.parse(localStorage.getItem(guestKey))||{theme:localStorage.getItem('rung.theme')}}catch{}
  const value=globalThis.rungAccount?.signedIn()?db.preferences:guest;
  return Object.fromEntries(Object.entries(defaults).map(([k,v])=>[k,options[k].includes(value?.[k])?value[k]:v]));
}
export function applyPreferences(){
  if(!window.CSSScopeRule)return;
  const p=prefs(),root=document.documentElement;
  root.dataset.theme=p.theme==='system'?(systemDark.matches?'dark':'light'):p.theme;
  try{localStorage.setItem('rung.offline.theme',root.dataset.theme)}catch{}
  root.dataset.spacing=p.spacing;
  root.dataset.motion=p.motion?'on':'off';
  root.style.setProperty('--text-scale',p.size/100);
  const meta=document.querySelector('[name=theme-color]');
  if(meta)meta.content=getComputedStyle(root).getPropertyValue('--base').trim();
  window.dispatchEvent(new Event('rung-preferences'));
}
export function setPreferences(value){
  if(globalThis.rungAccount?.signedIn()){db.preferences=value;save()}
  else {
    localStorage.setItem(guestKey,JSON.stringify(value));
    localStorage.setItem('rung.theme',value.theme);
  }
  applyPreferences();
}
systemDark.addEventListener('change',applyPreferences);

export function pronounce(text){
  const synth=window.speechSynthesis;
  if(!synth||!window.SpeechSynthesisUtterance)return false;
  const p=prefs(),lang=p.accent==='UK'?'en-GB':'en-US';
  const choices=synth.getVoices();
  const voice=choices.find(v=>v.lang.replace('_','-').toLowerCase()===lang.toLowerCase())||
    choices.find(v=>/^en(?:[-_]|$)/i.test(v.lang));
  const speech=new SpeechSynthesisUtterance(text);
  speech.lang=voice?.lang||lang;
  if(voice)speech.voice=voice;
  speech.rate=p.speed;
  speech.onerror=event=>{
    if(!['canceled','interrupted'].includes(event.error))toast('Suara bahasa Inggris belum tersedia di perangkat ini.');
  };
  synth.cancel();synth.speak(speech);
  return !!voice&&speech.lang.replace('_','-').toLowerCase()===lang.toLowerCase();
}
