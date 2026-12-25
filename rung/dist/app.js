const $ = s=>document.querySelector(s);
const main = $('#main');
const modal = $('#modal');
const escapeHTML = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ico = (name,size=20)=>`<svg aria-hidden="true" class="icon i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const flame = `<svg aria-hidden="true" width="22" height="24" viewBox="0 0 24 26"><path fill="#ff812f" d="M12 1c2 6-4 8-6 11-1-1-1-3-1-4C-2 15 3 25 12 25c10 0 14-12 6-19 .3 2-.5 3-1 3C17 6 15 2 12 1Z"/><path fill="#ffcc38" d="M12 12c0 4-5 5-5 9 0 6 11 6 10-1 0-3-3-6-5-8"/></svg>`;
const bolt = `<svg width="17" height="19" viewBox="0 0 18 20" aria-hidden="true"><path d="M10 1c1-1 2 0 1.7 1.1l-1 5h4.4c1 0 1.4 1 .7 1.9L7 19c-1 1-2 0-1.7-1l1.1-6H2.7c-1.4 0-1.5-1-.8-2Z" fill="#ffad13"/></svg>`;
const byId = id=>packs.find(p=>p.id===id);
const category = id=>categories.find(c=>c.id===id);
const key = 'rung.learn.v1';
let db = {name:'', saved:[], target:10, history:[], dates:{}, drafts:{}};
let canSave = true;
try {Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'));} catch {canSave=false}
let toastTime;
function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(toastTime);
  toastTime=setTimeout(()=>$('#toast').classList.remove('visible'),2800);
}
function save(){
  try {localStorage.setItem(key,JSON.stringify(db));canSave=true}
  catch {canSave=false;toast('Penyimpanan browser penuh atau diblokir. Progres hanya tersedia di sesi ini.')}
}
function dateKey(offset=0, base=new Date()) {
  const d=new Date(base);
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
}
function streak() {
  let days=0;
  const active=day=>db.dates[day]||study.activity(day);
  let i=active(dateKey())?0:-1;
  while(active(dateKey(i--))) days++;
  return days;
}
function header(page) {
  const links=[['beranda','house','Beranda'],['belajar','book-open','Belajar'],['flashcard','layers','Flashcard'],['review','history','Review'],['bank','notebook-pen','Bank Soal'],['progres','chart-column','Progres']];
  const active=({baca:'belajar',materi:'belajar',latihan:'bank',hasil:'progres'})[page]||page;
  $('#header').innerHTML=`<div class="wrap bar">
    <a class="brand" href="#beranda"><img src="./assets/rung.svg" width="40" height="40" alt="">Rung</a>
    <nav aria-label="Utama">${links.map(([url,icon,label])=>`<a href="#${url}" ${active===url?'aria-current="page"':''} aria-label="${label}">${ico(icon,20)}<span>${label}</span>${url==='bank'||url==='flashcard'?`<span class="nav-short">${url==='bank'?'Soal':'Kartu'}</span>`:''}</a>`).join('')}</nav>
    <div class="tools">
      <button class="plain" data-action="search" aria-label="Cari materi atau latihan" title="Cari">${ico('search',22)}</button>
      <a class="plain ${page==='tersimpan'?'purple':''}" href="#tersimpan" aria-label="Tersimpan" title="Tersimpan">${ico('bookmark',22)}</a>
      <span class="divider"></span>
      <a class="streak" href="#progres" title="Hari belajar berturut-turut">${flame} ${streak()} hari</a>
      <button class="avatar" data-action="profile" aria-label="Profil belajar"><img alt="" src="./assets/profile.svg" width="40" height="40">${ico('chevron-down',16)}</button>
    </div></div>`;
}
function bookmark(id){
  const yes=db.saved.includes(id);
  return `<button class="plain bookmark ${yes?'marked':''}" data-save="${id}" aria-label="${yes?'Hapus dari tersimpan':'Simpan'}" aria-pressed="${yes}" title="${yes?'Hapus dari tersimpan':'Simpan'}">${ico('bookmark',21)}</button>`;
}
const badge = p=>`<span class="badge b${['Pemula','Menengah','Lanjutan'].indexOf(p.level)}">${p.level}</span>`;
const tile = p=>`<span class="tile ${p.cat}">${ico(p.icon,28)}</span>`;
function packRow(p) {
  const draft=db.drafts[p.id];
  const last=db.history.find(x=>x.pack===p.id);
  return `<article class="row">
    ${tile(p)}
    <div class="grow"><div class="row-title"><a href="#latihan/${p.id}">${p.title}</a>${badge(p)}</div>
      <div class="meta"><span>${category(p.cat).name}</span><span>${p.questions.length} soal</span><span>${p.minutes} menit</span>${draft?`<span class="purple">${draft.answers.length} terjawab</span>`:last?`<span class="purple">Skor ${last.score}</span>`:''}</div>
    </div>
    ${bookmark('p-'+p.id)}
    <a class="btn soft" href="#latihan/${p.id}">${draft?'Lanjut':last?'Ulangi':'Mulai'}</a>
  </article>`;
}
function lessonRow(p) {
  return `<article class="row">${tile(p)}<div class="grow">
    <div class="row-title"><a href="#baca/${p.id}">${p.title}</a></div>
    <div class="meta"><span>${category(p.cat).name}</span><span>${p.level}</span></div>
    </div>${bookmark('m-'+p.id)}<a class="btn soft" href="#baca/${p.id}">Baca</a></article>`;
}
function bookRow(b) {
  return `<article class="row"><span class="tile ${b.cat}">${ico('file-text',26)}</span><div class="grow">
    <div class="row-title"><a href="${b.url}" target="_blank" rel="noopener">${b.title}</a></div>
    <div class="meta"><span>${b.format}</span><span>${b.subtitle}</span></div></div>
    ${bookmark('b-'+b.index)}<a class="btn soft" href="${b.url}" target="_blank" rel="noopener">Buka</a></article>`;
}
function week(){
  const start=-((new Date().getDay()+6)%7);
  return `<div class="week">${['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map((label,i)=>{
    const offset=start+i;
    const day=db.dates[dateKey(offset)]||0;
    const learning=study.activity(dateKey(offset));
    return `<div class="${offset===0?'today':''}" title="${dateKey(offset)} · ${day} soal · ${learning} materi dan kartu"><span>${label}</span><b class="${day||learning?'done':''}">${day||learning?ico('check',15):''}</b></div>`;
  }).join('')}</div>`;
}
function goalPanel(){
  const count=db.dates[dateKey()]||0;
  const pc=Math.min(100,Math.round(100*count/db.target));
  return `<aside class="panel goal">
    <div class="section-head"><h2>Target harian</h2><button class="plain" title="Ubah target" aria-label="Ubah target harian" data-action="goal">${ico('pencil',18)}</button></div>
    <div class="target-info"><div class="ring" style="--pct:${pc}%"><b>${pc}%</b></div><div class="goal-stat"><strong>${count} <span>/ ${db.target} soal</span></strong><p>${pc===100?'Target hari ini tercapai!':count?'Tinggal '+(db.target-count)+' soal lagi!':'Yuk, mulai latihan!'}</p></div></div>
    <div class="weekly"><h3>Aktivitas minggu ini</h3>${week()}</div>
    </aside>`;
}
function home(){
  const next=study.nextLesson();
  const due=study.dueCount();
  const read=study.studied().length;
  const didDaily=db.history.some(h=>h.pack==='daily'&&dateKey(0,h.time)===dateKey());
  const sorted=[...packs].sort((a,b)=>priority(b)-priority(a));
  function priority(p){return db.drafts[p.id]?2:db.history.some(h=>h.pack===p.id)?0:1}
  return `<section class="hero">
    <div class="scene"></div>
    <div class="intro">
      <div class="daily-tag">${bolt} ${due?due+' untuk diulang':'Belajar harian'}</div>
      <h1>${read?'Lanjut belajar hari ini?':'Siap belajar hari ini?'}</h1>
      <p>${due?'Yuk, ingat lagi yang sudah kamu pelajari.':read?'Berikutnya · '+next.title:'Pelajari materi singkat dan hafalkan kosakata baru.'}</p>
      <div class="ctas"><a class="btn primary" href="${due?'#review':read?'#belajar/'+next.id:'#belajar'}">${ico(due?'history':'book-open',18)}${due?'Mulai review':read?'Lanjut belajar':'Mulai belajar'}</a><a class="btn hero-vocab" href="#flashcard">${ico('layers',18)}Hafal vocab</a></div>
    </div>
  </section>
  <section class="categories">
    <div class="section-head"><h2>Kategori belajar</h2><a href="#materi">Pustaka materi</a></div>
    <div class="cat-grid">${categories.map(c=>{
      const list=packs.filter(p=>p.cat===c.id);
      return `<a class="category ${c.id}" href="#belajar/${c.id}"><div><h3>${c.name}</h3><p>${lessons.filter(l=>l.topic===c.name).length} materi <span>·</span> ${list.reduce((a,p)=>a+p.questions.length,0)} soal</p></div><span class="art"></span></a>`
    }).join('')}</div>
  </section>
  <div class="columns">
    <section class="featured"><div class="section-head"><h2>Belajar hari ini</h2><a href="#progres">Lihat progres</a></div>
      <div class="rows daily-path">
        ${[
          ['belajar/'+next.id, 'grammar','book-open-text', next.title, read+' dari '+lessons.length+' materi dipelajari', read?'Lanjut':'Baca'],
          ['review','vocab','history','Review materi & vocab',due?due+' perlu diulang hari ini':'Ringkasan, catatan, dan jadwal ulang','Review'],
          ['latihan/daily','toefl','goal','Tantangan harian','10 soal campuran · ± 5 menit',db.drafts.daily?'Lanjut':didDaily?'Ulangi':'Mulai']
        ].map(([url,cat,icon,title,meta,action])=>`<article class="row">${tile({cat,icon})}<div class="grow"><div class="row-title"><a href="#${url}">${title}</a></div><div class="meta">${meta}</div></div><a class="btn soft" href="#${url}">${action}</a></article>`).join('')}
      </div></section>
    ${goalPanel()}
  </div><section class="list-block"><div class="section-head"><h2>Rekomendasi latihan</h2><a href="#bank">Bank Soal</a></div>
    <div class="rows">${sorted.slice(0,3).map(packRow).join('')}</div></section>`
}
const pageHead=(title,subtitle)=>`<div class="page-intro"><h1>${title}</h1><p>${subtitle}</p></div>`;
const empty=(title,body,link='')=>`<div class="empty panel">${ico('book-open',36)}<h3>${title}</h3><p>${body}</p>${link}</div>`;
function searchBar(value=''){
  return `<label class="search">${ico('search',21)}<input aria-label="Cari" type="search" placeholder="Cari materi atau latihan…" value="${escapeHTML(value)}"></label>`;
}
const filters=(current,page)=>`<div class="filters">${[{id:'',name:'Semua'},...categories].map(c=>`<a href="#${page}${c.id?'/'+c.id:''}" ${current===c.id?'aria-current="true"':''}>${c.name}</a>`).join('')}</div>`;
const matches=(s,q)=>s.toLowerCase().includes(q.trim().toLowerCase());
function block(title,html){
  return html?`<section class="list-block"><div class="section-head"><h2>${title}</h2></div><div class="rows">${html}</div></section>`:'';
}
function listings(page,cat,q='') {
  const saved=page==='tersimpan';
  const canShow=(id)=>!saved||db.saved.includes(id);
  const test=p=>(!cat||cat===p.cat)&&matches([category(p.cat).name,p.title,p.subtitle,p.level,p.ref,p.intro].join(' '),q);
  const items=packs.filter(test);
  const quizzes=items.filter(p=>canShow('p-'+p.id)).map(packRow).join('');
  const lessons=items.filter(p=>canShow('m-'+p.id)).map(lessonRow).join('');
  const volumes=books.filter(test).filter(b=>canShow('b-'+b.index)).map(bookRow).join('');
  const catLink=cat?`/${cat}`:'';
  let html=saved?block('Materi belajar',study.savedRows(cat,q)):'';
  if(page!=='materi') html+=block('Paket latihan',quizzes);
  if(page!=='bank') html+=block('Ringkasan materi',lessons)+block('Koleksi Google Drive',volumes);
  if(!html) return saved&&!db.saved.length?empty('Belum ada yang disimpan','Ketuk ikon penanda di materi atau paket latihan untuk menyimpannya di sini.','<a class="btn primary" href="#materi">Jelajahi materi</a>'):empty('Tidak ada hasil','Coba kata kunci lain atau pilih semua kategori.');
  if(page==='materi'){
    html+=`<div class="folder-links">${folders.map(([label,id])=>`<a href="https://drive.google.com/drive/folders/${id}" target="_blank" rel="noopener">${ico('library-big',18)} ${label}</a>`).join('')}</div>`;
  }
  if(page==='bank'&&cat&&!q) html+=`<div class="related"><h2>Pelajari ${category(cat).name}</h2><p>Baca ringkasan dan lihat sumber tiap latihan.</p><a class="btn soft" href="#materi${catLink}">Lihat materi</a></div>`;
  return html;
}
function catalog(page,cat){
  const [title,body]={
    bank:['Bank Soal','Pilih dari 12 paket latihan dengan pembahasan di setiap soal.'],
    materi:['Pustaka materi','Baca ringkasan atau buka salah satu dari 14 dokumen di Google Drive.'],
    tersimpan:['Tersimpan','Temukan kembali latihan, materi, dan dokumen pilihanmu.']
  }[page];
  return `<div class="catalog">${pageHead(title,body)}<div class="controls">${filters(cat,page)}${searchBar()}</div><div id="listings">${listings(page,cat)}</div></div>`;
}
function sourceLine(p){
  const b=books[p.book];
  return `<div class="source">${ico('book-open',19)}<div><strong>${p.adapted?'Adaptasi soal':'Latihan berdasarkan materi'}</strong><a href="${b.url}" target="_blank" rel="noopener">${b.title} · ${p.ref}</a></div></div>`
}
function lesson(p){
  return `<div class="narrow"><div class="crumb"><a href="#materi/${p.cat}">Materi</a> / ${category(p.cat).name}</div>
    <article class="panel lesson"><div class="section-head">${tile(p)}${bookmark('m-'+p.id)}</div>
    ${pageHead(p.title,p.intro)}
    ${p.notes.map(([title,body,example])=>`<section><h2>${title}</h2><p>${body}</p><blockquote>${example}</blockquote></section>`).join('')}
    ${sourceLine(p)}
    ${study.practiceLinks(p)}
    <a class="btn primary" href="#latihan/${p.id}">${ico('play',17)} ${db.drafts[p.id]?'Lanjut':'Mulai'} latihan</a>
    </article></div>`;
}
function progress(){
  const answered=Object.values(db.dates).reduce((sum,n)=>sum+n,0);
  const finished=new Set(db.history.map(h=>h.pack).filter(x=>x!=='daily')).size;
  const avg=db.history.length?Math.round(db.history.reduce((s,h)=>s+h.score,0)/db.history.length):null;
  const stats=[['Soal terjawab',answered,'list-checks'],['Paket selesai',finished+' / '+packs.length,'circle-check'],['Rata-rata skor',avg??'—','trophy']];
  return `${pageHead('Progres belajar',db.name?'Lihat perkembanganmu, '+escapeHTML(db.name)+'.':'Pantau hasil dan aktivitas latihanmu di browser ini.')}
    ${study.stats()}
    <div class="stats">${stats.map(([title,n,icon])=>`<div class="panel">${ico(icon,24)}<div>${title}<strong>${n}</strong></div></div>`).join('')}</div>
    <div class="columns progress"><section><div class="section-head"><h2>Riwayat latihan</h2></div>
    <div class="rows">${db.history.map(h=>`<a class="row" href="#hasil/${h.time}">
      ${tile(h.pack==='daily'?{cat:'grammar',icon:'goal'}:byId(h.pack))}
      <div class="grow"><div class="row-title">${titleFor(h.pack)}</div><div class="meta">${new Date(h.time).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</div></div>
      <strong class="score">${h.score}</strong>${ico('chevron-right')}</a>`).join('')||empty('Belum ada latihan selesai','Selesaikan satu paket untuk melihat skor dan pembahasannya.','<a href="#bank" class="btn primary">Pilih latihan</a>')}</div>
    </section>${goalPanel()}</div>`;
}

// Keep the question order with each attempt so a daily session can resume on a later day.
function questionSet(id) {
  const from = p=>p.questions.map((_,i)=>[p.id,i]);
  if(id!=='daily')return from(byId(id));
  const pool=packs.filter(p=>!p.passage);
  let seed=Number(dateKey().replaceAll('-',''));
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const lists=pool.map(from);
  const start=Math.floor(random()*lists.length);
  return Array.from({length:10},(_,i)=>{
    const list=lists[(start+i)%lists.length];
    return list.splice(Math.floor(random()*list.length),1)[0];
  });
}
const titleFor = id=>id==='daily'?'Tantangan harian':byId(id).title;
const at=(attempt,i)=>{const [pid,n]=attempt.order[i];const p=byId(pid);return [p,p.questions[n]]};
const correct=(attempt,i)=>at(attempt,i)[1].answer===attempt.answers[i];
function workout(id){
  if(!db.drafts[id]) {
    db.drafts[id]={pack:id,order:questionSet(id),answers:[],index:0};
    save();
  }
  const a=db.drafts[id];
  const i=a.index;
  const [p,q]=at(a,i);
  const chosen=a.answers[i];
  const checked=chosen!==undefined;
  const ok=correct(a,i);
  const text=p.passage?`<details class="panel passage" open><summary>${ico('book-open-text')} Teks bacaan ${ico('chevron-down',18)}</summary><div lang="en">${p.passage.map(s=>`<p>${s}</p>`).join('')}</div></details>`:'';
  return `<div class="session ${text?'reading':'narrow'}">
    <div class="session-title"><div><span class="purple">${category(p.cat).name} · ${p.level}</span><h1>${titleFor(id)}</h1></div>
      <a class="btn soft" href="${id==='daily'?'#beranda':'#bank/'+p.cat}">Simpan & keluar</a></div>
    <div class="meter"><span style="width:${a.answers.length*100/a.order.length}%"></span></div>
    <div class="work">${text}<article class="panel question">
      <div class="section-head"><strong>Soal ${i+1} dari ${a.order.length}</strong>${bookmark('p-'+p.id)}</div>
      <form id="answer"><fieldset ${checked?'disabled':''}><legend lang="en">${q.prompt}</legend>
        ${q.options.map((v,n)=>{
          const state=checked?(n===q.answer?'right':n===chosen?'wrong':''):'';
          return `<label class="answer ${state}"><input type="radio" name="option" value="${n}" required ${chosen===n?'checked':''}><b>${'ABCD'[n]}</b><span lang="en">${v}</span>${state?ico(state==='right'?'circle-check':'circle-x'):''}</label>`
        }).join('')}
      </fieldset>
      ${checked?`<div class="feedback ${ok?'right':'wrong'}" role="status"><strong>${ok?'Jawabanmu benar!':'Jawaban yang tepat adalah '+ 'ABCD'[q.answer]+'.'}</strong><p>${q.why}</p></div>`:''}
      <div class="question-actions">
        <button type="submit" class="btn primary" ${checked?'':'disabled'}>${checked?(i+1===a.order.length?'Lihat hasil':'Soal berikutnya'):'Cek jawaban'}</button>
      </div></form>
      ${checked?sourceLine(p):`<a class="lesson-link" href="#baca/${p.id}">${ico('book-open',17)} Pelajari materi</a>`}
    </article></div></div>`;
}
function respond(form) {
  const id=route()[1], a=db.drafts[id];
  if(!a)return;
  const i=a.index;
  if(a.answers.length===i){
    const n=new FormData(form).get('option');
    if(n===null)return;
    a.answers.push(Number(n));
    const day=dateKey();
    db.dates[day]=(db.dates[day]||0)+1;
    save();
    const scroller=$('.passage div');
    const pos=scroller?.scrollTop;
    const open=$('.passage')?.open;
    main.innerHTML=workout(id);
    if(scroller){
      $('.passage').open=open;
      $('.passage div').scrollTop=pos;
    }
    header('latihan');
    $('#answer button').focus({preventScroll:true});
    $('#answer button').scrollIntoView({block:'nearest'});
  } else if(i+1<a.order.length){
    a.index++;
    save();
    render();
    if($('.passage')&&innerWidth<861){
      $('.passage').open=false;
      $('.passage').scrollIntoView({block:'start'});
    }
  } else {
    const count=a.answers.filter((_,n)=>correct(a,n)).length;
    const result={...a,score:Math.round(100*count/a.order.length),time:Date.now()};
    db.history.unshift(result);
    delete db.drafts[id];
    save();
    location.replace('#hasil/'+result.time);
  }
}
function results(a) {
  const count=a.answers.filter((_,n)=>correct(a,n)).length;
  return `<div class="narrow results"><section class="panel finish">
    <div class="ring" style="--pct:${a.score}%"><b>${a.score}</b></div>
    <h1>${count===a.answers.length?'Sempurna!':'Latihan selesai!'}</h1>
    <p>${titleFor(a.pack)} · ${count} dari ${a.answers.length} jawaban benar</p>
    <div class="ctas"><a class="btn primary" href="#latihan/${a.pack}">${ico('rotate-ccw',17)} ${db.drafts[a.pack]?'Lanjut':'Ulangi'} latihan</a><a class="btn soft" href="#progres">Lihat progres</a></div>
  </section>
  ${a.pack==='daily'?'':study.practiceLinks(byId(a.pack))}
  <div class="study-actions"><a class="btn soft" href="#review">${ico('history')} Review materi & soal</a></div><h2>Pembahasan</h2>
  ${a.answers.map((selected,i)=>{
    const [p,q]=at(a,i);
    const good=correct(a,i);
    return `<details class="panel review" ${good?'':'open'}><summary>${ico(good?'circle-check':'circle-x')}<span>${i+1}. ${q.prompt}</span>${ico('chevron-down',17)}</summary>
      ${good?'':`<p>Jawabanmu <strong>${q.options[selected]}</strong></p>`}
      <p>Jawaban benar <strong>${q.options[q.answer]}</strong></p>
      <p>${q.why}</p><a href="#baca/${p.id}">Pelajari ${p.title}</a></details>`
  }).join('')}</div>`;
}
function searchResults(q) {
  const found=[...packs,...books].filter(p=>matches([p.title,p.subtitle,p.intro,category(p.cat).name,p.ref].join(' '),q));
  return study.search(q)+found.map(p=>p.questions?`<div class="hit">${tile(p)}<div class="grow"><strong>${p.title}</strong><p>${category(p.cat).name}</p></div><a href="#baca/${p.id}">Materi</a><a href="#latihan/${p.id}">Latihan</a></div>`:`<a class="hit" href="${p.url}" target="_blank" rel="noopener"><span class="tile ${p.cat}">${ico('file-text')}</span><div class="grow"><strong>${p.title}</strong><p>${p.subtitle}</p></div>${p.format}</a>`).join('')||'<p class="nothing">Tidak ada hasil. Coba kata kunci lain.</p>';
}
function openModal(type) {
  let title,content;
  if(type==='search'){
    title='Cari di Rung';
    content=searchBar()+'<div id="hits">'+searchResults('')+'</div>';
  } else {
    const goal=type==='goal';
    title=goal?'Ubah target harian':'Profil belajar';
    content=`<form id="settings">
      ${goal?'':'<img src="./assets/profile.svg" alt="" width="72" height="72">'}
      ${goal?'':`<label>Nama panggilan<input name="name" autocomplete="nickname" placeholder="Masukkan nama" maxlength="24" value="${escapeHTML(db.name)}"></label>`}
      <label>Target soal per hari<input type="number" min="1" max="200" step="1" required name="target" value="${db.target}"></label>
      <p>Nama, target, dan progres hanya tersimpan di browser ini.</p>
      <button class="btn primary">Simpan</button>
    </form>`;
  }
  modal.innerHTML=`<div class="section-head"><h2 id="modal-title">${title}</h2><button class="plain" aria-label="Tutup" data-action="close">${ico('x')}</button></div>${content}`;
  modal.showModal();
  modal.querySelector('input').focus();
}
function route(){
  const [page,param]=location.hash.slice(1).split('/');
  return [page||'beranda',param||''];
}
function render(keep=false){
  if(modal.open)modal.close();
  const [page,param]=route();
  const cat=category(param)?param:'';
  const h=db.history.find(x=>String(x.time)===param);
  header(page);
  if(['belajar','review','flashcard'].includes(page))main.innerHTML=study.page(page,param);
  else if(['bank','materi','tersimpan'].includes(page))main.innerHTML=catalog(page,cat);
  else if(page==='baca'&&byId(param))main.innerHTML=lesson(byId(param));
  else if(page==='progres')main.innerHTML=progress();
  else if(page==='latihan'&&(param==='daily'||byId(param)))main.innerHTML=workout(param);
  else if(page==='hasil'&&h)main.innerHTML=results(h);
  else main.innerHTML=home();
  document.title=(page==='beranda'?'Belajar Bahasa Inggris':$('main h1')?.textContent||'Belajar Bahasa Inggris')+' · Rung';
  if(!keep){main.focus({preventScroll:true});window.scrollTo(0,0)}
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(e.target===modal){
    const box=modal.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  }
  if(modal.open&&e.target.closest('a'))modal.close();
  if(!button)return;
  const {action,save:id}=button.dataset;
  if(action==='close')modal.close();
  else if(action)openModal(action);
  if(id){
    const was=db.saved.includes(id);
    db.saved=was?db.saved.filter(x=>x!==id):[...db.saved,id];
    save();
    if(canSave)toast(was?'Dihapus dari tersimpan':'Berhasil disimpan');
    const [page,cat]=route();
    if(page==='tersimpan')$('#listings').innerHTML=listings(page,cat,$('main input').value);
    else button.outerHTML=bookmark(id);
  }
});
document.addEventListener('input',e=>{
  if(e.target.closest('#answer'))$('#answer button').disabled=false;
  if(e.target.type!=='search')return;
  if(modal.open)$('#hits').innerHTML=searchResults(e.target.value);
  else {const [page,cat]=route();$('#listings').innerHTML=listings(page,cat,e.target.value)}
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='answer')respond(e.target);
  if(e.target.id==='settings'){
    const data=new FormData(e.target);
    db.target=Number(data.get('target'));
    if(data.has('name'))db.name=data.get('name').trim();
    save();modal.close();
    if(['beranda','progres'].includes(route()[0]))render(true);
    if(canSave)toast('Perubahan tersimpan');
  }
});
window.addEventListener('hashchange',()=>render());
window.addEventListener('storage',e=>{
  if(e.key===key&&e.newValue){db=JSON.parse(e.newValue);render(true)}
});
render();
if(!canSave)toast('Penyimpanan tidak tersedia. Progres hanya berlaku di sesi ini.');
