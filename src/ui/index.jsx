import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {Header} from './shared.jsx';
import {Home,Learn} from './learning.jsx';
import {Dictionary,Bank,Progress} from './reference.jsx';
import {navigationState,startNavigation} from './navigation.mjs';
import {grammarBook} from './grammar.js';
import {readingPack,readingBySlug} from './readings.mjs';
import {citation} from './reading.jsx';
import {createLibrary,dictationForm,dictationScore,comparison} from './listen.mjs';
import {Profile,Settings} from './settings.jsx';
import {applyPreferences,prefs,pronounce} from './preferences.mjs';
import {glideTab,printPage} from './interactions.mjs';
import {OfflineLibrary} from '../offline/library.jsx';
import {GlobalSearch} from './search.jsx';
import {applyWord,cardKey,citations,parseWords,sense,wordGroups} from './word-senses.mjs';
let audioLibrary;

// The established hash router, storage and authentication stay in charge of navigation.
// One owner per DOM subtree. Unmount React before the old reader or quiz takes over.
let bar,screen,active,revision=0;
let searchReturn;

function openSearch(){
  if(!account?.signedIn()||modal.open)return;
  const trigger=document.querySelector('header [data-action=search]');
  const origin=location.href;
  modal.classList.remove('profile-dialog');
  modal.classList.add('global-search');
  const host=document.createElement('div');
  modal.replaceChildren(host);
  const root=createRoot(host);
  host.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!event.isComposing){
      event.preventDefault();
      modal.close();
    }
  });
  function cleanup(){
    if(host.parentNode===modal&&modal.open)return;
    modal.removeEventListener('close',cleanup);
    root.unmount();
    if(host.parentNode===modal){
      modal.classList.remove('global-search');
      if(location.href===origin)(trigger?.isConnected?trigger:document.querySelector('header [data-action=search]'))?.focus({preventScroll:true});
    }
  }
  modal.addEventListener('close',cleanup);
  function remember(){
    searchReturn={id:crypto.randomUUID(),owner:account.identity()};
    history.replaceState({...history.state,rungSearch:searchReturn.id},'');
  }
  flushSync(()=>root.render(<GlobalSearch close={()=>modal.close()} remember={remember}/>));
  modal.showModal();
  host.querySelector('input').focus({preventScroll:true});
}
window.addEventListener('popstate',event=>{
  if(!searchReturn||event.state?.rungSearch!==searchReturn.id)return;
  requestAnimationFrame(()=>{
    if(searchReturn?.owner===globalThis.rungAccount?.identity?.())openSearch();
  });
});

function draw(){
  const {Page,props}=active;
  flushSync(()=>screen.render(<Page key={revision} {...props}/>));
  glideTab();
}

const pages={beranda:Home,belajar:Learn,kamus:Dictionary,bank:Bank,progres:Progress,pengaturan:Settings,offline:OfflineLibrary};
function show(page,param,cat){
  const detail=location.hash.split('/');
  const classic=(page==='belajar'&&lessons.some(l=>l.id===param))||
    (page==='bank'&&param==='hafalan'&&lessons.some(l=>l.id===detail[2]))||
    (page==='kamus'&&(param==='cetak'||(param==='mine'&&['hafal','cetak'].includes(detail[2]))||
      (param==='bab'&&detail[3]==='hafal')));
  const linkedAccount=page==='pengaturan'&&['akun','privasi'].includes(param);
  const Page=!classic&&!linkedAccount&&Object.hasOwn(pages,page)&&pages[page];
  if(!Page){
    if(screen)screen.unmount();
    screen=active=null;
    main.className='wrap classic';
    return false;
  }
  if(['belajar','kamus'].includes(page))study.enter(page,param);
  if(page==='kamus'&&param==='bab')navigationState.rememberChapter(study.currentDeck().chapter.number);
  const props={param,cat};
  if(Page===Progress)props.attempts=allAttempts();
  main.className='modern';
  screen??=createRoot(main);
  active={page,Page,props};
  revision++;
  draw();
  return true;
}

import {training} from './training.js';
// Browsers without scoped styles can still load their saved answers and sign in.
if(!window.CSSScopeRule){
  document.querySelector('link[href^="./react-base.css"]').href='./style.css';
  document.querySelector('link[href^="./react-ui.css"]').remove();
  document.body.classList.remove('page');
  document.querySelector('.sky').remove();
  document.getElementById('header').className='';
  delete document.documentElement.dataset.theme;
}
{
  startNavigation();
  globalThis.rungUI=Object.assign(navigationState,{
    grammarBook,
    wordSenses:{applyWord,cardKey,citations,parseWords,sense,wordGroups},
    search:openSearch,
    focusDrillTopic(){
      const part=location.hash.split('/')[2];
      if(!part)return;
      let topic;
      try{topic=decodeURIComponent(part)}catch{return}
      const target=[...main.querySelectorAll('.drill-topics [data-topic]')].find(button=>button.dataset.topic===topic);
      target?.focus({preventScroll:true});target?.scrollIntoView({block:'center'});
    },
    focusPersonalWord(){
      const [,,mode,value]=location.hash.split('/');
      const input=main.querySelector('#v-search');
      if(mode!=='kata'||!value||!input)return;
      try{input.value=decodeURIComponent(value).slice(0,90)}catch{return}
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.focus({preventScroll:true});input.scrollIntoView({block:'center'});
    },
    prefs,pronounce,applyPreferences,print:printPage,
    profile(trigger){
      const box=trigger?.getBoundingClientRect();
      if(box)modal.style.setProperty('--dialog-origin',Math.max(10,Math.min(95,box.x/innerWidth*100))+'% 0%');
      modal.classList.remove('global-search');
      modal.classList.add('profile-dialog');
      const host=document.createElement('div');
      modal.replaceChildren(host);
      const root=createRoot(host);
      function cleanup(){
        if(host.parentNode===modal&&modal.open)return;
        modal.removeEventListener('close',cleanup);
        root.unmount();
        if(host.parentNode===modal)modal.classList.remove('profile-dialog');
      }
      modal.addEventListener('close',cleanup);
      flushSync(()=>root.render(<Profile close={()=>modal.close()}/>));
      modal.showModal();
      modal.querySelector('[name=nickname]').focus();
    },
    training,
    readingPack,readingBySlug,citation,
    audio:()=>audioLibrary??=createLibrary(listening),
    dictationForm,dictationScore,comparison,
    show,
    header(links,active){
      bar??=createRoot(document.getElementById('header'));
      flushSync(()=>bar.render(<Header links={links} active={active}/>));
    },
    catalogOpen:()=>active?.Page===Learn,
    refreshStudy(section){
      if(active?.page!==section)return false;
      draw();
      return true;
    }
  });
}
