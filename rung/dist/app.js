const $ = s=>document.querySelector(s);
const main = $('#main');
const modal = $('#modal');
const escapeHTML = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ico = (name,size=20)=>`<svg aria-hidden="true" class="icon i-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const flame = `<svg aria-hidden="true" width="22" height="24" viewBox="0 0 24 26"><path fill="#ff812f" d="M12 1c2 6-4 8-6 11-1-1-1-3-1-4C-2 15 3 25 12 25c10 0 14-12 6-19 .3 2-.5 3-1 3C17 6 15 2 12 1Z"/><path fill="#ffcc38" d="M12 12c0 4-5 5-5 9 0 6 11 6 10-1 0-3-3-6-5-8"/></svg>`;
const fixedPacks=[...availablePacks,listening.pack];
const readingFor=id=>globalThis.rungUI?.readingPack?.(id);
const audioFor=id=>globalThis.rungUI?.audio?.().pack(id);
function byId(id){
  if(audioFor(id))return audioFor(id);
  if(id?.startsWith('read-'))return readingFor(id);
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
  if(p.slug)return 'Reading Corner';
  return tracks.find(t=>t.id===p.track)?.name || category(p.cat).name;
}
function practiceLabel(id) {
  const audio=audioFor(id);
  if(audio)return audio.pronunciation?'Pelafalan':audio.dictation?'Dikte':'Listening';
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
function markActivity(time=Date.now()){
  (db.activeDays??={})[dateKey(0,time)]=true;
}
function practiceOn(day){
  // Older accounts only stored answer totals. New drafts wait for completion.
  return db.practiceDays?.[day] ?? (db.dates[day]>0);
}
function learnedOn(day){
  return !!(db.activeDays?.[day]||practiceOn(day)||study.activity(day));
}
function streak(now=new Date()) {
  let days=0, i=learnedOn(dateKey(0,now))?0:-1;
  while(learnedOn(dateKey(i--,now)))days++;
  return days;
}
function longestStreak(now=new Date()){
  const today=dateKey(0,now);
  const keys=new Set([...Object.keys(db.activeDays||{}),...Object.keys(db.practiceDays||{}),
    ...Object.keys(db.dates),...study.activityDays()]);
  let longest=0,run=0,previous;
  for(const key of [...keys].sort()){
    if(key>today||!learnedOn(key))continue;
    const date=new Date(key+'T12:00');
    if(dateKey(0,date)!==key)continue;
    run=previous===dateKey(-1,date)?run+1:1;
    previous=key;
    longest=Math.max(longest,run);
  }
  return longest;
}
function header(page) {
  const links=[['beranda','house','Beranda'],['belajar','book-open','Belajar'],['kamus','book-a','Kamus'],['bank','notebook-pen','Bank Soal'],['progres','chart-column','Progres']];
  const active=({'tes-awal':'bank',drilling:'bank',simulasi:'bank',latihan:'bank',hasil:'progres'})[page]||page;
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
function bookRow(b) {
  const href=materialIndex.legacy('b-'+b.index);
  return `<article class="row"><span class="tile ${b.cat}">${ico('file-text',26)}</span><div class="grow">
    <div class="row-title"><a href="${href}">${b.title}</a></div>
    <div class="meta"><span>${b.format}</span><span>${b.subtitle}</span></div></div>
    ${bookmark('b-'+b.index)}<a class="btn soft" href="${href}">Buka</a></article>`;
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
function home(){return '<a class="btn primary" href="#belajar">Mulai belajar</a>'}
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
  const volumes=saved?books.filter(b=>test(b)&&canShow('b-'+b.index)).map(bookRow).join(''):'';
  const catLink=cat?`/${cat}`:'';
  let html=saved?block('Materi belajar',study.savedRows(cat,q)):'';
  if(editorial){
    const live=editorial.published.filter(test);
    if(page==='bank'){
      const resumed=Object.keys(db.drafts).map(id=>editorial.get(id)).filter(p=>p&&test(p)&&!editorial.published.some(x=>x.id===p.id));
      html+=block('Lanjutkan versi sebelumnya',resumed.map(packRow).join(''));
    }
    html+=block('Paket dari pengelola',live.filter(p=>p.questions.length&&canShow('p-'+p.id)).map(packRow).join(''));
  }
  if(page==='bank'&&(!cat||cat===listening.pack.cat)){
    if(globalThis.rungUI){
      if(!q.trim()||listening.search(q))html+=listening.banner();
    }else if(q.trim())html+=block('Latihan listening',listening.search(q));
  }
  html+=block('Paket latihan',quizzes.filter(p=>!p.adapted).map(packRow).join(''));
  html+=block('Pratinjau lokal · Adaptasi menunggu izin',quizzes.filter(p=>p.adapted).map(packRow).join(''));
  if(saved)html+=block('Dokumen tersimpan',volumes);
  if(!html&&cat&&!q.trim()&&!saved)return empty('Belum ada paket tetap','Materi dan latihan per topik tetap tersedia.',
    `<a class="btn primary" href="#belajar/${cat}">Belajar ${category(cat).name}</a>`);
  if(!html) return saved&&!cat&&!q.trim()?empty('Belum ada yang disimpan','Ketuk ikon penanda di materi atau paket latihan untuk menyimpannya di sini.','<a class="btn primary" href="#belajar">Jelajahi materi</a>'):empty('Tidak ada hasil','Coba kata kunci lain atau pilih semua kategori.',
    q.trim()?'<button class="btn soft" data-clear-search>Kosongkan pencarian</button>':'');
  if(page==='bank'&&cat&&!q) html+=`<div class="related"><h2>Pelajari ${category(cat).name}</h2><p>Baca penjelasan, contoh, dan rujukan tiap materi.</p><a class="btn soft" href="#belajar${catLink}">Lihat materi</a></div>`;
  return html;
}
function catalog(page,cat){
  const [title,body]={
    bank:['Bank Soal',`Pilih dari ${catalogPacks().length} paket latihan dengan pembahasan di setiap soal.`],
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
  if(p.slug)return `<a class="lesson-link" href="#belajar/reading/${p.slug}">${ico('book-open',17)} Buka bacaan</a>`;
  if(p.record)return `<div class="source">${ico('book-open',19)}<span>Sumber · ${escapeHTML(p.ref)} · v${p.record.revision}</span></div>`;
  if(p.mini) return `<div class="source">${ico('pen-line',19)}<strong>${p.ref} · Latihan ${packLabel(p)}</strong></div>`;
  const b=books[p.book];
  if(!b.url)return `<div class="source">${ico('book-open',19)}<span>Rujukan · ${b.title} · ${p.ref}</span></div>`;
  return `<div class="source">${ico('book-open',19)}<div><strong>${p.adapted?'Adaptasi · izin publikasi belum dikonfirmasi':'Soal RUNG · rujukan materi'}</strong><a href="${b.url}" target="_blank" rel="noopener">${b.title} · ${p.ref}</a></div></div>`
}
function contentAudio(p,showTranscript){
  const doc=p.record?.document;
  if(!doc?.audio)return '';
  return `<div class="ed-audio" data-pack="${escapeHTML(p.id)}"><audio controls preload="none" aria-label="Audio materi" src="${escapeHTML(doc.audio)}"></audio>
    ${globalThis.rungUI?`<button type="button" class="plain" data-report-kind="audio" data-report-version="${escapeHTML(String(p.record.revision))}">Laporkan audio</button>`:''}
    ${showTranscript?`<details><summary>Transkrip</summary><p>${escapeHTML(doc.transcript)}</p></details>`:''}</div>`;
}
function canReview(attempt){
  if(!Array.isArray(attempt?.order)||!attempt.order.length||typeof attempt.pack!=='string')return false;
  const reading=readingFor(attempt.pack)||audioFor(attempt.pack);
  if(reading)return attempt.order.every(key=>reading.questions.some(q=>q.id===key));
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
    <div class="columns progress"><section><div class="section-head"><h2>Riwayat latihan</h2></div>
    <div class="rows">${attempts.map(h=>`<a class="row" href="#hasil/${h.time}">
      ${tile(h.pack==='drill'?{cat:'vocab',icon:'target'}:h.pack==='daily'?{cat:'grammar',icon:'goal'}:byId(h.pack))}
      <div class="grow"><div class="row-title">${escapeHTML(titleFor(h.pack,h))}</div><div class="meta"><span>${practiceLabel(h.pack)}</span><span>${h.answers.filter((_,i)=>correct(h,i)).length}/${h.order.length} benar</span><span>${new Date(h.time).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</span></div></div>
      <strong class="score">${h.score}%</strong>${ico('chevron-right')}</a>`).join('')||empty('Belum ada latihan selesai','Selesaikan satu paket untuk melihat skor dan pembahasannya.','<a href="#bank" class="btn primary">Pilih latihan</a>')}</div>
    </section>${goalPanel()}</div>`;
}

