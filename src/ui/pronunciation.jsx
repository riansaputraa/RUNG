import {useEffect,useRef,useState} from 'react';
import {Heading,Icon} from './shared.jsx';
import chapters from './pronunciation.json' with {type:'json'};
import {pronunciationPacks} from './pronunciation-practice.mjs';

export function PronunciationLink(){
  return <a className="reading-link glass" href="#belajar/pelafalan">
    <Icon name="audio-lines" size={21}/><strong>Pelafalan Beta</strong>
    <small>{chapters.length} materi · Dengarkan dan tirukan</small><Icon name="arrow" size={17}/>
  </a>;
}

export function PronunciationPracticeLink(){
  return <a className="reading-link glass" href="#bank/pelafalan">
    <Icon name="audio-lines" size={21}/><strong>Latihan pelafalan Beta</strong>
    <small>Identifikasi bunyi · Tanpa mikrofon</small><Icon name="arrow" size={17}/>
  </a>;
}

export function PronunciationPractice(){
  return <section className="pronunciation-page">
    <div className="section-head">
      <div><h2>Latihan pelafalan Beta</h2><p>Contoh audio sintetis masih menunggu validasi penilai. Nilai hanya dihitung dari jawaban identifikasi.</p></div>
      <a className="small-btn" href="#belajar/pelafalan">Buka materi pelafalan</a>
    </div>
    <div className="pronunciation-list">{pronunciationPacks.map(pack=>
      <a key={pack.id} className="glass pronunciation-card" href={'#latihan/'+pack.id}>
        <small>{pack.level} · {pack.questions.length} soal</small>
        <h2>{pack.shortTitle}</h2><p>{pack.description}</p>
      </a>)}</div>
  </section>;
}

export function Recorder({example,visible=true,session=false,maxSeconds=30}){
  const [state,setState]=useState('idle'),[message,setMessage]=useState(''),[source,setSource]=useState('');
  const active=useRef(null),clip=useRef(''),mounted=useRef(false),pending=useRef(null),playback=useRef(null);
  function removeClip(){
    if(clip.current)URL.revokeObjectURL(clip.current);
    clip.current='';
  }
  function release(run){
    if(!run)return;
    clearTimeout(run.timer);
    run.stream.getTracks().forEach(track=>track.stop());
  }
  useEffect(()=>{
    if(visible)return;
    pending.current=null;
    example.current?.pause();
    playback.current?.pause();
    const run=active.current;
    if(run?.recorder.state==='recording')run.recorder.stop();
    if(!run)setState('idle');
  },[visible,example]);
  useEffect(()=>{
    mounted.current=true;
    function discard(){
      pending.current=null;
      playback.current?.pause();
      const run=active.current;
      active.current=null;
      if(run)run.recorder.onstop=run.recorder.onerror=run.recorder.ondataavailable=null;
      if(run?.recorder.state==='recording')run.recorder.stop();
      release(run);
      removeClip();
    }
    function leave(){
      discard();
      setState('idle');setMessage('');setSource('');
    }
    window.addEventListener('pagehide',leave);
    return ()=>{
      mounted.current=false;
      window.removeEventListener('pagehide',leave);
      discard();
    };
  },[]);
  async function start(){
    if(pending.current||active.current)return;
    if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){
      setMessage('Perekam tidak tersedia. Kamu masih bisa mendengarkan dan menirukan contoh.');
      return;
    }
    const ticket=Symbol();
    pending.current=ticket;
    setState('waiting');setMessage('Menunggu izin mikrofon…');
    let stream;
    try{
      stream=await navigator.mediaDevices.getUserMedia({audio:true});
      if(!mounted.current||pending.current!==ticket){
        stream.getTracks().forEach(track=>track.stop());
        return;
      }
      example.current?.pause();
      playback.current?.pause();
      const recorder=new MediaRecorder(stream);
      const run={recorder,stream,timer:null};
      active.current=run;
      const parts=[];
      recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
      recorder.onerror=()=>{
        release(run);
        if(active.current!==run||!mounted.current)return;
        active.current=null;
        setState('idle');setMessage('Rekaman terhenti. Coba lagi atau lanjut tanpa merekam.');
      };
      recorder.onstop=()=>{
        release(run);
        if(active.current!==run||!mounted.current)return;
        active.current=null;setState('idle');
        if(!parts.length){setMessage('Belum ada suara terekam. Coba rekam lagi.');return}
        removeClip();
        clip.current=URL.createObjectURL(new Blob(parts,{type:recorder.mimeType}));
        setSource(clip.current);setMessage('Rekaman siap diputar.');
      };
      recorder.start();
      run.timer=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},maxSeconds*1000);
      setState('recording');setMessage('Merekam hingga '+maxSeconds+' detik.');
    }catch(error){
      if(stream)stream.getTracks().forEach(track=>track.stop());
      if(!mounted.current||pending.current!==ticket)return;
      active.current=null;
      setState('idle');
      setMessage(error.name==='NotAllowedError'?'Izin mikrofon ditolak. Kamu bisa tetap berlatih tanpa rekaman.':
        error.name==='NotFoundError'?'Mikrofon tidak ditemukan. Kamu bisa tetap berlatih tanpa rekaman.':
          'Perekam tidak bisa dimulai. Coba lagi atau lanjut tanpa merekam.');
    }finally{if(pending.current===ticket)pending.current=null}
  }
  useEffect(()=>{
    const sound=example.current;
    const pause=()=>playback.current?.pause();
    sound?.addEventListener('play',pause);
    return ()=>sound?.removeEventListener('play',pause);
  },[example]);
  return <section className="glass pronunciation-card">
    <h2>Rekam dan bandingkan</h2>
    <p>{session?'Rekaman dapat diputar ulang selama latihan ini terbuka.':'Rekaman hanya ada di tab ini. Pindah contoh, menutup halaman, atau menekan Hapus akan membuangnya.'}</p>
    <div className="pronunciation-actions">
      {state==='recording'?<button type="button" className="small-btn" onClick={()=>{
        const run=active.current;
        if(run?.recorder.state==='recording')run.recorder.stop();
      }}>Hentikan rekaman</button>:
        <button type="button" className="small-btn" onClick={start} disabled={state==='waiting'}>{source?'Rekam ulang':'Mulai rekam'}</button>}
      {source&&state==='idle'&&<button type="button" className="small-btn" onClick={()=>{
        playback.current?.pause();removeClip();setSource('');setMessage('Rekaman dihapus.');
      }}>Hapus rekaman</button>}
    </div>
    {message&&<p role="status">{message}</p>}
    {source&&<audio key={source} ref={playback} controls src={source} aria-label="Putar rekaman saya"
      onPlay={()=>example.current?.pause()}/>}
  </section>;
}

