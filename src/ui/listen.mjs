import texts from './listening-texts.json' with {type:'json'};
import times from './listening-times.json' with {type:'json'};
import {pronunciationPacks} from './pronunciation-practice.mjs';

// R07 keeps its original IDs. No preview-only recordings or exam data enter this index.
export function createLibrary(original){
  const topics=texts.map(t=>{
    const {starts,duration}=times[t.slug];
    const id='listen-'+t.slug;
    return {id,audioKey:t.slug,title:t.title,topic:t.topic,level:t.level,kind:t.kind,accent:t.accent,
      src:'./assets/'+id+'.mp3',icon:'headphones',cat:'vocab',duration,
      lines:t.lines.map(([speaker,text],i)=>({start:starts[i],speaker,text})),
      questions:t.items.map(([cue,prompt,answer,...rest],i)=>({
        id:id+'-q'+(i+1),cue,prompt,answer,options:rest.slice(0,4),why:rest[4],lesson:'listening'
      }))};
  });
  topics.push({...original.pack,audioKey:'plans',topic:'Presentasi kampus',kind:'Percakapan',
    duration:original.duration,lines:original.lines});
  const packs=new Map();
  for(const p of topics){
    packs.set(p.id,p);
    const id='dict-'+p.audioKey;
    packs.set(id,{...p,id,dictation:true,title:'Dikte · '+p.title,
      questions:p.lines.map(({text},cue)=>({id:id+'-'+(cue+1),lesson:'listening',cue,answer:0,
        prompt:'Tulis ucapan yang kamu dengar.',expected:text}))});
  }
  for(const p of pronunciationPacks)packs.set(p.id,p);
  return {topics,pack:id=>packs.get(id),byKey:key=>topics.find(p=>p.audioKey===key)};
}

// Minimum edits align a missed word without marking every following word wrong.
const words=s=>s.toLowerCase().replace(/[’']/g,'').match(/[a-z0-9]+/g)||[];
export function compareWords(input,expected){
  const a=words(input),b=words(expected);
  const table=Array.from({length:a.length+1},(_,i)=>Array.from({length:b.length+1},(_,j)=>i+j));
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
    table[i][j]=Math.min(table[i-1][j]+1,table[i][j-1]+1,table[i-1][j-1]+Number(a[i-1]!==b[j-1]));
  }
  const pairs=[];
  let i=a.length,j=b.length;
  while(i||j){
    if(i&&j&&table[i][j]===table[i-1][j-1]+Number(a[i-1]!==b[j-1]))pairs.push([a[--i],b[--j]]);
    else if(j&&table[i][j]===table[i][j-1]+1)pairs.push(['',b[--j]]);
    else pairs.push([a[--i],'']);
  }
  return pairs.reverse();
}
export const dictationScore=(input,q)=>!input?.trim()?-1:Number(compareWords(input,q.expected).some(([a,b])=>a!==b));
export function comparison(input,q){
  const pairs=compareWords(input||'',q.expected);
  const html=pairs.map(([a,b])=>a===b?b:`${a?'<del>'+a+'</del> ':''}${b?'<ins>'+b+'</ins>':''}`).join(' ');
  return `<div class="dict-compare">
    <p>Jawabanmu · <span lang="en">${escapeHTML(input||'Kosong')}</span></p>
    <p class="dict-diff" lang="en">${html}</p>
    <p>Transkrip · <span lang="en">${escapeHTML(q.expected)}</span></p>
    ${pairs.some(([a,b])=>a!==b)?'<small>Coretan menandai kata yang perlu dihapus. Garis bawah menandai kata yang perlu ditambahkan.</small>':''}
  </div>`;
}
export function dictationForm(a,q,checked){
  const input=a.writes?.[q.id]||'';
  return `<fieldset ${checked?'disabled':''}><legend>${q.prompt}</legend>
    <label class="dict-field">Jawaban dikte
      <textarea name="dictation" rows="4" maxlength="420" lang="en" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" ${a.training==='test'?'':'required'}>${escapeHTML(input)}</textarea>
    </label><small>Tulis angka dengan huruf. Kapital dan tanda baca diabaikan.</small>
    </fieldset>${checked?`<div role="status" class="feedback ${a.answers[a.index]===0?'right':'wrong'}">
    <strong>${a.answers[a.index]===0?'Semua kata tepat!':'Periksa kata yang berbeda'}</strong>
    ${comparison(input,q)}${listening.evidence(q,a.pack)}</div>`:''}`;
}
