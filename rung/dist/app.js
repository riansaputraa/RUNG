const $ = s=>document.querySelector(s);
const main = $('#main');
const modal = $('#modal');
const escapeHTML = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ico = (name,size=20)=>`<svg aria-hidden="true" class="icon i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const flame = `<svg aria-hidden="true" width="22" height="24" viewBox="0 0 24 26"><path fill="#ff812f" d="M12 1c2 6-4 8-6 11-1-1-1-3-1-4C-2 15 3 25 12 25c10 0 14-12 6-19 .3 2-.5 3-1 3C17 6 15 2 12 1Z"/><path fill="#ffcc38" d="M12 12c0 4-5 5-5 9 0 6 11 6 10-1 0-3-3-6-5-8"/></svg>`;
const fixedPacks=[...availablePacks,listening.pack];
function byId(id){
  if(id?.startsWith('ed_'))return editorial?.get(id);
  if(id===mistakeBook.id)return mistakeBook.pack;
  if(id===listening.id)return listening.pack;
  return packs.find(p=>p.id===id)||lessonChecks.get(id)||recommendations.get(id);
}
const category = id=>categories.find(c=>c.id===id);
const key = 'rung.learn.v1';
const account=globalThis.rungAccount;
const editorial=account?.content;
const freshLearn=()=>({name:'', track:'general', saved:[], target:10, history:[], dates:{}, drafts:{}});
let db = freshLearn();
let canSave = true;
function loadLearn(){
  db=freshLearn();
  try {Object.assign(db,JSON.parse((account?.store??localStorage).getItem(key)||'{}'));} catch {canSave=false}
  editorial?.restore(db.contentVersions);
}
loadLearn();

// A track selects a starting point. Each exercise keeps its own source and result.
const tracks = [
  {id:'general', name:'Belajar umum', icon:'book-open', color:'grammar',
    description:'Mulai dari dasar grammar dan kosakata sehari-hari.',
    topics:['Grammar','Vocabulary'], packs:['parts','daily-words','present','tenses','affixes','idioms']},
  {id:'itp', name:'TOEFL ITP', icon:'graduation-cap', color:'toefl',
    description:'Coba 3 soal Structure, lalu pelajari pola kalimat.',
    lessons:['present','phrase','past','passive','context','affixes'], packs:['itp-structure','present','tenses','parts','affixes']},
  {id:'ibt', name:'TOEFL iBT', icon:'book-open-text', color:'vocab',
    description:'Latih cara menemukan detail dan tujuan penulis dalam bacaan.',
    topics:['TOEFL'], packs:['dinosaurs','mediterranean','toefl-words']},
  {id:'ielts', name:'IELTS', icon:'globe-2', color:'ielts',
    description:'Bedakan True, False, dan Not Given dalam bacaan akademik.',
    topics:['IELTS'], packs:['tourism','boredom','artists']}
];
function currentTrack() {
  return tracks.find(t=>t.id===db.track) || tracks[0];
}
function trackLessons(track=currentTrack()) {
  return track.lessons ? track.lessons.map(id=>lessons.find(l=>l.id===id)) :
    lessons.filter(l=>track.topics.includes(l.topic));
}
function packLabel(p) {
  return tracks.find(t=>t.id===p.track)?.name || category(p.cat).name;
}
function practiceLabel(id) {
  if(recommendations.get(id))return 'Latihan fokus';
  if(id===listening.id)return 'Latihan listening';
  if(id===mistakeBook.id)return 'Latihan ulang';
  if(lessonChecks.get(id))return 'Cek penguasaan';
  if(id==='drill')return 'Drilling';
  return id==='daily' ? 'Latihan campuran' : 'Latihan '+packLabel(byId(id));
}
function trackButton() {
  const t=currentTrack();
  return `<button class="daily-tag track-switch" data-action="track" aria-haspopup="dialog"
    aria-label="Pilih jalur belajar, saat ini ${t.name}">${ico(t.icon,18)} Jalur · ${t.name} ${ico('chevron-down',16)}</button>`;
}
let toastTime;
function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(toastTime);
  toastTime=setTimeout(()=>$('#toast').classList.remove('visible'),2800);
}
function save(){
  try {(account?.store??localStorage).setItem(key,JSON.stringify(db));canSave=true}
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
  const links=[['beranda','house','Beranda'],['belajar','book-open','Belajar'],['kamus','book-a','Kamus'],['review','history','Review'],['bank','notebook-pen','Bank Soal'],['progres','chart-column','Progres']];
  const active=({baca:'belajar',materi:'belajar',peta:'belajar','tes-awal':'belajar',kesalahan:'review',drilling:'bank',simulasi:'bank',latihan:route()[1]===mistakeBook.id?'review':'bank',hasil:'progres',rencana:'progres'})[page]||page;
  if(globalThis.rungUI)return rungUI.header(links,active);
  $('#header').innerHTML=`<div class="wrap bar">
    <a class="brand" href="#beranda"><img src="./assets/rung.svg" width="40" height="40" alt="">Rung</a>
    <nav aria-label="Utama">${links.map(([url,icon,label])=>`<a href="#${url}" ${active===url?'aria-current="page"':''} aria-label="${label}">${ico(icon,20)}<span>${label}</span>${url==='bank'?'<span class="nav-short">Soal</span>':''}</a>`).join('')}</nav>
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
    <div class="grow"><div class="row-title"><a href="#latihan/${p.id}">${escapeHTML(p.title)}</a>${badge(p)}</div>
      <div class="meta"><span>${packLabel(p)}</span><span>${p.questions.length} soal</span><span>${p.minutes} menit</span>${draft?`<span class="purple">${draft.answers.length} terjawab</span>`:last?`<span class="purple">Akurasi ${last.score}%</span>`:''}</div>
    </div>
    ${bookmark('p-'+p.id)}
    <a class="btn soft" href="#latihan/${p.id}">${draft?'Lanjut':last?'Ulangi':'Mulai'}</a>
  </article>`;
}
function lessonRow(p) {
  return `<article class="row">${tile(p)}<div class="grow">
    <div class="row-title"><a href="#baca/${p.id}">${escapeHTML(p.title)}</a></div>
    <div class="meta"><span>${packLabel(p)}</span><span>${p.level}</span></div>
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
    return `<div class="${offset===0?'today':''}" title="${dateKey(offset)} · ${day} soal · ${learning} materi dan kata"><span>${label}</span><b class="${day||learning?'done':''}">${day||learning?ico('check',15):''}</b></div>`;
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
  const track=currentTrack();
  const plan=study.journey();
  const next=plan.target.lesson;
  const due=study.dueCount();
  const didDaily=db.history.some(h=>h.pack==='daily'&&dateKey(0,h.time)===dateKey());
  const sorted=track.packs.map(byId).filter(p=>p&&!p.adapted).sort((a,b)=>priority(b)-priority(a));
  function priority(p){return db.drafts[p.id]?2:db.history.some(h=>h.pack===p.id)?0:1}
  const mini=track.id==='itp' && !plan.target.draft && (db.drafts['itp-structure'] || (!placementView.latest()&&!db.history.some(h=>h.pack==='itp-structure')));
  const action=mini ? (db.drafts['itp-structure']?'Lanjut tes mini':'Mulai tes mini') : plan.done&&!plan.practice?'Ulangi materi':plan.started?'Lanjut belajar':'Mulai belajar';
  const subtitle=mini ? '3 soal dengan pembahasan · Sekitar 2 menit' :
    (plan.practice?'Cek penguasaan':`Langkah ${plan.target.index+1} dari ${plan.steps.length}`)+' · '+next.title;
  return `<section class="hero">
    <div class="scene"></div>
    <div class="intro">
      ${trackButton()}
        <h1>${mini?'Tes mini Structure':plan.done?'Jalur sudah dikuasai!':plan.started?'Lanjut belajar hari ini?':track.id==='general'?'Siap belajar hari ini?':'Latihan '+track.name}</h1>
        <p>${mini?subtitle:`<a class="home-position" href="#peta" aria-label="Peta belajar · ${subtitle}">${subtitle} ${ico('chevron-right',15)}</a>`}</p>
        <div class="ctas"><a class="btn primary" href="#${mini?'latihan/itp-structure':plan.targetUrl}">${ico(mini?'pen-line':'book-open',18)}${action}</a>
        ${due?`<a class="btn hero-vocab" href="#review">${ico('history',18)}Review (${due})</a>`:
          `<a class="btn hero-vocab" href="#kamus">${ico('book-a',18)}Buka Kamus</a>`}</div>
    </div>
  </section>
  ${dailyPlanView.banner(plan)}
  ${track.id==='itp'||db.itpExam?.draft?itpView.banner():''}
  ${placementView.banner(true)}
  <section class="categories">
    <div class="section-head"><h2>Kategori belajar</h2><a href="#materi">Pustaka materi</a></div>
    <div class="cat-grid">${categories.map(c=>{
      const list=availablePacks.filter(p=>p.cat===c.id);
      return `<a class="category ${c.id}" href="#belajar/${c.id}"><div><h3>${c.name}</h3><p>${lessons.filter(l=>l.topic===c.name).length} materi <span>·</span> ${list.reduce((a,p)=>a+p.questions.length,0)} soal</p></div><span class="art"></span></a>`
    }).join('')}</div>
  </section>
  <div class="columns">
      <section class="featured"><div class="section-head"><h2>Belajar hari ini</h2><a href="#peta">Peta belajar</a></div>
      <div class="rows daily-path">
        ${recommendationView.card(plan)}
        ${[
          ['review','vocab','history','Review materi & vocab',due?due+' perlu diulang hari ini':'Ringkasan, catatan, dan jadwal ulang','Review'],
          ['latihan/'+listening.id,'vocab',listening.pack.icon,'Latihan listening',listening.description(),listening.action()],
          ['latihan/daily','toefl','goal','Tantangan harian','10 soal campuran · ± 5 menit',db.drafts.daily?'Lanjut':didDaily?'Ulangi':'Mulai']
        ].map(([url,cat,icon,title,meta,action])=>`<article class="row">${tile({cat,icon})}<div class="grow"><div class="row-title"><a href="#${url}">${title}</a></div><div class="meta">${meta}</div></div><a class="btn soft" href="#${url}">${action}</a></article>`).join('')}
      </div></section>
    ${goalPanel()}
  </div><section class="list-block"><div class="section-head"><h2>Paket latihan</h2><a href="#bank">Bank Soal</a></div>
    ${sorted.length?`<div class="rows">${sorted.slice(0,3).map(packRow).join('')}</div>`:drilling.banner(track.id)}</section>`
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
function catalogPacks(){
  return fixedPacks.concat(editorial?.published.filter(p=>p.questions.length)||[]);
}
function activeVersion(id){
  return !!db.drafts[id]||editorial?.published.some(p=>p.id===id);
}
function listings(page,cat,q='') {
  const saved=page==='tersimpan';
  const canShow=(id)=>!saved||db.saved.includes(id);
  const test=p=>(!cat||cat===p.cat)&&matches([packLabel(p),p.title,p.subtitle,p.level,p.ref,p.intro].join(' '),q);
  const items=availablePacks.filter(test);
  const quizzes=items.filter(p=>canShow('p-'+p.id));
  const lessons=items.filter(p=>canShow('m-'+p.id)).map(lessonRow).join('');
  const volumes=books.filter(b=>b.url&&test(b)&&canShow('b-'+b.index)).map(bookRow).join('');
  const catLink=cat?`/${cat}`:'';
  let html=saved?block('Materi belajar',study.savedRows(cat,q)):'';
  if(editorial){
    const live=editorial.published.filter(test);
    if(page==='bank'){
      const resumed=Object.keys(db.drafts).map(id=>editorial.get(id)).filter(p=>p&&test(p)&&!editorial.published.some(x=>x.id===p.id));
      html+=block('Lanjutkan versi sebelumnya',resumed.map(packRow).join(''));
    }
    if(page!=='materi')html+=block('Paket dari pengelola',live.filter(p=>p.questions.length&&canShow('p-'+p.id)).map(packRow).join(''));
    if(page!=='bank')html+=block('Materi dari pengelola',live.filter(p=>canShow('m-'+p.id)).map(lessonRow).join(''));
  }
  if(page==='bank'&&!cat&&q.trim())html+=block('Latihan listening',listening.search(q));
  if(page!=='materi') {
    html+=block('Paket latihan',quizzes.filter(p=>!p.adapted).map(packRow).join(''));
    html+=block('Pratinjau lokal · Adaptasi menunggu izin',quizzes.filter(p=>p.adapted).map(packRow).join(''));
  }
  if(page!=='bank') html+=block('Ringkasan materi',lessons)+block('Koleksi Google Drive',volumes);
  if(!html&&cat&&!q.trim()&&!saved)return empty('Belum ada paket tetap','Materi dan latihan per topik tetap tersedia.',
    `<a class="btn primary" href="#belajar/${cat}">Belajar ${category(cat).name}</a>`);
  if(!html) return saved&&!cat&&!q.trim()?empty('Belum ada yang disimpan','Ketuk ikon penanda di materi atau paket latihan untuk menyimpannya di sini.','<a class="btn primary" href="#materi">Jelajahi materi</a>'):empty('Tidak ada hasil','Coba kata kunci lain atau pilih semua kategori.',
    q.trim()?'<button class="btn soft" data-clear-search>Kosongkan pencarian</button>':'');
  if(page==='materi'&&folders.length){
    html+=`<div class="folder-links">${folders.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${ico('library-big',18)} ${label}</a>`).join('')}</div>`;
  }
  if(page==='bank'&&cat&&!q) html+=`<div class="related"><h2>Pelajari ${category(cat).name}</h2><p>Baca ringkasan dan lihat sumber tiap latihan.</p><a class="btn soft" href="#materi${catLink}">Lihat materi</a></div>`;
  return html;
}
function catalog(page,cat){
  const [title,body]={
    bank:['Bank Soal',`Pilih dari ${catalogPacks().length} paket latihan dengan pembahasan di setiap soal.`],
    materi:['Pustaka materi',folders.length?'Baca ringkasan atau buka salah satu dari 14 dokumen di Google Drive.':'Baca ringkasan, lalu coba latihan terkait.'],
    tersimpan:['Tersimpan','Temukan kembali latihan, materi, dan dokumen pilihanmu.']
  }[page];
  const manage=account?.signedIn()?`<div class="ed-row ed-actions">
    ${editorial.editor?'<a class="btn soft" href="#admin">Kelola konten</a>':''}
    <button class="ed-link" data-reload-catalog>Perbarui katalog</button>
    ${editorial.failed?'<p role="alert">Katalog pengelola belum bisa dimuat. Periksa koneksi lalu coba lagi.</p>':''}</div>`:'';
  const query=globalThis.rungUI?.view.query||'';
  return `<div class="catalog">${pageHead(title,body)}${manage}${page==='bank'?`${itpView.banner()}<div class="practice-banners">${drilling.banner()}${listening.banner()}</div>`:''}<div class="controls">${filters(cat,page)}${searchBar(query)}</div><div id="listings">${listings(page,cat,query)}</div></div>`;
}
function sourceLine(p){
  if(p.record)return `<div class="source">${ico('book-open',19)}<span>Sumber · ${escapeHTML(p.ref)} · v${p.record.revision}</span></div>`;
  if(p.mini) return `<div class="source">${ico('pen-line',19)}<strong>${p.ref} · Latihan ${packLabel(p)}</strong></div>`;
  const b=books[p.book];
  if(!b.url)return `<div class="source">${ico('book-open',19)}<span>Rujukan · ${b.title} · ${p.ref}</span></div>`;
  return `<div class="source">${ico('book-open',19)}<div><strong>${p.adapted?'Adaptasi · izin publikasi belum dikonfirmasi':'Soal RUNG · rujukan materi'}</strong><a href="${b.url}" target="_blank" rel="noopener">${b.title} · ${p.ref}</a></div></div>`
}
function contentAudio(p,showTranscript){
  const doc=p.record?.document;
  if(!doc?.audio)return '';
  return `<div class="ed-audio"><audio controls preload="none" aria-label="Audio materi" src="${escapeHTML(doc.audio)}"></audio>
    ${showTranscript?`<details><summary>Transkrip</summary><p>${escapeHTML(doc.transcript)}</p></details>`:''}</div>`;
}
function lesson(p){
  if(p.record)return `<div class="narrow"><article class="panel lesson">
    <div class="section-head">${tile(p)}${bookmark('m-'+p.id)}</div>
    <h1>${escapeHTML(p.title)}</h1><p class="ed-copy">${escapeHTML(p.intro)}</p>
    ${contentAudio(p,true)}${sourceLine(p)}${study.practiceLinks(p)}
    ${p.questions.length?`<a class="btn primary" href="#latihan/${p.id}">${db.drafts[p.id]?'Lanjut':'Mulai'} latihan</a>`:''}
    </article></div>`;
  return `<div class="narrow"><div class="crumb"><a href="#materi/${p.cat}">Materi</a> / ${packLabel(p)}</div>
    <article class="panel lesson"><div class="section-head">${tile(p)}${bookmark('m-'+p.id)}</div>
    ${pageHead(p.title,p.intro)}
    ${p.notes.map(([title,body,example])=>`<section><h2>${title}</h2><p>${body}</p><blockquote>${example}</blockquote></section>`).join('')}
    ${sourceLine(p)}
    ${study.practiceLinks(p)}
    <a class="btn primary" href="#latihan/${p.id}">${ico('play',17)} ${db.drafts[p.id]?'Lanjut':'Mulai'} latihan</a>
    </article></div>`;
}
function canReview(attempt){
  if(!Array.isArray(attempt?.order)||!attempt.order.length||typeof attempt.pack!=='string')return false;
  if(attempt.pack?.startsWith('ed_'))return attempt.order.length>0&&attempt.order.every(key=>editorial?.resolve(key)?.[0].id===attempt.pack);
  const focus=recommendations.get(attempt.pack);
  if(focus)return attempt.order.length>0&&attempt.order.every(key=>mistakeBook.resolve(key)?.[1].lesson===focus.lesson);
  if(attempt.pack===listening.id)return attempt.order.length>0&&attempt.order.every(listening.resolve);
  if(attempt.pack===mistakeBook.id)return attempt.order.length>0&&attempt.order.every(key=>mistakeBook.resolve(key));
  if(lessonChecks.get(attempt.pack))return attempt.order.every(id=>lessonChecks.resolve(id)?.lesson===lessonChecks.get(attempt.pack).lesson);
  if(attempt.pack==='drill')return attempt.order.every(id=>drillBank.items.has(id));
  // Keep incompatible records in storage and exports without breaking the learning path.
  return attempt.order.every(key=>Array.isArray(key)&&availablePacks.includes(byId(key[0]))&&legacyQuestions.has(oldQuestionId(key[0],key[1])));
}
function histories(){
  return [db.history,drilling.history,study.checks.history,study.retries.history,study.listening.history];
}
function allAttempts(){
  return histories().flat().filter(canReview).sort((a,b)=>b.time-a.time);
}
function progress(attempts){
  const answered=Object.values(db.dates).reduce((sum,n)=>sum+n,0);
  const offered=new Set(catalogPacks().map(p=>p.id));
  const finished=new Set(attempts.map(h=>h.pack).filter(id=>offered.has(id))).size;
  const avg=attempts.length?Math.round(attempts.reduce((s,h)=>s+h.score,0)/attempts.length):null;
  const stats=[['Soal terjawab',answered,'list-checks'],['Paket selesai',finished+' / '+offered.size,'circle-check'],['Rata-rata latihan',avg===null?'—':avg+'%','trophy']];
  return `${pageHead('Progres belajar',(db.name?'Hai, '+escapeHTML(db.name)+'! ':'')+'Bandingkan akurasi tiap keterampilan dan pilih topik untuk latihan berikutnya.')}
    ${attempts.length<histories().reduce((n,list)=>n+list.length,0)?'<p class="drill-hint">Sebagian riwayat disimpan, tetapi paketnya tidak tersedia di versi ini.</p>':''}
    <section id="dashboard" aria-label="Perkembangan per keterampilan"></section>
    <h2 class="progress-heading">Agenda dan jalur belajar</h2>
    ${dailyPlanView.banner()}
    ${db.itpExam?.draft?itpView.banner():''}
    ${study.pathSummary()}
    ${placementView.banner()}
    ${itpView.records()}
    <h2 class="progress-heading">Ringkasan semua jalur</h2>
    <p class="progress-hint">Rata-rata dihitung dari ${attempts.length} sesi latihan selesai. Tes awal dan simulasi dihitung terpisah.</p>
    ${study.stats()}
    <div class="stats">${stats.map(([title,n,icon])=>`<div class="panel">${ico(icon,24)}<div>${title}<strong>${n}</strong></div></div>`).join('')}</div>
    <div class="columns progress"><section><div class="section-head"><h2>Riwayat latihan</h2><a href="#kesalahan">Buku kesalahan</a></div>
    <div class="rows">${attempts.map(h=>`<a class="row" href="#hasil/${h.time}">
      ${tile(h.pack==='drill'?{cat:'vocab',icon:'target'}:h.pack==='daily'?{cat:'grammar',icon:'goal'}:byId(h.pack))}
      <div class="grow"><div class="row-title">${escapeHTML(titleFor(h.pack,h))}</div><div class="meta"><span>${practiceLabel(h.pack)}</span><span>${h.answers.filter((_,i)=>correct(h,i)).length}/${h.order.length} benar</span><span>${new Date(h.time).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</span></div></div>
      <strong class="score">${h.score}%</strong>${ico('chevron-right')}</a>`).join('')||empty('Belum ada latihan selesai','Selesaikan satu paket untuk melihat skor dan pembahasannya.','<a href="#bank" class="btn primary">Pilih latihan</a>')}</div>
    </section>${goalPanel()}</div>`;
}

// Keep the question order with each attempt so a daily session can resume on a later day.
function questionSet(id) {
  if(editorial?.get(id))return editorial.get(id).questions.map(q=>q.id);
  if(id===listening.id)return listening.pack.questions.map(q=>q.id);
  const from = p=>p.questions.map(q=>[p.id,q.slot]);
  if(id!=='daily')return from(byId(id));
  const pool=packs.filter(p=>!p.adapted&&!p.passage&&!p.mini);
  let seed=Number(dateKey().replaceAll('-',''));
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const lists=pool.map(from);
  const start=Math.floor(random()*lists.length);
  return Array.from({length:10},(_,i)=>{
    const list=lists[(start+i)%lists.length];
    return list.splice(Math.floor(random()*list.length),1)[0];
  });
}
function titleFor(id,a){
  if(id===mistakeBook.id)return mistakeBook.title(a);
  if(id==='drill')return drilling.title(a.config);
  return id==='daily'?'Tantangan harian':byId(id).title;
}
function at(attempt,i){
  if(attempt.pack.startsWith('ed_'))return editorial.resolve(attempt.order[i]);
  if(attempt.pack===listening.id)return [listening.pack,listening.resolve(attempt.order[i])];
  if(attempt.pack===mistakeBook.id||recommendations.get(attempt.pack))return mistakeBook.resolve(attempt.order[i]);
  if(lessonChecks.get(attempt.pack))return [byId(attempt.pack),lessonChecks.resolve(attempt.order[i])];
  if(attempt.pack==='drill')return drilling.at(attempt,i);
  const [pid,n]=attempt.order[i];
  return [byId(pid),legacyQuestions.get(oldQuestionId(pid,n))];
}
function questionText(q){
  return (q.context?`<span class="drill-context">${escapeHTML(q.context)}</span>`:'')+escapeHTML(q.prompt);
}
function questionLesson(q){
  const lesson=lessons.find(l=>l.id===q.lesson);
  return `<a href="#belajar/${lesson.id}">Pelajari ${lesson.title}</a>`;
}
function practiceSource(p,q,targeted,checked){
  if(p.id===listening.id)return '';
  if(p.record&&checked)return sourceLine(p);
  if(!checked)return `<a class="lesson-link" href="${targeted?'#belajar/'+q.lesson:'#baca/'+p.id}">${ico('book-open',17)} Pelajari materi</a>`;
  if(!targeted)return sourceLine(p);
  return `<div class="source">${ico('book-open',18)}<div>${questionLesson(q)}<small>${q.source}</small></div></div>`;
}
const correct=(attempt,i)=>at(attempt,i)[1].answer===attempt.answers[i];
function practiceStore(id){
  if(id===listening.id)return study.listening;
  if(id===mistakeBook.id||recommendations.get(id))return study.retries;
  return lessonChecks.get(id)?study.checks:db;
}
function draftFor(id){
  return id==='drill'?drilling.draft:practiceStore(id).drafts[id];
}
function saveDraft(id){
  if(id==='drill')drilling.save();
  else if(practiceStore(id)!==db)study.savePractice();
  else save();
}
function workout(id){
  const drill=id==='drill', check=lessonChecks.get(id), retry=id===mistakeBook.id;
  const focus=recommendations.get(id);
  const targeted=drill||check||retry||focus||id===listening.id;
  if(!draftFor(id)) {
    const drafts=practiceStore(id).drafts;
    if(editorial?.get(id)){
      (db.contentVersions??={})[id]=editorial.get(id).record;
      editorial.restore(db.contentVersions);
    }
    drafts[id]={pack:id,order:check?lessonChecks.pick(check.lesson):questionSet(id),answers:[],index:0,started:Date.now()};
    if(check||id===listening.id){
      const format=location.hash.split('/')[2];
      const fromPath=check&&trackLessons().some(l=>l.id===check.lesson);
      if(tracks.some(t=>t.id===format))drafts[id].track=format;
      else if(fromPath)drafts[id].track=currentTrack().id;
    }
    saveDraft(id);
  }
  const a=draftFor(id);
  if(!canReview(a))return empty('Soal belum tersedia di versi ini','Sesi tetap tersimpan. Buka versi yang memuat paket tersebut untuk melanjutkannya.','<a class="btn primary" href="#bank">Pilih latihan lain</a>');
  const i=a.index;
  const [p,q]=at(a,i);
  const audio=p.id===listening.id;
  const lesson=audio?listening.topic:lessons.find(l=>l.id===q.lesson);
  const heading=focus?'Latihan fokus · '+lesson.title:retry?'Latihan ulang · '+lesson.topic:
    (audio?'Listening':check?'Cek penguasaan':drill?'Drilling':packLabel(p))+' · '+p.level;
  const exitUrl=location.hash.split('/')[2]==='rencana'?'#rencana':
    focus?'#beranda':retry?mistakeBook.back(a):audio?'#bank':check?'#belajar/'+check.lesson:drill?'#drilling':id==='daily'?'#beranda':'#bank/'+p.cat;
  const title=focus?(a.focus||'Perbaiki jawabanmu'):retry?lesson.title:drill?p.title:titleFor(id,a);
  const chosen=a.answers[i];
  const checked=chosen!==undefined;
  const selected=checked?chosen:a.pending;
  const ok=correct(a,i);
  const text=p.passage?`<details class="panel passage" open><summary>${ico('book-open-text')} Teks bacaan ${ico('chevron-down',18)}</summary><div lang="en">${p.passage.map(s=>`<p>${s}</p>`).join('')}</div></details>`:'';
  return `<div class="session ${audio?'listening-session':text?'reading':'narrow'}">
    <div class="session-title"><div><span class="purple">${heading}</span><h1>${escapeHTML(title)}</h1></div>
      <a class="btn soft" href="${exitUrl}">Simpan & keluar</a></div>
    <div class="meter"><span style="width:${a.answers.length*100/a.order.length}%"></span></div>
    <div class="work">${audio?listening.player(a):text}<article class="panel question">
      <div class="section-head"><strong>Soal ${i+1} dari ${a.order.length}</strong>${targeted?ico('target'):bookmark('p-'+p.id)}</div>
      ${contentAudio(p,checked)}
      ${q.topic==='proof'?'<p class="drill-hint">Pilih True jika pernyataan sesuai bacaan, False jika bertentangan, atau Not Given jika informasinya tidak cukup.</p>':''}
      <form id="answer" data-question="${q.id}"><fieldset ${checked?'disabled':''}><legend lang="en">${questionText(q)}</legend>
        ${q.options.map((v,n)=>{
          const state=checked?(n===q.answer?'right':n===chosen?'wrong':''):'';
          return `<label class="answer ${state}"><input type="radio" name="option" value="${n}" required ${selected===n?'checked':''}><b>${'ABCD'[n]}</b><span lang="en">${escapeHTML(v)}</span>${state?ico(state==='right'?'circle-check':'circle-x'):''}</label>`
        }).join('')}
      </fieldset>
      ${checked?`<div class="feedback ${ok?'right':'wrong'}" role="status"><strong>${ok?'Jawabanmu benar!':'Jawaban yang tepat adalah '+ 'ABCD'[q.answer]+'.'}</strong><p>${escapeHTML(q.why)}</p>${audio?listening.evidence(q):''}</div>`:''}
      <div class="question-actions">
        <button type="submit" class="btn primary" ${selected===undefined?'disabled':''}>${checked?(i+1===a.order.length?'Lihat hasil':'Soal berikutnya'):'Cek jawaban'}</button>
      </div></form>
      ${practiceSource(p,q,targeted,checked)}
    </article></div></div>`;
}
function respond(form) {
  const id=route()[1], drill=id==='drill', a=draftFor(id);
  if(!a)return;
  const i=a.index;
  if(a.answers.length===i){
    const n=new FormData(form).get('option');
    if(n===null)return;
    delete a.pending;
    a.answers.push(Number(n));
    const day=dateKey();
    // Stable per-attempt counters allow two devices to contribute on the same day.
    a.started??=Date.now();
    const counts=(db.answerCounts??={})[day]??={};
    const attemptId=id+'/'+a.started;
    counts[attemptId]=(counts[attemptId]||0)+1;
    db.dates[day]=(db.dates[day]||0)+1;
    if(drill||practiceStore(id)!==db)saveDraft(id);
    save();
    const scroller=$('.passage div');
    const pos=scroller?.scrollTop;
    const open=$('.passage')?.open;
    // Keep the live audio, current position and open transcript while marking an answer.
    if($('.listening-session')){
      const next=document.createElement('template');
      next.innerHTML=workout(id);
      $('.question').replaceWith(next.content.querySelector('.question'));
      $('.meter').replaceWith(next.content.querySelector('.meter'));
    }else main.innerHTML=workout(id);
    if(scroller){
      $('.passage').open=open;
      $('.passage div').scrollTop=pos;
    }
    header('latihan');
    $('#answer [type=submit]').focus({preventScroll:true});
    $('#answer [type=submit]').scrollIntoView({block:'nearest'});
  } else if(i+1<a.order.length){
    a.index++;
    saveDraft(id);
    render();
    if(id!==mistakeBook.id&&!recommendations.get(id)&&$('.passage')&&innerWidth<861){
      $('.passage').open=false;
      $('.passage').scrollIntoView({block:'start'});
    }
  } else {
    const count=a.answers.filter((_,n)=>correct(a,n)).length;
    const result={...a,kind:'practice',score:Math.round(100*count/a.order.length),time:Date.now()};
    if(drill)drilling.finish(result);
    else {
      const store=practiceStore(id);
      store.history.unshift(result);
      delete store.drafts[id];
      saveDraft(id);
    }
    location.replace('#hasil/'+result.time);
  }
}
function results(a) {
  const count=a.answers.filter((_,n)=>correct(a,n)).length;
  const plan=study.journey(), check=lessonChecks.get(a.pack);
  const advance=check&&plan.results.get(check.lesson).mastered&&!plan.done;
  const record=editorial?.get(a.pack)?.record;
  const retry=record&&!activeVersion(a.pack)?'<a class="btn primary" href="#bank">Pilih latihan terbaru</a>':
    `<a class="btn ${advance?'soft':'primary'}" href="#latihan/${a.pack}">${ico('rotate-ccw',17)} ${draftFor(a.pack)?'Lanjut':'Ulangi'} latihan</a>`;
  const actions=a.pack===mistakeBook.id||recommendations.get(a.pack)
    ? `<a class="btn primary" href="${mistakeBook.back(a)}">Buku kesalahan</a><a class="btn soft" href="#progres">Lihat progres</a>`
    :check
    ? (advance?`<a class="btn primary" href="#${plan.targetUrl}">Lanjut belajar ${ico('chevron-right',17)}</a>`+retry
      :retry+`<a class="btn soft" href="#belajar/${check.lesson}">Baca materi</a>`)
    :(a.pack==='drill'?'<a class="btn primary" href="#drilling">Atur sesi berikutnya</a>':retry)+'<a class="btn soft" href="#progres">Lihat progres</a>';
  return `<div class="narrow results"><section class="panel finish">
    <div class="ring" style="--pct:${a.score}%"><b>${a.score}%</b></div>
    <h1>${count===a.answers.length?'Sempurna!':'Latihan selesai!'}</h1>
    <p>${practiceLabel(a.pack)} · ${escapeHTML(titleFor(a.pack,a))}${record?' · v'+record.revision:''}</p>
    <p>${count} dari ${a.answers.length} jawaban benar</p>
    <div class="ctas">${actions}</div>
  </section>
  ${recommendationView.card(plan,true)}
  ${study.resultSummary(a,plan)}
  ${availablePacks.includes(byId(a.pack))?study.practiceLinks(byId(a.pack)):''}
  <div class="study-actions"><a class="btn soft" href="#review">${ico('history')} Review materi & soal</a>
    <a class="btn soft" href="#rencana">${ico('calendar-days')} Rencana harian</a></div><h2>Pembahasan</h2>
  ${a.order.some((_,i)=>at(a,i)[0].id===listening.id)?listening.player(a):''}
  ${a.answers.map((selected,i)=>{
    const [p,q]=at(a,i);
    const good=correct(a,i);
    return `<details class="panel review" data-number="${i+1}" ${good?'':'open'}><summary>${ico(good?'circle-check':'circle-x')}<span>${i+1}. ${questionText(q)}</span>${ico('chevron-down',17)}</summary>
      ${contentAudio(p,true)}
      ${good?'':`<p>Jawabanmu <strong>${escapeHTML(q.options[selected])}</strong></p>`}
      <p>Jawaban benar <strong>${escapeHTML(q.options[q.answer])}</strong></p>
      <p>${escapeHTML(q.why)}</p>${p.id===listening.id?listening.evidence(q):questionLesson(q)}</details>`
  }).join('')}</div>`;
}
function searchResults(q) {
  const found=[...availablePacks,...books.filter(b=>b.url)].filter(p=>matches([p.title,p.subtitle,p.intro,packLabel(p),p.ref].join(' '),q));
  return study.search(q)+listening.search(q)+found.map(p=>p.questions?`<div class="hit">${tile(p)}<div class="grow"><strong>${p.title}</strong><p>${category(p.cat).name}</p></div><a href="#baca/${p.id}">Materi</a><a href="#latihan/${p.id}">Latihan</a></div>`:`<a class="hit" href="${p.url}" target="_blank" rel="noopener"><span class="tile ${p.cat}">${ico('file-text')}</span><div class="grow"><strong>${p.title}</strong><p>${p.subtitle}</p></div>${p.format}</a>`).join('')||'<p class="nothing">Tidak ada hasil. Coba kata kunci lain.</p>';
}
function openModal(type) {
  let title,content;
  if(type==='search'){
    title='Cari di Rung';
    content=searchBar()+'<div id="hits">'+searchResults('')+'</div>';
  } else if(type==='track'){
    title='Pilih jalur belajar';
    content=`<p class="track-help">Jalur menentukan materi awal dan saran latihan. Kamu bisa ganti jalur kapan saja tanpa kehilangan progres.</p>
      <div class="track-list">${tracks.map(t=>{
        const selected=t===currentTrack();
        return `<button type="button" data-track="${t.id}" aria-pressed="${selected}">
          ${tile({cat:t.color,icon:t.icon})}
          <span><strong>${t.name}</strong><small>${t.description}</small></span>
          ${ico(selected?'circle-check':'chevron-right',21)}
        </button>`;
      }).join('')}</div>`;
  } else {
    const goal=type==='goal';
    title=goal?'Ubah target harian':'Profil belajar';
    content=`<form id="settings">
      ${goal?'':'<img src="./assets/profile.svg" alt="" width="72" height="72">'}
      ${goal?'':`<label>Nama panggilan<input name="name" autocomplete="nickname" placeholder="Masukkan nama" maxlength="24" value="${escapeHTML(db.name)}"></label>`}
      ${goal?'':`<label>Jalur belajar<select name="track">${tracks.map(t=>`<option value="${t.id}" ${t===currentTrack()?'selected':''}>${t.name}</option>`).join('')}</select></label>`}
      <label>Target soal per hari<input type="number" min="1" max="200" step="1" required name="target" value="${db.target}"></label>
      <p>${account?.signedIn()?'Nama, target, dan progres mengikuti akunmu.':'Sebagai tamu, progres tersimpan di browser ini.'}</p>
      ${goal?'':'<a class="data-link" href="#data">Cara RUNG menyimpan data</a>'}
      ${!goal&&globalThis.rungUI?'<a class="btn soft" href="#tersimpan">Materi dan latihan tersimpan</a>':''}
      <button class="btn primary">Simpan</button>
      ${goal?'':`<a class="btn soft" href="#akun">${ico('user-round',18)} ${account&&!account.signedIn()?'Masuk atau daftar':'Akun dan sinkronisasi'}</a>`}
      <a class="btn soft" href="#rencana">${ico('calendar-days',18)} Atur rencana harian</a>
    </form>`;
  }
  modal.innerHTML=`<div class="section-head"><h2 id="modal-title">${title}</h2><button class="plain" aria-label="Tutup" data-action="close">${ico('x')}</button></div>${content}`;
  modal.showModal();
  modal.querySelector('input, [data-track][aria-pressed="true"]').focus();
}
function dataInfo(){
  return `<article class="narrow panel lesson data-info">
    <h1>Penyimpanan data</h1>
    <p>${account?.signedIn()?'Kamu sedang masuk dengan akun.':'Kamu sedang belajar sebagai tamu.'}</p>
    <h2>Di browser ini</h2>
    <p>RUNG menyimpan nama panggilan, target, catatan, kosakata, jadwal review, jawaban, sesi yang belum selesai dan riwayat di penyimpanan lokal. Gunakan browser, profil dan alamat situs yang sama untuk melanjutkan.</p>
    <p>Menghapus data situs atau menutup sesi privat dapat menghilangkan progres tamu dan perubahan yang belum tersinkron. Orang lain yang memakai profil browser ini juga bisa membuka progres tamu.</p>
    ${account?`<h2>Jika kamu masuk</h2>
      <p>Email digunakan untuk masuk melalui Supabase. Progres akun disalin ke perangkat ini dan disinkronkan ke server. Riwayat latihan pengelola menyertakan versi soal yang dikerjakan.</p>
      <p>Pilih Gabungkan progres tamu untuk memindahkan progres ke akun atau Tetap pisahkan untuk menyimpannya di browser. Di perangkat bersama, tunggu status Tersinkron di akun sebelum keluar. Keluar tidak menghapus data di server.</p>
      <a class="btn soft" href="#akun">Akun dan sinkronisasi</a>`:
      '<p>Versi tamu ini tidak menyinkronkan progres ke server. Hindari memasukkan informasi pribadi di catatan.</p>'}
    <a class="btn primary" href="#progres">Lihat progres</a>
  </article>`;
}
function route(){
  const [page,param]=location.hash.slice(1).split('/');
  return [page||'beranda',param||''];
}
function render(keep=false){
  itpView.advance();
  account?.unmount();
  if(modal.open)modal.close();
  const [page,param]=route();
  if(page==='kamus' && param==='topik'){
    const chapter=workbook.related(location.hash.split('/')[2]);
    history.replaceState(null,'',chapter?'#kamus/bab/'+chapter.number:'#kamus/bab');
    return render(keep);
  }
  if(page==='kamus' && /^(semua|[ABC][12])$/i.test(param)){
    // Keep the original print-all bookmark for the thematic workbook.
    const printAll=/^#kamus\/semua\/cetak(?:\/semua)?$/.test(location.hash);
    history.replaceState(null,'',printAll?'#kamus/cetak':'#kamus');
    return render(keep);
  }
  if(page==='flashcard'||page==='vocabulary'){
    // Keep shared links usable without opening the retired screen.
    const [,,index]=location.hash.split('/');
    let target='kamus';
    if(page==='vocabulary'){
      if(!param)target='kamus/bab';
      else if(param!=='kamus')target='kamus/'+location.hash.split('/').slice(1).join('/');
    }else if(param==='due')target='review/kata';
    else if(param==='mine')target='kamus/mine';
    else{
      const topic=vocabDecks.find(d=>d.id===param);
      if(topic){
        const item=topic.cards[Number(index)];
        target=item?'kamus/cari/'+encodeURIComponent(item[0]):'kamus/bab/'+topic.chapter;
      }
    }
    history.replaceState(null,'','#'+target);
    return render(keep);
  }
  if(page==='latihan'&&param===mistakeBook.id&&!draftFor(param)){
    history.replaceState(null,'','#kesalahan');
    return render(keep);
  }
  if(page==='latihan'&&recommendations.get(param)&&!draftFor(param)){
    history.replaceState(null,'','#beranda');
    return render(keep);
  }
  globalThis.rungUI?.enterView();
  const cat=category(param)?param:'';
  const h=page==='hasil'&&allAttempts().find(x=>String(x.time)===param);
  header(page);
  if(globalThis.rungUI?.show(page,param,cat)){
    if(page==='progres')dashboardView.mount(allAttempts());
  }
  else if(page==='data')main.innerHTML=dataInfo();
  else if(page==='admin'){
    const intro=pageHead('Kelola konten','Siapkan materi dan soal, periksa jawaban, lalu terbitkan ke katalog pelajar.');
    main.innerHTML=editorial?.editor?intro+'<div id="editor-view"></div>':
      empty('Akses pengelola diperlukan',account?'Masuk dengan akun pengelola untuk menyunting konten.':'Pengelolaan konten tersedia di RUNG versi akun.',
        account?'<a class="btn primary" href="#akun">Buka akun</a>':'<a class="btn primary" href="#bank">Bank Soal</a>');
    if(editorial?.editor)account.edit($('#editor-view'),lessons);
  }
  else if(page==='akun'){
    main.innerHTML=`<section class="account-page"><h1>Akun dan sinkronisasi</h1>
      <div id="account-view">${account?'':`<div class="panel account-box"><h2>Mode tamu</h2>
        <p>Sinkronisasi belum diaktifkan di versi ini. Progres tetap tersimpan di browser ini.</p>
        <a href="#beranda" class="btn primary">Lanjut sebagai tamu</a></div>`}</div>
      <a class="data-link" href="#data">Cara RUNG menyimpan data</a></section>`;
    if(account)account.mount($('#account-view'));
  }
  else if(['belajar','review','kamus','peta','kesalahan'].includes(page))main.innerHTML=study.page(page,param);
  else if(page==='tes-awal')main.innerHTML=placementView.page(param);
  else if(page==='rencana')main.innerHTML=dailyPlanView.page();
  else if(page==='simulasi')main.innerHTML=itpView.page(param);
  else if(page==='drilling'||(page==='latihan'&&param==='drill'&&!drilling.draft)){
    main.innerHTML=drilling.page();
    drilling.setup(param);
  }
  else if(['bank','materi','tersimpan'].includes(page))main.innerHTML=catalog(page,cat);
  else if(['baca','latihan'].includes(page)&&param.startsWith('ed_')&&!activeVersion(param)){
    main.innerHTML=empty('Versi ini tidak lagi tersedia','Kamu tetap bisa membaca pembahasan latihan yang sudah selesai di Progres.',
      '<a class="btn primary" href="#bank">Lihat Bank Soal</a>');
  }
  else if(page==='baca'&&(availablePacks.includes(byId(param))||editorial?.get(param)))main.innerHTML=lesson(byId(param));
  else if(page==='progres'){
    const attempts=allAttempts();
    main.innerHTML=progress(attempts);
    dashboardView.mount(attempts);
  }
  else if(page==='latihan'&&(param==='daily'||param==='drill'||param===mistakeBook.id||recommendations.get(param)||lessonChecks.get(param)||fixedPacks.includes(byId(param))||editorial?.get(param)?.questions.length))main.innerHTML=workout(param);
  else if(page==='hasil'&&h)main.innerHTML=results(h);
  else if(page==='beranda')main.innerHTML=home();
  else main.innerHTML=`<section class="panel empty"><h1>Halaman tidak ditemukan</h1>
    <p>Alamat ini sudah berubah atau belum tersedia. Progresmu tetap tersimpan.</p>
    <a href="#beranda" class="btn primary">Kembali ke Beranda</a></section>`;
  listeningPlayer.mount();
  itpView.mount(page);
  document.title=(page==='beranda'?'Belajar Bahasa Inggris':$('main h1')?.textContent||'Belajar Bahasa Inggris')+' · Rung';
  if(!keep){
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
    globalThis.rungUI?.restoreView();
  }
  if(page==='belajar'&&location.hash.split('/')[2]==='review'&&!keep){
    const prompt=$('#study-question');
    if(prompt){
      prompt.tabIndex=-1;
      prompt.focus({preventScroll:true});
      prompt.scrollIntoView({block:'center'});
    }
  }
  if(page==='peta'&&!keep&&param&&param===placementView.latest()?.target){
    const step=main.querySelector('.placement-tip')?.closest('.path-step');
    step?.querySelector('.path-title').focus({preventScroll:true});
    step?.scrollIntoView({block:'center'});
  }
  if(h&&!keep){
    const number=Number(location.hash.split('/')[2]);
    const review=main.querySelector(`.review[data-number="${number}"]`);
    if(review){
      review.open=true;
      review.querySelector('summary').focus({preventScroll:true});
      review.scrollIntoView({block:'center'});
    }
  }
}
document.addEventListener('click',e=>{
  if(e.target.closest('a.skip')){
    e.preventDefault();
    main.focus();
    main.scrollIntoView({block:'start'});
    return;
  }
  const button=e.target.closest('button');
  if(e.target===modal){
    const box=modal.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)modal.close();
  }
  if(modal.open&&e.target.closest('a'))modal.close();
  if(!button)return;
  if(button.hasAttribute('data-clear-search')){
    const search=$('main .controls input');
    search.value='';
    search.dispatchEvent(new Event('input',{bubbles:true}));
    search.focus();
    return;
  }
  if(button.hasAttribute('data-reload-catalog')){
    button.disabled=true;
    button.textContent='Memuat katalog…';
    editorial.refresh().then(()=>{
      if(!button.isConnected)return;
      render(true);
      $('[data-reload-catalog]')?.focus({preventScroll:true});
      if(!editorial.failed)toast('Katalog sudah diperbarui.');
    });
    return;
  }
  if(button.dataset.exam)return itpView.handle(button);
  if(button.matches('[data-plan-next],[data-plan-edit],[data-activity]'))return dailyPlanView.handle(button);
  if(button.dataset.suggest)return recommendationView.handle(button);
  if(button.dataset.placement)return placementView.handle(button);
  if(button.dataset.track){
    db.track=button.dataset.track;
    save();
    modal.close();
    render(true);
    $('.track-switch').focus({preventScroll:true});
    if(canSave)toast('Jalur belajar · '+currentTrack().name);
    return;
  }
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
    else {
      const focused=button===document.activeElement;
      const row=button.parentElement;
      button.outerHTML=bookmark(id);
      if(focused)row.querySelector('[data-save]')?.focus({preventScroll:true});
    }
  }
});
document.addEventListener('input',e=>{
  if(e.target.name==='exam-answer')return itpView.choose(e.target);
  if(e.target.form?.id==='placement-answer')return placementView.choose(e.target);
  if(e.target.matches('#answer input[name=option]:checked')){
    const id=route()[1], draft=draftFor(id);
    if(draft&&draft.answers.length===draft.index){
      draft.pending=Number(e.target.value);
      saveDraft(id);
      const submit=$('#answer [type=submit]');
      submit.disabled=false;
      if(id==='drill'&&globalThis.rungUI&&innerWidth<=720&&submit.getBoundingClientRect().top<innerHeight){
        submit.scrollIntoView({block:'nearest'});
      }
    }
  }
  if(e.target.type!=='search'||!e.target.closest('label.search'))return;
  if(modal.open)$('#hits').innerHTML=searchResults(e.target.value);
  else {
    const [page,cat]=route();
    if(globalThis.rungUI)rungUI.view.query=e.target.value;
    $('#listings').innerHTML=listings(page,category(cat)?cat:'',e.target.value);
  }
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id==='plan-settings')return dailyPlanView.submit(e.target);
  if(e.target.id==='placement-answer')return placementView.advance(e.target);
  if(e.target.id==='answer')respond(e.target);
  if(e.target.id==='settings'){
    const data=new FormData(e.target);
    const oldTrack=db.track;
    db.target=Number(data.get('target'));
    if(data.has('name'))db.name=data.get('name').trim();
    if(data.has('track'))db.track=data.get('track');
    save();modal.close();
    // Reopening the old lesson here would overwrite the new track's resume point.
    if(oldTrack!==db.track && route()[0]==='belajar')location.hash='beranda';
    else if(['beranda','progres','peta','tes-awal','rencana'].includes(route()[0]))render(true);
    if(canSave)toast('Perubahan tersimpan');
  }
});
function loadProgress(){
  loadLearn();
  study.reload();
  drilling.reload();
}
async function startRung(){
  if(account){
    main.innerHTML='<p role="status">Memuat progres…</p>';
    try{
      await account.init(()=>{
        loadProgress();
        if(!['akun','admin','latihan','tes-awal'].includes(route()[0])&&!modal.open&&
          !document.activeElement.matches('input,textarea,select'))render(true);
      },lessons);
      loadProgress();
    }catch{
      main.innerHTML='<section class="panel empty"><h1>Progres belum bisa dimuat</h1><p role="alert">Periksa penyimpanan browser dan koneksi, lalu coba lagi.</p><button class="btn primary">Muat ulang</button></section>';
      main.querySelector('button').onclick=()=>location.reload();
      return;
    }
  }
  window.addEventListener('hashchange',()=>{
    if($('#editor-view [data-dirty="true"]')&&!confirm('Tinggalkan suntingan yang belum disimpan?')){
      history.replaceState(null,'','#admin');
      return;
    }
    render();
  });
  window.addEventListener('storage',e=>{
    if(e.key===key&&e.newValue&&!account?.signedIn()){loadLearn();render(true)}
  });
  render();
  if(!canSave)toast('Penyimpanan tidak tersedia. Progres hanya berlaku di sesi ini.');
}
startRung();
