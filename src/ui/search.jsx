import {useEffect,useMemo,useState} from 'react';
import {Icon} from './shared.jsx';
import {readings} from './readings.mjs';
import {exams} from './practice.jsx';
import {sessionRows} from './reference.jsx';
import {searchKey,searchShard} from './search-key.mjs';

const kinds=['Materi','Kamus','Bank Soal','Catatan','Riwayat'];
const empty={query:'',kind:'',topic:'',level:'',exam:''};
let previous={owner:null,value:{...empty}};
const lexicon=new Map();
let drillTopics;
let rungWords;
const identity=()=>globalThis.rungAccount?.signedIn()?rungAccount.identity():null;
const kindSlug={'Materi':'book-open','Kamus':'book-a','Bank Soal':'target','Catatan':'pencil','Riwayat':'chart-column'};

function collect(query,owner){
  const rows=[];
  const active=[drilling.draft,...[db,study.listening,study.checks,study.retries].flatMap(store=>Object.values(store.drafts||{}))];
  const locked=new Set(active.filter(a=>a?.training==='test').map(a=>a.pack));
  const add=(kind,title,text,href,meta={})=>{
    if(title&&href)rows.push({kind,title,text:text||title,href,...meta});
  };
  for(const l of lessons){
    const unit=curriculum.get(l.id);
    const track=l.topic==='IELTS'?['ielts']:l.topic==='TOEFL'?['itp','ibt']:[];
    const meta={topic:l.topic,level:unit?.level.name,track};
    const fields=[l.summary,l.intro,l.rule,l.tip,...l.examples.flat(),rungUI.grammarBook.keywords(l.id)].filter(Boolean).join(' ');
    const destination=materialIndex.result(l,query);
    add('Materi',l.title,fields,destination||'#belajar/'+l.id,meta);
    if(owner){
      const note=study.lessonState(l).note;
      if(note)add('Catatan',l.title,note,'#belajar/'+l.id+'/catatan',meta);
    }
  }
  for(const r of readings){
    const meta={topic:'Reading',level:r.level,track:['ielts']};
    const terms=searchKey(query).split(' ').filter(Boolean);
    const i=r.passage.findIndex(text=>terms.every(term=>searchKey(text).includes(term)));
    add('Materi',r.title,i<0?r.topic:r.passage[i],'#belajar/reading/'+r.slug+(i<0?'':'/'+(i+1)),meta);
    add('Bank Soal',r.title,r.topic+' · Pemahaman bacaan','#latihan/'+r.id,meta);
  }
  for(const audio of rungUI.audio().topics){
    const meta={topic:'Listening',level:audio.level};
    add('Materi',audio.title,audio.topic,'#belajar/listening/'+audio.audioKey,meta);
    add('Bank Soal',audio.title,audio.topic+' · Pemahaman audio','#latihan/'+audio.id,meta);
    add('Bank Soal','Dikte · '+audio.title,audio.topic,'#latihan/dict-'+audio.audioKey,meta);
  }
  for(const p of catalogPacks()){
    if(p.id===listening.id)continue;
    const topic=category(p.cat)?.name||'Latihan';
    const track=p.cat==='toefl'?['itp','ibt']:p.cat==='ielts'?['ielts']:[];
    const prompt=locked.has(p.id)?'':p.questions.find(q=>searchKey(q.prompt).includes(query))?.prompt;
    add('Bank Soal',p.title,[prompt,topic,p.subtitle,p.ref].filter(Boolean).join(' · '),'#latihan/'+p.id,{topic,level:p.level,track});
  }
  for(const [exam,config] of Object.entries(exams)){
    const destination=exam==='itp'?'#simulasi':'#bank/sesi/'+exam;
    add('Bank Soal','Tryout · '+config.title,'Simulasi ujian',destination,{topic:'Tryout',track:[exam]});
    for(const s of config.sections)add('Bank Soal',config.title+' · '+s.name,s.detail,destination+'/'+s.id,{topic:s.name,track:[exam]});
  }
  if(!drillTopics){
    drillTopics=new Map();
    for(const q of drillBank.items.values())drillTopics.set(q.topic,q.skill);
  }
  for(const [topic,skill] of drillTopics)add('Bank Soal',drillBank.topics[topic]||topic,'Drilling · '+skill,'#bank/drill/'+encodeURIComponent(topic),{topic:skill==='reading'?'Reading':'Grammar'});
  if(!rungWords){
    rungWords=new Map();
    const rows=vocabDecks.flatMap(deck=>deck.cards).map(([en,pos,id])=>({en,pos,id}));
    for(const chapter of workbook.chapters)rows.push(...chapter.words.map(word=>({en:word.en,pos:word.type,id:word.id})));
    for(const {en,pos,id} of rows){
      for(const key of new Set([searchKey(en),searchKey(id)])){
        const entries=rungWords.get(key)||[];
        if(entries.length<8&&!entries.some(row=>row.en===en&&row.id===id))entries.push({en,pos,id});
        rungWords.set(key,entries);
      }
    }
  }
  for(const row of rungWords.get(query)||[])add('Kamus',row.en,row.id,'#kamus/cari/'+encodeURIComponent(row.en),
    {topic:'Kamus umum',source:'RUNG',pos:row.pos});
  if(owner){
    for(const item of study.personalWords())add('Kamus',item.en,item.id,'#kamus/mine/kata/'+encodeURIComponent(item.en),{topic:'Kata saya'});
    const attempts=allAttempts().filter(a=>!locked.has(a.pack));
    for(const r of sessionRows(attempts).filter(r=>!r.pending&&
      !(db.itpExam?.draft&&r.to.startsWith('simulasi/'))&&
      !(Object.keys(db.guided?.drafts||{}).length&&r.to.startsWith('progres/'))))
      add('Riwayat',r.title,[r.type,r.score,new Date(r.time).toLocaleDateString('id-ID')].filter(Boolean).join(' · '),'#'+r.to);
  }
  return rows;
}

