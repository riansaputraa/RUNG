import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {Header} from './shared.jsx';
import {Home,Learn,Review} from './learning.jsx';
import {Dictionary,Bank,Progress} from './reference.jsx';
import {navigationState,startNavigation} from './navigation.mjs';

// The established hash router, storage and authentication stay in charge of navigation.
// One owner per DOM subtree. Unmount React before the old reader or quiz takes over.
let bar,screen,active,revision=0;
try{
  document.documentElement.dataset.theme=localStorage.getItem('rung.theme')==='dark'?'dark':'light';
}catch{document.documentElement.dataset.theme='light'}

function draw(){
  const {Page,props}=active;
  flushSync(()=>screen.render(<Page key={revision} {...props}/>));
}

const pages={beranda:Home,belajar:Learn,review:Review,kamus:Dictionary,bank:Bank,progres:Progress};
function show(page,param,cat){
  const detail=location.hash.split('/');
  const classic=(page==='belajar'&&lessons.some(l=>l.id===param))||
    (page==='review'&&param==='kata')||
    (page==='kamus'&&(param==='cetak'||(param==='mine'&&['hafal','cetak'].includes(detail[2]))||
      (param==='bab'&&detail[3]==='hafal')));
  const Page=!classic&&Object.hasOwn(pages,page)&&pages[page];
  if(!Page){
    if(screen)screen.unmount();
    screen=active=null;
    main.className='wrap classic';
    return false;
  }
  if(['belajar','review','kamus'].includes(page))study.enter(page,param);
  if(page==='kamus'&&param==='bab')navigationState.rememberChapter(study.currentDeck().chapter.number);
  const props={param,cat};
  if(Page===Home||Page===Learn)props.plan=study.journey();
  // Opening the account landing page must not create or rewrite saved progress.
  if(Page===Home)props.agenda=dailyPlanView.current(props.plan,undefined,{preview:true});
  if(Page===Progress)props.attempts=allAttempts();
  main.className='modern';
  screen??=createRoot(main);
  active={page,Page,props};
  revision++;
  draw();
  return true;
}

// Browsers without scoped styles can still load their saved answers and sign in.
if(!window.CSSScopeRule){
  document.querySelector('link[href^="./react-base.css"]').href='./style.css';
  document.querySelector('link[href^="./react-ui.css"]').remove();
  document.body.classList.remove('page');
  document.querySelector('.sky').remove();
  document.getElementById('header').className='';
  delete document.documentElement.dataset.theme;
}else{
  startNavigation();
  globalThis.rungUI=Object.assign(navigationState,{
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
