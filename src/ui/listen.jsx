import {useState} from 'react';
import {Classic,Heading,Icon} from './shared.jsx';

export function ListeningLink({practice=false}){
  return <a className="reading-link glass audio-link" href={practice?'#bank/listening':'#belajar/listening'}>
    <Icon name="headphones" size={21}/><strong>Listening Library</strong>
    <small>{practice?'Pemahaman & dikte':rungUI.audio().topics.length+' rekaman · UK & US'}</small>
    <Icon name="arrow" size={17}/>
  </a>;
}
const provenance=p=>p.accent?'Sintesis Kokoro v1.0 · '+(p.accent==='UK'?'Inggris Britania':'Inggris Amerika'):'Sintesis OpenAI Sound';
function Actions({pack:p}){
  return <div className="listen-actions">{[[p.id,'Pemahaman'],['dict-'+p.audioKey,'Dikte']].map(([id,label])=>{
    const draft=study.listening.drafts[id];
    return <a key={id} className="small-btn" href={'#latihan/'+id}>
      {draft?'Lanjut '+label.toLowerCase():label} · {rungUI.audio().pack(id).questions.length}
    </a>;
  })}</div>;
}
export function AudioLibrary({practice=false}){
  const library=rungUI.audio();
  const current=!practice&&library.byKey(location.hash.split('/')[2]);
  const [kind,setKind]=useState(rungUI.view.kind||'');
  if(current)return <AudioLesson pack={current}/>;
  const chosen=practice&&library.byKey(location.hash.split('/')[2]);
  const items=library.topics.filter(p=>!kind||p.kind===kind);
  if(chosen)items.sort((a,b)=>Number(b===chosen)-Number(a===chosen));
  return <section className="reader audio-library">
    <a className="text-link" href={practice?'#bank/paket':'#belajar'}>← {practice?'Paket soal':'Belajar'}</a>
    <Heading title={practice?'Latihan listening':'Listening Library'}><small>{items.length} rekaman</small></Heading>
    <div className="read-tools"><div className="seg" role="group" aria-label="Jenis audio">
      {['','Percakapan','Monolog'].map(k=><button key={k} aria-pressed={k===kind}
        onClick={()=>{rungUI.view.kind=k;setKind(k)}}>{k||'Semua'}</button>)}
    </div></div>
    <div className="read-grid">{items.map(p=>{
      const position=db.audioPositions?.[p.id]?.position;
      return <article key={p.id} className="glass read-card" data-kind={p.kind==='Percakapan'?1:2}>
        <div className="read-meta"><b>{p.level}</b><span>{p.kind}</span><span>{listening.stamp(Math.round(p.duration))}</span></div>
        <h2 lang="en">{p.title}</h2>
        <small>{p.topic} · {p.accent||'2 penutur'}</small>
        {practice?<Actions pack={p}/>:<a className="text-link" href={'#belajar/listening/'+p.audioKey}>
          <Icon name="circle-play" size={18}/>{position>0?'Lanjut dari '+listening.stamp(position):'Dengarkan'}
        </a>}
      </article>;
    })}</div>
  </section>;
}
function AudioLesson({pack:p}){
  return <section className="reader audio-lesson">
    <a className="text-link" href="#belajar/listening">← Listening Library</a>
    <Heading title={p.title}><small>{p.level} · {listening.stamp(Math.round(p.duration))}</small></Heading>
    <div className="read-layout">
      <Classic className="audio-reader" html={listening.player({pack:p.id,library:true})}/>
      <aside className="glass read-side">
        <h2>Tentang rekaman</h2>
        <strong>{p.topic} · {p.kind}</strong>
        <small>{provenance(p)}</small>
        <small>Naskah orisinal RUNG untuk pembelajaran. Pilih baris transkrip untuk mengulang satu bagian.</small>
        <a className="cta" href={'#bank/listening/'+p.audioKey}>Latihan di Bank Soal <Icon name="arrow" size={16}/></a>
      </aside>
    </div>
  </section>;
}
