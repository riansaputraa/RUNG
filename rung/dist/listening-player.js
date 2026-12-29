// One active player for a question or its entire review page.
const listeningPlayer=(()=>{
  let dispose,source,rate=1;
  function mount(){
    dispose?.();
    dispose=null;
    const root=document.querySelector('.listen-player');
    if(!root)return;
    const audio=root.querySelector('audio');
    const toggle=root.querySelector('.listen-toggle');
    const replay=root.querySelector('.listen-replay');
    const slider=root.querySelector('input');
    const speed=root.querySelector('select');
    const clock=root.querySelector('.listen-clock');
    const notice=root.querySelector('.listen-notice');
    const retry=notice.querySelector('button');
    const lines=[...root.querySelectorAll('[data-cue]')];
    let request,timeout,frame,clip=null,ready=false,position=0,retrying=false;
    speed.value=String(rate);

    function report(text,failed=false){
      notice.hidden=!text;
      notice.querySelector('span').textContent=text;
      retry.hidden=!failed;
    }
    function controls(enabled){
      ready=enabled;
      toggle.disabled=slider.disabled=!enabled;
      if(replay)replay.disabled=!enabled;
      lines.forEach(button=>button.disabled=!enabled);
    }
    function buttonState(){
      const active=!audio.paused;
      toggle.innerHTML=ico(active?'pause':'play',23);
      toggle.setAttribute('aria-label',active?'Jeda percakapan':'Putar percakapan');
      for(const button of main.querySelectorAll('[data-cue]')){
        const playing=active&&Number(button.dataset.cue)===clip;
        button.setAttribute('aria-pressed',String(playing));
        if(button.matches('.listen-evidence')){
          button.innerHTML=ico(playing?'pause':'circle-play',19)+(playing?' Jeda cuplikan':' Dengarkan bukti')+
            ' · '+listening.stamp(listening.lines[button.dataset.cue].start);
        }
      }
    }
    function update(){
      if(ready&&!audio.error)position=audio.currentTime;
      const t=position;
      const total=audio.duration||listening.duration;
      const elapsed=listening.stamp(t>=total?Math.round(total):t);
      slider.value=t;
      slider.setAttribute('aria-valuetext',elapsed);
      root.style.setProperty('--played',Math.min(100,t*100/total)+'%');
      clock.textContent=elapsed+' / '+listening.stamp(Math.round(total));
      lines.forEach((button,i)=>button.classList.toggle('speaking',
        !audio.paused&&t>=listening.lines[i].start&&t<listening.endOf(i)));
    }
    function tick(){
      cancelAnimationFrame(frame);
      if(clip!==null&&audio.currentTime>=listening.endOf(clip)){
        audio.pause();
        clip=null;
      }
      update();
      if(!audio.paused&&clip!==null)frame=requestAnimationFrame(tick);
    }
    function failed(){
      if(request?.signal.aborted)return;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      request?.abort();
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
          const response=await fetch(listening.pack.src,{signal,priority:'high',cache:retrying?'reload':'default'});
          if(!response.ok)throw Error('Audio unavailable');
          const data=await response.blob();
          if(signal.aborted)return;
          source=URL.createObjectURL(data);
        }
        audio.src=source||listening.pack.src;
        audio.load();
      }catch{
        if(!signal.aborted)failed();
      }
    }
    audio.onloadedmetadata=()=>{
      if(request.signal.aborted)return;
      clearTimeout(timeout);
      controls(true);
      slider.max=audio.duration;
      if(position)audio.currentTime=Math.min(position,audio.duration);
      audio.playbackRate=rate;
      report('');
      update();
      if(retrying&&document.activeElement===document.body)toggle.focus({preventScroll:true});
      retrying=false;
    };
    audio.onerror=()=>{
      // Some media engines decode MP3 over HTTP but reject the same bytes as a blob.
      if(!request.signal.aborted&&source?.startsWith('blob:')&&audio.error?.code===4){
        URL.revokeObjectURL(source);
        source=listening.pack.src;
        audio.src=source;
        audio.load();
      }else failed();
    };
    audio.onplay=()=>{buttonState();tick()};
    audio.onpause=()=>{buttonState();update()};
    audio.onended=()=>{clip=null;buttonState();update()};
    audio.ontimeupdate=tick;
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
      if(!button)return;
      if(!ready){
        (retry.hidden?notice:retry).scrollIntoView({block:'center'});
        if(!retry.hidden)retry.focus({preventScroll:true});
        return;
      }
      const i=Number(button.dataset.cue);
      if(clip===i&&!audio.paused)audio.pause();
      else start(listening.lines[i].start,i);
    }
    main.addEventListener('click',cue);
    toggle.onclick=()=>{
      if(!audio.paused)audio.pause();
      else if(audio.ended)start(0);
      else play();
    };
    if(replay)replay.onclick=()=>start(0);
    slider.oninput=()=>{
      clip=null;
      audio.currentTime=Number(slider.value);
      buttonState();
      update();
    };
    speed.onchange=()=>{rate=audio.playbackRate=Number(speed.value)};
    retry.onclick=()=>{retrying=true;load()};
    dispose=()=>{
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
