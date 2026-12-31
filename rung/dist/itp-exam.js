// RUNG ITP 01. Section boundaries are absolute offsets in the saved response arrays.
const itpExam=(()=>{
  const sections=[
    {name:'Listening Comprehension',short:'Listening',first:0,count:50,minutes:35,icon:'headphones'},
    {name:'Structure and Written Expression',short:'Structure',first:50,count:40,minutes:25,icon:'pen-line'},
    {name:'Reading Comprehension',short:'Reading',first:90,count:50,minutes:55,icon:'book-open-text'}
  ];
  const items=[];
  // Fixed answer positions for this form. Resuming never reshuffles an option.
  const positions=[
    'BDCACABDDB','ACDBBACADC','BCADCADBDC','ADBCDCBAAB','CDABADBCAB',
    'CADBDBACBDACABD',
    'DCABBCADCA','BADCADCBDB','CABDACBDAB','ADCBCBADCA','DBCADBADBC'
  ].join('');
  let cursor=0;
  function add(item){
    const id='itp01-'+String(items.length+1).padStart(3,'0');
    items.push({...item,id});
  }
  function choice(row,context){
    const [prompt,key,...rest]=row.split('|');
    const why=rest.pop(),answer='ABCD'.indexOf(positions[cursor++]);
    rest.splice(answer,0,key);
    add({prompt,options:rest,answer,why,...context});
  }
  for(const [group,block] of itpListening.trim().split('\n\n').entries()){
    const lines=block.split('\n');
    const transcript=lines.filter(line=>!line.startsWith('?')).map(line=>line.slice(2));
    for(const row of lines.filter(line=>line.startsWith('?'))){
      choice(row.slice(1),{transcript,part:group<30?'A':group<32?'B':'C'});
    }
  }
  for(const row of itpStructure.trim().split('\n'))choice(row,{part:'Structure'});
  for(const row of itpErrors.trim().split('\n')){
    const [prompt,letter,why]=row.split('|');
    const options=Array.from(prompt.matchAll(/\[([^\]]+)\]/g),m=>m[1]);
    add({prompt,options,answer:'ABCD'.indexOf(letter),why,part:'Written Expression'});
  }
  const passages=itpReading.trim().split('\n\n## ');
  for(const [i,block] of passages.entries()){
    const [story,...questions]=block.split('\n?');
    const [title,...paragraphs]=story.split('\n');
    const passage={title,paragraphs:paragraphs.filter(Boolean)};
    for(const row of questions)choice(row,{part:'Bacaan '+(i+1),passage});
  }
  const form='itp-01';
  const duration=i=>sections[i].minutes*60000;
  function begin(now,only){
    const section=only??0;
    return {pack:form,kind:'simulation',started:now,section,index:sections[section].first,end:now+duration(section),
      ...(only==null?{}:{only}),
      answers:Array(items.length).fill(null),flags:[],timeouts:[]};
  }
  const elapsed=(d,now)=>Math.max(0,(now-d.started)/1000);
  function live(d,now){
    const seconds=elapsed(d,now);
    return itpCues.findLastIndex(([begin])=>seconds>=begin);
  }
  function canVisit(d,index,now){
    const s=sections[d.section];
    return !!s&&Number.isInteger(index)&&index>=s.first&&index<s.first+s.count&&
      (d.training==='learn'?(!d.subset||d.subset.includes(index)):now<d.end&&(d.section!==0||index<=live(d,now)));
  }
  function stats(d,section){
    const s=sections[section];
    const indices=d.subset||Array.from({length:s.count},(_,i)=>s.first+i);
    const blank=indices.filter(i=>d.answers[i]===null).length;
    const right=indices.filter(i=>d.answers[i]===items[i].answer).length;
    const marked=d.flags.filter(i=>i>=s.first&&i<s.first+s.count).length;
    return {right,blank,marked,wrong:indices.length-blank-right};
  }
  function advance(store,now,confirm=false){
    const d=store.draft;
    if(!d)return false;
    let changed=false;
    while((d.training!=='learn'&&d.end<=now)||confirm){
      const expired=d.training!=='learn'&&d.end<=now;
      if(expired)d.timeouts.push(d.section);
      const boundary=expired?d.end:now;
      if(d.only!=null||d.section===sections.length-1){
        if(!store.history.some(h=>h.started===d.started))store.history.unshift({...d,time:boundary});
        store.draft=null;
        return true;
      }
      d.section++;
      d.index=sections[d.section].first;
      // An overdue tab must spend the elapsed time in each following section.
      d.end=boundary+duration(d.section);
      changed=true;
      confirm=false;
    }
    return changed;
  }
  function respond(d,index,value,now){
    if(d.training==='learn'&&d.answers[index]!==null)return false;
    if(!canVisit(d,index,now)||!Number.isInteger(value)||value<0||value>3)return false;
    d.answers[index]=value;
    return true;
  }
  const clock=ms=>{
    const t=Math.max(0,Math.ceil(ms/1000));
    return [Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':');
  };
  return {sections,items,form,begin,live,elapsed,canVisit,advance,respond,stats,clock};
})();
