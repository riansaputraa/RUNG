const vocabulary = (() => {
  const position = (words,index) => ({
    key:words[Math.min(index, words.length-1)].key, finished:index===words.length, time:Date.now()
  });
  function collection(source,topic,sessions,remembered) {
    // Retain stored progress keys independently of the lesson and dictionary URLs.
    const id=topic?'words-topik/'+topic.id:'words-mine';
    const items=source.filter(w=>w.deck.id===(topic?topic.id:'mine'));
    if(!topic) items.reverse(); // Personal words are stored newest first.
    const words=items.map((word,i)=>({...word,code:word.level,known:remembered(word),
      number:i+1,offset:i+1,total:items.length}));
    const cursor=sessions[id];
    const at=words.findIndex(w=>w.key===cursor?.key);
    let index=at<0?0:at+Number(Boolean(cursor.finished));
    // Keep the last open word of a legacy lesson when there is no newer position.
    const old=topic && sessions[topic.id];
    const resumeOld=at<0 && old?.index>0 && old.order?.length;
    if(resumeOld){
      const pos=words.findIndex(w=>w.key===old.order[old.index]);
      index=old.index===old.order.length?words.length:Math.max(0,pos);
    }
    return {id,scope:topic?null:'mine',topic,ordered:true,title:topic?topic.name:'Kata saya',words,index,
      count:words.filter(w=>w.known).length,started:at>=0||Boolean(resumeOld)};
  }
  const listUrl = scope => '#kamus/'+scope;
  const printLink = scope => `<a class="study-btn" href="${listUrl(scope)}/cetak" title="Cetak / PDF">${ico('printer',18)}Cetak / PDF</a>`;
  const backLink = (href,text) => `<a class="v-back" href="${href}">${ico('chevron-right',16)}${text}</a>`;
  const tally = group => `Sudah hafal ${group.count} dari ${group.words.length} kata`;
  function row(word,index,current) {
    return `<button class="v-row${current?' is-current':''}" data-study="memorize/${index}" type="button">
      <span class="v-num">${word.number}</span>
      <span class="v-english" lang="en">${escapeHTML(word.en)}</span>
      <span class="v-meaning">${escapeHTML(word.id)}</span>
      ${word.known?`<span class="v-checked" aria-label="Sudah hafal" role="img">${ico('circle-check',18)}</span>`:'<span></span>'}
      ${ico('chevron-right',17)}
    </button>`;
  }
  function personalRow(word,index,current,total) {
    const p=globalThis.rungUI?.readingBySlug(word.citation?.slug);
    const n=word.citation?.paragraph;
    return `<div class="v-personal">
      ${row(word,index,current)}
      <button class="study-btn study-square" type="button" data-study="remove/${total-index-1}"
        aria-label="Hapus kata ${escapeHTML(word.en)}" title="Hapus kata">${ico('x',17)}</button>
      ${word.example?`<small lang="en">${escapeHTML(word.example)}</small>`:''}
      ${p&&Number.isInteger(n)&&p.passage[n-1]?`<small class="read-citation">
        <a class="text-link" href="#belajar/reading/${p.slug}/${n}">${escapeHTML(p.title)} · Paragraf ${n} ↗</a></small>`:''}
    </div>`;
  }
  function actionLabel(book) {
    if(book.index===book.words.length)return 'Ulangi hafalan';
    if(book.started)return 'Lanjut dari kata ke-'+(book.index+1);
    return book.topic?'Latih '+book.words.length+' kata':'Mulai hafalan';
  }
  function catalog(book,customForm,embedded=false) {
    const {scope,words,index,started}=book;
    const next = index<words.length ? index : 0;
    return `<div class="v-library">
      ${embedded?'':`<div class="study-head">
        <h1>Kamus</h1>
        ${words.length?printLink(scope):''}
      </div>
      ${workbook.navigation('mine')}`}
      <div class="v-single v-main">
          <section class="s-panel v-add">${customForm()}</section>
          ${!words.length?'<p class="v-caption">Kata yang kamu simpan akan muncul di sini.</p>':`
          <section class="v-focus">
            <div class="study-art vocab" aria-hidden="true"></div>
            <div class="v-summary"><h2>${book.title}</h2>
              <p>${tally(book)}</p>
              <progress class="study-progress" max="${words.length}" value="${book.count}" aria-label="${tally(book)}"></progress>
            </div>
            <button class="study-btn solid" data-study="memorize/${next}">${ico('play',17)}${actionLabel(book)}</button>
          </section>
          <div class="v-tools"><h2>Daftar kata</h2>
            <label>${ico('search',17)}<input type="search" id="v-search" placeholder="Cari kata / arti" aria-label="Cari kata atau arti"></label>
          </div>
          <p class="v-none" role="status" hidden>Kata tidak ditemukan. Coba kata atau arti lain.</p>
          <section class="s-panel v-group">
            ${words.map((word,i)=>personalRow(word,i,started && i===index,words.length)).join('')}
          </section>`}
      </div>
    </div>`;
  }
  function search(input) {
    const query=input.value.trim().toLowerCase();
    const main=input.closest('.v-main');
    for (const group of main.querySelectorAll('.v-group')) {
      for (const button of group.querySelectorAll('.v-row')) {
        (button.closest('.v-personal')||button).hidden=![...button.querySelectorAll('.v-english,.v-meaning')].some(s=>s.textContent.toLowerCase().includes(query));
      }
      group.hidden=!group.querySelector(':scope > .v-row:not([hidden]), :scope > .v-personal:not([hidden])');
    }
    main.querySelector('.v-none').hidden=Boolean(main.querySelector('.v-group:not([hidden])'));
  }

  function status(book) {
    const word = book.words[book.index];
    return `<div class="study-line card-status">
      <strong>${word.code?word.code+' · ':''}Kata ${word.offset} dari ${word.total}</strong>
      <span>${book.chapter?'No. '+word.number:book.count+' sudah hafal'}</span>
    </div>`;
  }
  function finished(book,undo) {
    return `<div class="study-card"><span class="s-chip vocab">${ico('trophy',24)}</span>
      <h2>Sampai di akhir daftar</h2><p>${tally(book)}</p>
      <div class="study-actions">
        <button data-study="memorize/0" class="study-btn">${ico('rotate-ccw',17)}Ulangi hafalan</button>
        <a class="study-btn solid" href="#kamus">Kembali ke Kamus</a>
      </div>${undo}</div>`;
  }
  function page(book,workbench,customForm) {
    const [, ,mode,filter,color] = location.hash.split('/');
    if (mode==='cetak' && book.words.length) return preview(book,filter==='belum',color==='mono');
    if (!book.words.length || mode!=='hafal') return catalog(book,customForm);
    return `<div class="v-session">
      <div class="study-head"><div>${backLink(listUrl(book.scope),'Kamus')}
        <h1>${book.title}</h1></div>${printLink(book.scope)}</div>
      <section class="s-panel s-session">${workbench(book)}</section>
    </div>`;
  }

  // One unit holds a two-line entry. Reserve extra writing rows for long personal cards.
  function pages(book,pending) {
    const pages=[];
    const words=book.words.filter(w=>!pending||!w.known);
    const cost=w=>Math.max(1,Math.ceil(w.en.length/26),Math.ceil(w.id.length/34));
    let left=words.reduce((n,w)=>n+cost(w),0);
    let page,used=0,limit=0;
    for (const word of words) {
      const units=cost(word);
      if (used+units>limit) {
        limit=Math.ceil(left/Math.ceil(left/15));
        page={title:book.title,words:[]};
        pages.push(page);
        used=0;
      }
      page.words.push({word,units});
      used+=units;
      left-=units;
    }
    return pages;
  }
  function sheet({title,words},index,all) {
    const spare=15-words.reduce((n,w)=>n+w.units,0);
    const lines=2+Math.floor(spare*1.5);
    return `<article class="v-sheet">
      <div class="v-paper-head">
        <div><div class="v-imprint">${ico('book-open',18)} RUNG &nbsp; / &nbsp; VOCABULARY</div><h2>${title}</h2></div>
        <span>Tanggal <i></i></span>
      </div>
      <table>
        <colgroup><col style="width:7%"><col style="width:9%"><col style="width:34%"><col style="width:50%"></colgroup>
        <thead><tr><th>No.</th><th>Hafal</th><th>Bahasa Inggris</th><th>Arti bahasa Indonesia</th></tr></thead>
        <tbody>${words.map(({word:w,units})=>`<tr style="--units:${units}">
          <td>${w.number}</td><td><span class="v-box"></span></td>
          <td lang="en">${escapeHTML(w.en)}</td><td>${escapeHTML(w.id)}</td>
        </tr>`).join('')}</tbody>
      </table>
      <div class="v-notes"><b>${spare>1?'Latihan menulis · Buat kalimat dengan kata di atas':'Catatan'}</b>
        ${'<i></i>'.repeat(lines)}</div>
      <div class="v-paper-foot"><span>Lipat kolom arti ke belakang di garis putus-putus.</span>
        <b>Halaman ${index+1} / ${all.length}</b></div>
    </article>`;
  }
  function preview(book,pending,mono) {
    const sheets=pages(book,pending);
    const count=sheets.reduce((n,s)=>n+s.words.length,0);
    return `<div class="v-preview">
      <div class="study-head"><div>${backLink(listUrl(book.scope),'Kamus')}<h1>Pratinjau cetak</h1></div>
        <button class="study-btn solid" data-study="print-words" ${count?'':'disabled'}>${ico('printer',18)}Cetak / Simpan PDF</button>
      </div>
      <form class="s-panel v-options">
        <label><input type="checkbox" name="pending" ${pending?'checked':''}>Hanya yang belum hafal</label>
        <label><input type="checkbox" name="mono" ${mono?'checked':''}>Hitam putih</label>
      </form>
      <p class="v-caption" role="status">${count?`${count} kata · ${sheets.length} halaman · A4 tegak`:'Semua kata sudah hafal. Nonaktifkan filter untuk mencetak seluruh daftar.'}</p>
      <div class="v-sheets${mono?' mono':''}">${sheets.map(sheet).join('')}</div>
    </div>`;
  }
  function changeOptions(form) {
    const {pending,mono}=form.elements;
    const focus=document.activeElement.name;
    history.replaceState(null,'','#kamus/mine/cetak/'+(pending.checked?'belum':'daftar')+(mono.checked?'/mono':''));
    render(true);
    document.querySelector('.v-options').elements.namedItem(focus)?.focus({preventScroll:true});
  }
  return {catalog,collection,actionLabel,position,pages,page,status,finished,changeOptions,search};
})();
