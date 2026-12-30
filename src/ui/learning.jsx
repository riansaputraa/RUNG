import {Go,Heading,Icon} from './shared.jsx';

function Calendar(){
  const keys=Array.from({length:30},(_,i)=>dateKey(i-29));
  const days=streak();
  const offset=(new Date(keys[0]+'T12:00').getDay()+6)%7;
  return <section className="glass activity-month" aria-labelledby="month-title">
    <div className="row"><div><h2 id="month-title">30 hari terakhir</h2>
      <small>{keys.filter(learnedOn).length} hari aktif</small></div>
      <span className="run"><span dangerouslySetInnerHTML={{__html:flame}}/>{days} hari berturut-turut</span>
    </div>
    <div className="day-grid">
      {['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(d=><small aria-hidden="true" key={d}>{d}</small>)}
      {keys.map((key,i)=>{
        const date=new Date(key+'T12:00'), active=learnedOn(key);
        const label=date.toLocaleDateString('id-ID',{dateStyle:'full'})+(active?', sudah belajar':', belum belajar');
        return <time dateTime={key} key={key} title={label} aria-label={label} aria-current={i===29?'date':undefined}
          style={i===0?{gridColumnStart:offset+1}:undefined} className={active?'on':''}>
          {date.getDate()}{date.getDate()===1||!i?<small>{date.toLocaleDateString('id-ID',{month:'short'})}</small>:null}
          {active&&<Icon name="check" size={13}/>}
        </time>;
      })}
    </div>
  </section>;
}

export function Home(){
  const hour=new Date().getHours();
  const greeting=hour<4||hour>=18?'malam':hour<11?'pagi':hour<15?'siang':'sore';
  return <div className="home">
    <Heading title={'Selamat '+greeting+(db.name?', '+db.name:'')+'!'}>
      <span className="date"><Icon name="calendar-days" size={18}/>{new Date().toLocaleDateString('id-ID',{dateStyle:'full'})}</span>
    </Heading>
    <div className="start-grid">
      <section className="glass hero">
        <div className="scene"/><div className="copy">
          <h2>Belajar bahasa Inggris</h2>
          <p>Pilih materi yang ingin kamu pelajari hari ini.</p>
          <Go to="belajar">Mulai belajar</Go>
        </div>
      </section>
      <Calendar/>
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
  return <div className="study-page">
    <Heading title="Belajar"><Go to="materi" kind="small-btn">Pustaka &amp; ringkasan</Go></Heading>
    <div className="seg lesson-tabs">
      {[{id:'',name:'Semua'},...categories].map(({id,name})=><a key={id} href={'#belajar'+(id?'/'+id:'')} aria-current={id===cat?'page':undefined}>{name}</a>)}
    </div>
    <div className="lesson-groups">
      {categories.filter(c=>!cat||cat===c.id).map(c=>{
        const group=lessons.filter(l=>l.topic===c.name);
        return <section className="glass list" key={c.id}>
          <div className="row"><h2>{c.name}</h2><small>{group.length} materi</small></div>
          {group.map((lesson,i)=>{
            const {pinned,read}=study.lessonState(lesson);
            return <div key={lesson.id} className="lesson-entry">
              <a className="item" href={'#belajar/'+lesson.id}>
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
