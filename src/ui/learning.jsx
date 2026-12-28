import {Classic,Go,Goal,Heading,Icon,Item,Topics} from './shared.jsx';

function DailyWord(){
  const cards=vocabDecks.flatMap(deck=>deck.cards);
  const [en,type,id,sample]=cards[Math.floor(Date.parse(dateKey())/86400000)%cards.length];
  function speak(){
    const voice=new SpeechSynthesisUtterance(en);
    voice.lang='en-US';
    voice.rate=.85;
    voice.onerror=e=>{
      if(!['interrupted','canceled'].includes(e.error))toast('Suara bahasa Inggris belum tersedia di perangkat ini.');
    };
    speechSynthesis.cancel();
    speechSynthesis.speak(voice);
  }
  return <article className="glass daily">
    <div className="row"><h2><Icon name="sparkle"/>Kata hari ini</h2>
      <a className="plain" href="#kamus/mine" aria-label="Buka Kata saya"><Icon name="bookmark"/></a></div>
    <div className="word-top"><h2 lang="en">{en}</h2>
      {window.speechSynthesis&&window.SpeechSynthesisUtterance&&<button className="round" onClick={speak} aria-label={'Dengarkan '+en}><Icon name="volume"/></button>}</div>
    <div className="meta"><span className="tag">{type}</span></div>
    <h3>{id}</h3><blockquote lang="en">“{sample}”</blockquote>
    <Go to={'kamus/cari/'+encodeURIComponent(en)} kind="text-link">Buka di Kamus</Go>
  </article>;
}

export function Home({plan,agenda}){
  const track=currentTrack(),next=plan.target.lesson,hour=new Date().getHours();
  const greeting=hour<4||hour>=18?'malam':hour<11?'pagi':hour<15?'siang':'sore';
  const mini=track.id==='itp'&&!plan.target.draft&&(db.drafts['itp-structure']||
    (!placementView.latest()&&!db.history.some(h=>h.pack==='itp-structure')));
  const action=mini?(db.drafts['itp-structure']?'Lanjut tes mini':'Mulai tes mini'):
    plan.done&&!plan.practice?'Ulangi materi':plan.started?'Lanjut belajar':'Mulai belajar';
  const packs=track.packs.map(byId).filter(p=>p&&!p.adapted);
  const priority=p=>db.drafts[p.id]?2:db.history.some(h=>h.pack===p.id)?0:1;
  const title=mini?'Tes mini Structure':next.title;
  const due=study.dueCount();
  return <>
    <Heading title={'Selamat '+greeting+(db.name?', '+db.name:'')+'!'}>
      <span className="date"><Icon name="calendar-days" size={18}/>{new Date().toLocaleDateString('id-ID',{dateStyle:'full'})}</span>
    </Heading>
    <div className="columns">
      <section className={'glass hero '+(title.length>22?'long':'')}>
        <div className="scene"/><div className="copy">
          <button className="eyebrow track-switch" data-action="track" aria-haspopup="dialog" aria-label={'Pilih jalur belajar, saat ini '+track.name}>
            <Icon name={track.icon} size={17}/>{track.name}<Icon name="chevron-down" size={16}/></button>
          <h2>{title}</h2>
          <p>{mini?'3 soal dengan pembahasan · Sekitar 2 menit':next.summary}</p>
          <Go to={mini?'latihan/itp-structure':plan.targetUrl}>{action}</Go>
        </div>
      </section>
      <Goal/>
      <section className="glass tasks">
        <div className="row"><h2>Rencana hari ini</h2><Go to="rencana" kind="text-link">Agenda</Go></div>
        {agenda.tasks.map((task,i)=>{
          const [icon,kind,title]=dailyPlanView.describe(task);
          return <Item key={task.id} data-activity={task.id} disabled={task.done} icon={task.done?'check':icon}
            title={title} tone={task.done?'green':['','green','orange'][i%3]} detail={task.done?'Selesai':kind}
            side={task.minutes+' menit'}/>;
        })}
      </section>
      <DailyWord/>
    </div>
    <section className="explore"><div className="row"><h2>Jelajahi materi</h2><Go to="materi" kind="text-link">Pustaka</Go></div><Topics/></section>
    <div className="columns extras">
      <section className="glass list">
        <div className="row"><h2>Latihan pilihan</h2><Go to="bank" kind="text-link">Bank Soal</Go></div>
        <Item icon="rows-3" to="peta" title="Peta belajar" detail={'Langkah '+(plan.target.index+1)+' dari '+plan.steps.length+' · '+track.name}/>
        <Item icon="history" tone="green" to="review" title="Review materi dan kata" detail={due?due+' perlu diulang hari ini':'Catatan dan jadwal ulang'}/>
        <Item icon="headphones" tone="blue" to={'latihan/'+listening.id} title="Latihan listening" detail={listening.description()}/>
        <Item icon="goal" tone="orange" to="latihan/daily" title="Tantangan harian" detail="10 soal campuran · ± 5 menit"/>
      </section>
      <Classic className="supplement" html={placementView.banner(true)+
        (track.id==='itp'||db.itpExam?.draft?itpView.banner():'')+recommendationView.card(plan)}/>
    </div>
    <Classic className="supplement" html={packs.length?block('Paket latihan',packs.sort((a,b)=>priority(b)-priority(a)).slice(0,3).map(packRow).join('')):drilling.banner(track.id)}/>
  </>;
}

