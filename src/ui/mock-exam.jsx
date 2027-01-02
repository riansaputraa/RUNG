import {useEffect,useRef,useState} from 'react';
import {Go,Heading} from './shared.jsx';
import {mockForm,mockScripts,repeatAnswer} from './mock-content.mjs';
import {advanceMock,answerMock,applyMock,examItems,isBlank,scoreSection,startMock} from './mock-exam.mjs';

const back='bank/tryout';
const clock=ms=>{
  const sec=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
};
const getStore=()=>db.mockExam;
const ensureStore=()=>db.mockExam??={drafts:{},history:[]};
const savedAttempt=(form,id)=>getStore()?.history.find(row=>row.id===id)||
  (getStore()?.drafts[form.id]?.id===id?getStore().drafts[form.id]:undefined);
const persist=state=>{
  const store=ensureStore();
  const alreadyDone=store.history.some(row=>row.id===state.id);
  applyMock(store,state);
  if(state.time&&!alreadyDone)markActivity(state.time);
  if(!alreadyDone)save();
};

function TestAudio({asset,label,started,start}){
  const player=useRef(null),resume=useRef(0);
  const [message,setMessage]=useState('');
  const [playing,setPlaying]=useState(false),[ended,setEnded]=useState(false);
  const [ready,setReady]=useState(false);
  const play=async()=>{
    const audio=player.current;
    if(!audio||!Number.isFinite(audio.duration)||!audio.duration||!ready||playing||ended)return;
    const section=audio.closest('.mock-exam');
    if([...section.querySelectorAll('audio')].some(track=>track!==audio&&!track.paused&&!track.ended)){
      setMessage('Tunggu sampai audio yang sedang diputar selesai.');
      return;
    }
    const from=started?Math.max(resume.current,(Date.now()-started)/1000):0;
    if(from>=audio.duration){
      setEnded(true);
      return;
    }
    if(!started&&!start(audio.duration))return;
    try{
      audio.currentTime=from;
      await audio.play();
      setMessage('');
    }catch{
      setMessage('Audio belum bisa diputar. Coba lagi untuk melanjutkan dari posisi waktu sesi.');
    }
  };
  return <div className="mock-audio">
    <audio ref={player} src={'./assets/'+asset+'.mp3'} preload="metadata"
      onLoadedMetadata={e=>{
        setReady(true);
        if(started&&(Date.now()-started)/1000>=e.currentTarget.duration)setEnded(true);
      }}
      onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onEnded={()=>{setPlaying(false);setEnded(true)}}
      onTimeUpdate={e=>{resume.current=Math.max(resume.current,e.currentTarget.currentTime)}}
      onError={()=>{setPlaying(false);setReady(false);setMessage('Audio gagal dimuat. Periksa koneksi lalu muat ulang sesi. Timer tetap berjalan.')}}/>
    <button type="button" className="small-btn" disabled={!ready||playing||ended} onClick={play}>
      {ended?'Audio selesai':playing?'Audio sedang diputar':started?'Sambung audio':'Putar '+label+' sekali'}
    </button>
    {message&&<p role="status">{message}</p>}
  </div>;
}

function Prompt({item,index,value,change}){
  const id='mock-response-'+item.id;
  if(item.options)return <div className="mock-item" role="radiogroup" aria-labelledby={id}>
    <p id={id} className="mock-prompt">{index}. {item.prompt}</p>
    {item.options.map((option,i)=><label key={i} className="mock-choice">
      <input type="radio" name={id} checked={value===i} onChange={()=>change(i)}/><span>{option}</span>
    </label>)}
  </div>;
  if(item.spoken)return <div className="mock-item"><p><strong>{index}. {item.prompt}</strong></p>
    <p>Jawab dengan suara sendiri. RUNG menyimpan status giliran, tanpa merekam suara.</p>
    <label className="mock-choice"><input type="checkbox" checked={value==='spoken'} onChange={e=>change(e.target.checked?'spoken':'')}/>Saya sudah menjawab lisan</label>
  </div>;
  return <div className="mock-item"><label htmlFor={id}>{index}. {item.prompt}</label>
    {item.key!==undefined?<input id={id} type="text" autoComplete="off" spellCheck={false} value={value??''}
      onChange={e=>change(e.target.value)}/>:<textarea id={id} rows={7} value={value??''} maxLength={16000}
      onChange={e=>change(e.target.value)}/>}
  </div>;
}

