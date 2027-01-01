// One entry per stable question ID. The exercise history remains the source
// of truth, including when a learner fixes an answer in a different mode.
const mistakeBook = (() => {
  const id='ulang-salah';
  const pack={id,title:'Latihan ulang',cat:'toefl',icon:'notebook-pen'};
  const byLesson=new Map([...lessons,listening.topic].map(l=>[l.id,l]));
  const sources=new Map(availablePacks.flatMap(p=>p.questions.map(q=>[q.id,p])));

  function resolve(key) {
    if(typeof key==='string'&&key.startsWith('ed_'))return globalThis.rungAccount?.content.resolve(key);
    const audioQuestion=listening.resolve(key);
    if(audioQuestion)return [listening.pack,audioQuestion];
    // Keep reading passages with their questions, including old daily attempts.
    // Never reopen a preview-only question on an installation without that pack.
    if(legacyQuestions.has(key)&&!sources.has(key))return null;
    const q=lessonChecks.resolve(key);
    if(!q||!byLesson.has(q.lesson))return null;
    return [sources.get(key)||pack,q];
  }

  function collect(attempts,lookup) {
    const records=new Map();
    // allAttempts() is newest first. Within an attempt use the last answer first.
    for(const a of attempts) {
      if(!a.order.length||a.order.length!==a.answers.length)continue;
      for(let i=a.order.length-1;i>=0;i--){
        const [p,q]=lookup(a,i);
        const selected=a.answers[i];
        if(!q||!Number.isInteger(selected)||!q.options?.[selected]||p.audioKey&&p.id!==listening.id)continue;
        if(!records.has(q.id))records.set(q.id,{q,p,tries:[],wrong:0,fixed:selected===q.answer});
        const item=records.get(q.id);
        if(selected!==q.answer)item.wrong++;
        item.tries.push({time:a.time,pack:a.pack,index:i,selected});
      }
    }
    return [...records.values()].filter(item=>item.wrong>0);
  }
  // Old retry attempts and recommendations still refer to these stable IDs.
  const title=attempt=>byLesson.get(attempt.topic)?.title||pack.title;
  return {id,pack,resolve,collect,title};
})();
