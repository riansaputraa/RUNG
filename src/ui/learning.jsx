import {useEffect,useRef,useState} from 'react';
import {Go,Heading,Icon} from './shared.jsx';
import {CourseMap,CourseLink} from './course.jsx';
import {grammarGroups} from './grammar.js';
import {ReadingLink,Reader} from './reading.jsx';
import {ListeningLink,AudioLibrary} from './listen.jsx';
import {Pronunciation,PronunciationLink} from './pronunciation.jsx';
import {OfflineLink} from '../offline/library.jsx';

// Use the same local dates as the header. Older records may only contain a daily total.
function activityFor(key){
  if(!learnedOn(key))return null;
  const kinds=[];
  if(db.activeDays?.[key])kinds.push(['graduation-cap','latihan ujian']);
  if(practiceOn(key))kinds.push(['notebook-pen',db.practiceDays?.[key]?'menyelesaikan latihan':'menjawab soal']);
  const items=[...study.dayKeys(key)];
  if(items.some(id=>id.startsWith('lesson/')))kinds.push(['book-open','belajar materi']);
  if(items.some(id=>!id.startsWith('lesson/')))kinds.push(['book-a','belajar kosakata']);
  return {icon:kinds[0][0],label:kinds.map(([,label])=>label).join(', ')};
}

function StreakFlame(){
  return <svg className="streak-flame" viewBox="0 0 44 52" aria-hidden="true">
    <path fill="#ff783b" d="M20 1C18 15 1 19 2 32a20 20 0 0 0 40-1c0-9-5-16-10-20 1 5 0 9-2 11C31 14 27 6 20 1Z"/>
    <path fill="#ffb548" d="M8 33c0-6 5-9 7-13 0 3 1 5 3 6 4-3 6-7 6-11 8 7 13 14 13 20 0 8-7 14-15 14S8 43 8 33Z"/>
    <path fill="#ffe289" d="M11 37c0-5 5-7 9-9 3-1 4-3 5-5 2 6 9 8 9 15a11.5 11.5 0 0 1-23-1Z"/>
    <path d="M15 34v2m14-2v2m-10 2q3 4 6 0" fill="none" stroke="#552551" strokeWidth="2.2" strokeLinecap="round"/>
    <path d="M12 38h2m16 0h2" stroke="#ff8564" strokeWidth="2.6" strokeLinecap="round"/>
  </svg>;
}

