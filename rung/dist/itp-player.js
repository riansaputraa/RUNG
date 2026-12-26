// One recording runs against the section clock. A reload or a network error
// may skip elapsed audio but must never restart the section.
const itpPlayer=(()=>{
  const src='./assets/itp-01.mp3';
  const sound=new Audio();
  let pending,url,owner=null,blocked=false,failed=false;
  const status=()=>failed?'error':!url?'loading':blocked?'blocked':'ready';
  function prepare(){
    if(pending)return pending;
    failed=false;
    // A local blob allows an exact resume even on static hosts without Range.
    pending=(async()=>{
      if(location.protocol==='file:')return src;
      const response=await fetch(src);
      if(!response.ok)throw Error();
      return URL.createObjectURL(await response.blob());
    })().then(value=>{
      url=value;
      sound.src=value;
      sound.preload='auto';
    }).catch(()=>{failed=true;pending=null});
    return pending;
  }
  function stop(){
    owner=null;
    blocked=false;
    sound.pause();
  }
  function follow(d){
    if(!url||owner!==d.started||sound.readyState<1)return;
    const elapsed=itpExam.elapsed(d,Date.now());
    if(sound.currentTime+0.65<elapsed)sound.currentTime=elapsed;
  }
  async function play(d){
    owner=d.started;
    blocked=false;
    if(!url)await prepare();
    if(!url||owner!==d.started||d.section!==0||Date.now()>=d.end)return;
    const elapsed=itpExam.elapsed(d,Date.now());
    if(sound.currentTime<elapsed||sound.currentTime>elapsed+1)sound.currentTime=elapsed;
    try{await sound.play()}
    catch(error){
      if(error.name==='NotAllowedError')blocked=true;
      else if(error.name!=='AbortError')failed=true;
    }
  }
  function retry(d){
    if(failed){
      if(url?.startsWith('blob:'))URL.revokeObjectURL(url);
      url=pending=null;
    }
    if(d)return play(d);
    return prepare();
  }
  function mount(d){
    if(!d||d.section!==0)return stop();
    if(owner!==d.started)play(d);
    follow(d);
  }
  sound.addEventListener('error',()=>{failed=true});
  sound.addEventListener('pause',()=>{if(owner&&!sound.ended)blocked=true});
  sound.addEventListener('playing',()=>{blocked=false});
  return {mount,status,prepare,retry,follow};
})();
