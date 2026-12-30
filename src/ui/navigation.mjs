// Keep view state in this tab only. A history entry stores an opaque ID,
// never a search term or a copy of the learner's progress.
const visits=new Map();
let next=0,current,returning=false,chapter,lookup;
function enterView(){
  const id=history.state?.rungView;
  const previous=current;
  if(previous)previous.scroll=scrollY;
  current=visits.get(id);
  returning=Boolean(current&&current!==previous);
  if(current)return;
  const section=location.hash.split('/')[0];
  current={section};
  // Selecting another catalog filter should keep the query and the controls in view.
  const learnFilter=section==='#belajar'&&(!location.hash.includes('/')||categories.some(c=>location.hash==='#belajar/'+c.id));
  if(previous?.section===section&&(['#bank','#tersimpan'].includes(section)||learnFilter)){
    current.query=previous.query;
    current.filterChange=true;
  }
  const key=performance.timeOrigin+'-'+(++next);
  history.replaceState({...history.state,rungView:key},'');
  visits.set(key,current);
  if(visits.size>100)visits.delete(visits.keys().next().value);
}
function restoreView(){
  const hide=document.querySelector('.wb-reader #wb-hide');
  if(hide&&current.hideMeaning){
    hide.checked=true;
    hide.closest('.wb-reader').classList.add('wb-hidden');
  }
  if(returning){
    // Dictionary results are inserted after the index is ready.
    if(document.querySelector('.wb-query[aria-busy]'))return;
    returning=false;
    if(document.activeElement.matches('input,select,textarea'))return;
    scrollTo(0,current.scroll||0);
    if(current.link){
      const links=linksTo(current.link);
      const link=links[current.index]||links[0];
      if(link?.getClientRects().length)link.focus({preventScroll:true});
    }
  }else if(current.filterChange){
    const selected=document.querySelector('main .filters [aria-current]');
    selected?.focus({preventScroll:true});
    selected?.scrollIntoView({block:'center'});
  }
}
const linksTo=href=>[...document.querySelectorAll('main a[href]')].filter(a=>a.getAttribute('href')===href);
export function startNavigation(){
  history.scrollRestoration='manual';
  document.addEventListener('change',event=>{
    if(event.target.id==='wb-hide'&&current)current.hideMeaning=event.target.checked;
  });
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    const href=link.getAttribute('href');
    if(!href.startsWith('#')||link.matches('.skip'))return;
    if(current){
      current.link=link.closest('main')?href:null;
      if(current.link)current.index=linksTo(href).indexOf(link);
    }
    if((href===location.hash&&link.closest('nav,.wb-tabs'))||
       link.matches('.wb-tabs [aria-current]')){
      event.preventDefault();
      document.getElementById('main').focus({preventScroll:true});
      scrollTo(0,0);
    }
  });
}
export const navigationState={
  enterView,restoreView,
  get view(){return current},
  get chapter(){return chapter},
  rememberChapter(number){chapter=number},
  lastSearch:()=>current?.lookup??(location.hash.startsWith('#kamus/cari/')?undefined:lookup),
  rememberSearch(query,filter,page=0,expanded=false){current.lookup=lookup={query,filter,page,expanded}}
};