function snippet(text,query){
  const normalized=searchKey(text);
  const exact=searchKey(query);
  const term=normalized.includes(exact)?exact:exact.split(' ').find(q=>normalized.includes(q));
  const index=term?normalized.indexOf(term):-1;
  const start=Math.max(0,index-38),end=Math.min(text.length,start+154);
  if(index<0||normalized.length!==text.length)return (start?'…':'')+text.slice(start,end)+(end<text.length?'…':'');
  return <>{start>0?'…':''}{text.slice(start,index)}<mark>{text.slice(index,index+term.length)}</mark>{text.slice(index+term.length,end)}{end<text.length?'…':''}</>;
}

async function dictionary(query,signal){
  const id=searchShard(query);
  let data=lexicon.get(id);
  if(!data){
    const response=await fetch('./assets/search-lexicon/'+id+'.json?v='+RUNG_LEXICON_VERSION,{signal});
    if(!response.ok)throw Error('dictionary');
    data=await response.json();
    if(signal.aborted)return [];
    if(lexicon.size>=8)lexicon.delete(lexicon.keys().next().value);
    lexicon.set(id,data);
  }
  return (Object.hasOwn(data,query)?data[query]:[]).map(([en,id,pos,source])=>({
    kind:'Kamus',title:en,text:id,topic:'Kamus umum',pos,source,href:'#kamus/cari/'+encodeURIComponent(en)
  }));
}

