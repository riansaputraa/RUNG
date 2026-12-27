const $=selector=>document.querySelector(selector);
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const asset='../../rung/dist/assets/';
const title=id=>lessons.find(item=>item.id===id)?.title;
const action=(name,icon,label,cls='round')=>`<button class="${cls}" data-action="${name}" title="${label}" aria-label="${label}">${ico(icon)}</button>`;
const badge=(icon,tone='')=>`<span class="badge ${tone}">${ico(icon,22)}</span>`;
const link=(route,label,cls='cta')=>`<a class="${cls}" href="#${route}">${label}${ico('arrow',18)}</a>`;
const banner=(text,side='')=>`<div class="heading"><h1>${text}</h1>${side}</div>`;
const subhead=(text,side='')=>`<div class="row"><h2>${text}</h2>${side}</div>`;
const getPage=()=>location.hash.slice(1).split('/');
const isNight=()=>document.documentElement.dataset.theme==='dark';
function header(active){
  return `<a class="logo" href="#beranda"><img width="37" height="37" src="${asset}rung.svg" alt="">Rung</a>
  <nav aria-label="Menu utama">${menu.map(([path,name,icon])=>`<a href="#${path}" ${active===path?'aria-current="page"':''}>${ico(icon,18)}${name}</a>`).join('')}</nav>
  <div class="tools">${action('search','search','Cari materi atau kata')}${action('theme',isNight()?'sun':'moon',isNight()?'Mode terang':'Mode gelap')}
    <a class="streak" href="#progres" aria-label="4 hari berturut-turut"><svg viewBox="0 0 24 26" width="21" height="23" aria-hidden="true"><path fill="#ff7634" d="M12 0Q14 7 6 12L5 7C-6 22 12 32 20 21Q26 14 18 5L17 11Q17 4 12 0Z"/><path fill="#ffcf45" d="M12 12C12 16 6 16 8 22Q12 28 16 22Q18 17 12 12Z"/></svg><span>4 hari</span></a>
    <button aria-label="Profil belajar" data-action="profile"><img width="38" height="38" src="${asset}profile.svg" alt=""></button>
  </div>`;
}

