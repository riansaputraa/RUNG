import {searchKey} from './search-key.mjs';
import {readingBySlug} from './readings.mjs';

export const sense=(word,meaning)=>JSON.stringify([searchKey(word),searchKey(meaning)]);
export const cardKey=card=>card[6]?.key||card[0].toLowerCase();
const citeKey=c=>JSON.stringify([c.slug,c.paragraph,c.quote]);
export function citations(card){
  const meta=card[6];
  return [...new Map([
    ...(meta?.slug?[{slug:meta.slug,paragraph:meta.paragraph,quote:card[3]}]:[]),
    ...(meta?.citations||[])
  ].map(c=>[citeKey(c),c])).values()];
}
export function wordGroups(cards,memory={}){
  const groups=new Map();
  for(const card of cards){
    const id=sense(card[0],card[2]),meta=card[6]||{};
    const row=groups.get(id)||{id,word:card[0],meaning:card[2],example:meta.example??(meta.slug?'':card[3]||''),
      folder:meta.folder||'',note:meta.note||'',keys:[],sources:[],reviews:[]};
    const key=cardKey(card);
    row.keys.push(key);
    for(const source of citations(card))if(!row.sources.some(c=>citeKey(c)===citeKey(source)))row.sources.push(source);
    const review=memory['mine/'+key];if(review)row.reviews.push({source:citations(card)[0],...review});
    groups.set(id,row);
  }
  return [...groups.values()];
}
export function applyWord(cards,entry,id){
  const ident=sense(entry.word,entry.meaning);
  if(id&&id!==ident&&cards.some(card=>sense(card[0],card[2])===ident))throw Error('Makna tujuan sudah ada.');
  const index=cards.findIndex(card=>sense(card[0],card[2])===(id||ident));
  if(index<0){
    const base='sense/'+encodeURIComponent(ident);
    const key=cards.some(card=>cardKey(card)===base)?base+'/'+crypto.randomUUID():base;
    return [[entry.word,'Kata buatanku',entry.meaning,entry.example,'',null,{
      key,folder:entry.folder,note:entry.note,example:entry.example,citations:entry.sources||[]
    }],...cards];
  }
  return cards.map((card,i)=>{
    if(sense(card[0],card[2])!==(id||ident))return card;
    const meta={...card[6],key:cardKey(card),folder:entry.folder,note:entry.note,example:entry.example};
    if(i===index)meta.citations=[...new Map([...citations(card),...(entry.sources||[])].map(c=>[citeKey(c),c])).values()];
    const [word,type,meaning,quote,translation,level]=card;
    return [entry.word,type,entry.meaning,meta.slug?quote:entry.example,translation,level,meta];
  });
}
const fields={word:70,meaning:100,example:180,folder:50,note:600};
function validSource(c){
  const p=readingBySlug(c?.slug);
  return !!p&&Number.isInteger(c.paragraph)&&!!p.paragraphs[c.paragraph-1]&&
    typeof c.quote==='string'&&c.quote.trim().length>0&&c.quote.length<=1500;
}
function validDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const date=new Date(value+'T00:00:00Z');
  return Number.isFinite(+date)&&date.toISOString().slice(0,10)===value;
}
export function parseWords(raw,existing){
  const file=JSON.parse(raw);
  if(file?.format!=='rung-kata-saya'||file.version!==1||!Array.isArray(file.rows)||file.rows.length>1000)
    throw Error('Gunakan file JSON ekspor Kata saya dengan maksimal 1.000 baris.');
  const known=new Set(existing.map(row=>row.id));
  return file.rows.map((row,index)=>{
    const fail=message=>({index,mode:'error',message});
    if(!row||typeof row!=='object')return fail('Baris bukan objek.');
    const entry={};
    for(const [key,limit] of Object.entries(fields)){
      const value=row[key]??'';
      if(typeof value!=='string'||value.length>limit)return fail('Isi '+key+' tidak valid.');
      entry[key]=value.trim();
    }
    if(!entry.word||!entry.meaning)return fail('Kata dan arti wajib diisi.');
    if(!Array.isArray(row.sources)||row.sources.length>50||!row.sources.every(validSource))return fail('Kutipan atau sumber tidak cocok.');
    if(!Array.isArray(row.reviews)||row.reviews.length>50||!row.reviews.every(r=>r&&Number.isInteger(r.level)&&r.level>=0&&r.level<=5&&
      validDate(r.due)&&(!r.source||validSource(r.source))))return fail('Jadwal hafalan tidak valid.');
    const source=c=>({slug:c.slug,paragraph:c.paragraph,quote:c.quote});
    entry.sources=row.sources.map(source);
    entry.reviews=row.reviews.map(r=>({level:r.level,due:r.due,source:r.source?source(r.source):undefined}));
    const id=sense(entry.word,entry.meaning),mode=known.has(id)?'duplicate':'new';
    known.add(id);
    return {index,mode,id,entry};
  });
}