const months=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const weekdays=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
function Calendar({now}){
  const current=now.getFullYear()*12+now.getMonth();
  // Follow local midnight until a specific month is selected. Sync redraws
  // the current selection without losing the user's place in the history.
  const [selection,setSelection]=useState(null);
  const [open,setOpen]=useState(false);
  const title=useRef(null);
  const index=selection??current,year=Math.floor(index/12),month=index%12;
  const period=months[month]+' '+year;
  // Weekdays and leap years repeat every 400 years. Use UTC only for this
  // pattern, avoiding time changes and Date's special treatment of years 1–99.
  const cycle=2000+year%400;
  const offset=(new Date(Date.UTC(cycle,month,1)).getUTCDay()+6)%7;
  const length=new Date(Date.UTC(cycle,month+1,0)).getUTCDate();
  const dates=Array.from({length},(_,i)=>{
    const day=i+1;
    const key=[String(year).padStart(4,'0'),String(month+1).padStart(2,'0'),String(day).padStart(2,'0')].join('-');
    const future=index>current||(index===current&&day>now.getDate());
    return {key,day,future,activity:future?null:activityFor(key)};
  });
  function show(next){
    setSelection(next===current?null:next);
    setOpen(false);
  }
  function jump(event){
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    show(Number(data.get('year'))*12+Number(data.get('month')));
    title.current.focus();
  }
  const weeks=Math.ceil((dates.length+offset)/7);
  const activeWeeks=new Set();
  dates.forEach(({activity},i)=>{if(activity)activeWeeks.add(Math.floor((offset+i)/7))});
  return <section className="glass activity-month" aria-labelledby="month-title">
    <div className="month-info" onKeyDown={e=>{
      if(open&&e.key==='Escape'){setOpen(false);title.current.focus()}
    }}>
      <div className="month-name">
        <h2 id="month-title" aria-live="polite">
          <button ref={title} aria-label={'Pilih bulan dan tahun, '+period} aria-expanded={open}
            onClick={()=>setOpen(!open)}>{period}<Icon name="chevron-down" size={16}/></button>
        </h2>
        <div className="month-nav">
          <button className="month-today" onClick={()=>show(current)}>Hari ini</button>
          <button aria-label="Bulan sebelumnya" disabled={index===12} onClick={()=>show(index-1)}><Icon name="chevron-right"/></button>
          <button aria-label="Bulan berikutnya" disabled={!Number.isSafeInteger(index+1)} onClick={()=>show(index+1)}><Icon name="chevron-right"/></button>
        </div>
      </div>
      {open&&<form className="month-picker" onSubmit={jump}>
        <select aria-label="Bulan" name="month" defaultValue={month} autoFocus>
          {months.map((name,i)=><option value={i} key={name}>{name}</option>)}
        </select>
        <input type="number" aria-label="Tahun" name="year" inputMode="numeric" min="1"
          max={Math.floor((Number.MAX_SAFE_INTEGER-11)/12)} defaultValue={year} required/>
        <button type="submit">Buka</button>
      </form>}
      <dl className="streak-stats" aria-live="polite" aria-atomic="true">
        <div><dt>Streak saat ini</dt><dd>{streak(now)} hari</dd></div>
        <div><dt>Terpanjang</dt><dd>{longestStreak(now)} hari</dd></div>
        <div><dt>Hari aktif</dt><dd>{dates.filter(d=>d.activity).length} <span>/ {length}</span></dd></div>
      </dl>
    </div>
    <div className="month-body">
      <div className="day-grid">
        {weekdays.map(d=><small aria-hidden="true" key={d}>{d.slice(0,3)}</small>)}
        {dates.map(({key,day,activity,future},i)=>{
          const today=index===current&&day===now.getDate();
          const label=(today?'Hari ini, ':'')+weekdays[(i+offset)%7]+', '+day+' '+period+
            ' · '+(future?'akan datang':activity?.label||'belum belajar');
          return <time dateTime={key} key={key} title={label} aria-label={label} aria-current={today?'date':undefined}
            style={!i?{gridColumnStart:offset+1}:undefined} className={activity?'on':future?'future':''}>
            {day}{activity&&<i><Icon name={activity.icon} size={10}/></i>}
          </time>;
        })}
      </div>
      <div className="week-rail" aria-hidden="true">
        {Array.from({length:weeks},(_,i)=><span key={i} className={activeWeeks.has(i)?'earned':''}
          title={activeWeeks.has(i)?'Ada aktivitas belajar minggu ini':'Belum belajar minggu ini'}>
          {activeWeeks.has(i)&&<Icon name="check" size={14}/>}
        </span>)}
        <StreakFlame/>
      </div>
    </div>
  </section>;
}

export function Home(){
  const [,setDay]=useState(dateKey);
  useEffect(()=>{
    const stop=account.watchActivity?.();
    let timer;
    function schedule(){
      clearTimeout(timer);
      const now=new Date();
      const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
      timer=setTimeout(wake,midnight-now+50);
    }
    function wake(){
      if(!account.signedIn()||route()[0]!=='beranda')return;
      setDay(dateKey());
      header('beranda');
      schedule();
    }
    schedule();
    window.addEventListener('focus',wake);
    document.addEventListener('visibilitychange',wake);
    return ()=>{
      clearTimeout(timer);
      stop?.();
      window.removeEventListener('focus',wake);
      document.removeEventListener('visibilitychange',wake);
    };
  },[]);
  const now=new Date(),hour=now.getHours();
  const greeting=hour<4||hour>=18?'malam':hour<11?'pagi':hour<15?'siang':'sore';
  return <div className="home">
    <Heading title={'Selamat '+greeting+(db.name?', '+db.name:'')+'!'}>
      <span className="date"><Icon name="calendar-days" size={18}/>{now.toLocaleDateString('id-ID',{dateStyle:'full'})}</span>
    </Heading>
    <div className="start-grid">
      <section className="glass hero">
        <div className="scene"/><div className="copy">
          <h2>Belajar bahasa Inggris</h2>
          <Go to="belajar">Mulai belajar</Go>
        </div>
      </section>
      <Calendar now={now}/>
    </div>
    {account.guestPending()&&<p className="home-note"><a href="#akun">Atur progres tamu yang tersimpan di perangkat ini</a></p>}
  </div>;
}

function Pin({lesson,pinned}){
  const title=pinned?'Hapus dari materi tersimpan':'Simpan materi';
  return <button className="plain pin" data-study={'pin/'+lesson.id} aria-label={title+' · '+lesson.title}
    title={title} aria-pressed={pinned}><Icon name={pinned?'bookmark-check':'bookmark'}/></button>;
}

