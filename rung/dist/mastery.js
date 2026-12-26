// Recompute from completed attempts. No permanent flag can get out of sync
// with a corrected answer, an older saved session, or a change of track.
const mastery = (() => {
  const required=4, sample=5;
  function evaluate(attempts,resolve) {
    const evidence=new Map();
    // allAttempts() supplies newest first. Within a session the last answer is newest.
    for (const attempt of attempts) {
      if (!attempt.order.length||attempt.answers.length!==attempt.order.length)continue;
      for(let i=attempt.answers.length-1;i>=0;i--) {
        const q=resolve(attempt,i);
        if(!q?.lesson||!Number.isInteger(attempt.answers[i]))continue;
        if(!evidence.has(q.lesson))evidence.set(q.lesson,new Map());
        const items=evidence.get(q.lesson);
        if(items.size<sample&&!items.has(q.id))items.set(q.id,q.answer===attempt.answers[i]);
      }
    }
    return new Map(lessons.map(l=>{
      const responses=[...(evidence.get(l.id)?.values()||[])];
      const count=responses.length, right=responses.filter(Boolean).length;
      return [l.id,{count,right,mastered:count===sample&&right>=required}];
    }));
  }
  function plan(path,results,memory,drafts,last,start) {
    const steps=path.map((lesson,index)=>({
      lesson,index,read:!!memory['lesson/'+lesson.id],opened:lesson.id===last,
      draft:drafts['cek-'+lesson.id],...results.get(lesson.id)
    }));
    const pending=steps.filter(s=>s.draft).sort((a,b)=>b.draft.started-a.draft.started)[0];
    const unread=steps.filter(s=>!s.read&&!s.mastered);
    const review=steps.find(s=>!s.mastered);
    // Placement guides the first visit only. Never override ongoing study
    // or treat an initial suggestion as an opened or mastered lesson.
    const first=!last&&unread.find(s=>s.lesson.id===start);
    const target=pending||unread.find(s=>s.lesson.id===last)||first||unread[0]||review||
      steps.find(s=>['again','due'].includes(recall.status(memory['lesson/'+s.lesson.id])))||steps[0];
    const practice=!!pending||(!unread.length&&!!review);
    const targetUrl=(practice?'latihan/cek-':'belajar/')+target.lesson.id;
    const read=steps.filter(s=>s.read).length;
    const mastered=steps.filter(s=>s.mastered).length;
    const done=mastered===steps.length;
    return {steps,target,targetUrl,read,mastered,done,practice,results,
      started:!!(last||read||pending||steps.some(s=>s.count))};
  }
  return {evaluate,plan,required,sample};
})();
