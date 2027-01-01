// Load the dictionaries only on the Kamus tab.
const wordLookup = (() => {
  const labels={v:'Verb',n:'Noun',a:'Adjective',r:'Adverb'};
  const norm=s=>s.trim().toLowerCase().replaceAll('’',"'").replace(/\s+/g,' ');
  const esc=s=>escapeHTML(s);
  const count=n=>n.toLocaleString('id-ID');
  const title=s=>s.replace(/^\w/,c=>c.toUpperCase());
  const verbType=pos=>['Verb','Phrasal verb','Verb phrase'].includes(pos);
  let loading,supplement;
  async function read(name){
    const response=await fetch('./assets/'+name+'.json',{
      priority:name==='collocations'?'low':'auto'
    });
    if(!response.ok)throw Error('Kamus belum tersedia');
    return response.json();
  }
  function rungWords(){
    const rows=new Map();
    function add(en,pos,id,more={}){
      const key=norm(en)+'|'+pos+'|'+norm(id);
      const row=rows.get(key)||{en:[en],pos,id:[id],source:'RUNG'};
      if(!row.chapter||more.aliases)Object.assign(row,more);
      rows.set(key,row);
    }
    for(const deck of vocabDecks)for(const [en,type,id,example,translation,level] of deck.cards)
      add(en,title(type),id,{example,translation,level});
    for(const chapter of workbook.chapters)for(const w of chapter.words)
      add(w.en,w.type,w.id,{chapter,forms:w.forms});
    for(const {events} of drillScenes)for(const {role,verb,object,who,meaning,what} of events){
      add(role,'Noun',who);
      add(verb,'Verb',meaning);
      add(object.replace(/^(a|an|the) /,''),'Noun',what,{aliases:[object]});
      add(verb+' '+object,'Verb phrase',meaning+' '+what);
    }
    for(const lesson of lessons)for(const [en,id] of lesson.examples)
      add(en,'Contoh kalimat',id);
    return [...rows.values()];
  }
  // Only inflect the head verb. Expressions such as "run out of" keep their particles.
  function variants({forms},en,{pos,id}){
    const [head,...tail]=en.split(' ');
    if(en==='lie'&&pos==='Verb'&&id.some(w=>/bohong|dusta/.test(w)))return ['lied','lied','lying','lies'];
    if(verbType(pos)||pos==='Idiom'){
      const verb=forms.Verb[head];
      if(!verb||pos==='Idiom'&&!/^(break|set|make|burn|jog|hit|spill|call|learn|have|cost)$/.test(head))return [];
      return tail.length?verb.map(v=>[v,...tail].join(' ')):verb;
    }
    if(pos==='Noun'||pos==='Adjective')return forms[pos][en]||[];
    return [];
  }
  // Match the source sense before indexing either language. A shared spelling
  // alone must never transfer a correction or its review badge to another row.
  function reviewIndex(reviews){
    const byHead=new Map();
    for(const item of reviews?.rows||[]){
      if(!byHead.has(item.en))byHead.set(item.en,[]);
      byHead.get(item.en).push(item);
    }
    return row=>{
      const review=byHead.get(row.en[0])?.find(r=>r.pos===row.pos&&r.source===row.source&&
        r.synset===row.synset&&r.contexts===row.contexts&&(r.gloss||'')===(row.gloss||'')&&
        r.original.length===row.id.length&&r.original.every((v,i)=>v===row.id[i]));
      if(review){
        row.review=review;
        row.id=review.replacement||row.id;
      }
      return row;
    };
  }
  function build([data,wn,reviews],exportBase=false){
    const review=reviewIndex(reviews);
    const rows=rungWords(), core=[],other=[];
    const identity=r=>norm(r.en[0])+'|'+r.pos+'|'+r.id.map(norm).join('|');
    const originals=new Map(rows.map(row=>[identity(row),row]));
    for(const [en,pos,id,source,gloss] of data.entries){
      const row={en:[en],pos,id,source,gloss};
      if(source==='RUNG')core.push(originals.get(identity(row))||row);
      else other.push(row);
    }
    const net=wn.map(([key,en,id,gloss])=>({pos:labels[key.slice(-1)],en,id,gloss,source:'WordNet',synset:key}));
    const all=[...new Set([...core,...rows]),...other.filter(w=>w.source==='WikDict'),...net,
      ...other.filter(w=>w.source!=='WikDict')];
    const terms=new Map(),headwords=new Set(),translated=new Set(),inflections=new Set(),classes=new Set();
    const link=(term,row)=>{
      if(!term)return;
      const bucket=terms.get(term);
      if(!bucket)terms.set(term,[row]);
      else if(bucket.at(-1)!==row)bucket.push(row);
    };
    for(const row of all){
      review(row);
      if(row.pos)classes.add(row.pos);
      for(const en of row.en){
        const key=norm(en);
        link(key,row);
        if(row.pos!=='Contoh kalimat')headwords.add(key);
        for(const form of variants(data,key,row)){
          link(form,row);
          inflections.add(form);
        }
      }
      for(const [en] of row.forms||[]){
        link(norm(en),row);
        inflections.add(norm(en));
      }
      for(const alias of row.aliases||[])link(norm(alias),row);
      for(const meaning of row.id){
        const key=norm(meaning);
        link(key,row);
        if(row.pos!=='Contoh kalimat')translated.add(key);
      }
    }
    for(const word of headwords)inflections.delete(word);
    if(exportBase)return {words:[...headwords],forms:[...inflections]};
    let pairs=[],reverse=[];
    const sources=['Wikimedia','WikiMatrix','ParaCrawl'];
    const phraseSource=mask=>sources.filter((_,i)=>mask&(1<<i)).join(' · ');
    const selected=new Set(reviews?.rows.filter(r=>r.pos==='Kolokasi').map(r=>r.en));
    const reviewedPairs=new Map();
    const translation=n=>reviewedPairs.get(n)?.id[0]||pairs[n][1];
    const keys=[...terms.keys()].sort();
    function counts(){
      return {english:headwords.size,phrases:[...headwords].filter(w=>w.includes(' ')).length,
        indonesian:translated.size,forms:inflections.size,collocations:pairs.length};
    }
    let corrections=new Map(),editedTerms=new Map(),correctedPhrases=new Map();
    const senseKey=(row,meaning)=>JSON.stringify([row.source,row.en[0],row.pos,row.synset||row.gloss||'',meaning]);
    function corrected(row){
      if(!corrections.size||row.source==='Pribadi')return row;
      const versions=new Map();
      const id=row.id.map(meaning=>{
        const edit=corrections.get(senseKey(row,meaning));
        if(!edit)return meaning;
        versions.set(edit.replacement,{meaning,revision:edit.revision});
        return edit.replacement;
      });
      return versions.size?{...row,id,versions}:row;
    }
    const dictionary={data,stats:counts(),search,suggest,phrase,classes:[...classes].sort(),reviews};
    dictionary.setCorrections=records=>{
      corrections=new Map(records.map(entry=>[entry.sense,entry]));
      editedTerms=new Map();correctedPhrases=new Map();
      for(const entry of records){
        let fields;
        try{fields=JSON.parse(entry.sense)}catch{continue}
        if(!Array.isArray(fields)||fields.length!==5||typeof fields[1]!=='string')continue;
        const head=norm(fields[1]),replacement=norm(entry.replacement);
        for(const row of terms.get(head)||[]){
          if(!row.id.some(meaning=>senseKey(row,meaning)===entry.sense))continue;
          const matches=editedTerms.get(replacement)||[];
          editedTerms.set(replacement,[...matches,row]);
        }
        if(fields[2]==='Kolokasi')findPairs(head,false,n=>{
          const row=basePhrase(n).row;
          if(!row.id.some(meaning=>senseKey(row,meaning)===entry.sense))return;
          correctedPhrases.set(replacement,[...(correctedPhrases.get(replacement)||[]),n]);
        });
      }
    };
    // Attach once to the existing search maps. The basic index stays usable during the download.
    dictionary.addPhrases=corpus=>{
      if(!Array.isArray(corpus?.rows)||!corpus.rows.length||!Array.isArray(corpus.reverse)||
        corpus.reverse.length!==corpus.rows.length||corpus.rows.some(row=>!Array.isArray(row)||
          typeof row[0]!=='string'||typeof row[1]!=='string')||
        corpus.reverse.some(n=>!Number.isInteger(n)||!corpus.rows[n]))throw Error('Berkas frasa tidak lengkap');
      pairs=corpus.rows;
      reverse=corpus.reverse;
      for(const [n,[en,id,mask,contexts]] of pairs.entries()){
        if(selected.has(en)){
          const row=review({en:[en],id:[id],pos:'Kolokasi',source:phraseSource(mask),contexts});
          if(row.review)reviewedPairs.set(n,row);
        }
        headwords.add(en);
        translated.add(translation(n));
        inflections.delete(en);
      }
      // Reinsert just the corrected translations into the reverse lookup.
      // Keep the raw corpus and its attribution intact.
      const changed=[...reviewedPairs.keys()].filter(n=>translation(n)!==pairs[n][1]);
      if(changed.length){
        reverse=reverse.filter(n=>!changed.includes(n));
        for(const n of changed){
          let lo=0,hi=reverse.length;
          while(lo<hi){
            const mid=(lo+hi)>>1;
            if(translation(reverse[mid])<translation(n))lo=mid+1;
            else hi=mid;
          }
          reverse.splice(lo,0,n);
        }
      }
      dictionary.classes.push('Kolokasi');
      dictionary.stats=counts();
      delete dictionary.addPhrases;
      headwords.clear();
      translated.clear();
      inflections.clear();
    };
    // Each phrase is stored once. Both languages have a sorted lookup order.
    // Keep only references for prefix results until a page is displayed.
    function basePhrase(n){
      const [best,id,mask,contexts]=pairs[n];
      const row=reviewedPairs.get(n)||{en:[best],id:[id],pos:'Kolokasi',source:phraseSource(mask),contexts};
      return {row,best};
    }
    function phrase(n){
      const {row,best}=basePhrase(n);
      return {row:corrected(row),best};
    }
    function findPairs(q,prefix,consume){
      const seen=new Set();
      for(let lang=0;lang<2;lang++){
        const ref=i=>lang?reverse[i]:i;
        const term=n=>lang?translation(n):pairs[n][0];
        let lo=0,hi=pairs.length;
        while(lo<hi){
          const mid=(lo+hi)>>1;
          if(term(ref(mid))<q)lo=mid+1;
          else hi=mid;
        }
        for(let i=lo;i<pairs.length;i++){
          const n=ref(i),t=term(n);
          if(prefix?!t.startsWith(q):t!==q)break;
          if(seen.has(n)||prefix&&(pairs[n][0]===q||translation(n)===q))continue;
          seen.add(n);
          consume(n);
        }
      }
    }
    const matches=(row,q)=>row.en.find(en=>norm(en)===q)||
      row.en.find(en=>variants(data,norm(en),row).includes(q))||
      row.en.find(en=>norm(en).startsWith(q))||row.en[0];

    // Prefix lookup uses a sorted vocabulary. Do not fall through to substrings in names.
    function search(input,pos,personal=[],onlyExact=false){
      const q=norm(input);
      const hits=[],seen=new Set();
      function append(row,key){
        if(pos&&row.pos!==pos)return;
        if(!row.versions)row=corrected(row);
        if(key&&row.versions&&[...row.versions.values()].some(v=>norm(v.meaning)===key)
          &&![...row.en,...row.id].some(word=>norm(word)===key))return;
        const best=matches(row,key);
        const signature=norm(best)+'|'+row.pos+'|'+row.id.map(norm).join('|')+'|'+(row.source==='Pribadi');
        if(seen.has(signature))return;
        seen.add(signature);
        hits.push({row,best});
      }
      const mine=personal.map(({en,id,example})=>({en:[en],pos:'Kata saya',id:[id],example,source:'Pribadi'}));
      const own=(row,test)=>[...row.en,...row.id].some(s=>test(norm(s)));
      if(!q){
        for(const row of [...mine,...rows,...core])append(row,'');
        if(pos)for(const row of all)append(row,'');
        if(pos==='Kolokasi')for(let n=0;n<pairs.length;n++)hits.push(n);
        return {hits,exact:hits.length};
      }
      for(const row of mine)if(own(row,t=>t===q))append(row,q);
      for(const row of editedTerms.get(q)||[])append(row,q);
      for(const row of terms.get(q)||[])append(row,q);
      const includePairs=!pos||pos==='Kolokasi';
      if(includePairs){
        findPairs(q,false,n=>{
          const hit=phrase(n);
          if(hit.row.versions)append(hit.row,q);
          else hits.push(hit);
        });
        for(const n of correctedPhrases.get(q)||[])append(phrase(n).row,q);
      }
      // Keep personal words and course material first, then checked external senses.
      const rank=({row,best})=>row.source==='Pribadi'?0:row.source==='RUNG'?1:row.review?.en===best?2:3;
      hits.sort((a,b)=>rank(a)-rank(b));
      const exact=hits.length;
      if(onlyExact)return {hits,exact};
      for(const row of mine)if(own(row,t=>t.startsWith(q)))append(row,q);
      for(const [key,found] of editedTerms)if(key!==q&&key.startsWith(q))for(const row of found)append(row,key);
      let lo=0,hi=keys.length;
      while(lo<hi){
        const mid=(lo+hi)>>1;
        if(keys[mid]<q)lo=mid+1;
        else hi=mid;
      }
      for(let i=lo;i<keys.length&&keys[i].startsWith(q);i++){
        if(keys[i]!==q)for(const row of terms.get(keys[i]))append(row,keys[i]);
      }
      if(includePairs)findPairs(q,true,n=>hits.push(n));
      if(includePairs)for(const [key,found] of correctedPhrases)if(key!==q&&key.startsWith(q))
        for(const n of found)append(phrase(n).row,key);
      return {hits,exact};
    }
    function suggest(q,pos){
      const found=new Set();
      if(q.length<3||q.length>40)return [];
      const check=s=>{
        if(s===q)return;
        if(terms.get(s)?.some(r=>!pos||pos===r.pos))found.add(s);
        else if(s.includes(' ')&&(!pos||pos==='Kolokasi'))findPairs(s,false,()=>found.add(s));
      };
      for(let i=0;i<=q.length;i++){
        const a=q.slice(0,i),b=q.slice(i);
        if(b.length>1)check(a+b[1]+b[0]+b.slice(2));
        check(a+b.slice(1));
        for(const c of "abcdefghijklmnopqrstuvwxyz '-"){
          check(a+c+b);
          if(b)check(a+c+b.slice(1));
        }
      }
      const rank=s=>Number(!terms.get(s)?.some(w=>w.source==='RUNG'))+Number(!s.startsWith(q.slice(0,2)))+
        Number(!s.endsWith(q.slice(-1)));
      return [...found].sort((a,b)=>rank(a)-rank(b)||(terms.get(b)?.length||0)-(terms.get(a)?.length||0)).slice(0,4);
    }
    return dictionary;
  }
  function baseIndex(){
    if(!loading)loading=Promise.all([read('dictionary'),read('wordnet-ind'),read('dictionary-reviews')])
      .then(files=>build(files)).catch(e=>{loading=null;throw e});
    return loading;
  }
  async function index(){
    const words=await baseIndex();
    if(!supplement){
      supplement=read('collocations').then(words.addPhrases).catch(()=>{supplement=null});
    }
    await supplement;
    return words;
  }

  function result({row,best},q,data){
    const {id,gloss,pos,chapter,source}=row;
    const key=norm(best),meaning=id.find(w=>norm(w)===q)||id[0];
    const edited=row.versions?.get(meaning);
    const review=!edited&&row.review?.en===best?row.review:null;
    const aliases=row.en.filter(w=>w!==best);
    const conjugated=variants(data,key,row);
    const level=row.level||data.levels[key+'|'+pos];
    function pronunciation(en,i){
      if(row.forms)return row.forms[i][1];
      const sounds=norm(en).split(' ').map((w,j)=>{
        if(!j&&w==='read'&&(i===1||i===2))return 'ɹɛd';
        if(!j&&w==='lied')return 'laɪd';
        if(!j&&pos==='Verb'&&w==='lead')return 'lid';
        if(!j&&pos==='Verb'&&w==='close')return 'kloʊz';
        if(!j&&pos==='Verb'&&w==='present')return 'pɹɪˈzɛnt';
        if(!j&&pos==='Verb'&&w==='address')return 'əˈdɹɛs';
        if(!j&&pos==='Noun'&&w==='use')return 'jus';
        return Object.hasOwn(data.ipa,w)?data.ipa[w]:'';
      });
      return sounds.every(Boolean)?sounds.join(' '):'';
    }
    const ipa=pronunciation(best,0);
    const example=edited?null:review?.example||(row.example?[row.example,row.translation]:data.examples[key+'|'+norm(meaning)]);
    const verbs=row.forms?.length===4?row.forms.map(([w])=>w):
      conjugated.length>=3&&(verbType(pos)||pos==='Idiom')?[best,...conjugated.slice(0,3)]:null;
    const display=verbs||[best,...conjugated];
    if(verbs&&key==='be')display[1]='was / were';
    const found=q!==key&&conjugated.includes(q);
    const say=found?q:best;
    return `<article class="wb-result">
      <div><small>${[pos||'Padanan',level,source].filter(Boolean).map(esc).join(' · ')}</small>
        ${source==='Pribadi'?'':edited?`<span class="wb-reviewed">Dikoreksi pengelola · v${edited.revision}</span>`:review?
          `<span class="wb-reviewed">${ico('badge-check',15)}${review.status==='corrected'?'Dikoreksi AI':'Ditinjau AI'}</span>`:
          '<span class="wb-unchecked">Belum ditinjau</span>'}
        <h3 lang="en">${esc(best)} ${ipa?`<i>/${esc(ipa)}/</i>`:''}</h3>
        ${found?`<p class="wb-match">Bentuk yang dicari <b>${esc(q)}</b></p>`:''}
        <strong>${id.map(esc).join(', ')}</strong>
        ${review?`<span class="wb-context">${esc(review.context)}</span>`:''}
        ${row.contexts?`<p class="wb-evidence">Padanan otomatis dari teks dua bahasa · sedikitnya ${row.contexts} konteks terdeteksi.${review?'':' Cek arti sesuai kalimatmu.'}</p>`:''}
        ${display.length>1?`<div class="wb-variants">${display.map((v,i)=>
          `<span>${verbs?`<small>${['V1','V2','V3','V-ing'][i]}</small> `:''}<b lang="en">${esc(v)}</b>
          ${verbs&&pronunciation(v,i)?` <i>/${esc(pronunciation(v,i))}/</i>`:''}</span>`).join('')}</div>`:''}
        ${aliases.length?`<p lang="en">${aliases.map(esc).join(', ')}</p>`:''}
        ${gloss?`<p lang="en">${esc(gloss)}</p>`:''}
        ${example?`<div class="wb-example"><p lang="en">${esc(example[0])}</p>
          ${example[1]?`<p>${esc(example[1])}</p>`:''}
          ${example[2]?`<small>Tatoeba · ${esc(example[2])} · CC BY 2.0 FR</small>`:''}</div>`:''}
        ${chapter?`<a href="#kamus/bab/${chapter.number}">Bab ${chapter.number} · ${esc(chapter.title)} ${ico('chevron-right',15)}</a>`:''}
      </div>
      <div class="wb-save">
        ${'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window?
          `<button type="button" class="study-btn" data-say="${esc(say)}" aria-label="Dengarkan ${esc(say)}">${ico('audio-lines',16)}Dengar</button>`:''}
        ${source!=='Pribadi'?`<button type="button" class="study-btn" data-term="${esc(best)}" data-meaning="${esc(meaning)}"
          data-sample="${esc(example&&!example[2]?example[0]:'')}">${ico('pencil',16)}Simpan kata</button>
          <button type="button" class="study-btn" data-report aria-expanded="false">${ico('flag',16)}Laporkan arti</button>`:''}
      </div>
    </article>`;
  }

  // Reports carry the selected public sense and the learner's description.
  function reportForm(button,{best,row},query,version,onClose){
    const card=button.closest('.wb-result');
    const root=card.closest('.wb-results');
    const active=root.querySelector('.wb-report');
    const closing=button.getAttribute('aria-expanded')==='true';
    active?.querySelector('[data-close-report]').click();
    if(closing)return;
    const form=document.createElement('form');
    form.className='wb-report';
    form.id='dictionary-report';
    button.setAttribute('aria-controls',form.id);
    form.setAttribute('aria-label','Laporkan arti');
    form.innerHTML=`<h3>Laporkan arti</h3>
      <p><b lang="en">${esc(best)}</b> · ${esc(row.pos||'Padanan')} · ${esc(row.source)}</p>
      <label>Arti yang dilaporkan
        <select name="sense">${row.id.map(id=>`<option${norm(id)===query?' selected':''}>${esc(id)}</option>`).join('')}</select>
      </label>
      <label>Apa yang perlu diperbaiki?
        <textarea name="note" required maxlength="700" rows="2" placeholder="Jelaskan konteks atau usulkan terjemahan"></textarea>
      </label>
      <p>${globalThis.rungAccount?.submitReport?'Periksa arti dan catatan sebelum mengirim.':'Unduh draf untuk dibagikan ke pengelola.'} Hindari data pribadi.</p>
      <div>${globalThis.rungAccount?.submitReport?'<button type="submit" class="study-btn solid" value="send">Kirim laporan</button>':''}
        <button type="submit" class="study-btn" value="download">Unduh draf</button>
        <button type="button" class="study-btn" data-close-report>Tutup</button></div>
      <p role="status"></p>`;
    card.after(form);
    button.setAttribute('aria-expanded','true');
    const close=()=>{
      form.remove();
      button.setAttribute('aria-expanded','false');
      button.removeAttribute('aria-controls');
      button.focus({preventScroll:true});
      button.scrollIntoView({block:'nearest'});
      queueMicrotask(onClose);
    };
    form.querySelector('[data-close-report]').onclick=close;
    form.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close()}};
    const {note,sense}=form.elements;
    const status=form.querySelector('[role=status]');
    form.oninput=()=>{status.textContent=''};
    let pendingReport,sending=false,submitted=false;
    form.onsubmit=async e=>{
      e.preventDefault();
      if(!note.value.trim()){
        status.textContent='Tulis usulan atau konteks kata ini.';
        note.focus();
        return;
      }
      const {source,pos,synset,gloss}=row;
      const edited=row.versions?.get(sense.value);
      const contentId=JSON.stringify([source,row.en[0],pos,synset||gloss||'',edited?.meaning||sense.value]);
      const report={type:'dictionary-sense',version:edited?'R34-'+edited.revision:version,contentId,source,en:best,pos,meaning:sense.value,note:note.value.trim()};
      if(e.submitter?.value==='send'){
        if(sending||submitted)return;
        const button=e.submitter;
        pendingReport??={id:crypto.randomUUID(),kind:report.type,version:String(report.version).slice(0,100),
          content_id:contentId.slice(0,700),context:{term:best,meaning:sense.value,source,pos},note:report.note};
        sending=true;button.disabled=true;note.disabled=true;sense.disabled=true;
        status.textContent='Mengirim…';
        try{
          const receipt=await rungAccount.submitReport(pendingReport);
          submitted=true;status.textContent='Laporan diterima. RUNG-'+receipt.id+' ';
          const link=document.createElement('a');link.href='#laporan';link.textContent='Lihat status laporan';
          status.append(link);
        }catch{
          status.textContent='Pengiriman belum terkonfirmasi. Coba lagi dengan nomor yang sama.';
          button.textContent='Coba lagi';button.disabled=false;
        }finally{sending=false}
        return;
      }
      const file=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
      const a=document.createElement('a');
      a.href=URL.createObjectURL(file);
      a.download='rung-laporan-arti.json';
      a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      status.textContent='Draf siap. Periksa folder unduhanmu.';
    };
    note.focus();
    form.scrollIntoView({block:'nearest'});
  }

  async function mount(){
    const root=document.querySelector('.wb-dict');
    if(!root)return;
    const search=root.querySelector('input'),select=root.querySelector('select');
    const info=root.querySelector('[role=status]'),output=root.querySelector('.wb-results');
    const suggestions=root.querySelector('.wb-suggest');
    const previous=globalThis.rungUI?.lastSearch();
    if(previous)search.value=previous.query;
    else if(location.hash.startsWith('#kamus/cari/')){
      try{search.value=decodeURIComponent(location.hash.split('/')[2]).slice(0,90)}
      catch{search.value=''}
    }
    const form=root.querySelector('.wb-query');
    form.setAttribute('aria-busy','true');
    select.disabled=true;
    const examples=root.querySelectorAll('[data-example]');
    examples.forEach(button=>button.disabled=true);
    const remember=(offset=0,expanded=false)=>{
      if(root.isConnected)globalThis.rungUI?.rememberSearch(search.value,select.disabled?previous?.filter||'':select.value,offset,expanded);
    };
    search.oninput=()=>remember();
    form.onsubmit=e=>e.preventDefault();
    let words,corrections;
    const retry=()=>{
      remember();
      render(true);
      document.querySelector('.wb-query input')?.focus();
    };
    try{
      words=await baseIndex();
    }catch{
      if(!root.isConnected)return;
      info.textContent='Kamus gagal dimuat. Periksa koneksi lalu coba lagi.';
      output.innerHTML='<button class="study-btn">Coba lagi</button>';
      output.firstChild.onclick=retry;
      return;
    }finally{
      form.removeAttribute('aria-busy');
    }
    if(!root.isConnected)return;
    examples.forEach(button=>button.disabled=false);
    select.disabled=false;
    const {version,reviewer}=words.reviews;
    root.querySelector('.wb-counts').insertAdjacentHTML('afterend',
      `<p>Tinjauan per arti oleh ${esc(reviewer)} · ${esc(version)}. Label AI hanya berlaku untuk arti dan contoh yang ditampilkan. Arti lain masih perlu diperiksa.</p>`);
    const mine=study.personalWords();
    for(const pos of [...words.classes,...(mine.length?['Kata saya']:[])])select.add(new Option(pos,pos));
    if(previous&&[...select.options].some(o=>o.value===previous.filter))select.value=previous.filter;
    const stats=root.querySelector('.wb-stats');
    stats.setAttribute('aria-live','polite');
    function describe(message=''){
      const {english,phrases,indonesian,forms,collocations}=words.stats;
      stats.innerHTML=`<b>${count(english)} kata dan frasa Inggris</b>${message}`;
      root.querySelector('.wb-counts').textContent=`Termasuk ${count(phrases)} frasa. Ada ${count(indonesian)} padanan Indonesia dan ${count(forms)} bentuk tambahan.`+
        (collocations?` Pilih Kolokasi untuk melihat ${count(collocations)} frasa dari teks dua bahasa.`:'');
    }
    async function loadPhrases(){
      describe('<span class="wb-extra">Memuat frasa tambahan…</span>');
      await index();
      if(!root.isConnected)return;
      if(!words.stats.collocations){
        describe('<span class="wb-extra">Frasa tambahan belum termuat. <button type="button" class="study-btn" data-retry-dictionary>Coba lagi</button></span>');
        return;
      }
      describe();
      select.add(new Option('Kolokasi','Kolokasi'));
      if(corrections)words.setCorrections(corrections);
      // A learner may already be typing a report or exploring a later result page.
      if(output.querySelector('.wb-report'))refreshAfterReport=true;
      else if(!select.value)lookup(false,true);
    }
    let refreshAfterReport=false,rendered='';
    let hits=[],page=0,query='',timer,missTimer,more=[],expanded=false;
    const reportedMisses=new Set();
    function scheduleMiss(){
      clearTimeout(missTimer);
      if(!query||hits.length||!words.stats.collocations||reportedMisses.size>=40)return;
      const key=query+'|'+select.value;
      if(reportedMisses.has(key))return;
      missTimer=setTimeout(()=>{
        if(!root.isConnected||!document.hasFocus()||norm(search.value)+'|'+select.value!==key)return;
        reportedMisses.add(key);
        globalThis.rungAccount?.trackUsage([{kind:'miss',event_key:crypto.randomUUID(),
          content:query.includes(' ')?'phrase':'word',topic:'',track:'general',wrong:false}]);
      },1100);
    }
    function show(refresh=false){
      remember(page,expanded);
      const start=page*20,part=hits.slice(start,start+20);
      info.textContent=hits.length?`${start+1}–${start+part.length} dari ${count(hits.length)} ${query||select.value?'hasil':'entri RUNG'}`:
        !words.stats.collocations?'Belum ada hasil di kamus dasar.':'Tidak ada hasil. Coba kata dasar atau kelas kata lain.';
      const cards=part.map(entry=>result(typeof entry==='number'?words.phrase(entry):entry,query,words.data)).join('');
      const actions=(more.length&&start+20>=hits.length?`<div class="study-actions"><button class="study-btn" data-more>
          Lihat ${count(more.length)} hasil lain</button></div>`:'')+
        (hits.length>20?`<div class="study-actions">
          <button class="study-btn" data-step="-1" ${page?'':'disabled'}>Sebelumnya</button>
          <button class="study-btn" data-step="1" ${start+20<hits.length?'':'disabled'}>Berikutnya</button>
        </div>`:'');
      // Keep focus on the current result when only the number of extra hits changed.
      if(refresh&&cards===rendered){
        output.querySelectorAll(':scope > .study-actions').forEach(node=>node.remove());
        output.insertAdjacentHTML('beforeend',actions);
      }else{
        output.innerHTML=cards+actions;
        rendered=cards;
      }
    }
    function lookup(restore=false,refresh=false){
      clearTimeout(timer);
      const resume=restore===true&&previous?.query===search.value&&previous.filter===select.value;
      const keep=refresh&&query===norm(search.value);
      refreshAfterReport=false;
      expanded=keep?expanded:resume&&previous.expanded;
      query=norm(search.value);
      const found=words.search(query,select.value,mine);
      hits=found.hits;
      more=[];
      if(query&&found.exact&&!expanded){
        const preferred=hits.slice(0,found.exact).filter(({row})=>['RUNG','Pribadi'].includes(row.source));
        const limit=preferred.length||found.exact;
        more=hits.slice(limit);
        hits=hits.slice(0,limit);
      }
      page=Math.min(keep?page:resume?previous.page:0,Math.max(0,Math.ceil(hits.length/20)-1));
      const tips=found.exact?[]:words.suggest(query,select.value);
      suggestions.innerHTML=tips.length?'Maksudmu '+tips.map(w=>`<button data-fix="${esc(w)}">${esc(w)}</button>`).join(''):'';
      show(keep);
      scheduleMiss();
    }
    search.oninput=()=>{remember();clearTimeout(timer);timer=setTimeout(lookup,130)};
    select.onchange=lookup;
    form.onsubmit=e=>{e.preventDefault();lookup()};
    root.onclick=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      if(button.hasAttribute('data-report')){
        const index=[...output.querySelectorAll('.wb-result')].indexOf(button.closest('.wb-result'));
        const entry=hits[page*20+index];
        reportForm(button,typeof entry==='number'?words.phrase(entry):entry,query,version,()=>{
          if(root.isConnected&&refreshAfterReport&&!output.querySelector('.wb-report'))lookup(false,true);
        });
        return;
      }
      if(button.hasAttribute('data-retry-dictionary')){
        search.focus({preventScroll:true});
        loadPhrases();
        return;
      }
      if(button.hasAttribute('data-more')){
        hits=hits.concat(more);
        more=[];
        expanded=true;
        show();
        info.tabIndex=-1;
        info.focus({preventScroll:true});
        return;
      }
      const {example,fix,term,meaning,step,say,sample}=button.dataset;
      if(example||fix){
        if(example)select.value='';
        search.value=example||fix;
        lookup();
        search.focus();
      }
      if(say){
        if(globalThis.rungUI)return rungUI.pronounce(say);
        const voice=new SpeechSynthesisUtterance(say);
        voice.lang='en-US';
        voice.rate=.85;
        voice.onerror=e=>{
          if(!['canceled','interrupted'].includes(e.error))toast('Suara bahasa Inggris belum tersedia di perangkat ini.');
        };
        speechSynthesis.cancel();
        speechSynthesis.speak(voice);
      }
      if(step){
        page+=Number(step);
        show();
        info.tabIndex=-1;
        info.focus({preventScroll:true});
        form.scrollIntoView({block:'start'});
      }
      if(term){
        const citation=globalThis.rungUI?.citation();
        if(citation&&search.value.trim().toLowerCase()===citation.term.toLowerCase()&&
          term.toLowerCase()===citation.term.toLowerCase()){
          study.saveReadingWord(citation,meaning);
          location.hash='kamus/mine';
          return;
        }
        window.addEventListener('hashchange',()=>{
          const target=document.querySelector('#study-create');
          if(!target)return;
          target.closest('details').open=true;
          target.elements.en.value=term.slice(0,70);
          target.elements.meaning.value=meaning.slice(0,100);
          target.elements.example.value=sample.slice(0,180);
          target.elements.meaning.focus();
        },{once:true});
        location.hash='kamus/mine';
      }
    };
    if(words.stats.collocations)describe();
    else loadPhrases();
    lookup(true);
    globalThis.rungAccount?.admin('rung_lexicon_corrections').then(rows=>{
      if(!root.isConnected||!Array.isArray(rows))return;
      corrections=rows;
      words.setCorrections(rows);
      if(output.querySelector('.wb-report'))refreshAfterReport=true;
      else lookup(false,true);
    }).catch(()=>{});
    globalThis.rungUI?.restoreView();
  }
  function page(){
    queueMicrotask(mount);
    return `<div class="wb-dict">
      <div class="study-head"><div><h1>Kamus</h1></div></div>
      ${workbook.navigation('cari')}
      <form class="wb-query">
        <label>${ico('search',19)}<input type="search" aria-label="Cari di kamus" placeholder="Kata atau frasa Inggris / Indonesia" maxlength="90"></label>
        <select aria-label="Kelas kata"><option value="">Semua kelas kata</option></select>
      </form>
      <div class="wb-samples">Coba ${['went','sikat gigi','break the ice','towel','bank','personal experience'].map(w=>`<button data-example="${w}">${w}</button>`).join('')}</div>
      <div class="wb-info"><div class="wb-stats"></div>
        <details><summary>Rincian &amp; sumber</summary>
          <p class="wb-counts"></p>
          <p>Hasil persis muncul lebih dulu. Periksa kelas kata dan konteks sebelum menyimpan kata.
          Padanan dari sumber terbuka belum semuanya ditinjau satu per satu. Bentuk turunan dan contoh kalimat dihitung terpisah dari kata dan frasa Inggris.
          Tingkat A1–C2, IPA Amerika dan contoh tampil jika tersedia.</p>
          <a href="./assets/dictionary-LICENSE.txt" target="_blank" rel="noopener">Sumber kamus dan contoh</a> ·
          <a href="./assets/vocabulary-LICENSE.txt" target="_blank" rel="noopener">WordNet dan CMUdict</a>
        </details>
      </div>
      <div class="wb-samples wb-suggest"></div>
      <p class="loading-placeholder" role="status">Memuat kamus…</p>
      <div class="wb-results"></div>
    </div>`;
  }
  const baseWords=()=>Promise.all([read('dictionary'),read('wordnet-ind')]).then(files=>build(files,true));
  return {page,mount,index,baseWords};
})();
