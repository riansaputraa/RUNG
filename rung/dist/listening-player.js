// One active player for a question or its entire review page.
const listeningPlayer=(()=>{
  let dispose,source,lastPath;
  function mount(){
    dispose?.();
    dispose=null;
    const root=document.querySelector('.listen-player');
    if(!root)return;
    const id=root.dataset.pack;
    const pack=globalThis.rungUI?.audio?.().pack(id)||listening.pack;
    const script=pack.lines||listening.lines;
    const duration=pack.duration||listening.duration;
    const endOf=i=>script[i+1]?.start??duration;
    const locked=root.hasAttribute('data-locked');
    const segment=root.hasAttribute('data-segment')?Number(root.dataset.segment):null;
    const sample=pack.clips?.[segment];
    const path=sample?.src||pack.src;
    const startAt=sample||segment===null?0:script[segment].start;
    let finishAt=sample?1:segment===null?duration:endOf(segment);
    const view=root.dataset.view;
    const owner=db;
    const draft=view==='exercise'?draftFor(id):null;
    const cursorKey=segment===null?'full':'cue-'+segment;
    const cursor=draft?.audioCursor?.[cursorKey]||(view==='library'&&db.audioPositions?.[id]);
    const blocked=()=>locked&&draft?.audioCursor?.[cursorKey]?.done;
    let chosenRate=cursor?.rate;
    let rate=locked?1:chosenRate||globalThis.rungUI?.prefs().speed||1;
    if(lastPath!==path){
      if(source?.startsWith('blob:'))URL.revokeObjectURL(source);
      source=null;
      lastPath=path;
    }
    const audio=root.querySelector('audio');
    const toggle=root.querySelector('.listen-toggle');
    const replay=root.querySelector('.listen-replay');
    const slider=root.querySelector('input');
    const speed=root.querySelector('select');
    const clock=root.querySelector('.listen-clock');
    const notice=root.querySelector('.listen-notice');
    const retry=notice.querySelector('button');
    const lines=[...root.querySelectorAll('[data-cue]')];
    let request,timeout,frame,clip=null,ready=false,position=cursor?.position??startAt,retrying=false;
    let checkpoint=position,interacted=false;
    if(speed)speed.value=String(rate);
    function persist(done=false){
      if(owner!==db||view==='review'||!ready||blocked()||!interacted)return;
      const state={position:done&&!locked?startAt:Math.min(finishAt,Math.max(startAt,audio.currentTime)),done};
      if(!locked&&chosenRate)state.rate=chosenRate;
      checkpoint=state.position;
      if(draft&&draftFor(id)===draft){
        (draft.audioCursor??={})[cursorKey]=state;
        saveDraft(id);
      }else if(view==='library'){
        (db.audioPositions??={})[id]=state;
        save();
      }
    }

    function report(text,failed=false){
      notice.hidden=!text;
      notice.querySelector('span').textContent=text;
      retry.hidden=!failed;
    }
    function controls(enabled){
      ready=enabled;
      toggle.disabled=!enabled||blocked();
      if(slider)slider.disabled=!enabled;
      if(replay)replay.disabled=!enabled;
      lines.forEach(button=>button.disabled=!enabled);
    }
    function buttonState(){
      const active=!audio.paused;
      toggle.innerHTML=ico(active?'pause':'play',23);
      toggle.setAttribute('aria-label',(active?'Jeda ':'Putar ')+(sample?'cuplikan':pack.kind==='Monolog'?'monolog':'percakapan'));
      for(const button of main.querySelectorAll('[data-cue]')){
        const playing=active&&Number(button.dataset.cue)===clip;
        button.setAttribute('aria-pressed',String(playing));
        if(button.matches('.listen-evidence')){
          button.innerHTML=ico(playing?'pause':'circle-play',19)+(playing?' Jeda cuplikan':' Dengarkan bukti')+
            ' · '+listening.stamp(script[button.dataset.cue].start);
        }
      }
    }
    function update(){
      if(ready&&!audio.error)position=audio.currentTime;
      const total=finishAt-startAt;
      const t=Math.min(total,Math.max(0,position-startAt));
      const elapsed=listening.stamp(t>=total?Math.round(total):t);
      if(slider){slider.value=t;slider.setAttribute('aria-valuetext',elapsed)}
      root.style.setProperty('--played',Math.min(100,t*100/total)+'%');
      clock.textContent=elapsed+' / '+listening.stamp(Math.round(total));
      lines.forEach((button,i)=>button.classList.toggle('speaking',
        !audio.paused&&position>=script[i].start&&position<endOf(i)));
    }
    function tick(){
      cancelAnimationFrame(frame);
      if(ready&&audio.currentTime>=(clip===null?finishAt:endOf(clip))){
        if(clip===null||segment!==null)finish();
        audio.pause();
        clip=null;
      }
      update();
      if(!audio.paused&&Math.abs(position-checkpoint)>=4)persist();
      if(!audio.paused&&(clip!==null||segment!==null))frame=requestAnimationFrame(tick);
    }
    function finish(){
      persist(true);
      if(locked){toggle.disabled=true;report('Audio selesai. Lanjutkan menjawab.')}
    }
    function failed(){
      if(request?.signal.aborted)return;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      request?.abort();
      persist();
      controls(false);
      audio.pause();
      if(source?.startsWith('blob:'))URL.revokeObjectURL(source);
      source=null;
      report('Audio gagal dimuat. Jawabanmu tetap ada.',true);
    }
    async function load(){
      controls(false);
      report('Memuat audio…');
      request=new AbortController();
      const {signal}=request;
      timeout=setTimeout(failed,15000);
      try{
        // A local static server may ignore byte ranges. Load this short MP3
        // once as a seekable blob so every replay starts at the right word.
        if(!source&&location.protocol!=='file:'){
          const response=await fetch(path,{signal,priority:'high',cache:retrying?'reload':'default'});
          if(!response.ok)throw Error('Audio unavailable');
          const data=await response.blob();
          if(signal.aborted)return;
          source=URL.createObjectURL(data);
        }
        audio.src=source||path;
        audio.load();
      }catch{
        if(!signal.aborted)failed();
      }
    }
    audio.onloadedmetadata=()=>{
      if(request.signal.aborted)return;
      clearTimeout(timeout);
      if(sample&&Number.isFinite(audio.duration)&&audio.duration>0)finishAt=audio.duration;
      controls(true);
      if(slider)slider.max=finishAt-startAt;
      if(position)audio.currentTime=Math.min(Math.max(position,startAt),finishAt);
      audio.playbackRate=rate;
      report(blocked()?'Audio selesai. Lanjutkan menjawab.':'');
      update();
      if(retrying&&document.activeElement===document.body)toggle.focus({preventScroll:true});
      retrying=false;
    };
    audio.onerror=()=>{
      // Some media engines decode MP3 over HTTP but reject the same bytes as a blob.
      if(!request.signal.aborted&&source?.startsWith('blob:')&&audio.error?.code===4){
        URL.revokeObjectURL(source);
        source=path;
        audio.src=source;
        audio.load();
      }else failed();
    };
    audio.onplay=()=>{interacted=true;buttonState();tick()};
    audio.onpause=()=>{buttonState();update();persist(audio.currentTime>=finishAt)};
    audio.onended=()=>{finish();clip=null;buttonState();update()};
    audio.ontimeupdate=tick;
    const leave=()=>persist(audio.ended||audio.currentTime>=finishAt);
    window.addEventListener('pagehide',leave);
    function play(){
      audio.play().catch(error=>{
        if(!root.isConnected||error.name==='AbortError')return;
        if(error.name==='NotAllowedError')report('Tekan putar untuk memulai audio.');
        else failed();
      });
    }
    function start(t,segment=null){
      clip=segment;
      audio.currentTime=t;
      play();
      buttonState();
      tick();
    }
    function cue(event){
      const button=event.target.closest('[data-cue]');
      if(!button||locked)return;
      if(!ready){
        (retry.hidden?notice:retry).scrollIntoView({block:'center'});
        if(!retry.hidden)retry.focus({preventScroll:true});
        return;
      }
      const i=Number(button.dataset.cue);
      if(clip===i&&!audio.paused)audio.pause();
      else start(script[i].start,i);
    }
    main.addEventListener('click',cue);
    toggle.onclick=()=>{
      if(!audio.paused)audio.pause();
      else if(blocked())return;
      else if(audio.ended||audio.currentTime>=finishAt-.001)start(startAt);
      else play();
    };
    if(replay)replay.onclick=()=>start(startAt);
    if(slider)slider.oninput=()=>{
      interacted=true;
      clip=null;
      audio.currentTime=startAt+Number(slider.value);
      buttonState();
      update();
      persist();
    };
    if(speed)speed.onchange=()=>{interacted=true;chosenRate=rate=audio.playbackRate=Number(speed.value);persist()};
    retry.onclick=()=>{retrying=true;load()};
    dispose=()=>{
      window.removeEventListener('pagehide',leave);
      leave();
      request.abort();
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      main.removeEventListener('click',cue);
      audio.onerror=audio.onloadedmetadata=audio.onplay=audio.onpause=audio.ontimeupdate=audio.onended=null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    };
    load();
  }
  return {mount};
})();
