const rules=[
  {
    id:'head-agreement',type:'Tata bahasa',
    pattern:/\bthe (list|set|series) of ((?:[A-Za-z-]+\s){0,4}[A-Za-z-]+) (are)\b/gi,
    match(value){
      if(/\b(which|that|who|and|or)\b/i.test(value[2]))return;
      return [value[3],value[3]===value[3].toUpperCase()?'IS':'is',
        `Inti subjeknya “${value[1]}”, berbentuk tunggal. Frasa “of ${value[2]}” hanya menerangkan subjek.`];
    }
  },
  {
    id:'concise-purpose',type:'Pilihan kata',pattern:/\bin order to\b/gi,
    match:value=>[value[0],/^[A-Z]/.test(value[0])?'To':'to','“To” sudah menyatakan tujuan. Bentuk ini lebih ringkas.']
  },
  {
    id:'signpost-boundary',type:'Struktur',
    pattern:/(?:^|[.!?]\s+|\n)(For example|For instance|In contrast)(?=[ \t]+[A-Za-z])/g,
    match:value=>[value[1],value[1]+',','Koma memisahkan penanda hubungan ide dari isi kalimat.']
  },
  {
    id:'contrast-paragraph',type:'Struktur',level:'Esai',
    pattern:/[.!?]( +)((?:On the other hand|By contrast),)/g,
    match:value=>[value[1]+value[2],'\n\n'+value[2],
      'Jika bagian ini membuka argumen pembanding, beri paragraf sendiri agar peralihan gagasan terlihat.']
  }
];

export function writingSuggestions(text,dismissed=[],level){
  const hidden=new Set(dismissed);
  return rules.filter(rule=>!rule.level||rule.level===level).flatMap(rule=>[...text.matchAll(rule.pattern)].flatMap(value=>{
    const edit=rule.match(value);
    if(!edit)return [];
    const [before,after,reason]=edit;
    const start=value.index+value[0].lastIndexOf(before);
    const id=rule.id+'/'+start+'/'+before;
    return hidden.has(id)?[]:[{id,start,before,after,reason,type:rule.type}];
  })).sort((a,b)=>a.start-b.start).slice(0,16);
}

export const countWords=text=>text.trim().match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu)?.length||0;

export function newWritingDraft(pack){
  const started=Date.now();
  return {kind:'writing',id:crypto.randomUUID(),pack,started,updated:started,
    text:'',versions:[],dismissed:[],criteria:[]};
}

export function addWritingVersion(draft,label,text=draft.text){
  if(draft.versions.at(-1)?.text===text)return draft.versions;
  const version={id:crypto.randomUUID(),time:Date.now(),label,text};
  // Keep the original for comparison when the list of recent revisions is full.
  return [...draft.versions.slice(0,1),...draft.versions.slice(1).slice(-10),version];
}

export function applyWritingSuggestion(draft,suggestion){
  const {start,before,after}=suggestion;
  if(draft.text.slice(start,start+before.length)!==before)return null;
  const text=draft.text.slice(0,start)+after+draft.text.slice(start+before.length);
  const versions=addWritingVersion(draft,'Sebelum koreksi');
  return {...draft,text,versions:addWritingVersion({...draft,versions},'Koreksi diterapkan',text),
    undo:{kind:'accept',before:draft.text,after:text}};
}

export function rejectWritingSuggestion(draft,id){
  return {...draft,dismissed:[...draft.dismissed,id].slice(-80),undo:{kind:'reject',id}};
}

export function undoWritingSuggestion(draft){
  const {undo}=draft;
  if(undo?.kind==='accept'&&draft.text===undo.after)
    return {...draft,text:undo.before,versions:addWritingVersion(draft,'Koreksi dibatalkan',undo.before),undo:null};
  if(undo?.kind==='reject')
    return {...draft,dismissed:draft.dismissed.filter(id=>id!==undo.id),undo:null};
  return null;
}
