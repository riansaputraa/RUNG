// Each note belongs to one lesson. Keep the pack's example and source, replacing
// only explanations already covered by the lesson. Never import a passage or quiz.
const materialIndex = (() => {
  const split = {
    tenses:['past','ongoing','future'],
    'itp-structure':['present','past','passive'],
    dinosaurs:['toefl-detail','toefl-purpose','toefl-detail'],
    boredom:['headings','opinions','opinions']
  };
  const additions = {
    parts:[
      'Noun juga bisa menamai tempat atau gagasan. Pronoun seperti she dan them menggantikan kata benda agar tidak berulang.',
      'Selain menerangkan kata kerja, adverb juga bisa menerangkan kata sifat atau adverb lain, seperti very dalam very quiet dan very clearly.'
    ],
    present:[
      'Jadwal tetap dan fakta umum juga memakai simple present. Bandingkan bentuk ride untuk we dan rides untuk Sita.',
      'Gunakan do not untuk I, you, we, they dan does not untuk orang ketiga tunggal.',
      'Jika predikat memakai be, pindahkan am, is, atau are ke depan subjek. Bandingkan dua pertanyaan ini.'
    ],
    'daily-words':['Dalam kalimat ini, aunt berarti bibi dan cousin berarti sepupu.'],
    tenses:[
      'Untuk bertanya tentang kejadian yang sudah selesai, gunakan did dan kata kerja dasar. Saw kembali menjadi see.',
      'Untuk tindakan yang sedang berlangsung saat peristiwa lain terjadi di masa lampau, gunakan was atau were diikuti kata kerja berakhiran -ing.',
      'Bandingkan batas waktunya. Have atau has + V3 menghubungkan kejadian dengan sekarang. Had + V3 menandai kejadian sebelum peristiwa lampau lainnya. Will have + V3 memakai batas waktu di masa depan.'
    ],
    idioms:[
      'Ganti subjek I dengan she. Bentuk have berubah menjadi has dan my menjadi her.',
      'In leaps and bounds menggambarkan kemajuan pesat. Jika kamu masih perlu mengejar ketertinggalan, gunakan have ground to make up.',
      'Jog someone’s memory berarti membantu seseorang mengingat sesuatu.'
    ],
    affixes:[
      'Bandingkan re- dengan pre- yang berarti sebelum dan mis- yang menandakan kekeliruan.',
      'Selain un-, ada dis- dan im- yang bisa membalik arti kata. Pelajari setiap pasangan yang lazim.',
      'Akhiran -ness sering membentuk kata benda dan -less berarti tanpa. Bandingkan kindness dengan kindly.'
    ],
    'itp-structure':[
      'Pada the price of the tickets, inti subjeknya adalah price. Gunakan includes meskipun tickets berbentuk jamak.',
      'Penanda waktu seperti yesterday dan last week menunjukkan waktu yang telah lewat.',
      'Reports berbentuk jamak dan pemeriksaan berlangsung rutin. Karena itu, bentuk pasifnya memakai are checked.'
    ],
    'toefl-words':[null,null,'Uji sinonim dalam kalimat asal. Periksa juga apakah kelas katanya masih cocok.'],
    tourism:[null,'Bedakan informasi tentang adanya fitur dan seberapa sering orang memakainya.'],
    boredom:['Untuk paragraf tentang pengelompokan, pilih judul yang mencakup semua kelompok.','Pada contoh ini, kata ganti she merujuk kembali kepada Lee.']
  };
  const notes = availablePacks.flatMap(p => p.notes.map(([title,body,example],i) => ({
    pack:p, lesson:split[p.id]?.[i] ?? lessonsByPack[p.id], title, example,
    body:additions[p.id]?.[i] ?? body
  })));
  const forLesson = l => notes.filter(n => n.lesson===l.id);
  const published = l => (editorial?.published || []).filter(p => p.lesson===l.id);
  const moreBooks = {parts:[0], present:[1,3], past:[2], affixes:[4], 'toefl-detail':[10], 'toefl-purpose':[12]};
  function sources(l){
    const ids = new Set([l.source,...forLesson(l).map(n=>n.pack.book),...(moreBooks[l.id]||[])]);
    return [...ids].map(i=>books[i]).filter(Boolean);
  }
  function current(id){
    if(!id.startsWith('ed_'))return;
    return editorial?.published.find(p=>p.id===id || p.record.document.id===id.slice(3).replace(/_\d+$/,''));
  }
  function destination(id){
    if(/^b-\d+$/.test(id)){
      const index=Number(id.slice(2));
      return lessons.find(l=>l.source===index) || lessons.find(l=>sources(l).includes(books[index]));
    }
    const map=Object.hasOwn(lessonsByPack,id) && lessonsByPack[id];
    const lesson=(Array.isArray(map)?map[0]:map) || current(id)?.lesson || editorial?.get(id)?.lesson || id;
    return lessons.find(l=>l.id===lesson);
  }
  function legacy(detail,child){
    const cat=categories.find(c=>c.id===detail);
    const id=(cat?child:detail)?.replace(/^m-/,'') || '';
    const l=destination(id);
    if(!l)return cat?'#belajar/'+cat.id:'#belajar';
    const anchor=id.startsWith('b-')?id:current(id)?.id;
    return '#belajar/'+l.id+(anchor?'/'+anchor:'');
  }
  const pinFor = key => key.startsWith('m-') && destination(key.slice(2))?.id;
  function removePins(id){
    const remaining=db.saved.filter(key=>pinFor(key)!==id);
    if(remaining.length===db.saved.length)return;
    db.saved=remaining;
    save();
  }
  // One result per lesson. Open the matching section even if it starts collapsed.
  function result(l,q=''){
    const href='#belajar/'+l.id;
    const match=fields=>matches(fields.join(' '),q);
    if(!q.trim()||match([l.title,l.topic,l.summary,l.intro,l.rule,l.tip,...l.examples.flat(),
      globalThis.rungUI?.grammarBook?.keywords(l.id)]))return href;
    const article=published(l).find(p=>match([p.title,p.intro,p.ref,p.record.document.transcript]));
    if(article)return href+'/'+article.id;
    const book=sources(l).find(b=>match([b.title,b.subtitle,b.index===l.source?l.section:'']));
    if(book)return href+'/b-'+book.index;
    if(l.sourceName&&match([l.sourceName,l.section]))return href+'/rujukan';
    if(forLesson(l).some(n=>match([n.title,n.body,n.example,n.pack.title,n.pack.ref])))return href+'/contoh';
    return '';
  }
  function extra(l){
    const items=forLesson(l);
    const packs=new Set(items.map(n=>n.pack));
    const related=lessons.filter(other=>other!==l && forLesson(other).some(n=>packs.has(n.pack)));
    const normalize=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
    const seen=new Set([l.intro,l.rule,l.tip,...l.examples.flat(),...items.flatMap(n=>[n.body,n.example])].map(normalize));
    const examples=items.map(n=>`<div class="s-example"><strong>${escapeHTML(n.title)}</strong>
      <p>${escapeHTML(n.body)}</p><span>${escapeHTML(n.example)}</span></div>`).join('');
    const articles=published(l).map(p=>{
      const key=normalize(p.intro), repeat=seen.has(key);
      seen.add(key);
      return `<section class="lesson-supplement" id="${escapeHTML(p.id)}" tabindex="-1">
        ${normalize(p.title)===normalize(l.title)?'':`<h2>${escapeHTML(p.title)}</h2>`}
        ${repeat?'':`<p class="ed-copy">${escapeHTML(p.intro)}</p>`}
        ${contentAudio(p,true)}${sourceLine(p)}</section>`;
    }).join('');
    return (examples?`<details class="lesson-more" id="contoh" tabindex="-1"><summary>Contoh tambahan · ${items.length}${ico('chevron-down',18)}</summary>${examples}</details>`:'')
      + articles + (related.length?`<p class="lesson-related">Baca juga · ${related.map(r=>`<a href="#belajar/${r.id}">${r.title}</a>`).join(' · ')}</p>`:'');
  }
  function references(l){
    const list=sources(l);
    const rows=list.map(b=>{
      const refs=forLesson(l).filter(n=>n.pack.book===b.index && (b.index!==l.source || n.pack.adapted || ['daily-words','tenses'].includes(n.pack.id)))
        .map(n=>n.pack.adapted?n.pack.title+' · '+n.pack.ref:n.pack.ref);
      const details=[b.subtitle,...new Set([l.source===b.index?l.section:'',...refs].filter(Boolean))];
      const label=`${b.title}<small>${details.join(' · ')}</small>`;
      return `<div class="lesson-source" id="b-${b.index}" tabindex="-1">
        ${b.url?`<a class="s-source" href="${b.url}" target="_blank" rel="noopener noreferrer">${ico('file-text',18)}<span>${label}</span></a>${bookmark('b-'+b.index)}`
          :`<div class="s-source">${ico('file-text',18)}<span>${label}</span></div>`}</div>`;
    }).join('');
    const collections=[...new Set(list.map(b=>folders[b.folder]).filter(Boolean))];
    return `<details class="lesson-more lesson-references" id="rujukan" tabindex="-1"><summary>Rujukan materi${ico('chevron-down',18)}</summary>
      ${l.sourceName?`<p>${l.sourceName} · ${l.section}</p>`:''}${rows}
      ${collections.map(([label,url])=>`<a class="s-source" href="${url}" target="_blank" rel="noopener noreferrer">${ico('library-big',18)} ${label}</a>`).join('')}
    </details>`;
  }
  function reveal(anchor){
    if(!anchor)return;
    const target=document.getElementById(anchor);
    if(!target?.matches('.lesson-more,.lesson-source,.lesson-supplement,[data-study-note]'))return;
    const parent=target.closest('details');
    if(parent)parent.open=true;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center'});
  }
  return {legacy,pinFor,removePins,result,extra,references,reveal};
})();
