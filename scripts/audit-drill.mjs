// Inspect the actual question bank without opening a learner profile.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {pathToFileURL} from 'node:url';

export function loadBank(){
  const scripts=['vocab','scenarios','drill-transfer','drill-bank','drill'];
  const source=scripts.map(name=>readFileSync(new URL('../rung/dist/'+name+'.js',import.meta.url),'utf8'));
  return runInNewContext([...source,'({drillBank,drilling})'].join('\n'),{
    window:{addEventListener(){}},localStorage:{getItem:()=>null}
  });
}

export function audit(questions){
  const distinct=(qs,fn)=>new Set(qs.map(fn)).size;
  const groups=Map.groupBy(questions,q=>q.topic+'/'+q.level);
  const cells=[...groups].sort().map(([key,qs])=>({
    key,skill:qs[0].skill,count:qs.length,
    patterns:distinct(qs,q=>q.code),scenes:distinct(qs,q=>q.scene),
    answers:distinct(qs,q=>q.options[q.answer])
  }));
  const patterns=[...Map.groupBy(questions,q=>q.topic+'/'+q.code)].sort().map(([key,qs])=>({
    key,version:qs[0].version,level:qs[0].level,skill:qs[0].skill,count:qs.length,
    scenes:distinct(qs,q=>q.scene),prompts:distinct(qs,q=>q.prompt),
    passages:distinct(qs.filter(q=>q.context),q=>q.context),
    answerSets:distinct(qs,q=>JSON.stringify([...q.options].sort())),
    answers:distinct(qs,q=>q.options[q.answer])
  }));
  const summary={
    count:questions.length,patterns:patterns.length,scenes:distinct(questions,q=>q.scene),
    skills:Object.fromEntries([...Map.groupBy(questions,q=>q.skill)].map(([k,rows])=>[k,rows.length])),
    cells:cells.length,minPatterns:Math.min(...cells.map(c=>c.patterns)),
    maxPatterns:Math.max(...cells.map(c=>c.patterns)),
    fixedKey:patterns.filter(p=>p.answers===1).map(p=>p.key),
    fixedChoices:patterns.filter(p=>p.answerSets===1).length
  };
  return {summary,cells,patterns};
}

// Require a prior success on a different pattern at this topic and level.
// Retests count as attempts but do not inflate first-attempt success.
export function results(bank,history){
  const levels=bank.levels.map(label=>({label,attempts:0,first:0,correct:0,transfer:0,passed:0}));
  const seen=new Set(),mastered=new Map();
  for(const run of [...history].reverse()){
    if(run.pack!=='drill'||run.order.length!==run.answers.length)continue;
    for(const [i,id] of run.order.entries()){
      const q=bank.items.get(id),answer=run.answers[i];
      if(!q||!Number.isInteger(answer)||answer<0||answer>=q.options.length)continue;
      const key=q.topic+'/'+q.level,correct=answer===q.answer;
      if(q.version==='v2'){
        const bucket=levels[q.level-1];
        bucket.attempts++;
        if(!seen.has(id)){
          bucket.first++;
          if(correct)bucket.correct++;
          if(mastered.get(key)?.some(code=>code!==q.code)){
            bucket.transfer++;
            if(correct)bucket.passed++;
          }
        }
      }
      if(correct){
        if(!mastered.has(key))mastered.set(key,[]);
        const codes=mastered.get(key);
        if(!codes.includes(q.code))codes.push(q.code);
      }
      seen.add(id);
    }
  }
  return levels;
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {drillBank}=loadBank();
  const rows=[...drillBank.items.values()];
  const report={};
  for(const key of ['v1','v2','combined']){
    report[key]=audit(key==='combined'?rows:rows.filter(q=>q.version===key));
    console.log(key,report[key].summary);
  }
  const dir=new URL('../tmp/',import.meta.url);
  mkdirSync(dir,{recursive:true});
  writeFileSync(new URL('audit-drill.json',dir),JSON.stringify(report,null,2)+'\n');
}
