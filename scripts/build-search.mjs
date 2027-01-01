import {createHash} from 'node:crypto';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {searchFiles,searchKey,searchShard} from '../src/ui/search-key.mjs';

export function buildSearch(out){
  const data=name=>JSON.parse(readFileSync('rung/dist/assets/'+name+'.json','utf8'));
  const dictionary=data('dictionary'),wordnet=data('wordnet-ind'),reviews=data('dictionary-reviews').rows;
  const corrections=new Map();
  for(const row of reviews){
    const key=row.source+'|'+row.en;
    if(row.replacement?.length){
      const group=corrections.get(key)||[];
      group.push(row);corrections.set(key,group);
    }
  }
  const shards=Object.fromEntries(searchFiles.map(file=>[file,Object.create(null)]));
  const add=(key,en,id,pos,source)=>{
    const term=searchKey(key);
    if(term.length<2||term.length>90)return;
    const bucket=shards[searchShard(term)+'.json'];
    const rows=bucket[term]??=[];
    if(rows.length<8&&!rows.some(row=>row[0]===en&&row[1]===id&&row[2]===pos))rows.push([en,id,pos,source]);
  };
  function index(en,pos,ids,source,gloss,synset,contexts){
    const replacement=corrections.get(source+'|'+en)?.find(row=>row.pos===pos&&row.synset===synset&&
      row.contexts===contexts&&(row.gloss||'')===(gloss||'')&&row.original.length===ids.length&&row.original.every((x,i)=>x===ids[i]));
    const meanings=replacement?.replacement||ids;
    const text=meanings.slice(0,4).join(' · ');
    add(en,en,text,pos,source);
    for(const id of meanings)add(id,en,meanings.slice(0,4).includes(id)?text:id,pos,source);
  }
  for(const [en,pos,ids,source,gloss] of dictionary.entries)index(en,pos,ids,source,gloss);
  const pos={v:'Verb',n:'Noun',a:'Adjective',r:'Adverb'};
  for(const [key,english,ids,gloss] of wordnet)for(const en of english)index(en,pos[key.slice(-1)],ids,'WordNet',gloss,key);
  for(const [en,id,mask,contexts] of data('collocations').rows){
    index(en,'Kolokasi',[id],['Wikimedia','WikiMatrix','ParaCrawl'].filter((_,i)=>mask&(1<<i)).join(' · '),'',undefined,contexts);
  }
  const folder=join(out,'assets/search-lexicon'),hash=createHash('sha256');
  mkdirSync(folder,{recursive:true});
  for(const file of searchFiles){
    const json=JSON.stringify(shards[file]);
    hash.update(json);writeFileSync(join(folder,file),json);
  }
  return hash.digest('hex').slice(0,20);
}