function goal(){
  const {minutes,target}=state, rest=Math.max(0,target-minutes);
  const days=['Sel','Rab','Kam','Jum','Sab','Min','Sen'];
  const flags=[1,0,0,1,1,1,!rest];
  return `<section class="glass goal">
    ${subhead('Target hari ini',action('target','pencil','Ubah target','plain'))}
    <div class="row meter">
      <div class="dial"><svg viewBox="0 0 112 112" aria-hidden="true"><defs><linearGradient id="arc" x2=".95" y2="1"><stop stop-color="#9986ff"/><stop offset="1" stop-color="#5732e1"/></linearGradient></defs>
        <circle cx="56" cy="56" r="47"/><circle cx="56" cy="56" r="47" stroke="url(#arc)" pathLength="100" stroke-dasharray="${Math.min(100,minutes/target*100)} 100" transform="rotate(-90 56 56)"/></svg>
        <div><b>${minutes}</b> / ${target}<small>menit</small></div></div>
      <div><strong>${rest?rest+' menit lagi':'Target tercapai!'}</strong><p>${rest?'untuk mencapai targetmu.':'Kamu konsisten hari ini.'}</p>
      ${link('progres','Lihat progres','text-link')}</div>
    </div>
    <div class="week">${days.map((d,i)=>`<div class="${i===6?'today':''}"><small>${d}</small><span class="${flags[i]?'checked':''}" aria-label="${flags[i]?'Target tercapai':'Belum tercapai'}">${flags[i]?ico('check',16):22+i}</span></div>`).join('')}</div>
  </section>`;
}
function listLink(route,icon,tone,label,sub,right=''){
  return `<a class="item" href="#${route}">${badge(icon,tone)}<span class="grow"><strong>${label}</strong><small>${sub}</small></span>${right}${ico('chevron-right',18)}</a>`;
}
function word(id,compact=false){
  const w=dictionary[id];
  const saved=state.saved.has(id);
  return `<article class="${compact?'glass daily':'read word'}">
    ${compact?subhead(ico('sparkle')+' Kata hari ini',action('save-'+id,saved?'bookmark-check':'bookmark',saved?'Hapus dari Kata saya':'Simpan ke Kata saya','plain')):''}
    <div class="word-top"><h2 lang="en">${w.en}</h2>${action('hear-'+id,'volume','Dengarkan '+w.en)}${compact?'':action('save-'+id,saved?'bookmark-check':'bookmark',saved?'Hapus dari Kata saya':'Simpan ke Kata saya','plain')}</div>
    <div class="meta"><span class="tag">${w.type}</span>${w.ipa?'/'+w.ipa+'/':''}</div>
    <h3>${w.id}</h3>
    ${w.forms?`<div class="forms">${w.forms.map((v,i)=>`<a href="#kamus/cari/${encodeURIComponent(v)}"><small>${['V1','V2','V3','V-ing'][i]}</small>${v}</a>`).join('')}</div>`:''}
    ${w.example?`<blockquote><span lang="en">“${w.example}”</span>${compact?'':`<small>${w.meaning}</small>`}</blockquote>`:''}
    ${compact?link('kamus/cari/'+w.en,'Buka di Kamus','text-link'):w.chapter?link('kamus/bab/'+w.chapter,'Lihat bab '+w.chapter,'text-link'):''}
  </article>`;
}
function topics(){
  return `<div class="topics">${categories.map(({id,name},i)=>`<a class="glass topic ${id}" href="#belajar/kategori/${i}">
    <div><strong>${name}</strong><small>${lessons.filter(l=>l.topic===name).length} materi</small></div><i aria-hidden="true"></i></a>`).join('')}</div>`;
}
function home(){
  const current=lessons.find(l=>l.id===state.active);
  return `${banner('Selamat pagi, Rian!',`<span class="date">${ico('calendar-days',18)} Senin, 28 Desember 2026</span>`)}
    <div class="columns">
      <section class="glass hero ${current.title.length>22?'long':''}">
        <div class="scene"></div><div class="copy"><span class="eyebrow">${ico('book-open',17)} ${current.topic} <b>·</b> Langkah ${lessons.indexOf(current)+1} dari 13</span>
        <h2>${current.title}</h2><p>${current.summary}</p>
        ${link('belajar/'+current.id,'Lanjut belajar')}</div>
      </section>
      ${goal()}
      <section class="glass tasks">
        ${subhead('Rencana hari ini',link('belajar','Semua materi','text-link'))}
        ${listLink('belajar/'+current.id,'book-open-text','',current.title,'Baca materi · '+current.topic,'<small>5 menit</small>')}
        ${listLink('review','history','green','Review kosakata',state.saved.size+' kata tersimpan','<small>3 menit</small>')}
        ${listLink('bank/phrase','notebook-pen','orange','Latihan Noun phrases','Cek penguasaan · 5 soal','<small>7 menit</small>')}
      </section>
      ${word(0,true)}
    </div>
    <section class="explore">${subhead('Jelajahi materi')}${topics()}</section>`;
}