function MockBlock({block,session,offset,onAnswer,onAudio,onlyItem}){
  return <section className="glass writing-card writing-stack mock-block">
    <h2 id={'mock-block-'+block.items[0].id} tabIndex={-1}>{block.title}</h2>
    {block.text&&<div className="mock-passage" lang="en">{block.text.split('\n\n').map((paragraph,i)=><p key={i}>{paragraph}</p>)}</div>}
    {block.table&&<table className="writing-chart"><caption>{block.tableCaption||'Kehadiran kelas per minggu'}</caption>
      <thead><tr>{block.table[0].map(value=><th scope="col" key={value}>{value}</th>)}</tr></thead>
      <tbody>{block.table.slice(1).map(([name,...cells])=><tr key={name}><th scope="row">{name}</th>
        {cells.map((value,i)=><td key={i}>{value}</td>)}</tr>)}</tbody>
    </table>}
    {block.audio&&<TestAudio asset={'mock-'+block.audio} label="audio" started={session.audio[block.audio]}
      start={duration=>onAudio(block.audio,duration)}/>}
    {block.items.map((item,i)=>onlyItem&&onlyItem!==item.id?null:<div key={item.id}>
      {item.cue&&<TestAudio asset={item.cue} label="prompt" started={session.audio[item.cue]} start={()=>onAudio(item.cue)}/>}
      <Prompt item={item} index={offset+i+1} value={session.answers[item.id]} change={value=>onAnswer(item.id,value)}/>
    </div>)}
  </section>;
}

export function MockExam({formId}){
  const form=mockForm(formId);
  return form?<MockSession key={form.id} form={form}/>:<div className="writing-page">
    <Heading title="Paket tidak ditemukan"/><Go to={back}>Daftar tryout</Go>
  </div>;
}

