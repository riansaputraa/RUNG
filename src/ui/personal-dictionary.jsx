import {useState} from 'react';
import {parseWords,sense} from './word-senses.mjs';
import {readingBySlug} from './readings.mjs';
import {searchKey} from './search-key.mjs';

const blank={word:'',meaning:'',example:'',folder:'',note:''};
function WordForm({entry,onSave,cancel}){
  return <form id={entry?'edit-personal-word':'study-create'} onSubmit={event=>{
    event.preventDefault();event.stopPropagation();
    const fields=new FormData(event.currentTarget);
    onSave({word:fields.get('en'),meaning:fields.get('meaning'),example:fields.get('example'),
      folder:fields.get('folder'),note:fields.get('note')},event.currentTarget);
  }}>
    <label>Kata atau frasa<input name="en" required maxLength={70} defaultValue={entry?.word}/></label>
    <label>Arti<input name="meaning" required maxLength={100} defaultValue={entry?.meaning}/></label>
    <label>Contoh<input name="example" maxLength={180} defaultValue={entry?.example}/></label>
    <label>Folder<input name="folder" list="personal-folders" maxLength={50} defaultValue={entry?.folder}/></label>
    <label>Catatan<textarea name="note" rows={3} maxLength={600} defaultValue={entry?.note}/></label>
    <div className="personal-actions"><button className="small-btn" type="submit">Simpan kata</button>
      {cancel&&<button className="small-btn" type="button" onClick={cancel}>Batal</button>}</div>
  </form>;
}

export function PersonalDictionary({deck}){
  const [words,setWords]=useState(()=>study.personalLibrary());
  const [query,setQuery]=useState(()=>{
    const [,,mode,term]=location.hash.split('/');
    try{return mode==='kata'?decodeURIComponent(term).slice(0,90):''}catch{return ''}
  });
  const [folder,setFolder]=useState(''),[editing,setEditing]=useState(null);
  const [notice,report]=useState(''),[preview,setPreview]=useState(null);
  const folders=[...new Set(words.map(w=>w.folder).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'id'));
  const shown=words.filter(w=>(!folder||w.folder===folder)&&searchKey([w.word,w.meaning,w.note].join(' ')).includes(searchKey(query)));
  function reload(message){setWords(study.personalLibrary());report(message)}
  function save(entry,form,id){
    try{study.editSense(entry,id);if(id)setEditing(null);else form.reset();reload('Kata tersimpan.')}
    catch(error){report(error.message)}
  }
  function exportWords(){
    const rows=study.personalLibrary().map(({word,meaning,example,folder,note,sources,reviews})=>({word,meaning,example,folder,note,sources,reviews}));
    const url=URL.createObjectURL(new Blob([JSON.stringify({format:'rung-kata-saya',version:1,rows},null,2)],{type:'application/json'}));
    const link=document.createElement('a');link.href=url;link.download='rung-kata-saya.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  async function readFile(event){
    const file=event.target.files?.[0];event.target.value='';
    if(!file)return;
    setPreview(null);
    try{
      if(file.size>2*1024*1024)throw Error('Ukuran file maksimal 2 MiB.');
      const raw=await file.text();
      setPreview({raw,rows:parseWords(raw,study.personalLibrary())});report('');
    }catch(error){report(error instanceof SyntaxError?'JSON tidak valid.':error.message)}
  }
  return <section className="personal-page" aria-label="Kata saya">
    <datalist id="personal-folders">{folders.map(name=><option key={name} value={name}/>)}</datalist>
    <div className="glass personal-tools">
      <label>Cari kata saya<input type="search" id="personal-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari kata, arti, atau catatan"/></label>
      <label>Folder<select value={folder} onChange={e=>setFolder(e.target.value)}><option value="">Semua folder</option>
        {folders.map(name=><option key={name}>{name}</option>)}</select></label>
      <div className="personal-actions">
        <button type="button" className="small-btn" onClick={exportWords} disabled={!words.length}>Ekspor JSON</button>
        <label className="small-btn personal-upload">Impor JSON<input aria-label="Impor JSON" type="file" accept=".json,application/json" onChange={readFile}/></label>
        {deck.words.length>0&&<a href="#kamus/mine/hafal" className="small-btn" data-study={'memorize/'+Math.min(deck.index,deck.words.length-1)}>Hafalan</a>}
      </div>
    </div>
    <details className="glass personal-card"><summary>Tambah kata sendiri</summary><WordForm onSave={(entry,form)=>save({...blank,...entry},form)}/></details>
    <p role="status">{notice}</p>
    {preview&&<section className="glass personal-card">
      <h2>Pratinjau impor</h2>
      <ul>{preview.rows.map(row=><li key={row.index}>
        Baris {row.index+1} · {row.mode==='error'?row.message:row.entry.word+' · '+row.entry.meaning+' · '+(row.mode==='duplicate'?'Duplikat, gabungkan kutipan':'Makna baru')}
      </li>)}</ul>
      <div className="personal-actions"><button className="small-btn" disabled={preview.rows.every(r=>r.mode==='error')} onClick={()=>{
        try{study.importSenses(preview.raw);setPreview(null);reload('Impor selesai.')}
        catch{report('Impor belum tersimpan.')}
      }}>Simpan impor</button><button className="small-btn" onClick={()=>setPreview(null)}>Batal impor</button></div>
    </section>}
    {!shown.length&&<p>{words.length?'Tidak ada kata dengan filter ini.':'Tambahkan kata atau simpan kutipan dari Reading Corner.'}</p>}
    {shown.map(word=><article key={word.id} className="glass personal-card">
      {editing===word.id?<WordForm entry={word} onSave={(entry,form)=>save(entry,form,word.id)} cancel={()=>setEditing(null)}/>:<>
        <h2 lang="en">{word.word}</h2>
        <p>{word.meaning}{word.folder&&<small> · {word.folder}</small>}</p>
        {word.example&&<p lang="en">{word.example}</p>}
        {word.note&&<p>{word.note}</p>}
        {word.sources.length>0&&<details open><summary>Kutipan · {word.sources.length}</summary>
          {word.sources.map((source,i)=>{
            const p=readingBySlug(source.slug);
            return <blockquote className="read-citation" key={i}><p lang="en">{source.quote}</p>
              {p&&<a className="text-link" href={'#belajar/reading/'+p.slug+'/'+source.paragraph}>{p.title} · Paragraf {source.paragraph}</a>}</blockquote>;
          })}</details>}
        <div className="personal-actions">
          <button type="button" className="small-btn" onClick={()=>setEditing(sense(word.word,word.meaning))}>Sunting makna</button>
          <button type="button" className="small-btn" onClick={()=>{
            if(confirm('Hapus makna ini beserta kutipan dan progres hafalannya?')){study.removeSense(word.id);reload('Makna dihapus.')}
          }}>Hapus makna</button>
        </div>
      </>}
    </article>)}
  </section>;
}
