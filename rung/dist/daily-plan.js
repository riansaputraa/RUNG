const dailyPlan=(()=>{
  const durations=[15,30,45];
  const scales={
    general:{label:'Target akurasi',unit:'%',min:1,max:100,step:1},
    itp:{label:'Target skor ITP Level 1',unit:'',min:310,max:677,step:1},
    ibt:{label:'Target skor iBT',unit:'',min:1,max:6,step:0.5},
    ielts:{label:'Target band IELTS',unit:'',min:1,max:9,step:0.5}
  };
  function daysUntil(exam,today){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(exam))return null;
    const time=Date.parse(exam);
    if(!Number.isFinite(time)||new Date(time).toISOString().slice(0,10)!==exam)return null;
    // Treat both local calendar labels as midnight UTC to avoid DST offsets.
    return (time-Date.parse(today))/86400000;
  }
  function settings(track,values,today){
    const {min,max,step}=scales[track];
    const score=Number(values.score), minutes=Number(values.minutes);
    return {
      minutes:durations.includes(minutes)?minutes:durations[0],
      score:score>=min&&score<=max&&score%step===0?score:null,
      exam:daysUntil(values.exam,today)===null?'':values.exam
    };
  }

  const lesson=(id,review=false)=>({id:'lesson/'+id,minutes:review?3:5,review});
  const exercise=id=>({id,minutes:id==='itp-structure'?2:5});
  function candidates({path,priority,due,mini}){
    const rows=[];
    const reviews=due.lessons.filter(id=>path.includes(id));
    if(reviews.length)rows.push(lesson(reviews[0],true));
    if(due.words.length)rows.push({id:'cards',words:due.words.slice(0,3),minutes:2});
    const topic=priority?.lesson;
    const first=path.includes(topic)?topic:path[0];
    const reading=[first,...path].find(id=>!reviews.includes(id));
    if(reading)rows.push(lesson(reading));
    if(priority?.order){
      rows.push({id:'fokus-'+topic,order:priority.order,focus:priority.focus,minutes:3});
    }else if(priority){
      rows.push(exercise('cek-'+topic));
    }else if(mini){
      rows.push(exercise('itp-structure'));
    }else{
      rows.push(exercise('cek-'+first));
    }
    rows.push(exercise('daily'));
    for(const id of reviews.slice(1))rows.push(lesson(id,true));
    rows.push(exercise('listening'));
    for(const id of path){
      rows.push(lesson(id),exercise('cek-'+id));
    }
    return rows;
  }

  // Keep a stable list for the day. Evidence is always read anew, so a
  // checked box cannot survive an undo or be created by opening a page.
  function schedule({minutes,today,previous,signal,options,rated,finished,drafts,dueWords}){
    const saved=previous?.day===today?previous.rows:[];
    const prior=saved.filter(row=>row.id!=='cards'||row.words.every(key=>rated.has(key)||dueWords.includes(key)));
    const count=row=>row.words?.filter(key=>rated.has(key)).length||0;
    const done=row=>row.words?count(row)===row.words.length:rated.has(row.id)||finished.has(row.id);
    const started=row=>!done(row)&&(drafts.has(row.id)||count(row)>0);
    const keep=prior.filter(row=>done(row)||started(row));
    // A placement or exercise outside the plan can change the next priority.
    const stable=previous?.signal.placement===signal.placement&&
      (previous?.signal.attempt===signal.attempt||prior.some(row=>row.id===signal.pack&&done(row)));
    const ranked=[...prior.filter(done),...prior.filter(started),...options.filter(started),
      ...(stable?prior:[]),...options];
    const selected=new Map();
    let left=minutes;
    for(const row of ranked){
      if(row.minutes>left||selected.has(row.id))continue;
      selected.set(row.id,row);
      left-=row.minutes;
    }
    // Preserve display order on expansion. Completed work beyond a shorter
    // budget remains visible outside the estimate and can be restored.
    const rows=[];
    for(const row of stable?prior:keep){
      if(selected.delete(row.id))rows.push(row);
    }
    rows.push(...selected.values());
    const extra=prior.filter(row=>done(row)&&!rows.includes(row));
    const snapshot={day:today,signal,rows:rows.concat(extra)};
    const tasks=rows.map(row=>({...row,done:done(row),started:started(row),count:count(row)}));
    const pending=tasks.filter(row=>!row.done);
    return {snapshot,tasks,extra,total:minutes-left,remaining:pending.reduce((n,row)=>n+row.minutes,0),
      completed:tasks.length-pending.length,next:pending.find(row=>row.started)||pending[0]};
  }
  return {durations,scales,daysUntil,settings,candidates,schedule};
})();
