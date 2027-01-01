// Keep telemetry separate from progress and never enqueue user-entered text.
export function usage(client,current,identity){
  const pending=new Map();
  let owner, scheduled, running=false, lastInput=0, lastPulse=0, initialized=false;

  function reset(){
    const id=current()?identity():null;
    if(id===owner)return;
    owner=id;
    pending.clear();
    lastInput=id?Date.now():0;
    lastPulse=0;
  }
  function schedule(){
    if(!scheduled)scheduled=setTimeout(flush,450);
  }
  async function flush(){
    clearTimeout(scheduled);
    scheduled=undefined;
    reset();
    if(!owner||running||!navigator.onLine)return;
    const now=Date.now();
    const pulse=document.visibilityState==='visible'&&now-lastInput<120000&&now-lastPulse>=55000;
    if(!pulse&&!pending.size)return;
    const actor=owner;
    const events=[...pending.entries()].slice(0,160);
    running=true;
    try{
      const {error}=await client.rpc('rung_observe',{p_events:events.map(([,event])=>event),p_presence:pulse});
      if(!error&&identity()===actor){
        for(const [id] of events)pending.delete(id);
        if(pulse)lastPulse=now;
        if(pending.size)schedule();
      }
    }catch{/* Telemetry must never interrupt navigation or a completed exercise. */}
    finally{running=false}
  }
  function touch(){
    reset();
    if(!owner||document.visibilityState!=='visible')return;
    lastInput=Date.now();
    if(lastInput-lastPulse>=55000)schedule();
  }
  function init(){
    if(initialized)return;
    initialized=true;
    window.addEventListener('pointerdown',touch,{passive:true});
    window.addEventListener('keydown',touch);
    window.addEventListener('online',schedule);
    document.addEventListener('visibilitychange',touch);
    setInterval(schedule,55000);
    touch();
  }
  function identityChanged(){
    reset();
    if(owner&&!lastPulse)schedule();
  }
  function record(events){
    reset();
    if(!owner)return;
    for(const event of events){
      const key=[event.kind,event.event_key,event.content].join('|');
      if(pending.size>=480&&!pending.has(key))break;
      pending.set(key,event);
    }
    schedule();
  }
  return {init,identityChanged,record};
}