function Chapter({chapter}){
  const [index,setIndex]=useState(0),[accent,setAccent]=useState('us');
  const example=useRef(null);
  const [text,usIpa,meaning,ukIpa]=chapter.samples[index];
  const ipa=accent==='uk'&&ukIpa?ukIpa:usIpa;
  const next=chapters[chapters.indexOf(chapter)+1];
  return <>
    <Heading title={chapter.title}><span>Beta · {chapter.level}</span></Heading>
    <section className="glass pronunciation-card">
      <h2>Perhatikan bunyinya</h2>
      <p lang="en">{chapter.en}</p><p>{chapter.idText}</p>
    </section>
    <section className="glass pronunciation-card">
      <h2>Dengarkan dan tirukan</h2>
      <div className="pronunciation-actions">{chapter.samples.map(([sample],i)=>
        <button key={sample} type="button" lang="en" aria-pressed={index===i} className="small-btn"
          onClick={()=>setIndex(i)}>{sample}</button>)}</div>
      <p><strong lang="en">{text}</strong>{ipa&&<span className="pronunciation-ipa"> {ipa}</span>} · {meaning}</p>
      <label className="pronunciation-accent">Contoh aksen <select value={accent} onChange={e=>setAccent(e.target.value)}>
        <option value="us">Inggris Amerika</option><option value="uk">Inggris Britania</option>
      </select></label>
      <audio ref={example} controls preload="none" aria-label="Putar contoh pelafalan"
        src={'./assets/pron-'+chapter.id+'-'+(index+1)+'-'+accent+'.mp3'}/>
      <p>{chapter.listen}</p>
      <a className="small-btn" href={'#kamus/cari/'+encodeURIComponent(text.replace(/[.?]$/,''))}>Cari di Kamus</a>
    </section>
    <Recorder key={chapter.id+'-'+index} example={example}/>
    <a className="small-btn" href="#bank/pelafalan">Latihan pelafalan di Bank Soal</a>
    {next&&<a className="small-btn" href={'#belajar/pelafalan/'+next.id}>Lanjut ke {next.title}</a>}
  </>;
}

export function Pronunciation(){
  const chapter=chapters.find(c=>c.id===location.hash.split('/')[2]);
  return <div className="pronunciation-page">
    <a href={chapter?'#belajar/pelafalan':'#belajar'}>← {chapter?'Daftar pelafalan':'Belajar'}</a>
    <p className="hint pronunciation-note">Pelafalan Beta. Contoh audio sintetis masih menunggu validasi penilai. Gunakan rekamanmu untuk membandingkan sendiri pelafalan.</p>
    {chapter?<Chapter key={chapter.id} chapter={chapter}/>:<>
      <Heading title="Pelafalan Beta"/>
      <a className="small-btn" href="#bank/pelafalan">Latihan pelafalan di Bank Soal</a>
      <div className="pronunciation-list">{chapters.map(c=><a className="glass pronunciation-card" key={c.id}
        href={'#belajar/pelafalan/'+c.id}><small>{c.level}</small><h2>{c.title}</h2></a>)}</div>
    </>}
  </div>;
}