// Keep the question order with each attempt so a daily session can resume on a later day.
function questionSet(id) {
  const reading=readingFor(id)||audioFor(id);
  if(reading)return reading.questions.map(q=>q.id);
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
  const reading=readingFor(attempt.pack)||audioFor(attempt.pack);
  if(reading)return [reading,reading.questions.find(q=>q.id===attempt.order[i])];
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
function readingFlag(q){
  const active=!!db.reading?.[q.reading]?.flags?.[q.id];
  return `<button class="btn soft read-flag" data-reading-flag="${q.id}" data-slug="${q.reading}" aria-pressed="${active}">
    ${ico('flag',16)} <span>${active?'Ditandai':'Tandai'}</span></button>`;
}
function readingEvidence(q){
  return `<blockquote class="read-evidence"><span lang="en">“${escapeHTML(q.evidence)}”</span>
    <a href="#belajar/reading/${q.reading}/${q.paragraph}">Buka paragraf ${q.paragraph} ↗</a></blockquote>`;
}
function questionLesson(q){
  if(q.reading)return readingEvidence(q)+readingFlag(q);
  const lesson=lessons.find(l=>l.id===q.lesson);
  return `<a href="#belajar/${lesson.id}">Pelajari ${lesson.title}</a>`;
}
function practiceSource(p,q,targeted,checked){
  if(q.reading)return checked?'':sourceLine(p);
  if(p.audioKey||p.id===listening.id)return '';
  if(p.record&&checked)return sourceLine(p);
  if(!checked)return `<a class="lesson-link" href="${p.record?materialIndex.legacy(p.id):'#belajar/'+q.lesson}">${ico('book-open',17)} Pelajari materi</a>`;
  if(!targeted)return sourceLine(p);
  return `<div class="source">${ico('book-open',18)}<div>${questionLesson(q)}<small>${q.source}</small></div></div>`;
}
const correct=(attempt,i)=>at(attempt,i)[1].answer===attempt.answers[i];
function practiceStore(id){
  if(id===listening.id||audioFor(id))return study.listening;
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
function workout(id,training){
  const drill=id==='drill', check=lessonChecks.get(id), retry=id===mistakeBook.id;
  const focus=recommendations.get(id);
  const targeted=drill||check||retry||focus||id===listening.id||audioFor(id);
  if(!draftFor(id)) {
    if(globalThis.rungUI&&!training)return rungUI.training.intro(id);
    const drafts=practiceStore(id).drafts;
    if(editorial?.get(id)){
      (db.contentVersions??={})[id]=editorial.get(id).record;
      editorial.restore(db.contentVersions);
    }
    drafts[id]={pack:id,order:check?lessonChecks.pick(check.lesson):questionSet(id),answers:[],index:0,started:Date.now()};
    if(training)rungUI.training.configure(drafts[id],training);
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
  const audio=p.audioKey||p.id===listening.id;
  const lesson=audio?listening.topic:lessons.find(l=>l.id===q.lesson);
  const heading=focus?'Latihan fokus · '+lesson.title:retry?'Latihan ulang · '+lesson.topic:
    (p.pronunciation?'Pelafalan':audio?'Listening':check?'Cek penguasaan':drill?'Drilling':packLabel(p))+' · '+p.level;
  const exitUrl=p.pronunciation?'#bank/pelafalan':p.audioKey?'#bank/listening':q.reading?'#bank/reading':retry?'#progres':drill?(globalThis.rungUI?'#bank/drill':'#drilling'):
    (check||id==='daily')?'#bank/drill':(focus||audio)?'#bank/paket':'#bank/'+p.cat;
  const title=focus?(a.focus||'Perbaiki jawabanmu'):retry?lesson.title:drill?p.title:titleFor(id,a);
  const chosen=a.answers[i];
  const test=a.training==='test';
  const checked=!test&&chosen!==undefined;
  const selected=checked?chosen:a.pending;
  const ok=correct(a,i);
  const text=p.passage?`<details class="panel passage" open><summary>${ico('book-open-text')} Teks bacaan ${ico('chevron-down',18)}</summary><div lang="en">${p.passage.map((s,j)=>`<p>${q.reading?`<b>${j+1}.</b> `+escapeHTML(s):s}</p>`).join('')}</div></details>`:'';
  return `<div class="session ${audio?'listening-session':text?'reading':'narrow'}">
    <div class="session-title"><div><span class="purple">${heading}${a.training?' · '+rungUI.training.modeLabel(a):''}</span>${test?'<strong class="exam-timer" role="timer" aria-label="Sisa waktu" data-countdown></strong>':''}<h1>${escapeHTML(title)}</h1></div>
      <a class="btn soft" href="${exitUrl}">Simpan & keluar</a></div>
    <div class="meter"><span style="width:${a.answers.length*100/a.order.length}%"></span></div>
    <div class="work">${audio?listening.player(a):text}<article class="panel question">
      <div class="section-head"><strong>Soal ${i+1} dari ${a.order.length}${q.reading?' · '+q.type:''}</strong>${q.reading?readingFlag(q):targeted?ico('target'):bookmark('p-'+p.id)}</div>
      ${globalThis.rungUI?`<button type="button" class="plain" data-report-kind="question" data-report-version="${escapeHTML(String(p.record?.revision??''))}">Laporkan soal</button>`:''}
      ${contentAudio(p,checked)}
      ${q.topic==='proof'?'<p class="drill-hint">Pilih True jika pernyataan sesuai bacaan, False jika bertentangan, atau Not Given jika informasinya tidak cukup.</p>':''}
      <form id="answer" data-question="${q.id}">${p.dictation?rungUI.dictationForm(a,q,checked):`<fieldset ${checked?'disabled':''}><legend lang="${p.pronunciation?'id':'en'}">${questionText(q)}</legend>
        ${q.options.map((v,n)=>{
          const state=checked?(n===q.answer?'right':n===chosen?'wrong':''):'';
          return `<label class="answer ${state}"><input type="radio" name="option" value="${n}" ${test?'':'required'} ${selected===n?'checked':''}><b>${'ABCD'[n]}</b><span lang="en">${escapeHTML(v)}</span>${state?ico(state==='right'?'circle-check':'circle-x'):''}</label>`
        }).join('')}
      </fieldset>
      ${checked?`<div class="feedback ${ok?'right':'wrong'}" role="status"><strong>${ok?'Jawabanmu benar!':'Jawaban yang tepat adalah '+ 'ABCD'[q.answer]+'.'}</strong><p>${escapeHTML(q.why)}</p>${q.reading?readingEvidence(q):audio?listening.evidence(q,p.id):''}</div>`:''}`}
      <div class="question-actions">
        ${p.dictation&&!checked?`<button class="btn primary" type="submit">${!test?'Cek dikte':i+1===a.order.length?'Selesaikan tes':'Berikutnya'}</button>`:
          a.training==='learn'&&!checked?'<small>Pilih jawaban untuk melihat pembahasan.</small>':
          `<button type="submit" class="btn primary" ${!test&&selected===undefined?'disabled':''}>${test?(i+1===a.order.length?'Selesaikan tes':selected===undefined?'Lewati soal':'Berikutnya'):checked?(i+1===a.order.length?'Lihat hasil':'Soal berikutnya'):'Cek jawaban'}</button>`}
      </div></form>
      ${test?'':practiceSource(p,q,targeted,checked)}
    </article></div></div>`;
}
function recordAnswer(a,n){
    const id=a.pack;
    delete a.pending;
    a.answers.push(n);
    if(n===-1)return;
    const day=dateKey();
    // Stable per-attempt counters allow two devices to contribute on the same day.
    a.started??=Date.now();
    const counts=(db.answerCounts??={})[day]??={};
    const attemptId=id+'/'+a.started;
    counts[attemptId]=(counts[attemptId]||0)+1;
    if(!db.dates[day])(db.practiceDays??={})[day]??=false;
    db.dates[day]=(db.dates[day]||0)+1;
}
function respond(form){
  const id=route()[1],a=draftFor(id);
  if(!a||!form.isConnected)return;
  if(globalThis.rungUI?.training.expired(a))return rungUI.training.timeout(a);
  const i=a.index;
  if(a.answers.length===i){
    const writing=form.elements.dictation;
    const n=writing?saveWriting(a,writing.value):new FormData(form).get('option');
    if(writing&&n===-1&&a.training!=='test')return toast('Tulis jawabanmu dulu.');
    if(n===null&&a.training!=='test')return;
    recordAnswer(a,n===null?-1:Number(n));
    if(a.training==='test'){
      if(i+1===a.order.length)return completePractice(a);
      a.index++;
      saveDraft(id);
      if(practiceStore(id)!==db||id==='drill')save();
      return render();
    }
    saveDraft(id);
    if(practiceStore(id)!==db||id==='drill')save();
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
  } else completePractice(a);
}
function completePractice(a,show=true){
    const id=a.pack,drill=id==='drill';
    if(draftFor(id)!==a)return;
    const count=a.answers.filter((_,n)=>correct(a,n)).length;
    const result={...a,kind:'practice',score:Math.round(100*count/a.order.length),time:a.timedOut?a.end:Date.now()};
    const observations=a.order.flatMap((_,i)=>{
      if(!(a.answers[i]>=0))return [];
      const [pack,q]=at(a,i)||[];
      if(!q)return [];
      const track=q.track||pack?.track||a.track;
      return [{kind:'attempt',event_key:String(a.started||result.time),content:q.id,
        topic:q.lesson||pack?.lesson||'',track:['itp','ibt','ielts'].includes(track)?track:'general',wrong:!correct(a,i)}];
    });
    if(observations.length)account?.trackUsage(observations);
    if(a.answers.some(n=>n>=0))(db.practiceDays??={})[dateKey(0,result.time)]=true;
    if(drill||practiceStore(id)!==db)save();
    if(drill)drilling.finish(result);
    else {
      const store=practiceStore(id);
      store.history.unshift(result);
      delete store.drafts[id];
      saveDraft(id);
    }
    if(show)location.replace('#hasil/'+result.time);
}
function courseResult(check,course,retry) {
  const current=course.steps.find(step=>step.id===check.lesson);
  const {target,action,to}=course;
  const next=current.mastered&&target;
  const summary=current.mastered
    ? (next?'Dikuasai. '+action+' · '+target.lesson.title:'Semua bab sudah dikuasai.')
    : 'Pelajari lagi '+current.lesson.title+'. Coba latihan dengan petunjuk sebelum mengulang cek.';
  const path=next?to:current.mastered?'belajar':'belajar/'+current.id;
  const label=next?action:current.mastered?'Semua materi':'Baca materi';
  return `<div class="course-result"><strong>${current.right} dari ${current.count} soal berbeda terakhir benar</strong>
    <p>${summary}</p><a class="btn primary" href="#${path}">${label} ${ico('chevron-right',17)}</a>
    ${retry}<a class="btn soft" href="#${curriculum.mapUrl(current)}">Peta belajar</a></div>`;
}
function results(a) {
  const count=a.answers.filter((_,n)=>correct(a,n)).length;
  const plan=study.journey(), check=lessonChecks.get(a.pack);
  const course=check&&globalThis.rungUI&&study.coursePlan(plan.results);
  const advance=check&&plan.results.get(check.lesson).mastered&&!plan.done;
  const record=editorial?.get(a.pack)?.record;
  const retry=record&&!activeVersion(a.pack)?'<a class="btn primary" href="#bank">Pilih latihan terbaru</a>':
    `<a class="btn ${course||advance?'soft':'primary'}" href="#latihan/${a.pack}">${ico('rotate-ccw',17)} ${draftFor(a.pack)?'Lanjut':'Ulangi'} latihan</a>`;
  const actions=a.pack===mistakeBook.id||recommendations.get(a.pack)
    ? '<a class="btn primary" href="#progres">Lihat progres</a>'
    :course?courseResult(check,course,retry)
    :check
    ? (advance?`<a class="btn primary" href="#${plan.targetUrl}">Lanjut belajar ${ico('chevron-right',17)}</a>`+retry
      :retry+`<a class="btn soft" href="#belajar/${check.lesson}">Baca materi</a>`)
    :(a.pack==='drill'?`<a class="btn primary" href="${globalThis.rungUI?'#bank/drill':'#drilling'}">Pilih latihan berikutnya</a>`:retry)+'<a class="btn soft" href="#progres">Lihat progres</a>';
  return `<div class="narrow results"><section class="panel finish">
    <div class="ring" style="--pct:${a.score}%"><b>${a.score}%</b></div>
    <h1>${count===a.answers.length?'Sempurna!':'Latihan selesai!'}</h1>
    <p>${a.training?rungUI.training.modeLabel(a)+' · ':''}${a.timedOut?'Waktu habis · ':''}${audioFor(a.pack)?.pronunciation?'':practiceLabel(a.pack)+' · '}${escapeHTML(titleFor(a.pack,a))}${record?' · v'+record.revision:''}</p>
    <p>${count} dari ${a.answers.length} jawaban benar</p>
    ${audioFor(a.pack)?.pronunciation?'<p>Persentase ini hanya mengukur jawaban identifikasi bunyi. Tidak ada skor pelafalan resmi.</p>':''}
    <div class="ctas">${globalThis.rungUI&&count<a.answers.length&&(!record||activeVersion(a.pack))?'<button class="btn soft" data-repeat-errors>Ulangi yang salah atau kosong · '+(a.answers.length-count)+'</button>':''}${actions}</div>
  </section>
  ${a.pack==='drill'?'':'<div class="study-actions"><a class="btn soft" href="#bank">Bank Soal</a></div>'}
  <h2>Pembahasan</h2>
  ${audioFor(a.pack)&&!audioFor(a.pack).pronunciation||a.order.some((_,i)=>at(a,i)[0].id===listening.id)?listening.player(a):''}
  ${a.answers.map((selected,i)=>{
    const [p,q]=at(a,i);
    const good=correct(a,i);
    if(p.dictation)return `<details class="panel review" open><summary>${ico(good?'circle-check':'circle-x')}<span>${i+1}. ${good?'Dikte tepat':selected===-1?'Dikte kosong':'Periksa dikte'}</span>${ico('chevron-down',17)}</summary>
      ${rungUI.comparison(a.writes?.[q.id],q)}${listening.evidence(q,a.pack)}</details>`;
    return `<details class="panel review" data-number="${i+1}" ${globalThis.rungUI||!good?'open':''}><summary>${ico(good?'circle-check':'circle-x')}<span>${i+1}. ${questionText(q)}</span>${ico('chevron-down',17)}</summary>
      ${p.passage?`<details class="reading-evidence"><summary>Teks bacaan</summary>${p.passage.map(t=>`<p lang="en">${t}</p>`).join('')}</details>`:''}
      ${contentAudio(p,true)}
      <p class="review-answer ${good?'correct':'incorrect'}">${good?'Jawaban benar':selected===-1?'Tidak dijawab ·':'Jawabanmu salah ·'} <strong>${selected===-1?'Kosong':escapeHTML(q.options[selected])}</strong>${good?' · Pilihanmu tepat.':''}</p>
      ${good?'':`<p>Jawaban benar <strong>${escapeHTML(q.options[q.answer])}</strong></p>`}
      <p class="review-reason">${escapeHTML(q.why)}</p>${p.audioKey||p.id===listening.id?listening.evidence(q,p.id,true):questionLesson(q)}</details>`
  }).join('')}</div>`;
}
function searchResults(q) {
  const found=availablePacks.filter(p=>matches([p.title,p.intro,packLabel(p),p.ref].join(' '),q));
  return study.search(q)+listening.search(q)+found.map(p=>`<a class="hit" href="#latihan/${p.id}">${tile(p)}<div class="grow"><strong>${p.title}</strong><p>Bank Soal · ${category(p.cat).name}</p></div>Latihan</a>`).join('')||'<p class="nothing">Tidak ada hasil. Coba kata kunci lain.</p>';
}
function openModal(type) {
  modal.classList.remove('profile-dialog','global-search','report-dialog');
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
      <label>Target soal per hari<input type="number" min="1" max="200" step="1" required name="target" value="${db.target}"></label>
      <p>${account?.signedIn()?'Nama, target, dan progres mengikuti akunmu.':'Sebagai tamu, progres tersimpan di browser ini.'}</p>
      ${goal?'':'<a class="data-link" href="#data">Cara RUNG menyimpan data</a>'}
      ${!goal&&globalThis.rungUI?'<a class="btn soft" href="#tersimpan">Materi dan latihan tersimpan</a>':''}
      <button class="btn primary">Simpan</button>
      ${goal?'':`<a class="btn soft" href="#akun">${ico('user-round',18)} ${account&&!account.signedIn()?'Masuk atau daftar':'Akun dan sinkronisasi'}</a>`}
    </form>`;
  }
  modal.innerHTML=`<div class="section-head"><h2 id="modal-title">${title}</h2><button class="plain" aria-label="Tutup" data-action="close">${ico('x')}</button></div>${content}`;
  modal.showModal();
  modal.querySelector('input, [data-track][aria-pressed="true"]').focus();
}
function dataInfo(){
  return `<article class="narrow panel lesson data-info">
    <h1>Penyimpanan data</h1>
    <h2>Di browser ini</h2>
    <p>RUNG menyimpan nama panggilan, target, catatan, kosakata, jawaban, evaluasi, sesi yang belum selesai dan riwayat. Menghapus data situs atau menutup sesi privat dapat menghilangkan perubahan yang belum tersinkron.</p>
    <h2>Di akunmu</h2>
      <p>Email digunakan untuk masuk melalui Supabase. Progres akun disalin ke perangkat ini dan disinkronkan ke server. Riwayat latihan pengelola menyertakan versi soal yang dikerjakan.</p>
      <p>Jika ada progres tamu dari versi lama, gabungkan hanya jika itu milikmu. Di perangkat bersama, tunggu status Tersinkron di akun sebelum keluar. Keluar tidak menghapus data di server.</p>
      <a class="btn soft" href="${globalThis.rungUI?'#pengaturan/privasi':'#akun'}">Akun dan sinkronisasi</a>
    <a class="btn primary" href="#progres">Lihat progres</a>
  </article>`;
}
function route(){
  const [page,param]=location.hash.slice(1).split('/');
  return [page||'beranda',param||''];
}
function render(keep=false,training){
  // A second storage event can arrive between clearing this account and reloading.
  if(!main.isConnected)return;
  // Authorize every hash transition before resolving any route or restoring drafts.
  if(!account?.signedIn()){
    if(globalThis.rungUI&&/^#pengaturan(?:\/audio)?$/.test(location.hash)){
      account?.unmount();
      rungUI.header([],null);
      rungUI.show('pengaturan',location.hash.split('/')[1]||'','');
      document.title='Pengaturan · Rung';
      return;
    }
    if(location.hash!=='#akun')history.replaceState(null,'',location.pathname+'#akun');
    if(modal.open)modal.close();
    if(!account){
      main.innerHTML='<section class="panel empty"><h1>Masuk ke RUNG</h1><p role="alert">Layanan akun belum dikonfigurasi.</p></section>';
      return;
    }
    if($('#account-view'))return;
    globalThis.rungUI?.show('akun','','');
    globalThis.rungUI?.header([],null);
    main.className='wrap classic';
    main.innerHTML='<section class="account-page"><h1>Akun dan sinkronisasi</h1><div id="account-view"></div></section>';
    account.mount($('#account-view'));
    document.title='Masuk · Rung';
    return;
  }
  const [section,detail]=route();
  const anchor=location.hash.split('/')[2];
  if(section==='materi'||section==='baca')
    history.replaceState(history.state,'',materialIndex.legacy(detail,anchor));
  if(section==='belajar'&&anchor?.startsWith('ed_')){
    const latest=materialIndex.legacy(anchor);
    if(latest!=='#belajar'&&latest!==location.hash)history.replaceState(history.state,'',latest);
  }
  const replaced={review:detail==='kata'?'kamus':'progres',peta:globalThis.rungUI?'belajar/peta':'belajar',rencana:'beranda',kesalahan:'progres'};
  if(globalThis.rungUI&&(section==='drilling'||(section==='latihan'&&detail==='drill'&&!drilling.draft)))
    history.replaceState(null,'','#bank/drill');
  if(Object.hasOwn(replaced,section))history.replaceState(null,'','#'+replaced[section]);
  if(section==='belajar'&&location.hash.split('/')[2]==='hafal')
    history.replaceState(null,'','#bank/hafalan/'+detail);
  itpView.advance();
  globalThis.rungUI?.training.closeExpired();
  account?.unmount();
  if(modal.open)modal.close();
  const [page,param]=route();
  const reading=page==='belajar'&&param==='reading'&&globalThis.rungUI?.readingBySlug(anchor);
  const audio=page==='belajar'&&param==='listening'&&globalThis.rungUI?.audio().byKey(anchor);
  const managed=(page==='baca'||page==='belajar'&&anchor?.startsWith('ed_'))&&
    editorial?.published.find(p=>p.id===(page==='baca'?param:anchor));
  const material=managed||(page==='belajar'&&lessons.find(l=>l.id===param))||
    (reading&&{id:'read-'+reading.slug,lesson:'reading'})||
    (audio&&{id:audio.id,lesson:'listening'});
  if(material&&account?.signedIn()){
    const content=material.id,track=material.track||currentTrack().id;
    account.trackUsage([{kind:'lesson',event_key:new Date().toISOString().slice(0,10),
      content,topic:material.lesson||content,track,wrong:false}]);
  }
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
    }else if(param==='due')target='kamus';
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
    history.replaceState(null,'','#progres');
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
  if(globalThis.rungUI?.show(page,param,cat)){} // React owns this screen.
  else if(page==='data')main.innerHTML=dataInfo();
  else if(page==='admin'){
    const intro=pageHead('Kelola konten','Siapkan materi dan soal, periksa jawaban, lalu terbitkan ke katalog pelajar.');
    main.innerHTML=editorial?.editor?intro+'<div id="editor-view"></div>':
      empty('Akses pengelola diperlukan',account?'Masuk dengan akun pengelola untuk menyunting konten.':'Pengelolaan konten tersedia di RUNG versi akun.',
        account?'<a class="btn primary" href="#akun">Buka akun</a>':'<a class="btn primary" href="#bank">Bank Soal</a>');
    if(editorial?.editor)account.edit($('#editor-view'),lessons,location.hash.split('/')[2]);
  }
  else if(page==='akun'||page==='pengaturan'){
    const settings=page==='pengaturan';
    main.innerHTML=`<section class="account-page${settings?' settings-page':''}">
      ${settings?'<div class="heading"><h1>Pengaturan</h1></div>':'<h1>Akun dan sinkronisasi</h1>'}
      <div id="account-view"></div>
      <a class="data-link" href="#data">Cara RUNG menyimpan data</a></section>`;
    if(account)account.mount($('#account-view'),page==='pengaturan'?param:'');
  }
  else if(['belajar','kamus'].includes(page))main.innerHTML=study.page(page,param);
  else if(page==='bank'&&param==='hafalan')main.innerHTML=study.page('belajar',location.hash.split('/')[2]);
  else if(page==='tes-awal')main.innerHTML=placementView.page(param);
  else if(page==='simulasi')main.innerHTML=itpView.page(param);
  else if(page==='drilling'||(page==='latihan'&&param==='drill'&&!drilling.draft)){
    main.innerHTML=drilling.page();
    drilling.setup(param);
  }
  else if(['bank','tersimpan'].includes(page))main.innerHTML=catalog(page,cat);
  else if(page==='latihan'&&param.startsWith('ed_')&&!activeVersion(param)){
    main.innerHTML=empty('Versi ini tidak lagi tersedia','Kamu tetap bisa membaca pembahasan latihan yang sudah selesai di Progres.',
      '<a class="btn primary" href="#bank">Lihat Bank Soal</a>');
  }
  else if(page==='progres'){
    const attempts=allAttempts();
    main.innerHTML=progress(attempts);
    dashboardView.mount(attempts);
  }
  else if(page==='latihan'&&(param==='daily'||param==='drill'||param===mistakeBook.id||recommendations.get(param)||lessonChecks.get(param)||readingFor(param)||audioFor(param)||fixedPacks.includes(byId(param))||editorial?.get(param)?.questions.length))main.innerHTML=workout(param,training);
  else if(page==='hasil'&&h)main.innerHTML=results(h);
  else if(page==='beranda')main.innerHTML=home();
  else main.innerHTML=`<section class="panel empty"><h1>Halaman tidak ditemukan</h1>
    <p>Alamat ini sudah berubah atau belum tersedia. Progresmu tetap tersimpan.</p>
    <a href="#beranda" class="btn primary">Kembali ke Beranda</a></section>`;
  listeningPlayer.mount();
  itpView.mount(page);
  globalThis.rungUI?.training.mount(page,param);
  document.title=(page==='beranda'?'Belajar Bahasa Inggris':$('main h1')?.textContent||'Belajar Bahasa Inggris')+' · Rung';
  if(!keep){
    main.focus({preventScroll:true});
    window.scrollTo(0,0);
    globalThis.rungUI?.restoreView();
    if(page==='belajar')materialIndex.reveal(location.hash.split('/')[2]);
    if(page==='bank'&&param==='drill')globalThis.rungUI?.focusDrillTopic();
    if(page==='kamus'&&param==='mine')globalThis.rungUI?.focusPersonalWord();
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
  if(button.dataset.reportKind)return globalThis.rungUI?.report(button);
  if(button.dataset.readingFlag){
    const p=globalThis.rungUI?.readingBySlug(button.dataset.slug);
    const q=p?.questions.find(item=>item.id===button.dataset.readingFlag);
    if(!q)return;
    const record=((db.reading??={})[p.slug]??={});
    const flags=record.flags??={};
    const active=flags[q.id]=!flags[q.id];
    button.setAttribute('aria-pressed',String(active));
    button.querySelector('span').textContent=active?'Ditandai':'Tandai';
    save();
    return;
  }
  if(button.dataset.training)return render(false,button.dataset.training);
  if(button.hasAttribute('data-repeat-errors')){
    const a=allAttempts().find(a=>String(a.time)===route()[1]);
    if(a)rungUI.training.repeat(a);
    return;
  }
  if(button.hasAttribute('data-clear-search')){
    const search=$('main .controls input');
    search.value='';
    search.dispatchEvent(new Event('input',{bubbles:true}));
    search.focus();
    return;
  }
  if(button.hasAttribute('data-reload-catalog')){
    button.setAttribute('aria-busy','true');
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
  else if(action==='profile'&&globalThis.rungUI)rungUI.profile(button);
  else if(action==='search'&&globalThis.rungUI)rungUI.search();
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
function saveWriting(a,value){
  const q=at(a,a.index)[1];
  (a.writes??={})[q.id]=value.slice(0,420);
  return rungUI.dictationScore(a.writes[q.id],q);
}
document.addEventListener('input',e=>{
  if(e.target.matches('#answer textarea[name=dictation]')){
    const a=draftFor(route()[1]);
    if(!a||a.answers.length!==a.index)return;
    if(rungUI.training.expired(a))return rungUI.training.timeout(a);
    a.pending=saveWriting(a,e.target.value);
    return saveDraft(a.pack);
  }
  if(e.target.name==='exam-answer')return itpView.choose(e.target);
  if(e.target.form?.id==='placement-answer')return placementView.choose(e.target);
  if(e.target.matches('#answer input[name=option]:checked')){
    const id=route()[1], draft=draftFor(id);
    if(draft&&draft.answers.length===draft.index){
      if(globalThis.rungUI?.training.expired(draft))return rungUI.training.timeout(draft);
      if(draft.training==='learn')return respond(e.target.form);
      draft.pending=Number(e.target.value);
      saveDraft(id);
      const submit=$('#answer [type=submit]');
      submit.disabled=false;
      if(draft.training==='test'&&draft.index<draft.order.length-1)submit.textContent='Berikutnya';
      if(id==='drill'&&globalThis.rungUI&&innerWidth<=720&&submit.getBoundingClientRect().top<innerHeight){
        submit.scrollIntoView({block:'nearest'});
      }
    }
  }
  if(e.target.type!=='search'||!e.target.closest('label.search'))return;
  if(modal.open){
    const hits=$('#hits');
    if(hits)hits.innerHTML=searchResults(e.target.value);
  }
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
  globalThis.rungUI?.applyPreferences();
  study.reload();
  drilling.reload();
}
async function startRung(){
  globalThis.rungUI?.applyPreferences();
  if(account){
    main.innerHTML='<p class="loading-placeholder" role="status">Memuat progres…</p>';
    try{
      await account.init(()=>{
        loadProgress();
        if(route()[0]==='beranda'&&globalThis.rungUI?.refreshStudy('beranda')){
          header('beranda');
          return;
        }
        if(!['akun','pengaturan','admin','latihan','tes-awal'].includes(route()[0])&&!/^#bank\/(menulis|berbicara|tryout)\//.test(location.hash)&&!modal.open&&
          !document.activeElement.matches('input,textarea,select'))render(true);
      },lessons);
      if(account.signedIn())loadProgress();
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
    if(!account?.signedIn()&&location.hash!=='#akun')render();
  });
  window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
  render();
  if(!canSave)toast('Penyimpanan tidak tersedia. Progres hanya berlaku di sesi ini.');
}
startRung();