function study(id,category){
  const lesson=lessons.find(l=>l.id===id);
  if(lesson)return article(lesson);
  if(id==='kategori'&&categories[category])state.category=+category;
  const cat=categories[state.category];
  return `${banner('Belajar',`<button class="small-btn" data-action="search">${ico('search',17)} Cari materi</button>`)}
    ${topics()}
    <div class="columns study">
      <section class="glass list">
        ${subhead(cat.name,`<small>${lessons.filter(l=>l.topic===cat.name).length} materi</small>`)}
        ${lessons.filter(l=>l.topic===cat.name).map((l,i)=>{
          const done=state.done.has(l.id),selected=l.id===state.active;
          return `<a class="item ${selected?'selected':''}" href="#belajar/${l.id}">
            <span class="number ${done?'checked':''}">${done?ico('check',19):i+1}</span><span class="grow"><strong>${l.title}</strong><small>${l.summary}</small></span>
            ${selected?'<span class="tag">Lanjutkan</span>':done?'<span class="tag green">Dibaca</span>':''}${ico('chevron-right',18)}</a>`;
        }).join('')}
      </section>
      <aside><section class="glass mini"><div class="scene"></div><div>${subhead('Belajar umum')}<p>${state.done.size} dari 13 materi dibaca</p>
        <progress value="${state.done.size}" max="13"></progress>${link('belajar/'+state.active,'Lanjut belajar')}</div></section>
        <section class="glass list">${subhead('Latihan terkait')}
          ${listLink('bank','notebook-pen','orange','Bank Soal','Latihan Grammar')}
          ${listLink('kamus/bab','book-a','green','Kamus per tema','200 bab kosakata')}
        </section></aside>
    </div>`;
}
function article(l){
  const i=lessons.indexOf(l),cat=categories.findIndex(c=>c.name===l.topic);
  return `<div class="trail"><a class="text-link" href="#belajar/kategori/${cat}">${ico('back',18)} ${l.topic}</a></div>
    <article class="read article"><h1>${l.title}</h1>
      ${l.id==='sentence'?sentenceLesson(l):`<p>${l.intro}</p><div class="s-highlight">${l.rule}</div>
      ${l.examples.map(([en,id,explain])=>`<div class="s-example"><strong>${en}</strong><small>${id}</small><p>${explain}</p></div>`).join('')}<p>${l.tip}</p>`}
      <h2>Coba ingat</h2><p>${l.prompt}</p><details><summary>Lihat pembahasan</summary><strong>${l.answer}</strong><p>${l.why}</p></details>
      <div class="buttons">${packs.includes(l.id)?link('bank/'+l.id,'Cek penguasaan','small-btn'):''}
      <button class="cta" data-action="read-${i}">Sudah dibaca ${ico('check',17)}</button></div>
    </article>`;
}
function resultList(){
  const q=state.query.toLowerCase().trim();
  const match=w=>[w.en,w.id,...(w.forms||[])].map(x=>x.toLowerCase());
  const exact=dictionary.filter(w=>match(w).includes(q));
  const found=exact.length?exact:dictionary.filter(w=>match(w).some(s=>s.includes(q)));
  if(!q)return '<section class="read empty">Ketik kata Inggris atau Indonesia, misalnya <b>menulis</b>.</section>';
  return found.length?found.slice(0,6).map(w=>word(dictionary.indexOf(w))).join(''):
    '<section class="read empty"><h2>Kata belum tersedia</h2><p>Coba kata lain atau telusuri 200 bab di Per tema.</p></section>';
}
function kamus(tab='cari',term){
  const mode=['cari','bab','mine'].includes(tab)?tab:'cari';
  if(mode==='cari'&&term){try{state.query=decodeURIComponent(term)}catch{state.query=''}}
  const tabs=`<div class="seg" role="navigation" aria-label="Bagian Kamus">${[['cari','Cari arti','search'],['bab','Per tema','layers'],['mine','Kata saya','bookmark']].map(([key,label,icon])=>`<a href="#kamus/${key}" ${key===mode?'aria-current="page"':''}>${ico(icon,17)}${label}</a>`).join('')}</div>`;
  const head=`${banner('Kamus',tabs)}`;
  if(mode==='bab')return head+chapter(Number(term)||state.chapter);
  if(mode==='mine')return head+`<div class="mine">${[...state.saved].map(i=>word(i)).join('')||`<div class="read empty">Belum ada kata yang disimpan. ${link('kamus','Cari kata','text-link')}</div>`}</div>`;
  return head+`<div class="columns dictionary"><div>
    <div class="glass searchbox"><label>${ico('search',23)}<input type="search" id="query" value="${esc(state.query)}" aria-label="Cari kata di Kamus" placeholder="Cari kata atau frasa…" maxlength="75"></label></div>
    <div id="results">${resultList()}</div></div>
    <aside>${word(0,true)}
      <section class="glass list">${subhead('Coba kata lain')}<div class="chips">${['go','check','borrow','careful','wash','towel'].map(w=>`<a href="#kamus/cari/${w}">${w}</a>`).join('')}</div></section>
      <p class="hint">Pratinjau memakai 200 bab dan contoh kata pilihan. Kamus lengkap tersedia di RUNG.</p></aside></div>`;
}
function chapter(id){
  if(!chapterData[id-1])id=1;
  state.chapter=id;
  const [label,...groups]=chapterData[id-1];
  return `<article class="read chapter">
    <label class="choose">Pilih bab<select aria-label="Pilih bab">${chapterData.map(([name],i)=>`<option value="${i+1}" ${id===i+1?'selected':''}>${i+1} · ${name[0]}</option>`).join('')}</select></label>
    <h2>${label[0]}</h2><p>${label[1]}</p>
    <div class="sheet">${groups.map((rows,i)=>`<div><h3>${sectionNames[i]}</h3>${i===0?'<div class="verb cols"><span>Arti</span><span>V1</span><span>V2</span><span>V3</span><span>V-ing</span></div>':''}
      ${rows.map(([id,...variants])=>`<div class="${i===0?'verb':'noun'}"><span>${id}</span>${variants.map(([w,ipa],n)=>`<a href="#kamus/cari/${encodeURIComponent(w)}"><b>${i===0?['V1','V2','V3','V-ing'][n]:''}</b>${w}<small>/${ipa}/</small></a>`).join('')}</div>`).join('')}</div>`).join('')}</div></article>`;
}
function quiz(pack){
  if(!packs.includes(pack))return banner('Bank Soal')+`<section class="glass list">${subhead('Cek penguasaan Grammar')}
    ${packs.map(id=>listLink('bank/'+id,'notebook-pen','',title(id),'5 soal · Pilihan ganda')).join('')}</section>`;
  if(state.quiz?.pack!==pack)state.quiz={pack,index:0,score:0,answer:null};
  const q=state.quiz;
  const item=q.index<5?lessonChecks.resolve('check/v1/'+pack+'/0'+(q.index+1)):null;
  const checked=q.answer!==null;
  return banner(title(pack))+`<section class="read article quiz">
    ${q.index===5?`<h2>${q.score} dari 5 jawaban benar</h2><p>${q.score>=4?'Dikuasai':'Perlu latihan'}</p><div class="buttons"><button class="cta" data-action="restart">Ulangi latihan</button>${link('progres','Lihat progres','text-link')}</div>`:
    `<small>Soal ${q.index+1} dari 5</small><progress max="5" value="${q.index+1}"></progress>
    ${item.context?`<blockquote>${item.context}</blockquote>`:''}<h2>${item.prompt}</h2>
    ${item.options.map((s,i)=>`<button class="option" data-action="option-${i}" ${checked?'disabled':''}>
    ${String.fromCharCode(65+i)}. ${s} ${checked&&item.answer===i?'✓ Benar':q.answer===i?'✗ Jawabanmu':''}</button>`).join('')}
    ${checked?`<div role="status"><b>${item.answer===q.answer?'Benar!':'Belum tepat'}</b><p>${item.why}</p></div>
    <button class="cta" data-action="next">${q.index===4?'Lihat hasil':'Soal berikutnya'} ${ico('arrow',17)}</button>`:''}`}
    </section>`;
}
function review(){
  const next=[...state.saved].find(i=>!state.reviewed.has(i));
  const w=dictionary[next];
  return banner('Review')+`<section class="read article">
    ${w?`<small>Review kosakata</small><h2>${w.en}</h2><p>Apa arti kata ini?</p>
    <details><summary>Lihat arti</summary><h3>${w.id}</h3><p>${w.example||''}</p><button class="cta" data-action="review-${next}">Sudah diulang ${ico('check')}</button></details>`:
    `<h2>${state.saved.size?'Semua kata sudah diulang':'Belum ada kata tersimpan'}</h2>${link('kamus','Buka Kamus')}`}
    </section>`;
}
function progress(){
  return banner('Progres')+`<div class="columns"><section class="glass list">${subhead('Aktivitas belajar')}
    ${listLink('belajar','book-open','','Materi dibaca',state.done.size+' dari 13 materi Belajar umum')}
    ${listLink('review','history','green','Review kosakata',[...state.saved].filter(i=>state.reviewed.has(i)).length+' dari '+state.saved.size+' kata')}
    ${listLink('bank','notebook-pen','orange','Cek penguasaan',state.results.length+' sesi selesai')}
    ${state.results.map(r=>listLink('belajar/'+r.pack,'target','blue',title(r.pack),r.score+' dari 5 benar')).join('')}
    </section>${goal()}</div>`;
}

