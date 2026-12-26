import {levels,parsePack,validate} from './model.mjs';

export function contentCatalog(client){
  let live=[],saved=[],packs=new Map(),questions=new Map(),topics=[];
  let editor=false,failed=false;
  async function rpc(name,params){
    const {data,error}=await client.rpc(name,params);
    if(error)throw error;
    return data;
  }
  function pack(record){
    const {revision,document:doc}=record;
    const id='ed_'+doc.id+'_'+revision;
    const topic=topics.find(l=>l.id===doc.lesson)?.topic;
    const cat=doc.track==='ielts'?'ielts':doc.track!=='general'?'toefl':topic==='Vocabulary'?'vocab':'grammar';
    return {id,record,track:doc.track,title:doc.title,ref:doc.source,lesson:doc.lesson,cat,
      level:levels[doc.level-1],intro:doc.material,icon:doc.audio?'headphones':'file-pen-line',
      minutes:Math.max(1,Math.ceil(doc.questions.length*0.8)),
      questions:doc.questions.map(q=>({...q,id:id+'_'+q.id,source:doc.source,track:doc.track,lesson:doc.lesson}))};
  }
  function rebuild(){
    packs=new Map();questions=new Map();
    for(const p of [...live,...saved]){
      packs.set(p.id,p);
      for(const q of p.questions)questions.set(q.id,[p,q]);
    }
  }
  // Replay uses the exact published document captured at the start of a session.
  // Never fetch unpublished revisions into a student account.
  function restore(records={}){
    saved=[];
    for(const [id,row] of Object.entries(records)){
      try{
        const doc=parsePack(JSON.stringify(row.document),topics);
        if(!Number.isSafeInteger(row.revision)||!validate(doc).valid)continue;
        const p=pack({revision:row.revision,document:doc});
        if(id===p.id)saved.push(p);
      }catch{/* Leave unreadable local records untouched. */}
    }
    rebuild();
  }
  async function refresh(){
    try{
      const data=await rpc('rung_catalog');
      live=data.map(pack);
      rebuild();
      failed=false;
    }catch{live=[];rebuild();failed=true}
  }
  return {
    async init(lessons){
      topics=lessons;
      await Promise.all([refresh(),rpc('rung_can_edit').then(value=>{editor=value===true}).catch(()=>{editor=false})]);
    },
    restore,refresh,
    get editor(){return editor},
    get failed(){return failed},
    get published(){return live},
    get:id=>packs.get(id),resolve:id=>questions.get(id),
    list:()=>rpc('rung_editor_list'),
    async save(document,notes,expected,action){
      const revision=await rpc('rung_content_save',{p_document:document,p_notes:notes,p_expected:expected,p_action:action});
      if(action!=='draft')await refresh();
      return revision;
    }
  };
}
