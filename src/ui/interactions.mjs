const movingTabs='.wb-tabs,.bank-modes,.settings-tabs';
let pending;
const motionAllowed=()=>document.documentElement.dataset.motion!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;

document.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const next=event.target.closest('a');
  const group=next?.closest(movingTabs);
  const current=group?.querySelector('[aria-current]');
  if(!motionAllowed()||!current||current===next)return;
  pending={url:next.hash,rect:current.getBoundingClientRect(),time:performance.now()};
});
document.addEventListener('change',event=>{
  if(!event.target.matches('[name=itp-mode]')||!motionAllowed())return;
  const next=event.target.closest('label');
  const previous=next.parentElement.querySelector('label:has([name=itp-mode]:not(:checked))');
  if(previous)slide(previous.getBoundingClientRect(),next);
});
export function glideTab(){
  const move=pending;
  pending=null;
  if(!move||move.url!==location.hash||performance.now()-move.time>500||!motionAllowed())return;
  const selected=[...document.querySelectorAll(movingTabs)].flatMap(group=>[...group.querySelectorAll('[aria-current]')])
    .find(item=>item.hash===move.url);
  if(selected)slide(move.rect,selected);
}
function slide(from,selected){
  const rect=selected.getBoundingClientRect(),style=getComputedStyle(selected);
  const chip=document.createElement('span');
  chip.className='moving-tab';
  chip.setAttribute('aria-hidden','true');
  Object.assign(chip.style,{left:rect.x+'px',top:rect.y+'px',width:rect.width+'px',height:rect.height+'px',
    background:style.backgroundColor==='rgba(0, 0, 0, 0)'?'var(--tint)':style.backgroundColor,
    borderRadius:style.borderRadius});
  document.body.append(chip);
  const animation=chip.animate([
    {transform:'translate('+(from.x-rect.x)+'px,'+(from.y-rect.y)+'px) scaleX('+from.width/rect.width+')',opacity:.85},
    {transform:'none',opacity:0}
  ],{duration:210,easing:'ease-out'});
  animation.finished.then(()=>chip.remove(),()=>chip.remove());
}

let printing=false;
export function printPage(button){
  if(printing)return;
  printing=true;
  let finished=false,timer;
  const finish=()=>{
    if(finished)return;
    finished=true;
    clearTimeout(timer);
    window.removeEventListener('afterprint',finish);
    button.removeAttribute('aria-busy');
    button.disabled=false;printing=false;
  };
  button.disabled=true;
  button.setAttribute('aria-busy','true');
  window.addEventListener('afterprint',finish,{once:true});
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!button.isConnected)return finish();
    try{window.print()}
    catch{finish();toast('Dialog cetak gagal dibuka. Coba lagi.')}
    // Some browsers do not emit afterprint when the dialog is cancelled.
    if(!finished)timer=setTimeout(finish,1200);
  }));
}