const modal=$('dialog');
let toastTimer;
function notify(message){
  $('#notice').textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('#notice').textContent='',2500);
}
function openPanel(name,content){
  modal.innerHTML=`<div class="row"><h2 id="dialog-title">${name}</h2>${action('close','x','Tutup')}</div>${content}`;
  modal.showModal();
}
function searchLinks(s){
  const text=s.trim().toLowerCase();
  return `${text?listLink('kamus/cari/'+encodeURIComponent(text),'book-a','green','Cari di Kamus',esc(text)):''}
    ${lessons.filter(l=>(l.title+' '+l.summary).toLowerCase().includes(text)).slice(0,6).map(l=>listLink('belajar/'+l.id,'book-open','',l.title,l.topic)).join('')}`;
}
function render(reset=false){
  const [page,id,sub]=getPage();
  const active=menu.some(([p])=>p===page)?page:'beranda';
  const renderers={beranda:home,belajar:study,kamus,bank:quiz,progres:progress,review};
  $('header').innerHTML=header(active);
  $('main').innerHTML=renderers[active](id,sub);
  document.title=menu.find(([p])=>p===active)[1]+' · Rung · R17A';
  if(reset){
    scrollTo(0,0);
    $('main').focus({preventScroll:true});
  }
}
function save(index){
  const wasSaved=state.saved.has(index);
  if(wasSaved){state.saved.delete(index);state.reviewed.delete(index)}else state.saved.add(index);
  const label=wasSaved?'Simpan ke Kata saya':'Hapus dari Kata saya';
  document.querySelectorAll(`[data-action="save-${index}"]`).forEach(b=>{
    b.title=label;b.setAttribute('aria-label',label);b.innerHTML=ico(wasSaved?'bookmark':'bookmark-check');
  });
  if(getPage()[1]==='mine'){render();$('.mine button, .mine a')?.focus()}
  notify(wasSaved?'Kata dihapus dari Kata saya':'Tersimpan di Kata saya');
}
document.addEventListener('input',e=>{
  if(e.target.id==='query'){
    state.query=e.target.value;
    $('#results').innerHTML=resultList();
    if(getPage()[2])history.replaceState(null,'','#kamus/cari');
  }
  if(e.target.id==='global-search')$('#matches').innerHTML=searchLinks(e.target.value);
});
document.addEventListener('change',e=>{
  if(e.target.matches('.chapter select'))location.hash='kamus/bab/'+e.target.value;
});
document.addEventListener('click',e=>{
  if(e.target.closest('.skip')){e.preventDefault();$('main').focus();return}
  const btn=e.target.closest('button[data-action]');
  if(e.target.closest('a')&&modal.open)modal.close();
  if(!btn)return;
  const [name,value]=btn.dataset.action.split('-'),n=Number(value);
  const q=state.quiz;
  switch(name){
    case 'theme':
      document.documentElement.dataset.theme=isNight()?'light':'dark';
      const toggle=$('[data-action=theme]');
      toggle.title=isNight()?'Mode terang':'Mode gelap';
      toggle.setAttribute('aria-label',toggle.title);
      toggle.innerHTML=ico(isNight()?'sun':'moon');
      $('[data-action="theme"]').focus({preventScroll:true});
      break;
    case 'save':save(n);break;
    case 'hear':{
      const fail=()=>notify('Audio belum tersedia di perangkat ini.');
      if(!window.speechSynthesis){fail();break}
      speechSynthesis.cancel();
      const voice=new SpeechSynthesisUtterance(dictionary[n].en);
      voice.lang='en-GB';voice.rate=.9;voice.onerror=fail;speechSynthesis.speak(voice);break;
    }
    case 'search':
      openPanel('Cari di Rung',`<input type="search" id="global-search" placeholder="Cari materi atau kata…" aria-label="Pencarian" maxlength="75"><div id="matches">${searchLinks('')}</div>`);
      $('#global-search').focus();break;
    case 'profile':openPanel('Profil belajar',`<p>Rian · Belajar umum</p>${listLink('kamus/mine','bookmark','','Kata saya',state.saved.size+' tersimpan')}${listLink('progres','target','green','Progres','Target '+state.target+' menit sehari')}<small>Profil contoh. Perubahan hilang saat halaman dimuat ulang.</small>`);break;
    case 'target':openPanel('Target harian',`<p>Pilih durasi belajar sehari.</p><div class="buttons">${[10,15,20,30].map(t=>`<button class="${t===state.target?'cta':'small-btn'}" data-action="minutes-${t}">${t} menit</button>`).join('')}</div>`);break;
    case 'minutes':state.target=n;modal.close();render();$('[data-action=target]').focus();notify('Target harian diubah');break;
    case 'close':modal.close();break;
    case 'read':{
      if(n<13){
        if(!state.done.has(lessons[n].id))state.minutes+=5;
        state.done.add(lessons[n].id);
        if(lessons[n].id===state.active)state.active=lessons.slice(0,13).find(l=>!state.done.has(l.id))?.id||'parts';
      }
      location.hash='belajar/kategori/'+categories.findIndex(c=>c.name===lessons[n].topic);notify('Materi ditandai sudah dibaca');break;
    }
    case 'review':state.reviewed.add(n);state.minutes++;render(true);break;
    case 'option':
      if(q.answer!==null)break;
      q.answer=n;
      if(n===lessonChecks.resolve('check/v1/'+q.pack+'/0'+(q.index+1)).answer)q.score++;
      render();$('[data-action=next]').focus();break;
    case 'next':
      q.index++;q.answer=null;
      if(q.index===5){state.results.unshift({...q});state.minutes+=7}
      render(true);break;
    case 'restart':state.quiz=null;render(true);break;
  }
});
window.addEventListener('hashchange',()=>{if(modal.open)modal.close();render(true)});
render();
