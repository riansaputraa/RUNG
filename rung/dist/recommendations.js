// Compute the next action from the learner's records. A suggestion is never
// evidence of practice. Only a submitted exercise can change an answer.
const recommendations=(()=>{
  const topics=new Map([...lessons,listening.topic].map(l=>[l.id,l]));
  const packs=new Map([...topics.values()].map(l=>{
    const id='fokus-'+l.id;
    return [id,{id,lesson:l.id,title:l.title,cat:'grammar',icon:'target'}];
  }));
  const get=id=>packs.get(id);
  const singular=new Set(['present-01','present-04','present-07','present-09','itp-structure-01']);
  const isSingular=q=>q.lesson==='present'&&(singular.has(q.id)||q.code==='habit'||q.code==='every');
  const practiceSize=3;

  function exercise(misses,answered){
    // Repeat the actual error first. Only add variants that test the same
    // rule. Questions about does/doesn't require a different verb form.
    const specific=misses.filter(isSingular);
    if(!specific.length)return {order:misses.slice(0,practiceSize).map(q=>q.id)};
    const ids=new Set(specific.map(q=>q.id));
    const variants=['v1/hotel/carry/agreement/habit','v1/sports/teach/agreement/habit',
      'v1/office/verify/agreement/habit','v1/urban/fix/agreement/habit','v1/lib/catalog/agreement/habit'];
    for(const key of variants.sort((a,b)=>Number(answered.has(a))-Number(answered.has(b)))){
      if(ids.size>=practiceSize)break;
      ids.add(key);
    }
    return {order:[...ids].slice(0,practiceSize),focus:'Kata kerja untuk subjek tunggal'};
  }

  function candidates({plan,attempts,lookup,initial,due,drafts,track,afterResult=false}){
    const path=new Set(plan.steps.map(step=>step.lesson.id));
    const choices=new Map();
    const add=item=>{
      if(!choices.has(item.lesson))choices.set(item.lesson,item);
    };
    const recent=attempts.slice(0,5);
    const seen=new Set(), success=new Map(), answeredRecently=new Set();
    for(const [index,a] of attempts.entries()){
      if(index>=recent.length&&(!initial||a.time<initial.time))break;
      for(let i=0;i<a.order.length;i++){
        const q=lookup(a,i)[1];
        if(index<recent.length)answeredRecently.add(q.id);
        if(initial&&a.time>=initial.time)seen.add(q.lesson);
        if(q.answer===a.answers[i]&&!success.has(q.lesson))success.set(q.lesson,a.time);
      }
    }
    const dueIds=new Set(due.lessons);
    const weak=(initial?.results||[]).filter(row=>row.answered===placement.sample&&row.right<row.answered&&
      path.has(row.lesson)&&!seen.has(row.lesson)&&!plan.results.get(row.lesson).mastered);
    weak.sort((a,b)=>a.right-b.right);
    const active=new Map();
    for(const item of mistakeBook.collect(recent,lookup)){
      const {q,fixed,tries}=item;
      if(fixed)continue;
      const time=tries[0].time;
      const current=afterResult&&time===recent[0].time;
      if(!current&&!path.has(q.lesson)&&q.lesson!==listening.id)continue;
      // A later, successful check supersedes old errors on this lesson.
      if(success.get(q.lesson)>time&&plan.results.get(q.lesson)?.mastered)continue;
      if(!active.has(q.lesson))active.set(q.lesson,{lesson:q.lesson,time,misses:[]});
      active.get(q.lesson).misses.push(q);
    }

    // A saved focused session gets its own slot per lesson. Starting a
    // different recommendation never overwrites it or the mistake book.
    const pending=Object.values(drafts).filter(a=>get(a.pack)).sort((a,b)=>b.started-a.started);
    for(const a of pending){
      const lesson=get(a.pack).lesson;
      if(a.track!==track&&!path.has(lesson)&&lesson!==listening.id&&!active.has(lesson))continue;
      add({kind:'resume',lesson,focus:a.focus,url:'latihan/'+a.pack,action:'Lanjut latihan',
        why:`Latihan pilihanmu belum selesai. Kamu sudah menjawab ${a.answers.length} dari ${a.order.length} soal.`});
    }
    const backed=lesson=>Number(dueIds.has(lesson))+Number(initial?.target===lesson&&['practice','tie'].includes(initial.reason));
    const groups=[...active.values()].sort((a,b)=>b.time-a.time||b.misses.length-a.misses.length||backed(b.lesson)-backed(a.lesson));
    for(const {lesson,misses} of groups){
      const drill=exercise(misses,answeredRecently);
      const n=misses.length;
      const note=drill.focus?'Untuk he, she, atau it, perhatikan akhiran kata kerja. Contohnya “She studies”.':
        lesson===listening.id?'Putar ulang percakapan dan cari petunjuknya.':topics.get(lesson).summary;
      const why=`Masih ada ${n} soal yang perlu diperbaiki. ${note}`;
      add({kind:'mistake',lesson,...drill,why:why+(dueIds.has(lesson)?' Materi ini juga sudah waktunya diulang.':'')});
    }
    for(const lesson of due.lessons){
      if(!path.has(lesson))continue;
      add({kind:'review',lesson,why:'Materi ini sudah waktunya diulang. Coba jawab pertanyaan dari ingatan sebelum membuka pembahasan.',
        url:'belajar/'+lesson+'/review',action:'Ulangi materi'});
    }
    if(due.words)add({kind:'cards',lesson:'cards',url:'flashcard/due',action:'Ulangi kartu',
      why:`Ada ${due.words} kartu yang perlu kamu ingat kembali hari ini.`});
    for(const {lesson,right,answered} of weak){
      const why=`Di tes awal, ${right} dari ${answered} jawabanmu benar untuk bagian ini. `;
      const misses=initial.order.map((key,i)=>({q:placement.resolve(key),answer:initial.answers[i]}))
        .filter(({q,answer})=>q?.lesson===lesson&&answer!==null&&answer!==q.answer).map(({q})=>q);
      if(misses.some(isSingular)){
        add({kind:'placement',lesson,...exercise(misses,answeredRecently),why:why+'Latih perubahan kata kerja untuk he, she, dan it.'});
      }else{
        add({kind:'placement',lesson,why:why+topics.get(lesson).summary,url:'latihan/cek-'+lesson,action:'Latih 5 soal'});
      }
    }

    // Always offer the current path and at least one usable alternative.
    // Don't immediately send someone back to the error they just fixed.
    const steps=[plan.target,...plan.steps.filter(s=>s!==plan.target&&!s.mastered),
      ...plan.steps.filter(s=>s!==plan.target&&s.mastered)];
    const next=step=>step.draft||!success.has(step.lesson.id)||success.get(step.lesson.id)!==attempts[0]?.time;
    for(const step of [...steps.filter(next),...steps.filter(s=>!next(s))]){
      const lesson=step.lesson.id;
      const practice=step.draft||step===plan.target&&plan.practice;
      const why=step.draft?'Masih ada cek penguasaan yang belum selesai.':
        `Langkah ${step.index+1} di peta belajar. ${step.lesson.summary}`;
      add({kind:'path',lesson,why,url:practice?'latihan/cek-'+lesson:'belajar/'+lesson,
        action:step.draft?'Lanjut cek':practice?'Cek penguasaan':step.mastered?'Ulangi materi':'Buka materi'});
      if(choices.size>=3)break;
    }
    return [...choices.values()].slice(0,5);
  }
  return {get,candidates};
})();
