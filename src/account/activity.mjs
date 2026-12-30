// Subscribe only while the calendar is visible. Never trust a message as evidence of
// activity. It can only invalidate the current user's cached, RLS-protected revision.
export function watchActivity(client,owner,current,changed){
  let channel,timer,disposed=false;
  const visible=()=>!disposed&&!document.hidden&&navigator.onLine&&current();
  async function check(active){
    const {data,error}=await client.from('rung_progress').select('revision')
      .eq('user_id',owner).maybeSingle();
    if(!error&&data&&visible()&&channel===active)changed(data.revision);
  }
  function disconnect(){
    clearTimeout(timer);
    const old=channel;
    channel=undefined;
    if(old)void client.removeChannel(old);
  }
  function connect(){
    if(!visible())return disconnect();
    if(channel)return;
    clearTimeout(timer);
    const active=client.channel('streak:'+owner,{config:{private:true}});
    channel=active;
    active.on('broadcast',{event:'activity'},({payload})=>{
      if(visible()&&channel===active)changed(payload?.revision);
    }).subscribe(status=>{
      if(channel!==active||!visible())return;
      // A write may have committed between the initial read and the channel joining.
      if(status==='SUBSCRIBED')void check(active);
      if(['TIMED_OUT','CHANNEL_ERROR','CLOSED'].includes(status)){
        disconnect();
        // Keep normal focus/online sync. Back off instead of polling the payload.
        timer=setTimeout(connect,60000);
      }
    });
  }
  document.addEventListener('visibilitychange',connect);
  window.addEventListener('offline',disconnect);
  window.addEventListener('online',connect);
  connect();
  return ()=>{
    disposed=true;
    disconnect();
    document.removeEventListener('visibilitychange',connect);
    window.removeEventListener('offline',disconnect);
    window.removeEventListener('online',connect);
  };
}
