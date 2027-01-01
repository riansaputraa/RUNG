import {useEffect,useState} from 'react';
import {Icon,Heading} from './shared.jsx';
import {readings,readingBySlug,levels,kinds} from './readings.mjs';

const state=p=>db.reading?.[p.slug]||{};
function remember(p,changes){
  const shelf=db.reading??={};
  shelf[p.slug]={...state(p),...changes};
  save();
}
const reader=(p,n='')=>'#belajar/reading/'+p.slug+(n?'/'+n:'');
const lookup=(p,term,n,line)=>'#kamus/cari/'+encodeURIComponent(term)+'/reading/'+p.slug+'/'+n+(line?'/'+line:'');
const countFlags=p=>p.questions.filter(q=>state(p).flags?.[q.id]).length;

export function ReadingLink({practice=false}){
  return <a className="reading-link glass" href={practice?'#bank/reading':'#belajar/reading'}>
    <Icon name="book-open" size={21}/><strong>Reading Corner</strong>
    <small>{practice?'Latihan pemahaman':readings.length+' bacaan · 3 tingkat'}</small>
    <Icon name="arrow" size={17}/>
  </a>;
}
export function Shelf({practice=false}){
  const view=rungUI.view;
  const [level,setLevel]=useState(view.readLevel||'');
  const [kind,setKind]=useState(view.readKind||'');
  const [flags,setFlags]=useState(false);
  const items=readings.filter(p=>(!level||level===p.level)&&(!kind||kind===p.kind)&&(!flags||countFlags(p)));
  return <section className="reader">
    <a className="text-link" href={practice?'#bank/paket':'#belajar'}>← {practice?'Paket soal':'Belajar'}</a>
    <Heading title={practice?'Latihan Reading Corner':'Reading Corner'}>
      <small>{items.length} dari {readings.length} bacaan</small>
    </Heading>
    <div className="read-tools">
      <div className="seg" aria-label="Tingkat bacaan" role="group">
        {['',...levels].map(l=><button key={l} aria-pressed={l===level}
          onClick={()=>{view.readLevel=l;setLevel(l)}}>{l||'Semua'}</button>)}
      </div>
      <select aria-label="Jenis bacaan" value={kind} onChange={e=>{view.readKind=e.target.value;setKind(e.target.value)}}>
        <option value="">Semua jenis</option>{kinds.map(k=><option key={k}>{k}</option>)}
      </select>
      {practice&&<button className="small-btn" aria-pressed={flags} onClick={()=>setFlags(!flags)}>Soal ditandai</button>}
    </div>
    {!items.length&&<p role="status">Belum ada soal yang ditandai untuk pilihan ini.</p>}
    <div className="read-grid">{items.map(p=>{
      const record=state(p),draft=db.drafts[p.id],flagged=countFlags(p);
      return <article className="glass read-card" key={p.id} data-kind={kinds.indexOf(p.kind)}>
        <div className="read-meta"><b>{p.level}</b><span>{p.kind}</span><span>{practice?p.questions.length+' soal':p.readTime+' menit'}</span></div>
        <h2 lang="en">{p.title}</h2>
        <small>{p.topic} · {p.format==='GT'?'General Training':'Academic'}</small>
        <p lang="en">{p.paragraphs[0][0]}</p>
        <a className="text-link" href={practice?'#latihan/'+p.id:reader(p)}>
          {practice?(draft?'Lanjut latihan':'Pilih mode'):record.done?'Baca lagi':record.position?'Lanjut · Paragraf '+record.position:'Mulai membaca'}
          <Icon name="arrow" size={17}/>
        </a>
        {practice&&flagged>0&&<small className="read-flags"><Icon name="flag" size={15}/> {flagged} ditandai</small>}
      </article>;
    })}</div>
  </section>;
}

export function Reader({slug,paragraph}){
  const pack=readingBySlug(slug);
  return pack?<Article pack={pack} paragraph={Number(paragraph)}/>:<Shelf/>;
}