function MockSession({form}){
  const [stored,setStored]=useState(()=>getStore()?.drafts[form.id]);
  const [time,setTime]=useState(Date.now);
  const [confirming,setConfirming]=useState(false);
  const header=useRef(null);
  const usable=stored?.version===form.version;
  function update(next){
    persist(next);setStored(next);
    if(next.time)location.hash='progres/tryout/'+next.id;
  }
  function latest(){
    return savedAttempt(form,stored.id)||stored;
  }
  useEffect(()=>{
    if(!stored||!usable||stored.time)return;
    function tick(){
      const now=Date.now(),current=latest(),next=advanceMock(form,current,now);
      setTime(now);
      if(next!==current)update(next);
      else if(current.time)location.hash='progres/tryout/'+current.id;
      else if(current!==stored)setStored(current);
    }
    tick();
    const interval=setInterval(tick,250);
    window.addEventListener('focus',tick);
    return ()=>{clearInterval(interval);window.removeEventListener('focus',tick)};
  },[stored,usable]);
  useEffect(()=>{
    setConfirming(false);
    if(stored)header.current?.focus();
  },[stored?.index]);

  if(stored&&!usable)return <div className="writing-page"><Heading title="Versi paket berubah"/>
    <p>Draf versi lama tetap tersimpan di akun.</p><Go to={back}>Pilih paket lain</Go></div>;
  if(!stored)return <div className="writing-page mock-exam"><Go to={back} kind="small-btn">Daftar tryout</Go>
    <Heading title={form.title}/>
    <section className="glass writing-card writing-stack">
      <div><strong>Mode Tes · {form.pilot?'Paket latihan ringkas':'Paket latihan lengkap'}</strong><p>Beta · {form.format}</p></div>
      <ol className="mock-sections">{form.sections.map(section=><li key={section.name}>
        <strong>{section.name}</strong><span>{examItems(section).length} {['Writing','Speaking'].includes(section.name)?'tugas':'soal'} · {section.name==='Listening'&&section.audio==='ielts03-listening'
          ?'Audio 15:38':(section.name==='Listening'&&form.id.startsWith('ielts')?'Maks. ':'')+section.minutes+' menit'}</span>
      </li>)}</ol>
      <p>Timer terus berjalan setelah dimulai. Bagian yang sudah ditutup tidak bisa diedit. Kunci dan pembahasan muncul setelah sesi selesai.</p>
      <p>Lihat jumlah jawaban benar dan tinjau sendiri tugas menulis atau berbicara. Skor dan durasi latihan dapat berbeda dari ujian resmi.</p>
      <div><button type="button" className="small-btn writing-primary" onClick={()=>{
        const existing=getStore()?.drafts[form.id];
        update(existing||startMock(form,Date.now(),crypto.randomUUID()));
      }}>Mulai Mode Tes</button></div>
    </section>
  </div>;

  const section=form.sections[stored.index];
  let offset=0;
  const speaking=section.name==='Speaking';
  const spokenIndex=Math.min(stored.item??0,examItems(section).length-1);
  function commitAnswer(id,value){
    const current=latest(),next=answerMock(form,current,id,value,Date.now());
    if(next!==current)update(next);
  }
  function play(asset,duration){
    const now=Date.now(),current=latest(),live=advanceMock(form,current,now);
    if(live!==current){update(live);return false}
    if(live.time||live.index!==stored.index||live.audio[asset])return false;
    const end=asset.startsWith('ielts')?Math.min(live.end,now+Math.ceil(duration*1000)):live.end;
    update({...live,end,audio:{...live.audio,[asset]:now},updated:now});
    return true;
  }
  function nextItem(){
    const now=Date.now(),current=latest(),live=advanceMock(form,current,now);
    update(live!==current||live.time?live:{...live,item:spokenIndex+1,itemStarted:now,updated:now});
  }
  function submit(){
    const current=latest();
    if(current.index!==stored.index){setStored(current);return}
    update({...advanceMock(form,current,Date.now(),true),item:0});
  }
  const itemTotal=examItems(section).length;
  const spokenItem=speaking?examItems(section)[spokenIndex]:null;
  const prepEnds=spokenItem?.prep?(stored.itemStarted??time)+spokenItem.prep*1000:0;
  const spokenEnds=prepEnds+((spokenItem?.limit??0)*1000);
  const preparing=prepEnds>time;
  if(stored.time)return null;
  return <div className="writing-page mock-exam">
    <Go to={back} kind="small-btn">Daftar tryout</Go><Heading title={form.title}/>
    <div className="glass writing-card mock-time">
      <div><small>Mode Tes · Bagian {stored.index+1}/{form.sections.length}</small>
        <h2 ref={header} tabIndex={-1}>{section.name}</h2>
        {speaking&&<small>Giliran {spokenIndex+1}/{itemTotal}</small>}
        {prepEnds>0&&<p role="timer" aria-label="Waktu giliran">
          {preparing?'Persiapan '+clock(prepEnds-time):spokenEnds>time?'Berbicara '+clock(spokenEnds-time):'Waktu giliran habis'}
        </p>}
      </div>
      <strong role="timer" aria-label="Waktu tersisa">{clock(stored.end-time)}</strong>
    </div>
    <div key={stored.index} className="writing-stack">
      {!form.pilot&&!speaking&&section.blocks.length>1&&<label className="glass writing-card mock-jump">
        Lompat ke kelompok soal
        <select value="" onChange={event=>{
          const heading=document.getElementById('mock-block-'+event.target.value);
          heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start'});
        }}>
          <option value="" disabled>Pilih kelompok</option>
          {section.blocks.map(block=><option key={block.title} value={block.items[0].id}>{block.title}</option>)}
        </select>
      </label>}
      {section.audio&&<section className="glass writing-card writing-stack">
        <h2>Rekaman Listening</h2>
        <TestAudio asset={'mock-'+section.audio} label="audio" started={stored.audio[section.audio]}
          start={duration=>play(section.audio,duration)}/>
      </section>}
      {section.blocks.map(block=>{
      const before=offset;
      offset+=block.items.length;
      if(speaking&&(spokenIndex<before||spokenIndex>=offset))return null;
      return <MockBlock key={block.title} block={block} session={stored} offset={before}
        onAnswer={commitAnswer} onAudio={play} onlyItem={speaking?block.items[spokenIndex-before].id:undefined}/>;
    })}</div>
    <div className="glass writing-card">
      {confirming&&<p>Setelah bagian ini ditutup, jawaban di bagian ini terkunci. Lanjutkan?</p>}
      <div className="writing-actions">
        {speaking&&spokenIndex<itemTotal-1&&!confirming&&<button className="small-btn writing-primary" disabled={preparing} onClick={nextItem}>Giliran berikutnya</button>}
        {confirming?<><button className="small-btn writing-primary" onClick={submit}>Tutup bagian</button>
          <button className="small-btn" onClick={()=>setConfirming(false)}>Batalkan</button></>:
          <button className="small-btn" onClick={()=>setConfirming(true)}>
            {stored.index===form.sections.length-1?'Akhiri sesi':'Akhiri bagian'}
          </button>}
      </div>
    </div>
  </div>;
}

