const dashboardView=(()=>{
  const modes={practice:'Latihan',placement:'Tes awal',simulation:'Simulasi'};
  const iconsBySkill={Grammar:'case-sensitive',Vocabulary:'languages',Listening:'headphones',
    Structure:'pen-line',Reading:'book-open-text','Deskripsi tren':'chart-column'};
  const fraction=p=>`${p.right} dari ${p.count} benar`;
  const summary=p=>p?`${p.percent}% · ${fraction(p)}`:'Belum diuji';
  function delta(points){
    const n=dashboard.change(points);
    if(n===null)return '';
    const type=n>0?'up':n<0?'down':'even';
    return `<span class="trend-delta ${type}">${n===0?'Tetap':(n>0?'+':'')+n+' poin'}</span>`;
  }
  function chart(points,mode,track){
    if(!points.length){
      const test=mode==='placement'&&track===currentTrack().id;
      const exam=mode==='simulation';
      const hint=exam?'Selesaikan simulasi untuk melihat hasil per bagian.':
        mode==='placement'?'Jawab soal bagian ini saat tes awal untuk melihat hasilnya.':
        'Selesaikan satu latihan untuk melihat akurasi pertamamu.';
      return `<div class="trend-empty">${ico('chart-no-axes-combined',32)}
        <h3>Belum diuji</h3><p>${hint}</p>
        ${test||exam?`<a href="#${exam?'simulasi':'tes-awal'}">Buka ${modes[mode].toLowerCase()} ${ico('chevron-right',15)}</a>`:''}</div>`;
    }
    const last=points.at(-1);
    const bars=points.slice(-5).map(p=>{
      const date=new Date(p.time);
      const stamp=date.toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
      const label=summary(p)+' · '+stamp;
      const content=`<span class="trend-bar"><span style="height:${p.percent}%"><b>${p.percent}%</b></span></span>
        <strong>${p.right}/${p.count}</strong><small>${date.toLocaleDateString('id-ID',{day:'numeric',month:'short'})}</small>`;
      return p.href?`<a href="${escapeHTML(p.href)}" aria-label="Buka hasil ${label}" title="${label}">${content}</a>`:
        `<span title="${label}">${content}</span>`;
    }).join('');
    return `<div class="trend-last"><strong>${last.percent}%</strong>${delta(points)}<span>${fraction(last)}</span></div>
      <div class="trend-bars" role="group" aria-label="Akurasi per sesi dari yang terlama">${bars}</div>
      <p class="trend-caption">${points.length===1?'Sesi pertama':Math.min(5,points.length)+' sesi terakhir'}${last.href?' · Pilih batang untuk melihat hasil.':''}</p>`;
  }
  function goal(track,mode,last){
    const {score}=dailyPlan.settings(track,study.plans[track]||{},dateKey());
    const {label,unit}=dailyPlan.scales[track];
    let status=score?label+(track==='itp'?' · ':' ')+score.toLocaleString('id-ID')+unit:label+' belum diatur';
    if(score&&track!=='general')status+=' · Akurasi tidak dikonversi ke skor ujian.';
    if(score&&track==='general'&&mode==='practice'&&last){
      status+=last.percent>=score?' · Tercapai di sesi terakhir':' · Kurang '+(score-last.percent)+' poin';
    }
    const link=track===currentTrack().id?`<a href="#rencana">${score?'Ubah':'Atur'} target</a>`:'';
    return `<div class="trend-goal">${ico('target',19)}<span>${status}</span>${link}</div>`;
  }
  function next(skill,topic,track){
    const row=topic||dashboard.suggest([...skill.topics.values()])||skill;
    const last=row.points.at(-1);
    const sections={Listening:['listening','Percakapan kampus'],Structure:['itp-structure','Tes mini Structure'],
      Reading:['cek-toefl-detail','Reading for details']};
    const [pack,title]=row.id&&row.id!==listening.id?['cek-'+row.id,row.title]:sections[skill.name];
    const context=track!=='general'||track!==currentTrack().id?'/'+track:'';
    const reason=!last?'Mulai dari latihan singkat ini.':
      last.right<last.count?`${last.count-last.right} dari ${last.count} soal belum tepat.`:'Ulangi untuk menjaga akurasi.';
    return `<div class="trend-next"><span>${ico('crosshair',16)} Latihan berikutnya</span>
      <h3>${escapeHTML(title)}</h3><p>${reason}</p>
      <a class="btn primary" href="#latihan/${pack}${context}">${draftFor(pack)?'Lanjut':'Mulai'} latihan ${ico('chevron-right',16)}</a></div>`;
  }
  function detail(skills,skill,topic,mode,track){
    const list=skills.map(s=>{
      const last=s.points.at(-1);
      return `<button type="button" data-skill-name="${s.name}" aria-pressed="${skill===s}">
        ${ico(iconsBySkill[s.name],20)}<span>${s.name}<small>${last?fraction(last):'Belum diuji'}</small></span>
        ${last?`<span>${last.percent}%${delta(s.points)}</span>`:''}</button>`;
    }).join('');
    const choices=[...skill.topics.values()].map(t=>
      `<option value="${t.id}" ${t===topic?'selected':''}>${escapeHTML(t.title)} · ${summary(t.points.at(-1))}</option>`).join('');
    const points=(topic||skill).points;
    const note={practice:'Hanya latihan selesai. Tiap soal dihitung sesuai topiknya.',
      placement:'Soal yang dilewati tidak dihitung.',simulation:'Soal kosong tetap masuk jumlah soal setiap bagian.'};
    return `<div class="trend-detail"><div class="trend-chart">
        <div class="trend-title"><h2>${skill.name}</h2>${choices?`<select aria-label="Topik ${skill.name}" class="trend-topic">
          <option value="">Semua topik</option>${choices}</select>`:''}</div>
        <div aria-live="polite">${chart(points,mode,track)}</div>
        ${goal(track,mode,points.at(-1))}
        <p class="trend-note">${note[mode]}</p>
      </div>
      <div class="trend-side"><h3>Keterampilan</h3><div class="trend-skills">${list}</div>
        ${next(skill,topic,track)}</div></div>`;
  }
  function mount(attempts){
    const root=$('#dashboard');
    const practice=dashboard.practice(attempts,at);
    let mode='practice', track=tracks.find(t=>t.id===practice[0]?.track)?.id||currentTrack().id;
    let skills,skill,topic;
    function draw(){
      root.querySelector('.trend-body').innerHTML=detail(skills,skill,topic,mode,mode==='simulation'?'itp':track);
    }
    function selectFormat(){
      const path=tracks.find(t=>t.id===track);
      const ids=trackLessons(path).map(l=>l.id);
      if(track==='itp')ids.push('toefl-detail','toefl-purpose','sequence');
      if(track==='general'||track==='itp')ids.push(listening.id);
      if(mode==='simulation')skills=dashboard.series('itp',itpExam.sections.map(s=>s.short),dashboard.simulations(db.itpExam?.history||[]));
      else if(mode==='placement')skills=dashboard.series(track,placement.tracks[track],study.placement[track]?.history||[]);
      else skills=dashboard.series(track,ids,practice);
      const latest=s=>s.points.at(-1)?.time||0;
      skill=skills.reduce((a,b)=>latest(b)>latest(a)?b:a);
      topic=null;
      draw();
    }
    function controls(){
      root.innerHTML=`<div class="trend-controls"><div role="group" aria-label="Jenis hasil">${Object.entries(modes).map(([id,label])=>
        `<button type="button" data-mode="${id}" aria-pressed="${id===mode}">${label}</button>`).join('')}</div>
        ${mode==='simulation'?'<strong>TOEFL ITP · Level 1</strong>':`<label>Jalur <select class="trend-track">${tracks.map(t=>
          `<option value="${t.id}" ${track===t.id?'selected':''}>${t.name}</option>`).join('')}</select></label>`}</div>
        <div class="panel trend-body"></div>`;
      selectFormat();
    }
    root.onclick=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      const {mode:id,skillName}=button.dataset;
      if(id&&id!==mode){
        mode=id;
        controls();
        root.querySelector(`[data-mode="${mode}"]`).focus({preventScroll:true});
      }else if(skillName){
        skill=skills.find(s=>s.name===skillName);
        topic=null;
        draw();
        root.querySelector('[data-skill-name][aria-pressed=true]').focus({preventScroll:true});
        if(root.querySelector('.trend-title').getBoundingClientRect().top<0){
          root.querySelector('.trend-chart').scrollIntoView({block:'start'});
        }
      }
    };
    root.onchange=e=>{
      if(e.target.matches('.trend-track')){
        track=e.target.value;
        selectFormat();
      }else if(e.target.matches('.trend-topic')){
        topic=skill.topics.get(e.target.value);
        draw();
        root.querySelector('.trend-topic').focus({preventScroll:true});
      }
    };
    controls();
  }
  return {mount};
})();
