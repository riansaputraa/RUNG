const dailyPlanView=(()=>{
  const lessonTitle=id=>lessons.find(l=>l.id===id)?.title||listening.topic.title;
  const number=n=>n.toLocaleString('id-ID');
  function current(journey=study.journey(),values,{preview=false}={}){
    const today=dateKey(), track=currentTrack().id;
    const saved=study.plans[track]||{};
    const prefs=dailyPlan.settings(track,values||saved,today);
    const rated=study.dayKeys(today);
    const attempts=allAttempts(), latest=attempts[0];
    const finished=new Set(attempts.filter(a=>dateKey(0,a.time)===today&&
      a.answers.length===a.order.length).map(a=>a.pack));
    const initial=placementView.latest();
    const signal={placement:initial?.time,attempt:latest?.time,pack:latest?.pack};
    const steps=[journey.target,...journey.steps.filter(s=>!s.read&&!s.mastered),...journey.steps];
    const path=[...new Set(steps.map(s=>s.lesson.id))];
    const due={lessons:study.reviewDue().lessons.filter(id=>!rated.has('lesson/'+id)),
      words:study.dueWordKeys().filter(key=>!rated.has(key))};
    const mini=track==='itp'&&!initial&&!db.history.some(a=>a.pack==='itp-structure');
    const options=dailyPlan.candidates({path,due,mini,priority:recommendationView.priority(journey)});
    const drafts=new Set([db.drafts,study.checks.drafts,study.retries.drafts,study.listening.drafts].flatMap(Object.keys));
    const plan=dailyPlan.schedule({minutes:prefs.minutes,today,previous:saved.agenda,signal,options,
      rated,finished,drafts,dueWords:due.words});
    const next={...prefs,agenda:plan.snapshot};
    if(!preview&&JSON.stringify(next)!==JSON.stringify(saved)){
      study.plans[track]=next;
      study.savePractice();
    }
    return {...prefs,...plan,track,today};
  }
  function countdown(plan){
    const days=dailyPlan.daysUntil(plan.exam,plan.today);
    if(days===null)return '';
    const label=days<0?'Tanggal ujian sudah lewat':days===0?'Ujian hari ini':`Ujian ${days} hari lagi`;
    return `<span class="exam-time">${ico('flag',16)} ${label}</span>`;
  }
  function summary(plan){
    return `${plan.completed} dari ${plan.tasks.length} kegiatan selesai`;
  }
  function banner(journey){
    const plan=current(journey);
    return `<a class="panel plan-link" href="#rencana">
      <span class="plan-icon">${ico('calendar-days',23)}</span>
      <span><strong>Rencana harian</strong><small>${plan.completed}/${plan.tasks.length} selesai${plan.remaining?' · Sisa ± '+plan.remaining+' menit':''}</small></span>
      ${countdown(plan)}
      <span class="plan-open">Lihat agenda ${ico('chevron-right',18)}</span>
    </a>`;
  }
  function describe(row){
    const {id}=row;
    if(id==='cards')return ['layers','Review kosakata',`Ulangi ${row.words.length} kata`,`${row.count||0} dari ${row.words.length} dinilai`];
    if(id.startsWith('lesson/')){
      return [row.review?'history':'book-open',row.review?'Review materi':'Materi',lessonTitle(id.slice(7)),
        row.review?'Jawab dari ingatan, lalu nilai pemahamanmu.':'Baca contoh, lalu nilai pemahamanmu di bagian Coba ingat.'];
    }
    if(id==='daily')return ['goal','Latihan campuran','Tantangan harian','10 soal dari beberapa topik'];
    if(id==='itp-structure')return ['pen-line','TOEFL ITP','Tes mini Structure','3 soal dengan pembahasan'];
    if(id===listening.id)return ['headphones','Listening',listening.pack.title,'1 percakapan · 5 soal'];
    if(id.startsWith('fokus-'))return ['target','Latihan fokus',lessonTitle(id.slice(6)),
      row.order.length+' soal · '+(row.focus||'Perbaiki jawaban yang belum tepat')];
    return ['list-checks','Cek penguasaan',lessonTitle(id.slice(4)),'5 soal sesuai materi'];
  }
  function item(row){
    const [glyph,kind,title,note]=describe(row);
    const draft=row.started&&!row.words?draftFor(row.id):null;
    const detail=draft?`${draft.answers.length} dari ${draft.order.length} soal terjawab`:note;
    const tag=row.done?'div':'button';
    return `<${tag} class="plan-row${row.done?' is-done':''}" data-activity="${escapeHTML(row.id)}"${row.done?'':' type="button"'}>
      <span class="plan-icon">${ico(row.done?'check':glyph,22)}</span>
      <span class="plan-copy">
        <small>${kind} <span>· ${row.minutes} menit</span></small>
        <strong>${escapeHTML(title)}</strong>
        <span>${row.done?'Selesai':escapeHTML(detail)}</span>
      </span>
      ${row.done?'':ico('chevron-right',19)}
    </${tag}>`;
  }
  function form(plan){
    const {min,max,step,label,unit}=dailyPlan.scales[plan.track];
    const range=`${min}–${max}${unit}${step===1?'':', kelipatan 0,5'}`;
    const expired=plan.exam&&plan.exam<plan.today;
    return `<form id="plan-settings" class="panel">
      <h2 tabindex="-1">Atur rencana</h2>
      <fieldset><legend>Waktu belajar per hari</legend>
        <div class="plan-choices">${dailyPlan.durations.map(n=>`<label>
          <input type="radio" name="minutes" value="${n}" ${n===plan.minutes?'checked':''}>
          <span>${n} menit</span></label>`).join('')}</div>
      </fieldset>
      <label>${label} <span>(opsional)</span>
        <input type="number" name="score" min="${min}" max="${max}" step="${step}" placeholder="${range}" value="${plan.score??''}" aria-describedby="plan-range">
        <small id="plan-range">${range} · ${plan.track==='general'?'Persentase jawaban benar.':'Target pribadi, tanpa prediksi skor.'}</small>
      </label>
      <label>Tanggal ujian <span>(opsional)</span>
        <input type="date" name="exam" min="${expired?plan.exam:plan.today}" max="9999-12-31" value="${plan.exam}">
      </label>
      <button class="btn primary">Simpan rencana</button>
      <p>Pengaturan ${currentTrack().name} ${account?.signedIn()?'ikut disinkronkan ke akun.':'tersimpan di browser ini.'}</p>
    </form>`;
  }
  function page(){
    const plan=current();
    const date=new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const target=plan.score?`<span>${ico('target',16)} Target ${number(plan.score)}${dailyPlan.scales[plan.track].unit}</span>`:'';
    const next=plan.next;
    return `<div class="daily-plan">
      <div class="plan-heading">
        <div><h1>Rencana harian</h1><p>${date}</p></div>
        ${trackButton()}
      </div>
      <div class="columns">
        <section class="panel plan-agenda">
          <div class="plan-overview">
            <div class="plan-heading">
              <h2 tabindex="-1">${next?'Sisa ± '+plan.remaining+' menit':'Agenda hari ini selesai!'}</h2>
              <button class="plan-edit" type="button" data-plan-edit>${ico('pencil',16)} Atur</button>
            </div>
            <p>${summary(plan)} · <span>± ${plan.total} menit</span></p>
            <progress max="${plan.tasks.length}" value="${plan.completed}" aria-label="${summary(plan)}"></progress>
            ${target||plan.exam?`<div class="plan-goals">${target}${countdown(plan)}</div>`:''}
            ${next?`<button class="btn primary" type="button" data-plan-next>Lanjutkan ${ico('chevron-right',18)}</button>`:
              `<a class="btn soft" href="#progres">Lihat progres ${ico('chart-column',18)}</a>`}
          </div>
          ${plan.tasks.map(item).join('')}
          ${plan.extra.length?`<h3>Juga selesai hari ini</h3>${plan.extra.map(row=>item({...row,done:true})).join('')}`:''}
        </section>
        ${form(plan)}
      </div>
    </div>`;
  }
  function handle(button){
    if(button.hasAttribute('data-plan-edit')){
      $('#plan-settings h2').focus();
      $('#plan-settings').scrollIntoView({block:'center'});
      return;
    }
    const plan=current();
    const row=button.hasAttribute('data-plan-next')?plan.next:plan.tasks.find(r=>r.id===button.dataset.activity);
    if(!row||row.done)return render(true);
    if(row.words)location.hash='review/kata';
    else if(row.id.startsWith('lesson/'))location.hash='belajar/'+row.id.slice(7)+(row.review?'/review':'');
    else if(row.order)recommendationView.start({...row,lesson:row.id.slice(6)},true);
    else location.hash='latihan/'+row.id+'/rencana';
  }
  function submit(form){
    current(study.journey(),Object.fromEntries(new FormData(form)));
    render();
    $('.plan-overview h2').focus({preventScroll:true});
  }
  return {banner,page,handle,submit,current,describe};
})();
