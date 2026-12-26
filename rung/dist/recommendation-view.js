const recommendationView=(()=>{
  const sources={
    mistake:['Kesalahan terbaru','target'],placement:['Tes awal','clipboard-list'],
    resume:['Latihan tersimpan','circle-play'],review:['Jadwal review','history'],
    cards:['Jadwal review','layers'],path:['Peta belajar','rows-3']
  };
  const key='rung.suggestion.v1';
  function options(plan,afterResult){
    const attempts=allAttempts(), initial=placementView.latest(), due=study.reviewDue();
    const list=recommendations.candidates({
      plan,attempts,initial,due,lookup:at,drafts:study.retries.drafts,track:currentTrack().id,afterResult
    });
    // Keep a manual choice in this tab only until the evidence changes.
    const version=JSON.stringify([currentTrack().id,attempts[0]?.time,initial?.time,due,plan.targetUrl]);
    let index=0;
    try{
      const saved=JSON.parse(sessionStorage.getItem(key));
      if(saved?.version===version)index=Math.max(0,list.findIndex(item=>item.lesson===saved.lesson));
    }catch{}
    return {list,index,version};
  }
  function renderCard(item){
    const {lesson,kind,focus,order,why}=item;
    const [source,glyph]=sources[kind];
    const title=lesson==='cards'?'Kosakata hari ini':lesson===listening.id?'Listening · '+listening.pack.title:
      lessons.find(l=>l.id===lesson).title;
    const extra=lesson!==listening.id&&lesson!=='cards'&&!item.url?.startsWith('belajar/');
    const mainAction=order?
      `<button class="btn primary" type="button" data-suggest="start">Latih ${order.length} soal ${ico('chevron-right',16)}</button>`:
      `<a class="btn primary" href="#${item.url}">${item.action} ${ico('chevron-right',16)}</a>`;
    return `<section class="panel suggestion" data-kind="${kind}" data-topic="${lesson}" aria-label="Saran untukmu">
      <div class="suggestion-head">
        <strong>${ico('lightbulb',19)} Saran untukmu</strong>
        <button type="button" data-suggest="change">${ico('refresh-cw',15)} Ganti saran</button>
      </div>
      <div class="suggestion-body" aria-live="polite">
        <div class="suggestion-info">
          <span>${ico(glyph,16)} ${source}</span>
          <h2>${title}${focus?' · '+escapeHTML(focus):''}</h2>
          <p>${escapeHTML(why)}</p>
        </div>
        <div class="suggestion-actions">
          ${mainAction}
          ${extra?`<a class="suggestion-lesson" href="#belajar/${lesson}">${ico('book-open',16)} Baca materi</a>`:''}
        </div>
      </div>
    </section>`;
  }
  function card(plan,afterResult=false){
    const {list,index}=options(plan,afterResult);
    return renderCard(list[index]);
  }
  function handle(button){
    const root=button.closest('.suggestion');
    const {list,version}=options(study.journey(),!!root.closest('.results'));
    const index=list.findIndex(item=>item.lesson===root.dataset.topic);
    if(button.dataset.suggest==='change'){
      const next=list[(index+1)%list.length];
      try{sessionStorage.setItem(key,JSON.stringify({version,lesson:next.lesson}))}catch{}
      root.outerHTML=renderCard(next);
      document.querySelector('.suggestion [data-suggest=change]').focus({preventScroll:true});
      return;
    }
    const item=list[index];
    if(!item?.order||item.kind!==root.dataset.kind){
      render(true);
      return;
    }
    start(item);
  }
  function start(item,fromPlan=false){
    const id='fokus-'+item.lesson;
    study.retries.drafts[id]??={pack:id,topic:item.lesson,track:currentTrack().id,focus:item.focus,order:item.order,
      answers:[],index:0,started:Date.now()};
    study.savePractice();
    location.hash='latihan/'+id+(fromPlan?'/rencana':'');
  }
  function priority(plan){
    const {list}=options(plan,false);
    const item=list.find(row=>['mistake','placement','resume'].includes(row.kind));
    if(item?.kind==='resume')return {...item,order:study.retries.drafts['fokus-'+item.lesson].order};
    return item;
  }
  return {card,handle,start,priority};
})();
