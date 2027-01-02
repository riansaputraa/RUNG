// An ordinary RUNG practice minute is not an ETS or IELTS time allowance.
export const modeLabel=a=>a.training==='learn'?'Mode Belajar':a.training==='test'?'Mode Tes':'Latihan sebelumnya';
function minutes(id,count){
  return Math.max(1,Math.ceil(byId(id)?.minutes||count));
}
function configure(a,mode){
  a.training=mode==='test'?'test':'learn';
  if(a.training==='test')a.end=a.started+minutes(a.pack,a.order.length)*60000;
}
function intro(id){
  const check=lessonChecks.get(id);
  const n=check?5:id==='daily'?10:byId(id).questions.length;
  const name=escapeHTML(titleFor(id,{}));
  const audio=audioFor(id);
  return `<section class="narrow panel session-mode">
    <a class="exam-link" href="#bank/${check||id==='daily'?'drill':audio?.pronunciation?'pelafalan':audio?'listening':byId(id)?.slug?'reading':'paket'}">Bank Soal</a>
    <h1>${name}</h1>
    ${audio?.pronunciation?'<p>Contoh audio sintetis masih menunggu validasi penilai. Hasil hanya mencerminkan jawaban identifikasi dan tidak menghasilkan skor resmi.</p>':''}
    <p>${n} soal · Pilih cara berlatih</p>
    <button data-training="learn">${ico('book-open')}<span><strong>Mode Belajar</strong><small>Tanpa timer. ${audio?'Audio boleh diulang. Jawaban':'Pilihan'} pertama dicatat dan langsung dibahas.</small></span></button>
    <button data-training="test">${ico('clock-3')}<span><strong>Mode Tes</strong><small>${minutes(id,n)} menit · ${audio?(audio.pronunciation?'Audio tiap soal':audio.dictation?'Setiap bagian':'Rekaman')+' diputar sekali pada 1×. ':''}Pembahasan setelah selesai. Waktu tetap berjalan saat keluar.</small></span></button>
  </section>`;
}
function repeat(a){
  if(draftFor(a.pack))return toast('Selesaikan draf yang ada dulu.');
  const order=a.order.filter((_,i)=>!correct(a,i));
  if(!order.length)return;
  const d={pack:a.pack,order,answers:[],index:0,started:Date.now(),retryOf:a.time};
  if(a.config)d.config={...a.config,count:order.length};
  if(a.track)d.track=a.track;
  configure(d,'learn');
  if(d.pack==='drill')drilling.repeat(d);
  else{
    practiceStore(d.pack).drafts[d.pack]=d;
    saveDraft(d.pack);
  }
  location.hash='latihan/'+d.pack;
}
function expired(a){
  return a?.training==='test'&&Date.now()>=a.end;
}
function timeout(a,show=true){
  if(!expired(a)||draftFor(a.pack)!==a)return;
  if(Number.isInteger(a.pending))recordAnswer(a,a.pending);
  a.timedOut=true;
  while(a.answers.length<a.order.length)a.answers.push(-1);
  completePractice(a,show);
}
function closeExpired(){
  const [page,id]=route();
  const drafts=[drilling.draft,...[db,study.checks,study.listening,study.retries].flatMap(s=>Object.values(s.drafts||{}))];
  for(const a of drafts){
    if(expired(a)&&canReview(a)&&(page!=='latihan'||a.pack!==id))timeout(a,false);
  }
}
let ticker;
function mount(page,id){
  clearInterval(ticker);
  if(page!=='latihan'||!document.querySelector('[data-countdown]'))return;
  const a=draftFor(id);
  function tick(){
    const clock=document.querySelector('[data-countdown]');
    if(!clock||route()[0]!=='latihan'||draftFor(id)!==a||!account?.signedIn()){
      clearInterval(ticker);
      return;
    }
    if(expired(a)){
      clearInterval(ticker);
      return timeout(a);
    }
    clock.textContent=itpExam.clock(a.end-Date.now());
  }
  ticker=setInterval(tick,1000);
  tick();
}
export const training={modeLabel,configure,intro,repeat,expired,timeout,mount,closeExpired};
