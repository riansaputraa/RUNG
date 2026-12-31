// Drilling has its own storage key. Older RUNG versions can continue to
// read regular attempts without ever receiving a generated question ID.
const drilling = (() => {
  const key='rung.drill.v1';
  const {levels,topics}=drillBank;
  const number=n=>n.toLocaleString('id-ID');
  const empty=()=>({history:[],draft:null});
  function read(){
    const stored=JSON.parse((globalThis.rungAccount?.store??localStorage).getItem(key)||'null');
    if (!stored) return empty();
    const valid=a=>a?.pack==='drill'&&Array.isArray(a.order)&&a.order.length&&
      Array.isArray(a.answers)&&a.order.every(id=>typeof id==='string')&&
      Number.isInteger(a.index)&&a.index>=0&&a.index<a.order.length;
    if (!Array.isArray(stored.history)||!stored.history.every(valid)||(stored.draft&&!valid(stored.draft))) {
      throw Error('Riwayat drilling tidak terbaca');
    }
    return stored;
  }
  let state, writable=true;
  try {state=read()} catch {state=empty();writable=false}
  function save(){
    try {
      if (!writable) throw Error();
      (globalThis.rungAccount?.store??localStorage).setItem(key,JSON.stringify(state));
    } catch {toast('Progres drilling hanya tersimpan selama halaman ini terbuka.')}
  }
  function stats(history=allAttempts()){
    // An ID can also be answered in a lesson check or the mistake book.
    const latest=new Map();
    for(const a of history){
      if(a.answers.length!==a.order.length)continue;
      for(let i=a.order.length-1;i>=0;i--){
        const id=a.order[i];
        if(typeof id!=='string'||latest.has(id))continue;
        const q=drillBank.items.get(id);
        if(q)latest.set(id,a.answers[i]===q.answer);
      }
    }
    return latest;
  }
  function pool(config,latest){
    return [...drillBank.items.values()].filter(q=>
      (!config.lesson || q.lesson===config.lesson) &&
      (!config.track || q.tracks.includes(config.track)) &&
      (!config.topic || q.topic===config.topic) &&
      (!Number(config.level) || q.level===Number(config.level)) &&
      (config.mode!=='wrong' || latest.get(q.id)===false));
  }
  function shuffle(items){
    for(let i=items.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [items[i],items[j]]=[items[j],items[i]];
    }
    return items;
  }
  const pattern=q=>q.topic+'/'+q.code;
  function varied(items,limit,ordered,played,scenes){
    // One opportunity per pattern per round, irrespective of the size of
    // its pool. Prefer a different setting and less practiced patterns.
    const buckets=new Map();
    for(const q of shuffle(items)){
      const key=pattern(q);
      if(!buckets.has(key))buckets.set(key,[]);
      buckets.get(key).push(q);
    }
    const groups=shuffle([...buckets.values()]).map(rows=>({rows,used:0,prior:played.get(pattern(rows[0]))||0}));
    const picked=[],perLevel=levels.map(()=>0);
    let last;
    while(picked.length<limit){
      let best,score;
      for(const group of groups){
        const q=group.rows.at(-1);
        if(!q)continue;
        const rank=[ordered?perLevel[q.level-1]:0,group.used,Number(group===last),group.prior];
        const diff=score&&rank.findIndex((v,i)=>v!==score[i]);
        if(!score||diff>=0&&rank[diff]<score[diff]){best=group;score=rank}
      }
      // splice(-1,1) falls back to a random remaining item if all settings have appeared.
      const index=best.rows.findIndex(q=>!scenes.has(q.scene));
      const [q]=best.rows.splice(index,1);
      scenes.add(q.scene);
      perLevel[q.level-1]++;
      best.used++;
      last=best;
      picked.push(q);
    }
    return picked;
  }
  function select(config,latest) {
    const choices=pool(config,latest);
    const ordered=config.level==='up';
    const count=Math.min(config.count,choices.length);
    const seen=[], fresh=[];
    for (const q of choices) (latest.has(q.id)?seen:fresh).push(q);
    const played=new Map(), scenes=new Set();
    for(const q of seen)played.set(pattern(q),(played.get(pattern(q))||0)+1);
    const pick=(items,n)=>varied(items,n,ordered,played,scenes);
    const questions=pick(fresh,Math.min(count,fresh.length));
    if(questions.length<count)questions.push(...pick(seen,count-questions.length));
    if(ordered)questions.sort((a,b)=>a.level-b.level);
    return questions.map(q=>q.id);
  }
  // Distribute the questions across topics before moving on to a second round.
  // The five levels and ten topics would otherwise repeat the same pairings.
  function mixed(config,latest){
    const groups=new Map();
    for(const q of pool(config,latest)){
      if(!groups.has(q.topic))groups.set(q.topic,[]);
      groups.get(q.topic).push(q);
    }
    const rows=shuffle([...groups.values()]);
    const questions=[];
    for(let round=0;questions.length<config.count;round++){
      const before=questions.length;
      for(const [i,group] of rows.entries()){
        if(!group.length)continue;
        const fresh=group.filter(q=>!latest.has(q.id));
        const choices=fresh.length?fresh:group;
        const level=(round+i)%levels.length+1;
        const match=config.level==='up'?choices.filter(q=>q.level===level):[];
        const candidates=match.length?match:choices;
        const q=candidates[Math.floor(Math.random()*candidates.length)];
        questions.push(q);
        group.splice(group.indexOf(q),1);
        if(questions.length===config.count)break;
      }
      if(questions.length===before)break;
    }
    if(config.level==='up')questions.sort((a,b)=>a.level-b.level);
    return questions.map(q=>q.id);
  }
  function start(cfg,training){
    if(!Number.isInteger(cfg.count)||cfg.count<1||cfg.count>100)return;
    if(state.draft&&!confirm('Ganti sesi drilling yang belum selesai? Jawaban sesi tersebut akan hilang.'))return;
    const order=cfg.mixed?mixed(cfg,stats()):select(cfg,stats());
    if(!order.length)return toast('Tidak ada soal yang sesuai.');
    state.draft={pack:'drill',order,config:cfg,answers:[],index:0,started:Date.now()};
    if(training)rungUI.training.configure(state.draft,training);
    save();
    if(location.hash==='#latihan/drill')render();
    else location.hash='latihan/drill';
  }
  const title=config=>config?.mixed?'Campuran semua materi':topics[config?.topic] || 'Semua topik';
  function banner(track=''){
    const a=state.draft&&canReview(state.draft)?state.draft:null;
    const count=track?pool({track},new Map()).length:drillBank.size;
    return `<section class="drill-banner">
      <span class="drill-symbol">${ico('target',28)}</span>
      <div><h2>Drilling soal</h2><p>${a?`${title(a.config)} · ${a.answers.length} dari ${a.order.length} soal terjawab`:`${number(count)} variasi soal · ${levels.length} tingkat kesulitan`}</p></div>
      <a class="btn primary" href="#${a?'latihan/drill':'drilling'+(track?'/'+track:'')}">${a?'Lanjut drilling':'Atur drilling'} ${ico('chevron-right',17)}</a>
    </section>`;
  }
  function page(){
    const a=state.draft;
    const options=items=>items.map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
    return `<div class="narrow drill-page">
      <a class="crumb" href="#bank">← Bank Soal</a>
      ${pageHead('Drilling soal',globalThis.rungAccount?.signedIn()?'Pilih fokus latihanmu. Progres ikut disinkronkan ke akun.':'Pilih fokus latihanmu. Progres setiap sesi disimpan di browser ini.')}
      ${a?banner():''}
      <form id="drill-settings" class="panel">
        <div class="drill-fields">
          <label>Jalur<select name="track"><option value="">Semua jalur</option>${options(tracks.map(t=>[t.id,t.name]))}</select></label>
          <label>Topik<select name="topic"><option value="">Semua topik</option>${options(Object.entries(topics))}</select></label>
          <label>Tingkat kesulitan<select name="level"><option value="up">Bertahap</option><option value="mix">Acak semua tingkat</option>${options(levels.map((name,i)=>[i+1,name]))}</select></label>
          <label>Jumlah soal<input type="number" required name="count" min="1" max="100" step="1" value="10"></label>
        </div>
        <fieldset class="drill-modes"><legend>Jenis sesi</legend>
          <label><input type="radio" name="mode" value="fresh" checked> Utamakan soal baru</label>
          <label><input type="radio" name="mode" value="wrong"> Ulangi yang salah</label>
        </fieldset>
        <div id="drill-summary" role="status" aria-live="polite"></div>
        <button class="btn primary" type="submit">Mulai drilling</button>
        ${a?'<p class="drill-hint">Memulai sesi baru akan mengganti sesi yang belum selesai setelah kamu konfirmasi.</p>':''}
      </form></div>`;
  }
  function config(form){
    const result=Object.fromEntries(new FormData(form));
    result.count=Number(result.count);
    return result;
  }
  function summary(form){
    const cfg=config(form), latest=stats();
    const available=pool(cfg,latest);
    const n=available.length, fresh=available.filter(q=>!latest.has(q.id)).length;
    let msg=cfg.level==='up'?'Soal diurutkan dari tingkat termudah ke tersulit yang tersedia.':'';
    if(!n)msg=cfg.mode==='wrong'?'Belum ada kesalahan drilling untuk pilihan ini. Coba topik lain atau kerjakan soal baru.':'Tidak ada soal yang cocok. Coba semua jalur atau ubah topik.';
    else if(cfg.count>n)msg=`Hanya ${n} soal yang cocok. Sesi ini memakai ${n} soal tanpa duplikat.`;
    else if(cfg.mode==='fresh'&&fresh<cfg.count)msg=`Semua soal baru diprioritaskan. ${cfg.count-fresh} soal lainnya diambil dari latihan sebelumnya.`;
    const valid=Number.isInteger(cfg.count)&&cfg.count>=1&&cfg.count<=100;
    if(!valid) msg='Pilih antara 1 dan 100 soal untuk satu sesi.';
    form.querySelector('#drill-summary').innerHTML=`<strong>${number(n)} soal tersedia${cfg.mode==='fresh'?' · '+number(fresh)+' baru':''}</strong>${msg?'<p>'+msg+'</p>':''}`;
    const button=form.querySelector('button[type=submit]');
    button.disabled=!n||!valid;
    button.textContent=n&&valid?'Mulai drilling · '+Math.min(n,cfg.count)+' soal':'Mulai drilling';
  }
  function setup(track){
    const form=document.querySelector('#drill-settings');
    const previous=tracks.some(t=>t.id===track)?{track}:state.draft?.config || state.history[0]?.config;
    if(previous)for(const [k,v] of Object.entries(previous)){
      if(form.elements.namedItem(k))form.elements.namedItem(k).value=v;
    }
    if(previous?.mode==='wrong'&&!state.draft&&!pool(previous,stats()).length){
      form.elements.namedItem('mode').value='fresh';
    }
    summary(form);
    form.addEventListener('input',()=>summary(form));
    form.addEventListener('submit',e=>{
      e.preventDefault();
      start(config(form));
    });
  }
  function at(a,i){
    const q=drillBank.items.get(a.order[i]);
    return [{cat:q.cat,level:levels[q.level-1],title:topics[q.topic],lesson:q.lesson,icon:'target'},q];
  }
  function finish(result){
    state.history.unshift(result);
    state.draft=null;
    save();
  }
  function reload(){
    try {state=read();writable=true}catch{state=empty();writable=false;toast('Riwayat drilling tidak terbaca.')}
  }
  window.addEventListener('storage',event=>{
    if(event.key===key&&!globalThis.rungAccount?.signedIn()){reload();render(true)}
  });
  function repeat(draft){
    if(state.draft)return false;
    state.draft=draft;
    save();
    return true;
  }
  return {get history(){return state.history},get draft(){return state.draft},repeat,
    stats,select,start,pool,at,banner,page,setup,save,finish,title,reload};
})();
