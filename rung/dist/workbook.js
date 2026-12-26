// Topic pages share recall keys where the original card has the same sense.
const workbook = (() => {
  const kinds=['Verb','Noun','Adjective','Adverb'];
  const forms=['V1','V2','V3','V-ing'];
  const series=['Pre-basic','Basic','Intermediate','Upper-intermediate','Advanced'];
  const baseCards=new Map(vocabDecks.flatMap(d=>d.cards.map(([en,type,id,example,translation])=>
    [en+'|'+id,{key:d.id+'/'+en.toLowerCase(),example,translation}])));
  const extra=new Map();
  const chapters=chapterData.map(([[title,indo],...parts],i)=>{
    const number=i+1;
    const groups=parts.map((rows,k)=>rows.map(([id,...forms],index)=>{
      const en=forms[0][0],type=kinds[k];
      const original=baseCards.get(en+'|'+id);
      const key=original?.key||`topic/${type}/${en}/${id}`;
      const word={...original,key,en,id,forms,type,number:index+1,code:type,
        offset:index+1+(k?5*(k+1):0),total:25};
      if(!original)extra.set(key,word);
      return word;
    }));
    // Keep the original fifty numbers stable for links and saved topic sessions.
    const level=i<50?Math.floor(i/10):Math.floor((i-50)/30);
    return {title,indo,number,series:series[level],groups,words:groups.flat()};
  });
  const extraWords=[...extra.values()];
  const readingOrder=series.flatMap(s=>chapters.filter(c=>c.series===s));
  const chapterAt=n=>chapters.find(c=>c.number===Number(n));
  const link=n=>'#vocabulary/bab/'+n;
  function deck(detail,sessions,remembered) {
    const [,,n,mode]=location.hash.split('/');
    // Keep the old "print all" bookmark pointing at the newest worksheet layout.
    const oldPrint=detail==='semua' && n==='cetak' && (!mode||mode==='semua');
    if(detail && !['bab','kamus','cetak'].includes(detail) && !oldPrint)return;
    const recent=chapters.map(c=>[c,sessions['topic-'+c.number]]).filter(([,s])=>s)
      .sort((a,b)=>b[1].time-a[1].time)[0]?.[0];
    const chapter=chapterAt(n)||recent||chapters[0];
    const {words,number,title}=chapter;
    const id='topic-'+number;
    const cursor=sessions[id];
    const saved=words.findIndex(w=>w.key===cursor?.key);
    const index=saved<0?0:saved+Number(cursor.finished);
    return {chapter,scope:'bab/'+number,id,ordered:true,words,index,title,
      count:words.filter(remembered).length,started:saved>=0,
      mode:oldPrint?'cetak':detail==='bab'?mode:detail};
  }
  const tabs=(items,active)=>`<div class="wb-tabs">${items.map(([id,url,title])=>
    `<a href="${url}" ${id===active?'aria-current="page"':''}>${title}</a>`).join('')}</div>`;
  const navigation=active=>tabs([['bab','#vocabulary','Per tema'],['daftar','#vocabulary/semua','Daftar A1–C2'],
    ['kamus','#vocabulary/kamus','Kamus']],active);
  const printTabs=book=>tabs([['bab','#vocabulary/cetak','Lembar per tema'],
    ['daftar','#vocabulary/semua/cetak/daftar','Daftar A1–C2']],book?'bab':'daftar');
  const back=(url,label)=>`<a href="${url}" class="v-back">${ico('chevron-right',16)}${label}</a>`;
  const number=n=>String(n).padStart(2,'0');
  function picker(c) {
    return `<label class="wb-picker">Bab
      <select aria-label="Pilih bab" id="wb-chapter">
      ${series.map(s=>`<optgroup label="${s} Vocabulary">${chapters.filter(t=>t.series===s).map(t=>
        `<option value="${t.number}" ${t===c?'selected':''}>${number(t.number)} · ${t.title}</option>`).join('')}</optgroup>`).join('')}
      </select></label>`;
  }
  function pronunciation(w,revealed) {
    return `<div class="wb-forms">${w.forms.slice(0,revealed?4:1).map(([en,ipa],i)=>
      `<span>${revealed && w.forms.length>1?`<b>${forms[i]} · ${en}</b>`:''}<i>/${ipa}/</i></span>`).join('')}</div>`;
  }
  function group(items,k,interactive,remembered) {
    const verb=k===0;
    const headings=verb?forms:['English','IPA'];
    return `<section class="wb-group"><h3>${kinds[k]}</h3>
      <table><thead><tr><th>No.</th><th>Indonesia</th>${headings.map(f=>`<th>${f}</th>`).join('')}</tr></thead>
      <tbody>${items.map(w=>`<tr>
        <td>${interactive && remembered(w)?ico('circle-check',14):w.number}</td>
        <td class="wb-id">${w.id}</td>
        ${w.forms.map(([en,ipa],i)=>`<td>${interactive && i===0?
          `<button aria-label="Hafalkan ${en}" data-study="memorize/${w.offset-1}" lang="en">${en}</button>`:`<b lang="en">${en}</b>`}
          ${verb?'':'</td><td>'}<i>/${ipa}/</i></td>`).join('')}
      </tr>`).join('')}</tbody></table>
    </section>`;
  }
  function sheet(c,interactive=false,remembered) {
    return `<article class="wb-paper" aria-label="Chapter ${c.number} · ${c.title}">
      <div class="wb-mast"><span>${c.series} Vocabulary</span><span>RUNG <em> / </em> EN – ID</span></div>
      <div class="wb-title"><strong>Chapter ${number(c.number)}</strong><h2>${c.title}</h2><span>${c.indo}</span></div>
      <div class="wb-columns">
        ${group(c.groups[0],0,interactive,remembered)}
        <div>${c.groups.slice(1).map((items,i)=>group(items,i+1,interactive,remembered)).join('')}</div>
      </div>
      <div class="wb-foot"><span>V1 · Dasar　 V2 · Lampau　 V3 · Past participle　 V-ing · Bentuk -ing</span>
        <span>IPA Amerika · CMUdict</span><b>${number(c.number)}</b></div>
    </article>`;
  }
  function reader(d,remembered) {
    const c=d.chapter,n=c.number;
    const position=readingOrder.indexOf(c);
    const button=(num,label)=>`<a class="study-btn study-square" aria-label="${label}"
      ${chapterAt(num)?'href="'+link(num)+'"':'aria-disabled="true"'}>${ico('chevron-right',20)}</a>`;
    return `<div class="wb-reader">
      <div class="study-head"><div>${back('#flashcard','Flashcard')}<h1>Vocabulary</h1></div>
        <a class="study-btn" href="#vocabulary/cetak/${n}">${ico('printer',18)}Cetak / PDF</a></div>
      ${navigation('bab')}
      <div class="wb-toolbar"><div class="wb-switch">${button(readingOrder[position-1]?.number,'Bab sebelumnya')}${picker(c)}${button(readingOrder[position+1]?.number,'Bab berikutnya')}</div>
        <label><input type="checkbox" id="wb-hide">Sembunyikan arti</label>
        <button class="study-btn solid" data-study="memorize/${d.index%25}">${ico('play',17)}${d.index===25?'Ulangi bab':d.started?'Lanjut hafalan':'Mulai hafalan'}</button>
      </div>
      <div class="wb-counter"><span>Urutan ${position+1} dari ${chapters.length} bab</span><span>${d.count} dari 25 kata hafal</span></div>
      ${sheet(c,true,remembered)}
      <p class="wb-tip">Pilih kata Inggris di kolom pertama atau V1 untuk mulai menghafal. Pelafalan memakai IPA Amerika. <a href="./assets/vocabulary-LICENSE.txt" target="_blank" rel="noopener">Sumber dan lisensi</a></p>
    </div>`;
  }
  function printPreview(d) {
    const [, ,n,range,color]=location.hash.split('/');
    const c=d.chapter;
    const scope=range==='seri'?'seri':range==='semua'||!chapterAt(n)?'semua':'bab';
    const items=scope==='semua'?readingOrder:scope==='seri'?chapters.filter(t=>t.series===c.series):[c];
    return `<div class="wb-preview">
      <div class="study-head"><div>${back(link(c.number),'Vocabulary')}<h1>Pratinjau cetak</h1></div>
        <button class="study-btn solid" data-study="print-words">${ico('printer',18)}Cetak / Simpan PDF</button>
      </div>
      ${printTabs(true)}
      <form class="s-panel v-options wb-options">
        ${picker(c)}
        <label>Cetak<select name="range"><option value="bab">Bab ini</option>
          <option value="seri" ${scope==='seri'?'selected':''}>Seri ini · ${chapters.filter(t=>t.series===c.series).length} bab</option>
          <option value="semua" ${scope==='semua'?'selected':''}>Semua bab</option></select></label>
        <label><input type="checkbox" name="mono" ${color==='mono'||range==='mono'?'checked':''}>Hitam putih</label>
      </form>
      <p class="v-caption" role="status">${items.length*25} entri · ${items.length} lembar · A4 mendatar</p>
      <div class="wb-sheets ${color==='mono'||range==='mono'?'mono':''}">${items.map(t=>sheet(t)).join('')}</div>
    </div>`;
  }
  function page(d,workbench,remembered) {
    if(d.mode==='kamus')return wordLookup.page();
    if(d.mode==='cetak')return printPreview(d);
    if(d.mode!=='hafal')return reader(d,remembered);
    return `<div class="v-session">
      <div class="study-head"><div>${back(link(d.chapter.number),'Chapter '+d.chapter.number)}<h1>${d.title}</h1></div>
      <a class="study-btn" href="#vocabulary/cetak/${d.chapter.number}">${ico('printer',18)}Cetak / PDF</a></div>
      <section class="s-panel s-session">${workbench(d)}</section></div>`;
  }
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.id==='wb-chapter' && !el.form)location.hash=link(el.value);
    if(el.id==='wb-hide')el.closest('.wb-reader').classList.toggle('wb-hidden',el.checked);
    if(el.closest('.wb-options')){
      const form=el.form;
      const range=el.id==='wb-chapter' && form.elements.range.value==='semua'?'bab':form.elements.range.value;
      const url='#vocabulary/cetak/'+form.querySelector('#wb-chapter').value+'/'+range+(form.elements.mono.checked?'/mono':'');
      history.replaceState(null,'',url);
      render(true);
      document.querySelector('.wb-options').elements.namedItem(el.name||el.id)?.focus({preventScroll:true});
    }
  });
  return {chapters,extraWords,deck,page,navigation,printTabs,pronunciation,back};
})();