export function GlobalSearch({close,remember}){
  const owner=identity();
  if(previous.owner!==owner)previous={owner,value:{...empty}};
  const [value,setValue]=useState(previous.value);
  const [remote,setRemote]=useState({key:'',rows:[],state:''});
  const query=searchKey(value.query);
  const wantsDictionary=query.length>=2&&(!value.kind||value.kind==='Kamus')&&!value.level&&!value.exam&&(!value.topic||value.topic==='Kamus umum');
  const found=useMemo(()=>query.length>=2?collect(query,owner).filter(row=>{
    const body=searchKey([row.title,row.text,row.topic,row.level,(row.track||[]).map(k=>exams[k]?.title).join(' ')].join(' '));
    return query.split(' ').every(term=>body.includes(term));
  }):[],[query,owner]);
  const dictionaryRows=remote.key===query&&wantsDictionary?remote.rows:[];
  const results=[...found,...dictionaryRows];
  const topics=[...new Set(results.map(r=>r.topic).filter(Boolean))];
  const levels=[...new Set(results.map(r=>r.level).filter(Boolean))];
  const options=(all,current)=>[...new Set([...all,...(current?[current]:[])])].sort((a,b)=>a.localeCompare(b,'id'));
  const matches=results.filter(r=>(!value.kind||r.kind===value.kind)&&(!value.topic||r.topic===value.topic)&&
    (!value.level||r.level===value.level)&&(!value.exam||r.track?.includes(value.exam)));
  const loading=wantsDictionary&&(remote.key!==query||remote.state==='loading');
  function update(next){previous={owner,value:next};setValue(next)}
  useEffect(()=>{
    if(!wantsDictionary)return;
    setRemote({key:query,rows:[],state:'loading'});
    const controller=new AbortController();
    const timeout=setTimeout(()=>{
      dictionary(query,controller.signal)
        .then(rows=>{if(!controller.signal.aborted)setRemote({key:query,rows,state:'done'})})
        .catch(()=>{if(!controller.signal.aborted)setRemote({key:query,rows:[],state:'error'})});
    },280);
    return ()=>{clearTimeout(timeout);controller.abort()};
  },[query,wantsDictionary]);
  function select(label,key,items){
    return <label>{label}<select value={value[key]} onChange={e=>update({...value,[key]:e.target.value})}>
      <option value="">Semua</option>{items.map(([id,title])=><option key={id} value={id}>{title}</option>)}
    </select></label>;
  }
  return <>
    <div className="section-head"><h2 id="modal-title">Cari di RUNG</h2>
      <button type="button" className="plain" aria-label="Tutup pencarian" onClick={close}><Icon name="x"/></button>
    </div>
    <label className="search"><Icon name="search"/><input type="search" aria-label="Cari di RUNG" placeholder="Cari kata, materi, atau catatan…" maxLength={90} autoComplete="off"
      value={value.query} onChange={event=>update({...value,query:event.target.value})}/></label>
    <div className="search-filters">
      {select('Jenis','kind',kinds.map(k=>[k,k]))}
      {select('Topik','topic',options(topics,value.topic).map(k=>[k,k]))}
      {select('Tingkat','level',options(levels,value.level).map(k=>[k,k]))}
      {select('Ujian','exam',Object.entries(exams).map(([k,e])=>[k,e.title]))}
    </div>
    {(value.query||value.kind||value.topic||value.level||value.exam)&&<button className="plain search-clear" onClick={()=>update({...empty})}>Bersihkan pencarian</button>}
    <div className="global-search-results" aria-busy={loading}>
      <p role="status">{query.length<2?'Ketik minimal dua karakter. Untuk Kamus, cari kata atau frasa utuh.':
        loading?'Mencari padanan Kamus…':matches.length?matches.length+' hasil':'Tidak ada hasil dengan kueri dan filter ini.'}</p>
      {remote.key===query&&remote.state==='error'&&wantsDictionary&&<p role="alert">Padanan Kamus gagal dimuat. <a href={'#kamus/cari/'+encodeURIComponent(query)}>Buka Kamus</a></p>}
      {kinds.map(kind=>{
        const rows=matches.filter(row=>row.kind===kind);
        if(!rows.length)return null;
        const limit=value.kind?30:6;
        return <section key={kind}><h3>{kind}</h3>
          {rows.slice(0,limit).map((row,i)=><a key={row.href+'-'+i} href={row.href} className="search-hit" onClick={event=>{
            if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
            if(location.hash!==row.href)remember();
          }}><Icon name={kindSlug[kind]} size={18}/>
            <span><strong>{row.title}</strong><small>{snippet(row.text,query)}</small>
              {(row.pos||row.source)&&<small>{[row.pos,row.source].filter(Boolean).join(' · ')}</small>}</span>
          </a>)}
          {rows.length>limit&&(value.kind?<small>Persempit kueri untuk melihat hasil lain.</small>:
            <button className="plain" onClick={()=>update({...value,kind})}>Lihat lebih banyak {kind}</button>)}
        </section>;
      })}
    </div>
  </>;
}
