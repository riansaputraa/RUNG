// Load the bilingual index only when the learner opens Kamus.
const wordLookup = (() => {
  const labels={v:'Verb',n:'Noun',a:'Adjective',r:'Adverb'};
  const esc=s=>escapeHTML(s);
  let loading;
  function index() {
    if (!loading) loading=fetch('./assets/wordnet-ind.json').then(response=>{
      if(!response.ok)throw Error('Kamus belum tersedia');
      return response.json();
    }).then(data=>{
      const entries=workbook.chapters.flatMap(c=>c.words.map(w=>({
        pos:w.type,en:[w.en],id:[w.id],forms:w.forms,chapter:c
      })));
      for(const [key,en,id,gloss] of data)entries.push({pos:labels[key.slice(-1)],en,id,gloss});
      return entries.map(item=>({...item,terms:[...item.en,...item.id,...(item.forms||[]).slice(1).map(f=>f[0])]
        .map(t=>t.toLowerCase())}));
    }).catch(e=>{ loading=null; throw e; });
    return loading;
  }
  function result(item,q) {
    const {en,id,gloss,pos,chapter,forms}=item;
    const best=en.find(w=>w.toLowerCase()===q)||en.find(w=>w.toLowerCase().startsWith(q))||en[0];
    const meaning=id.find(w=>w.toLowerCase()===q)||id[0];
    const aliases=en.filter(w=>w!==best);
    return `<article class="wb-result">
      <div><small>${pos} · ${chapter?'RUNG':'WordNet'}</small>
        <h3 lang="en">${esc(best)} ${forms?`<i>/${forms[0][1]}/</i>`:''}</h3>
        <strong>${id.map(esc).join(', ')}</strong>
        ${aliases.length?`<p lang="en">${aliases.map(esc).join(', ')}</p>`:''}
        ${chapter?`<a href="${linkTo(chapter)}">Bab ${chapter.number} · ${chapter.title} ${ico('chevron-right',15)}</a>`:
          `<p lang="en">${esc(gloss)}</p>`}
      </div>
      <button type="button" class="study-btn" data-term="${esc(best)}" data-meaning="${esc(meaning)}">${ico('pencil',16)}Buat kartu</button>
    </article>`;
  }
  const linkTo=chapter=>'#vocabulary/bab/'+chapter.number;
  async function mount() {
    const root=document.querySelector('.wb-dict');
    if(!root)return;
    const search=root.querySelector('input'), select=root.querySelector('select');
    const info=root.querySelector('[role=status]'), output=root.querySelector('.wb-results');
    let words;
    try {
      words=await index();
    } catch {
      info.textContent='Kamus gagal dimuat.';
      output.innerHTML='<button class="study-btn">Coba lagi</button>';
      output.firstChild.onclick=()=>render(true);
      return;
    }
    if(!root.isConnected)return;
    const form=root.querySelector('.wb-query');
    let hits=[],page=0,query='';
    function show() {
      const start=page*20;
      const part=hits.slice(start,start+20);
      info.textContent=hits.length?`${start+1}–${start+part.length} dari ${hits.length.toLocaleString('id-ID')} hasil`:
        'Tidak ada hasil. Coba kata dasar atau kelas kata lain.';
      output.innerHTML=part.map(entry=>result(entry,query)).join('')+
        (hits.length>20?`<div class="study-actions">
          <button class="study-btn" data-step="-1" ${page?'':'disabled'}>Sebelumnya</button>
          <button class="study-btn" data-step="1" ${start+20<hits.length?'':'disabled'}>Berikutnya</button>
        </div>`:'');
    }
    function lookup() {
      page=0;
      query=search.value.toLowerCase().trim();
      const groups=[[],[],[]];
      for(const item of words) {
        if(select.value && select.value!==item.pos)continue;
        if(!query||item.terms.includes(query))groups[0].push(item);
        else if(item.terms.some(t=>t.startsWith(query)))groups[1].push(item);
        else if(item.terms.some(t=>t.includes(query)))groups[2].push(item);
      }
      hits=groups.flat();
      show();
    }
    let timer;
    search.oninput=()=>{clearTimeout(timer);timer=setTimeout(lookup,130)};
    select.onchange=lookup;
    form.onsubmit=e=>{e.preventDefault();lookup()};
    root.onclick=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      const {example,term,meaning,step}=button.dataset;
      if(example){
        select.value='';
        search.value=example;
        lookup();
        search.focus();
      }
      if(step){
        page+=Number(step);
        show();
        form.scrollIntoView({block:'start'});
      }
      if(term){
        window.addEventListener('hashchange',()=>{
          const target=document.querySelector('#study-create');
          if(!target)return;
          target.closest('details').open=true;
          target.elements.en.value=term.slice(0,70);
          target.elements.meaning.value=meaning.slice(0,100);
          target.elements.meaning.focus();
        },{once:true});
        location.hash='flashcard/mine';
      }
    };
    lookup();
  }
  function page() {
    queueMicrotask(mount);
    return `<div class="wb-dict">
      <div class="study-head"><div>${workbook.back('#flashcard','Flashcard')}<h1>Vocabulary</h1></div></div>
      ${workbook.navigation('kamus')}
      <form class="wb-query">
        <label>${ico('search',19)}<input type="search" aria-label="Cari di kamus" placeholder="Kata Inggris atau Indonesia" maxlength="90"></label>
        <select aria-label="Kelas kata"><option value="">Semua kelas kata</option>
          ${Object.values(labels).map(pos=>`<option>${pos}</option>`).join('')}</select>
      </form>
      <div class="wb-samples">Coba ${['towel','sikat gigi','learn','cepat'].map(w=>`<button data-example="${w}">${w}</button>`).join('')}</div>
      <p class="wb-info">Pilih arti sesuai konteks. Padanan <a href="https://wn-msa.sourceforge.net/eng/index.html" target="_blank" rel="noopener">Wordnet Bahasa</a> dikelompokkan berdasarkan makna dari <a href="https://wordnet.princeton.edu/" target="_blank" rel="noopener">Princeton WordNet</a>.
        Periksa artinya sebelum menyimpan kartu. <a href="./assets/vocabulary-LICENSE.txt" target="_blank" rel="noopener">Lisensi</a></p>
      <p role="status">Memuat kamus…</p>
      <div class="wb-results"></div>
    </div>`;
  }
  return {page};
})();