function keyText(item){
  return item.options?item.options[item.key]:item.key[0];
}

export function MockResult({id}){
  const attempt=getStore()?.history.find(row=>row.id===id);
  const form=mockForm(attempt?.pack);
  if(!form||attempt.version!==form.version)return <div className="writing-page">
    <Heading title="Hasil tryout belum tersedia"/><Go to="progres">Kembali ke Progres</Go>
  </div>;
  return <div className="writing-page mock-exam">
    <Go to="progres" kind="small-btn">Kembali ke Progres</Go><Heading title={'Hasil '+form.title}/>
    <p>Mode Tes · Skor mentah per bagian. Tugas terbuka punya panduan tinjauan mandiri.</p>
    {form.sections.map((section,i)=>{
      const {rows,right,total}=scoreSection(section,attempt.answers);
      const openItems=examItems(section).filter(item=>item.key===undefined);
      return <section key={section.name} className="glass writing-card writing-stack">
        <div><h2>{section.name}</h2>{total>0&&<p>{right}/{total} benar</p>}
          {attempt.timeouts.includes(i)&&<small>Waktu bagian habis</small>}</div>
        {rows.length>0&&<details open={rows.some(row=>!row.right)}>
          <summary>Pembahasan dan bukti · {rows.filter(row=>!row.right).length} salah atau terlewat</summary>
          {rows.map(({item,given,right})=><div className="mock-review" key={item.id}>
            <strong>{item.prompt}</strong><p>{isBlank(given)?'Belum dijawab':(right?'Benar':'Salah')+' · Jawabanmu '+(item.options?.[given]??given)}</p>
            <p>Kunci <strong>{keyText(item)}</strong></p><p>{item.evidence}</p>
          </div>)}
        </details>}
        {openItems.map(item=><div className="mock-review" key={item.id}>
          <strong>{item.prompt}</strong>
          {item.cue&&<p>Naskah <span lang="en">{repeatAnswer(item.cue)}</span></p>}
          <p className="writing-final">{isBlank(attempt.answers[item.id])?'Terlewat':item.spoken?'Dijawab lisan':attempt.answers[item.id]}</p>
          <ul>{item.hints.map(hint=><li key={hint}>{hint}</li>)}</ul>
        </div>)}
        {(section.audio||section.blocks.some(block=>block.audio))&&<details>
          <summary>Naskah audio</summary>
          {(section.audio?[{audio:section.audio,title:section.name}]:section.blocks.filter(block=>block.audio)).map(block=><div key={block.audio}>
            <h3>{block.title}</h3><ol lang="en">{mockScripts[block.audio].map(([,line],i)=><li key={i}>{line}</li>)}</ol>
          </div>)}
        </details>}
      </section>;
    })}
  </div>;
}

export function mockRows(){
  const store=getStore();
  return [...(store?.history||[]),...Object.values(store?.drafts||{})].flatMap(attempt=>{
    const form=mockForm(attempt.pack);
    if(!form)return [];
    const answered=form.sections.reduce((sum,section)=>{
      const {right,total}=scoreSection(section,attempt.answers);
      return {right:sum.right+right,total:sum.total+total};
    },{right:0,total:0});
    return [{time:attempt.time||attempt.started,type:'Tryout · Mode Tes',title:form.title,
      score:attempt.time?answered.right+'/'+answered.total+' objektif benar':'Bagian '+(attempt.index+1)+'/'+form.sections.length,
      to:attempt.time?'progres/tryout/'+attempt.id:back+'/'+form.id,
      pending:!attempt.time,timedOut:attempt.timeouts.length>0}];
  });
}
