// Derive every series from completed sessions. A mixed session contributes one
// point per skill and one per topic, with a separate denominator for each.
const dashboard=(()=>{
  const topics=new Map([...lessons,listening.topic].map(l=>[l.id,l]));
  const nativeTrack=l=>({TOEFL:'ibt',IELTS:'ielts'})[l.topic]||'general';
  function skillFor(l,track){
    if(l.topic==='Grammar'&&track==='itp')return 'Structure';
    if(l.id==='charts')return 'Deskripsi tren';
    if(l.topic==='TOEFL'||l.topic==='IELTS')return 'Reading';
    return l.topic;
  }
  function practice(attempts,lookup){
    const sessions=[];
    for(const a of attempts){
      if(!a.order.length||a.order.length!==a.answers.length||!a.answers.every(Number.isInteger))continue;
      const byTrack=new Map();
      for(let i=0;i<a.order.length;i++){
        const q=lookup(a,i)[1], l=topics.get(q.lesson);
        if(!l)continue;
        // Older lesson checks can draw from several packs. Keep the five
        // answers together even if a borrowed item came from an exam pack.
        const source=a.pack==='cek-'+l.id?nativeTrack(l):q.track||nativeTrack(l);
        const track=a.config?.track||a.track||source;
        if(!byTrack.has(track))byTrack.set(track,new Map());
        const results=byTrack.get(track);
        if(!results.has(l.id))results.set(l.id,{lesson:l.id,right:0,answered:0});
        const row=results.get(l.id);
        row.answered++;
        if(a.answers[i]===q.answer)row.right++;
      }
      for(const [track,rows] of byTrack){
        sessions.push({track,time:a.time,href:'#hasil/'+a.time,results:[...rows.values()]});
      }
    }
    return sessions;
  }
  function simulations(history){
    return history.filter(h=>h.pack===itpExam.form).map(h=>({
      track:'itp',time:h.time,href:'#simulasi/'+h.started,
      results:itpExam.sections.map((s,i)=>({
        lesson:s.short,right:itpExam.stats(h,i).right,answered:s.count
      }))
    }));
  }
  function point(session,right,answered){
    return {time:session.time,href:session.href,right,count:answered,percent:Math.round(100*right/answered)};
  }
  function series(track,ids,sessions){
    const skills=new Map();
    function register(id){
      const l=topics.get(id);
      // Simulation sections are skills in their own right, without a lesson ID.
      const name=l?skillFor(l,track):id;
      if(!skills.has(name))skills.set(name,{name,points:[],topics:new Map()});
      const skill=skills.get(name);
      if(l&&!skill.topics.has(id))skill.topics.set(id,{id,title:l.title,points:[]});
      return skill;
    }
    ids.forEach(register);
    const ordered=sessions.filter(s=>s.track===track).sort((a,b)=>a.time-b.time);
    for(const session of ordered){
      const totals=new Map();
      for(const {lesson,right,answered} of session.results){
        if(!answered||(!topics.has(lesson)&&!ids.includes(lesson)))continue;
        const skill=register(lesson);
        skill.topics.get(lesson)?.points.push(point(session,right,answered));
        if(!totals.has(skill))totals.set(skill,{right:0,count:0});
        const total=totals.get(skill);
        total.right+=right;
        total.count+=answered;
      }
      for(const [skill,total] of totals)skill.points.push(point(session,total.right,total.count));
    }
    return [...skills.values()];
  }
  function change(points){
    if(points.length<2)return null;
    return points.at(-1).percent-points.at(-2).percent;
  }
  function suggest(rows){
    // A single answer is too little evidence to single out a weak topic.
    const tested=rows.filter(r=>r.points.at(-1)?.count>=2);
    const ratio=r=>r.points.at(-1).right/r.points.at(-1).count;
    const weak=tested.filter(r=>ratio(r)<1).sort((a,b)=>ratio(a)-ratio(b))[0];
    return weak||rows.find(r=>!r.points.length)||rows[0];
  }
  return {practice,simulations,series,change,suggest};
})();
