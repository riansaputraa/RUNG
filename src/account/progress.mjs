export const keys={'rung.learn.v1':'learn','rung.study.v1':'study','rung.drill.v1':'drill'};
export const empty=()=>({learn:{},study:{},drill:{}});
export function guestData(storage){
  const state=empty();
  for(const [key,field] of Object.entries(keys))state[field]=JSON.parse(storage.getItem(key)||'{}');
  return state;
}
export function hasGuest({learn,study,drill}){
  return Boolean(Object.keys(learn).length||drill.draft||drill.history?.length||study.last||
    ['days','memory','custom','notes','placement','saved','sessions'].some(k=>Object.keys(study[k]||{}).length)||
    ['checks','retries','listening'].some(k=>study[k]?.history?.length||Object.keys(study[k]?.drafts||{}).length)||
    Object.values(study.plans||{}).some(p=>p.exam||p.score||p.minutes!==15));
}
// jsonb can return object properties in a different order.
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
export function same(a,b){
  if(a===b)return true;
  if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
  return record(a)&&record(b)&&Object.keys(a).length===Object.keys(b).length&&
    Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
}
function combineList(base,local,remote,key){
  const rows=new Map(remote.map(v=>[key(v),v]));
  const wanted=new Set(local.map(key));
  for(const v of base)if(!wanted.has(key(v)))rows.delete(key(v));
  for(const v of local)if(!rows.has(key(v))||!base.some(item=>same(item,v)))rows.set(key(v),v);
  return [...rows.values()];
}
function mergeValue(base,local,remote,path,importing){
  if(same(local,base))return remote;
  if(same(remote,base)||same(local,remote))return local;
  const name=path.at(-1), parent=path.at(-2);
  if(path.at(-3)==='mockExam'&&parent==='drafts'){
    if(local===undefined)return remote?.id!==base?.id?remote:undefined;
    if(remote===undefined)return local;
    const newer=local.updated>=remote.updated?local:remote;
    if(local.id!==remote.id)return newer;
    const ahead=local.index===remote.index?newer:local.index>remote.index?local:remote;
    const old=base?.id===local.id?base.answers:{};
    const answers={...remote.answers};
    for(const [id,value] of Object.entries(local.answers)){
      if(!Object.hasOwn(answers,id)||value!==old[id]&&(answers[id]===old[id]||newer===local))answers[id]=value;
    }
    const audio={...remote.audio};
    for(const [id,start] of Object.entries(local.audio))audio[id]=Math.min(audio[id]??start,start);
    const a=local.item??0,b=remote.item??0;
    const sameSection=local.index===remote.index;
    const turn=sameSection&&a!==b?(a>b?local:remote):ahead;
    const itemStarted=sameSection&&a===b
      ?Math.min(local.itemStarted??remote.itemStarted??ahead.started,remote.itemStarted??local.itemStarted??ahead.started)
      :turn.itemStarted;
    return {...ahead,updated:Math.max(local.updated,remote.updated),answers,audio,
      end:sameSection?Math.min(local.end,remote.end):ahead.end,item:turn.item,itemStarted};
  }
  if(['writing','speaking'].includes(path.at(-3))&&parent==='drafts'){
    if(local===undefined)return remote?.id!==base?.id?remote:undefined;
    if(remote===undefined)return local;
    // Choose a whole document so text, revisions, and undo refer to the same edit.
    return local.updated>=remote.updated?local:remote;
  }
  if(local===undefined)return undefined;
  if(remote===undefined&&base===undefined)return local;
  if(name==='offlineHistory'){
    return [...new Map([...(remote||[]),...local].map(result=>[result.id,result])).values()].sort((a,b)=>b.time-a.time);
  }
  if(name==='history'){
    const id=a=>{
      if(['writing','speaking','mockExam'].includes(a.kind))return a.kind+'/'+a.id;
      if((a.training&&a.started)||['simulation','guided'].includes(a.kind))return [a.pack,a.started].join('/');
      return JSON.stringify([a.time,a.pack,a.order]);
    };
    const unique=new Map([...(remote||[]),...local].map(a=>[id(a),a]));
    return [...unique.values()].sort((a,b)=>b.time-a.time);
  }
  if(name==='custom'){
    const map=rows=>new Map((rows||[]).map(card=>[card[6]?.key||card[0].toLowerCase(),card]));
    const before=map(base),mine=map(local),theirs=map(remote);
    return [...new Set([...mine.keys(),...theirs.keys()])].flatMap(key=>{
      const a=mine.get(key),b=theirs.get(key),old=before.get(key);
      if(old&&(!a||!b))return [];
      const winner=!a||same(a,old)?b:a;
      if(!winner)return [];
      if(!a||!b||!a[6]?.citations&&!b[6]?.citations)return [winner];
      const copy=[...winner],citations=[...(a[6]?.citations||[]),...(b[6]?.citations||[])];
      copy[6]={...copy[6],citations:[...new Map(citations.map(c=>[JSON.stringify([c.slug,c.paragraph,c.quote]),c])).values()]};
      return [copy];
    });
  }
  if(name==='saved'||parent==='days'){
    return combineList(base||[],local,remote||[],v=>v);
  }
  if(parent==='notes'&&remote&&local&&remote!==local){
    return remote.endsWith('\n\n'+local)?remote:remote+'\n\n'+local;
  }
  if(parent==='practiceDays')return local||remote;
  if(parent==='dates'||path.at(-3)==='answerCounts')return Math.max(local,remote||0);
  if(parent==='itpExam'&&name==='draft'&&local&&remote&&local.started===remote.started){
    // Never roll back a closed section or extend a deadline during reconciliation.
    const ahead=local.section>=remote.section?local:remote;
    if(local.section!==remote.section)return ahead;
    const answers=local.answers.map((v,i)=>v===null||v===base?.answers[i]?remote.answers[i]:v);
    const flags=combineList(base?.flags||[],local.flags,remote.flags,v=>v);
    return {...ahead,end:Math.min(local.end,remote.end),answers,flags};
  }
  if(name==='draft'||parent==='drafts'){
    if(!remote)return local;
    if(local.kind==='guided'&&remote.kind==='guided'){
      if(local.started!==remote.started)return local.started>remote.started?local:remote;
      if(local.index!==remote.index)return local.index>remote.index?local:remote;
      return local.updated>=remote.updated?local:remote;
    }
    const size=a=>a.answers?.length||0;
    return size(local)>size(remote)?local:remote;
  }
  if(parent==='memory'||parent==='sessions'||name==='agenda')return importing?remote:local;
  if(record(local)&&record(remote)){
    return Object.fromEntries([...new Set([...Object.keys(remote),...Object.keys(local)])]
      .map(k=>[k,mergeValue(base?.[k],local[k],remote[k],[...path,k],importing)])
      .filter(([,value])=>value!==undefined));
  }
  return importing?remote:local;
}
export function mergeProgress(base,local,remote,importing=false){
  const merged=structuredClone(mergeValue(base,local,remote,[],importing));
  for(const day of Object.keys(merged.learn.answerCounts||{})){
    const counted=learn=>Object.values(learn.answerCounts?.[day]||{}).reduce((n,v)=>n+v,0);
    // Older clients have only a total. Take their largest known remainder once.
    const legacy=learn=>(learn.dates?.[day]||0)-counted(learn);
    (merged.learn.dates??={})[day]=counted(merged.learn)+Math.max(0,legacy(local.learn),legacy(remote.learn));
  }
  // A completed attempt wins over an older draft restored by another device.
  for(const store of [merged.learn,merged.learn.itpExam,merged.learn.guided,merged.learn.writing,merged.learn.speaking,
    merged.learn.mockExam,merged.study.checks,merged.study.listening,merged.study.retries,
    merged.drill,...Object.values(merged.study.placement||{})]){
    if(!store?.history?.length)continue;
    const completed=d=>d?.started&&store.history.some(a=>['writing','speaking','mockExam'].includes(d.kind)?a.id===d.id:a.started===d.started&&a.pack===d.pack);
    for(const [id,d] of Object.entries(store.drafts||{}))if(completed(d))delete store.drafts[id];
    if(completed(store.draft))store.draft=null;
  }
  return merged;
}

export async function exchange(client,owner,state,onRevision=()=>{},signal){
  // Compare and swap. On insert races or a concurrent update, re-read before retrying.
  for(let retry=0;retry<4;retry++){
    const table=()=>client.from('rung_progress');
    const lookup=table().select('revision,payload').eq('user_id',owner);
    const {data,error}=await (signal?lookup.abortSignal(signal):lookup).maybeSingle();
    if(error)throw error;
    const remote=data?.payload||empty();
    const payload=mergeProgress(state.base,state.data,remote);
    if(same(payload,remote)){
      onRevision(data?.revision??0);
      return remote;
    }
    const query=data?table().update({revision:data.revision+1,payload})
      .eq('user_id',owner).eq('revision',data.revision):table().insert({user_id:owner,payload});
    if(signal)query.abortSignal(signal);
    const saved=await query.select('revision').maybeSingle();
    if(saved.error?.code==='23505')continue;
    if(saved.error)throw saved.error;
    if(saved.data){
      onRevision(saved.data.revision);
      return payload;
    }
  }
  throw Error('Perubahan bersamaan. Coba lagi.');
}
