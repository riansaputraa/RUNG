const minute=60_000;

export const examItems=section=>section.blocks.flatMap(block=>block.items);

export function startMock(form,now,id){
  return {kind:'mockExam',training:'test',id,pack:form.id,version:form.version,started:now,
    updated:now,index:0,itemStarted:now,end:now+form.sections[0].minutes*minute,answers:{},audio:{},timeouts:[]};
}

export function advanceMock(form,attempt,now,submit=false){
  let state=attempt;
  while(!state.time&&(state.end<=now||submit)){
    const expired=state.end<=now;
    const boundary=expired?state.end:now;
    const index=state.index+1;
    const next=form.sections[index];
    const timeouts=expired?[...state.timeouts,state.index]:state.timeouts;
    state=next?{...state,index,item:0,itemStarted:boundary,timeouts,updated:now,end:boundary+next.minutes*minute}:
      {...state,timeouts,updated:now,time:boundary};
    submit=false;
  }
  return state;
}

export function answerMock(form,attempt,itemId,value,now){
  const live=advanceMock(form,attempt,now);
  if(live!==attempt||live.time)return live;
  const item=examItems(form.sections[live.index]).find(item=>item.id===itemId);
  if(!item)return live;
  const valid=item.options?Number.isInteger(value)&&value>=0&&value<item.options.length:typeof value==='string';
  if(!valid)return live;
  return {...live,answers:{...live.answers,[itemId]:typeof value==='string'?value.slice(0,16_000):value},updated:now};
}

export function applyMock(store,state){
  if(store.history.some(row=>row.id===state.id))return;
  if(state.time){
    store.history.unshift(state);
    if(store.drafts[state.pack]?.id===state.id)delete store.drafts[state.pack];
  }else{
    store.drafts[state.pack]=state;
  }
}

const normalize=value=>String(value??'').trim().toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ');
export const isBlank=value=>value==null||typeof value==='string'&&!value.trim();

export function scoreSection(section,answers){
  const items=examItems(section).filter(item=>item.key!==undefined);
  const correct=(item,value)=>Array.isArray(item.key)?
    item.key.some(answer=>normalize(value)===normalize(answer)):value===item.key;
  const rows=items.map(item=>{
    const given=answers[item.id];
    return {item,given,right:!isBlank(given)&&correct(item,given)};
  });
  return {rows,total:rows.length,right:rows.filter(row=>row.right).length};
}