function Pin({lesson,pinned}){
  const title=pinned?'Hapus dari materi tersimpan':'Simpan untuk review';
  return <button className="plain pin" data-study={'pin/'+lesson.id} aria-label={title+' · '+lesson.title}
    title={title} aria-pressed={pinned}><Icon name={pinned?'bookmark-check':'bookmark'}/></button>;
}
export function Learn({cat,plan}){
  return <div className="study-page">
    <Heading title="Belajar"><button className="small-btn" data-action="search"><Icon name="search" size={17}/>Cari materi</button></Heading>
    <Topics selected={cat}/>
    <div className="columns study">
      <div className="groups">
        {categories.filter(c=>!cat||c.id===cat).map(c=>{
          const group=lessons.filter(l=>l.topic===c.name);
          return <section className="glass list" key={c.id}>
            <div className="row"><h2>{c.name}</h2>{cat?<a className="text-link" href="#belajar">Semua materi</a>:<small>{group.length} materi</small>}</div>
            {group.map((lesson,i)=>{
              const {pinned,read}=study.lessonState(lesson);
              const current=lesson.id===plan.target.lesson.id;
              const mastered=plan.results.get(lesson.id)?.mastered;
              return <div key={lesson.id} className="lesson-entry">
                <a className={'item '+(current?'selected':'')} href={'#belajar/'+lesson.id}>
                  <span className={'number '+(read?'checked':'')}>{read?<Icon name="check" size={18}/>:i+1}</span>
                  <span className="grow"><strong>{lesson.title}</strong><small>{lesson.summary}</small></span>
                  {(current||read||mastered)&&<span className={'tag '+(mastered?'green':'')}>{mastered?'Dikuasai':current?(plan.started?'Lanjutkan':'Mulai'):'Dibaca'}</span>}
                  <Icon name="chevron-right" size={18}/>
                </a>
                <Pin lesson={lesson} pinned={pinned}/>
              </div>;
            })}
          </section>;
        })}
      </div>
      <aside>
        <section className="glass mini"><div className="scene"/><div>
          <h2>{currentTrack().name}</h2><p>{plan.read} dari {plan.steps.length} materi dibaca</p>
          <progress aria-label="Materi dibaca" value={plan.read} max={plan.steps.length}/>
          <Go to={plan.targetUrl}>{plan.started?'Lanjut belajar':'Mulai belajar'}</Go>
        </div></section>
        <section className="glass list">
          <h2>Latihan terkait</h2>
          <Item icon="notebook-pen" tone="orange" to={'bank'+(cat?'/'+cat:'')} title="Bank Soal" detail={cat?'Latihan '+category(cat).name:'Semua latihan'}/>
          <Item icon="book-a" tone="green" to="kamus/bab" title="Kamus per tema" detail={workbook.chapters.length+' bab kosakata'}/>
          <Item icon="rows-3" to="peta" title="Peta belajar" detail={plan.mastered+' materi dikuasai'}/>
          <Item icon="library-big" to="materi" title="Pustaka & ringkasan" detail="Ringkasan untuk setiap latihan"/>
        </section>
      </aside>
    </div>
  </div>;
}

export function Review(){
  const {ready,words,filters,list,next,reviewFilter}=study.reviewModel();
  return <div className="study-page">
    <Heading title="Review"><Go to="belajar" kind="small-btn">Pilih materi</Go></Heading>
    <section className="glass list queue">
      <div><small>Jadwal hari ini</small><h2>{ready.length} materi · {words} kata</h2>
        <p>{ready.length+words?'Coba jawab dari ingatan, lalu cek ringkasannya.':next?
          'Review berikutnya pada '+new Date(next+'T12:00:00').toLocaleDateString('id-ID',{dateStyle:'long'})+'.':
          'Nilai pemahamanmu setelah membaca materi untuk menjadwalkan review.'}</p></div>
      {ready.length>0&&<button className="cta" data-study="review-filter/due">Ulangi materi</button>}
      <Go to={words?'review/kata':'kamus/bab'} kind={ready.length?'small-btn':'cta'}>{words?'Ulangi kata':'Hafalkan kata'}</Go>
    </section>
    <Classic className="supplement" html={mistakeBook.summary()}/>
    <h2 id="saved-lessons">Review materi</h2>
    <div className="review-filters">{filters.map(([id,label,items])=>
      <button key={id} className="small-btn" data-study={'review-filter/'+id} aria-pressed={id===reviewFilter}>{label} · {items.length}</button>)}</div>
    <div className="groups">{list.map(l=>{
      const {status,note,pinned}=study.lessonState(l);
      return <section className="read review-card" key={l.id+status}>
        <div className="row"><div><small>{l.topic} · {status}</small><h2>{l.title}</h2></div><Pin lesson={l} pinned={pinned}/></div>
        <p>{l.prompt}</p>
        <details><summary>Lihat ringkasan &amp; jawaban <Icon name="chevron-down" size={17}/></summary>
          <strong>{l.answer}</strong><p>{l.why}</p><p className="s-highlight">{l.rule}</p>
          <div className="buttons"><button className="small-btn" data-study={'review-again/'+l.id}>Perlu diulang</button>
            <button className="cta" data-study={'review-known/'+l.id}>Sudah ingat</button></div>
        </details>
        {note&&<blockquote><strong>Catatanku</strong><p>{note}</p></blockquote>}
        <Go to={'belajar/'+l.id} kind="text-link">Baca materi</Go>
      </section>;
    })}
    {!list.length&&<section className="read"><h2>{reviewFilter==='due'?'Tidak ada materi yang perlu diulang.':'Belum ada materi di sini.'}</h2>
      <p>Buka materi, lalu tekan ikon penanda atau tulis catatan.</p><Go to="belajar" kind="text-link">Jelajahi materi</Go></section>}
    </div>
  </div>;
}