export function Learn({cat,param}){
  if(param==='listening')return <AudioLibrary/>;
  if(param==='pelafalan')return <Pronunciation/>;
  if(param==='reading'){
    const [,,slug,paragraph]=location.hash.split('/');
    return <Reader slug={slug} paragraph={paragraph}/>;
  }
  if(param==='peta')return <CourseMap number={location.hash.split('/')[2]}/>;
  return <LessonCatalog cat={cat}/>;
}

function LessonCatalog({cat}){
  const view=globalThis.rungUI.view;
  const [query,setQuery]=useState(view.query||'');
  const grammar=cat==='grammar';
  const exact=grammar&&lessons.find(l=>l.topic==='Grammar'&&l.title.toLowerCase()===query.trim().toLowerCase());
  const pool=exact?[exact]:lessons.filter(l=>!cat||l.topic===category(cat).name);
  const matches=pool.map(lesson=>({lesson,href:materialIndex.result(lesson,query)})).filter(item=>item.href);
  const sections=grammar?grammarGroups.map(group=>({
    id:group.items[0].id,name:group.name,
    items:group.items.map(rule=>matches.find(item=>item.lesson.id===rule.id)).filter(Boolean)
  })):categories.filter(c=>!cat||cat===c.id).map(c=>({
    ...c,items:matches.filter(item=>item.lesson.topic===c.name)
  }));
  const groups=sections.filter(c=>c.items.length);
  function search(value){
    view.query=value;
    setQuery(value);
  }
  const showReading=!cat&&['bacaan','reading corner'].some(name=>name.includes(query.trim().toLowerCase()));
  const showAudio=!cat&&['latihan menyimak','listening library'].some(name=>name.includes(query.trim().toLowerCase()));
  const showPronunciation=!cat&&'pronunciation pelafalan'.includes(query.trim().toLowerCase());
  return <div className="study-page">
    <Heading title={grammar?'Grammar Book':'Belajar'}>
      <label className="lesson-search"><Icon name="search" size={18}/>
        <input type="search" aria-label="Cari materi atau rujukan" placeholder={grammar?'Cari aturan atau contoh':'Cari materi atau rujukan'}
          value={query} onChange={event=>search(event.target.value)}/>
      </label>
    </Heading>
    {editorial?.failed&&<p role="alert">Materi pengelola belum dimuat. <button className="small-btn" data-reload-catalog>Coba lagi</button></p>}
    <div className="lesson-toolbar">
      <div className="seg lesson-tabs">
        {[{id:'',name:'Semua'},...categories].map(({id,name})=><a key={id} href={'#belajar'+(id?'/'+id:'')} aria-current={id===cat?'page':undefined}>{name}</a>)}
      </div>
      <CourseLink/>
    </div>
    {(showReading||showAudio||showPronunciation)&&<div className="study-libraries lesson-shortcuts" aria-label="Bahan belajar tambahan">
      {showReading&&<ReadingLink/>}{showAudio&&<ListeningLink/>}
      {showPronunciation&&<PronunciationLink/>}
      {!query.trim()&&!cat&&<OfflineLink/>}
    </div>}
    {!groups.length&&!showReading&&!showAudio&&!showPronunciation&&<div className="glass list">
      <p role="status">Materi tidak ditemukan. Coba kata lain atau pilih Semua.</p>
      <button className="small-btn" onClick={()=>search('')}>Kosongkan pencarian</button>
    </div>}
    <div className="lesson-groups">
      {groups.map(({items:group,...c})=>{
        return <section className="glass list" key={c.id}>
          <div className="row"><h2>{c.name}</h2>{!cat&&c.id==='grammar'?
            <a className="grammar-index" href="#belajar/grammar">Grammar Book <Icon name="chevron-right" size={15}/></a>:
            <small>{group.length} materi</small>}</div>
          {group.map(({lesson,href},i)=>{
            const {pinned,read}=study.lessonState(lesson);
            return <div key={lesson.id} className="lesson-entry">
              <a className="item" href={href}>
                <span className={'number '+(read?'checked':'')}>{read?<Icon name="check" size={18}/>:i+1}</span>
                <span className="grow"><strong>{lesson.title}</strong><small>{lesson.summary}</small></span>
                {read&&<span className="tag green">Dibaca</span>}
              </a>
              <Pin lesson={lesson} pinned={pinned}/>
            </div>;
          })}
        </section>;
      })}
    </div>
  </div>;
}
