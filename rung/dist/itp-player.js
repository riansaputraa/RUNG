// One recording runs against the section clock. A reload or a network error
// may skip elapsed audio but must never restart the section.
const itpPlayer=(()=>{
  const src='./assets/itp-01.mp3';
  const sound=new Audio();
  let pending,url,owner=null,blocked=false,failed=false;
  const status=()=>failed?'error':!url?'loading':blocked?'blocked':'ready';
  function loadTrack(value){
    return new Promise((resolve,reject)=>{
      const done=error=>{
        sound.onloadedmetadata=sound.onerror=null;
        clearTimeout(timeout);
        if(error)reject(error);
        else resolve(value);
      };
      const timeout=setTimeout(()=>done(Error('Audio timeout')),15000);
      sound.onloadedmetadata=()=>done();
      sound.onerror=()=>done(sound.error);
      sound.preload='auto';
      sound.src=value;
      sound.load();
    });
  }
  function prepare(){
    if(pending)return pending;
    failed=false;
    // A local blob allows an exact resume even on static hosts without Range.
    pending=(async()=>{
      if(location.protocol==='file:')return loadTrack(src);
      const response=await fetch(src);
      if(!response.ok)throw Error();
      const blob=URL.createObjectURL(await response.blob());
      try{return await loadTrack(blob)}
      catch(error){
        URL.revokeObjectURL(blob);
        if(error.code!==4)throw error;
        // WebKit can reject blob MP3s. Verify the direct file before starting the timer.
        return loadTrack(src);
      }
    })().then(value=>{url=value}).catch(()=>{failed=true;pending=null});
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
  sound.addEventListener('error',()=>{if(url)failed=true});
  sound.addEventListener('pause',()=>{if(owner&&!sound.ended)blocked=true});
  sound.addEventListener('playing',()=>{blocked=false});
  return {mount,status,prepare,retry,follow,cursor:()=>sound.currentTime};
})();
