import {useEffect,useState} from 'react';
import {Go,Heading,Icon} from './shared.jsx';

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

function Calendar({now}){
  const dates=Array.from({length:30},(_,i)=>{
    const key=dateKey(i-29,now);
    return {key,date:new Date(key+'T12:00'),activity:activityFor(key)};
  });
  const start=dates[0].date;
  const months={month:'short'};
  const acrossYears=start.getFullYear()!==now.getFullYear();
  const period=start.getMonth()===now.getMonth()
    ?now.toLocaleDateString('id-ID',{month:'long',year:'numeric'})
    :start.toLocaleDateString('id-ID',acrossYears?{...months,year:'numeric'}:months)+' – '+
      now.toLocaleDateString('id-ID',{...months,year:'numeric'});
  const offset=(start.getDay()+6)%7;
  const weeks=Math.ceil((dates.length+offset)/7);
  const activeWeeks=new Set();
  dates.forEach(({activity},i)=>{if(activity)activeWeeks.add(Math.floor((offset+i)/7))});
  return <section className="glass activity-month" aria-labelledby="month-title">
    <div className="month-info">
      <div className="month-name">
        <h2 id="month-title">{period}</h2>
        <small>30 hari terakhir</small>
      </div>
      <dl className="streak-stats" aria-live="polite" aria-atomic="true">
        <div><dt>Streak saat ini</dt><dd>{streak(now)} hari</dd></div>
        <div><dt>Terpanjang</dt><dd>{longestStreak(now)} hari</dd></div>
        <div><dt>Hari aktif</dt><dd>{dates.filter(d=>d.activity).length} <span>/ 30</span></dd></div>
      </dl>
    </div>
    <div className="month-body">
      <div className="day-grid">
        {['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(d=><small aria-hidden="true" key={d}>{d}</small>)}
        {dates.map(({key,date,activity},i)=>{
          const today=i===dates.length-1;
          const label=(today?'Hari ini, ':'')+date.toLocaleDateString('id-ID',{dateStyle:'full'})+
            ' · '+(activity?.label||'belum belajar');
          return <time dateTime={key} key={key} title={label} aria-label={label} aria-current={today?'date':undefined}
            style={!i?{gridColumnStart:offset+1}:undefined} className={activity?'on':''}>
            {activity?<><Icon name={activity.icon}/><i><Icon name="check" size={10}/></i></>:date.getDate()}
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
          <p>Pilih materi yang ingin kamu pelajari hari ini.</p>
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

export function Learn({cat}){
  const view=globalThis.rungUI.view;
  const [query,setQuery]=useState(view.query||'');
  const groups=categories.filter(c=>!cat||cat===c.id).map(c=>({
    ...c,items:lessons.filter(l=>l.topic===c.name)
      .map(lesson=>({lesson,href:materialIndex.result(lesson,query)})).filter(item=>item.href)
  })).filter(c=>c.items.length);
  function search(value){
    view.query=value;
    setQuery(value);
  }
  return <div className="study-page">
    <Heading title="Belajar">
      <label className="lesson-search"><Icon name="search" size={18}/>
        <input type="search" aria-label="Cari materi atau rujukan" placeholder="Cari materi atau rujukan"
          value={query} onChange={event=>search(event.target.value)}/>
      </label>
    </Heading>
    {editorial?.failed&&<p role="alert">Materi pengelola belum dimuat. <button className="small-btn" data-reload-catalog>Coba lagi</button></p>}
    <div className="seg lesson-tabs">
      {[{id:'',name:'Semua'},...categories].map(({id,name})=><a key={id} href={'#belajar'+(id?'/'+id:'')} aria-current={id===cat?'page':undefined}>{name}</a>)}
    </div>
    {!groups.length&&<div className="glass list">
      <p role="status">Materi tidak ditemukan. Coba kata lain atau pilih Semua.</p>
      <button className="small-btn" onClick={()=>search('')}>Kosongkan pencarian</button>
    </div>}
    <div className="lesson-groups">
      {groups.map(({items:group,...c})=>{
        return <section className="glass list" key={c.id}>
          <div className="row"><h2>{c.name}</h2><small>{group.length} materi</small></div>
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