function Article({pack:p,paragraph}){
  const total=p.passage.length;
  const valid=n=>Number.isInteger(n)&&n>=1&&n<=total;
  const [position,setPosition]=useState(valid(paragraph)?paragraph:valid(state(p).position)?state(p).position:1);
  const [done,setDone]=useState(!!state(p).done);
  const [pick,setPick]=useState(null);
  function move(n,scroll=false){
    if(!valid(n))return;
    if(valid(paragraph)&&paragraph!==n&&location.hash===reader(p,paragraph))history.replaceState(history.state,'',reader(p));
    setPosition(n);
    if(state(p).position!==n)remember(p,{position:n});
    if(scroll)document.getElementById('line-'+n)?.scrollIntoView({block:'center'});
  }
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>move(position,position>1||valid(paragraph)));
    function selection(){
      const selection=window.getSelection();
      const el=selection.anchorNode?.parentElement?.closest('[data-paragraph]');
      const term=selection.toString().trim();
      if(!el||!term||term.length>70||!el.contains(selection.focusNode))return setPick(null);
      const n=Number(el.dataset.paragraph);
      const before=selection.getRangeAt(0).cloneRange();
      before.selectNodeContents(el);
      before.setEnd(selection.getRangeAt(0).startContainer,selection.getRangeAt(0).startOffset);
      const offset=before.toString().length+selection.toString().indexOf(term);
      const line=p.paragraphs[n-1].findIndex((_,i,lines)=>lines.slice(0,i+1).join(' ').length>offset)+1;
      setPick({term,n,line});
    }
    document.addEventListener('selectionchange',selection);
    return ()=>{cancelAnimationFrame(frame);document.removeEventListener('selectionchange',selection)};
  },[p,paragraph]);
  return <section className="reader">
    <a className="text-link" href="#belajar/reading">← Reading Corner</a>
    <div className="read-layout">
      <article className="glass read-body" data-kind={kinds.indexOf(p.kind)}>
        <div className="read-meta"><b>{p.level}</b><span>{p.kind}</span><span>{p.readTime} menit</span></div>
        <h1 lang="en">{p.title}</h1>
        <small>{p.topic} · {p.words} kata · {p.format==='GT'?'General Training':'Academic'}{p.source?' · '+p.source[2]:''}</small>
        <div className="read-lines">{p.passage.map((text,i)=>
          <div className="read-line" key={i} id={'line-'+(i+1)} data-current={position===i+1}>
            <button aria-label={'Simpan posisi paragraf '+(i+1)} aria-pressed={position===i+1} onClick={()=>move(i+1)}>{i+1}</button>
            <p lang="en" data-paragraph={i+1} onPointerUp={()=>move(i+1)}>{text}</p>
          </div>)}</div>
        <small>{p.ref}</small>
        {p.source&&<a className="text-link read-source" href={p.source[1]} target="_blank" rel="noreferrer">Sumber fakta · {p.source[0]} ↗</a>}
      </article>
      <aside className="glass read-side">
        <h2>Posisi baca</h2>
        <small role="status">Paragraf {position} dari {total} · {done?'Sudah dibaca':'Posisi tersimpan'}</small>
        <div className="read-markers">{p.passage.map((_,i)=><button key={i} aria-label={'Ke paragraf '+(i+1)} aria-pressed={position===i+1} onClick={()=>move(i+1,true)}>{i+1}</button>)}</div>
        <h2>Kosakata</h2>
        <small>Sorot kata atau frasa dalam bacaan untuk mencari artinya.</small>
        {p.terms.map(([term])=>{
          const n=p.passage.findIndex(l=>l.toLowerCase().includes(term.toLowerCase()))+1;
          return <a className="text-link" key={term} href={lookup(p,term,n)} onClick={()=>move(n)}>{term} <Icon name="arrow" size={16}/></a>;
        })}
        <button className="small-btn" disabled={done} onClick={()=>{markActivity();remember(p,{done:true,position});setDone(true);header('belajar')}}>
          <Icon name="check" size={16}/>{done?'Sudah dibaca':'Tandai dibaca'}
        </button>
        <a className="cta" href={'#latihan/'+p.id}>{db.drafts[p.id]?'Lanjut di Bank Soal':'Latihan di Bank Soal'} <Icon name="arrow" size={16}/></a>
      </aside>
    </div>
    {pick&&<a className="cta read-selection" href={lookup(p,pick.term,pick.n,pick.line)} onPointerDown={e=>e.preventDefault()} onClick={()=>move(pick.n)}>
      <Icon name="search" size={17}/> Cari “{pick.term}” di Kamus
    </a>}
  </section>;
}

export function citation(){
  const [,,encoded,tag,slug,number,line]=location.hash.split('/');
  if(tag!=='reading')return null;
  const pack=readingBySlug(slug),n=Number(number);
  if(!pack||!Number.isInteger(n)||!pack.paragraphs[n-1])return null;
  let term;
  try{term=decodeURIComponent(encoded).trim()}catch{return null}
  if(!term||term.length>70)return null;
  const key=term.toLowerCase();
  const lines=pack.paragraphs[n-1];
  const quote=line?lines[Number(line)-1]:lines.find(s=>s.toLowerCase().includes(key));
  if(!quote?.toLowerCase().includes(key))return null;
  const meaning=pack.terms.find(([en])=>en.toLowerCase()===key)?.[1];
  return {term,meaning,quote,pack,n};
}

export function ReadingContext(){
  const c=citation();
  const [justSaved,setSaved]=useState(false);
  if(!c)return null;
  const {term,meaning,quote,pack,n}=c;
  const saved=justSaved||!!meaning&&study.personalLibrary().some(row=>
    row.id===rungUI.wordSenses.sense(term,meaning)&&row.sources.some(source=>
      source.slug===pack.slug&&source.paragraph===n&&source.quote===quote));
  return <section className="glass read-context">
    <a className="text-link" href={reader(pack,n)}>← {pack.title} · Paragraf {n}</a>
    <p lang="en">{quote}</p>
    {meaning&&<div><strong>{term} · {meaning}</strong>
      {saved?<a className="text-link" href="#kamus/mine">Buka Kata saya →</a>:<button className="small-btn" onClick={()=>{
        study.saveReadingWord(c,meaning);setSaved(true);
      }}>Simpan ke Kata saya</button>}
    </div>}
  </section>;
}
