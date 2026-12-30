import {Go,Heading,Icon} from './shared.jsx';

export function CourseLink(){
  const {target,mastered,steps,action}=study.coursePlan();
  return <a className="glass course-link" href="#belajar/peta">
    <span className="badge"><Icon name="rows-3" size={22}/></span>
    <span className="grow"><strong>Peta belajar</strong>
      <small>{target?target.level.name+' · '+action+' · '+target.lesson.title:'Semua bab dikuasai'}</small>
    </span>
    <span className="course-total">{mastered}/{steps.length} <span>dikuasai</span></span>
    <Icon name="chevron-right"/>
  </a>;
}

export function CourseMap({number}){
  const plan=study.coursePlan();
  const {steps,mastered}=plan;
  const {levels}=curriculum;
  const level=levels.find(l=>String(l.number)===number)||plan.target?.level||levels.at(-1);
  const items=steps.filter(s=>s.level===level);
  const target=items.includes(plan.target)?plan.target:items.find(s=>!s.mastered)||plan.target;
  const {action,to}=target===plan.target?plan:curriculum.suggestion(target);
  const previous=steps[items[0].index-1];
  const next=levels[level.number];
  const initial=study.placement[currentTrack().id];
  return <div className="course">
    <Heading title="Peta belajar"><a href="#belajar" className="small-btn">Semua materi</a></Heading>
    <section className="glass course-focus">
      <div className="grow">
        <small>{mastered} dari {steps.length} bab dikuasai</small>
        <h2>{target?target.lesson.title:'Semua bab dikuasai'}</h2>
        <p>{target?target.level.name+' · Bab '+target.number+' · '+target.lesson.summary:'Buka kembali bab mana pun untuk mengulang.'}</p>
      </div>
      {target?<Go to={to}>{action==='Saran tes awal'?'Buka saran tes awal':action}</Go>:<Go to="progres">Lihat progres</Go>}
    </section>
    <div className="course-layout">
      <div className="course-levels glass" role="navigation" aria-label="Tingkat belajar">
        {levels.map(l=>{
          const group=steps.filter(s=>s.level===l);
          const count=group.filter(s=>s.mastered).length;
          return <a key={l.name} href={'#belajar/peta/'+l.number} aria-current={level===l?'page':undefined}>
            <span className="course-level-title"><span>{l.name}</span><small>{count}/{group.length}</small></span>
            <span className="course-bars" aria-hidden="true">{group.map(s=><i key={s.id} className={s.mastered?'done':''}/>)}</span>
          </a>;
        })}
      </div>
      <section className="glass list course-list">
        <div className="course-intro">
          <small>{level.name}</small>
          <h2>{level.title}</h2><p>{level.goal}</p>
          {previous?<a href={'#belajar/'+previous.id}>Bekal dari tingkat sebelumnya · {previous.lesson.title}</a>:<small>Mulai di sini tanpa prasyarat.</small>}
        </div>
        {items.map(s=><a key={s.id} className="item" href={'#belajar/'+s.id} aria-current={target===s?'step':undefined}>
          <span className={'number'+(s.mastered?' checked':'')}>{s.mastered?<Icon name="check" size={17}/>:s.number}</span>
          <span className="grow"><strong>{s.lesson.title}</strong><small>{s.lesson.summary}</small>
            <span className="course-state">{s.status}{s.count>0&&' · '+s.right+'/'+s.count+' benar'}</span>
          </span>
          <Icon name="chevron-right" size={18}/>
        </a>)}
        {next&&<a className="course-next" href={'#belajar/peta/'+next.number}>Lanjut ke {next.name}<Icon name="arrow" size={18}/></a>}
      </section>
      <aside className="course-rule glass">
        <h2>Penguasaan bab</h2>
        <p>Jawab benar minimal {mastery.required} dari {mastery.sample} soal berbeda terakhir. Ikuti urutan bab atau buka materi yang kamu butuhkan.</p>
        <a href={initial?.draft?'#tes-awal/soal':'#tes-awal'}><Icon name="clipboard-list" size={17}/>
          {initial?.draft?'Lanjut tes awal':initial?.history.length?'Hasil tes awal':'Coba tes awal'}</a>
      </aside>
    </div>
  </div>;
}

export function ChapterPractice({unit}){
  const {id,lesson:l,hint}=unit;
  const draft=study.checks.drafts['cek-'+id];
  return <div className="chapter-practice">
    <Heading title="Bank Soal"><a className="small-btn" href="#bank">Semua latihan</a></Heading>
    <section className="glass list">
      <small>{unit.level.name} · Bab {unit.number}</small><h2>{l.title}</h2>
      <h3>Latihan terbimbing</h3>
      <p>{l.prompt}</p>
      <details><summary>Petunjuk</summary><p>{hint}</p></details>
      <details><summary>Jawaban dan pembahasan</summary><strong>{l.answer}</strong><p>{l.why}</p></details>
    </section>
    <section className="glass list">
      <h2>Cek penguasaan</h2>
      <p>Kerjakan sendiri 5 soal. Targetmu minimal 4 benar. Hasil dan pembahasan tersimpan di Progres.</p>
      <div className="chapter-actions">
        <Go to={'latihan/cek-'+id}>{draft?'Lanjut cek · '+draft.answers.length+'/5':'Kerjakan 5 soal'}</Go>
        <a href={'#belajar/'+id}>Baca materi</a>
      </div>
    </section>
  </div>;
}
