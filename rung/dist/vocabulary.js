// The levels describe the meanings used here. Review intervals remain independent of CEFR.
const vocabulary = (() => {
  const labels = {A1:'Pemula', A2:'Dasar', B1:'Menengah', B2:'Menengah atas',
    C1:'Lanjutan', C2:'Mahir', mine:'Belum ditentukan'};
  const label = level => level === 'mine' ? labels.mine : level+' · '+labels[level];
  const known = words => words.filter(w=>w.known).length;
  const position = (words,index) => ({
    key:words[Math.min(index, words.length-1)].key, finished:index===words.length, time:Date.now()
  });
  function group(code,title,words,sessions) {
    const id = 'words-'+code;
    const cursor = sessions[id];
    const at = words.findIndex(w=>w.key===cursor?.key);
    // Keep the next word stable if a personal card is inserted, removed or synchronised.
    const index = at<0 ? 0 : at+Number(Boolean(cursor.finished));
    return {id,code,title,words,index,count:known(words),time:at<0?0:cursor.time};
  }
  function collection(source,detail,sessions,remembered) {
    const levels = [];
    const ordered = [];
    for (const code of Object.keys(labels)) {
      const items = source.filter(w=>(w.level||'mine')===code);
      if (!items.length && code!==detail) continue;
      if (code==='mine') items.reverse(); // custom cards are stored newest first
      else items.sort((a,b)=>a.en.localeCompare(b.en,'en'));
      const words = items.map((word,i)=>({...word,code,known:remembered(word),
        number:ordered.length+i+1, offset:i+1, total:items.length}));
      ordered.push(...words);
      levels.push(group(code,label(code),words,sessions));
    }
    const groups = [group('semua','Semua tingkat',ordered,sessions),...levels];
    const selected = groups.find(g=>g.code===detail)||groups[0];
    const recent = groups.filter(g=>g.time && g.index<g.words.length).sort((a,b)=>b.time-a.time)[0];
    return {...selected,ordered:true,scope:selected.code,groups,recent,
      sections:selected.code==='semua'?levels:[selected]};
  }

  function topic(source,deck,sessions,remembered) {
    const items=source.filter(w=>w.deck.id===deck.id);
    const words=items.map((word,i)=>({...word,code:word.level,known:remembered(word),
      number:i+1,offset:i+1,total:items.length}));
    const scope='topik/'+deck.id;
    const selected=group(scope,deck.name,words,sessions);
    // Reuse the last open word of a legacy lesson when there is no newer position.
    const old=sessions[deck.id];
    if(!selected.time && old?.order?.length){
      const at=words.findIndex(w=>w.key===old.order[old.index]);
      selected.index=old.index===old.order.length?words.length:Math.max(0,at);
      selected.time=1;
    }
    return {...selected,topic:true,ordered:true,scope,sections:[selected]};
  }
  const listUrl = scope => '#kamus/'+scope;
  const printLink = scope => `<a class="study-btn" href="${listUrl(scope)}/cetak${scope==='semua'?'/daftar':''}" title="Cetak / PDF">${ico('printer',18)}Cetak / PDF</a>`;
  const backLink = (href,text) => `<a class="v-back" href="${href}">${ico('chevron-right',16)}${text}</a>`;
  const levelName = code => code==='mine' ? labels.mine : code;
  const tally = group => `Sudah hafal ${group.count} dari ${group.words.length} kata`;
  function picker(book) {
    return `<aside class="s-panel v-picker" aria-label="Pilih tingkat">
      <h2>Tingkat</h2>
      <div class="v-levels">${book.groups.map(g=>`<a href="${listUrl(g.code)}"
        ${g.code===book.scope?'aria-current="page"':''}>
        <span>${g.code==='semua'?ico('layers',18):g.code==='mine'?ico('pencil',18):`<b>${g.code}</b>`}
          <span>${labels[g.code]||g.title}</span></span><small>${g.words.length}</small>
        </a>`).join('')}</div>
      <p>A1–C2 adalah perkiraan tingkat kesulitan dari RUNG.</p>
    </aside>`;
  }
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
    return `<div class="v-personal">
      ${row(word,index,current)}
      <button class="study-btn study-square" type="button" data-study="remove/${total-index-1}"
        aria-label="Hapus kata ${escapeHTML(word.en)}" title="Hapus kata">${ico('x',17)}</button>
      ${word.example?`<small lang="en">${escapeHTML(word.example)}</small>`:''}
    </div>`;
  }
  function catalog(book,customForm) {
    const {scope,words,recent,index,time}=book;
    const mine=scope==='mine';
    const next = index<words.length ? index : 0;
    const action = index===words.length?'Ulangi hafalan':time?'Lanjut hafalan':'Mulai hafalan';
    const resume = scope==='semua' && recent && recent.code!==scope;
    let i = 0;
    return `<div class="v-library">
      <div class="study-head">
        <h1>Kamus</h1>
        ${!book.topic && words.length?printLink(scope):''}
      </div>
      ${workbook.navigation(mine?'mine':'daftar')}
      <div class="${mine||book.topic?'v-single':'v-layout'}">${mine||book.topic?'':picker(book)}
        <div class="v-main">
          ${mine?`<section class="s-panel v-add">${customForm()}</section>`:''}
          ${!words.length?'<p class="v-caption">Kata yang kamu simpan akan muncul di sini.</p>':`
          <section class="v-focus">
            <div class="study-art vocab" aria-hidden="true"></div>
            <div class="v-summary"><h2>${mine?'Kata saya':book.title}</h2>
              <p>${tally(book)}</p>
              <progress class="study-progress" max="${words.length}" value="${book.count}" aria-label="${tally(book)}"></progress>
            </div>
            <button class="study-btn solid" data-study="memorize/${next}">${ico('play',17)}${action}${time && words[index]?' · '+words[index].number:''}</button>
          </section>
          ${resume?`<a class="v-resume" href="${listUrl(recent.code)}/hafal">${ico('history',17)}Lanjut ${levelName(recent.code)} · Kata ${recent.index+1} dari ${recent.words.length}${ico('chevron-right',16)}</a>`:''}
          <div class="v-tools"><h2>Daftar kata</h2>
            <label>${ico('search',17)}<input type="search" id="v-search" placeholder="Cari kata / arti" aria-label="Cari kata atau arti"></label>
          </div>
          <p class="v-none" role="status" hidden>Kata tidak ditemukan. Coba kata atau arti lain.</p>
          ${book.sections.map(g=>`<section class="s-panel v-group">
            <div class="v-group-head"><h3>${g.title}</h3><small>${g.count}/${g.words.length} hafal</small></div>
            ${g.words.map(w=>mine?personalRow(w,i++,time && w===words[index],words.length):
              row(w,i++,time && w===words[index])).join('')}
          </section>`).join('')}`}
        </div>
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
      <strong>${levelName(word.code)} · Kata ${word.offset} dari ${word.total}</strong>
      <span>No. ${word.number}</span>
    </div>`;
  }
  function finished(book,undo) {
    return `<div class="study-card"><span class="s-chip vocab">${ico('trophy',24)}</span>
      <h2>Sampai di akhir daftar</h2><p>${tally(book)}</p>
      <div class="study-actions">
        <button data-study="memorize/0" class="study-btn">${ico('rotate-ccw',17)}Ulangi hafalan</button>
        <a class="study-btn solid" href="#review">Buka Review</a>
      </div>${undo}</div>`;
  }
  function page(book,workbench,customForm) {
    const [, ,part,filter,color] = location.hash.split('/');
    const mode=book.topic?filter:part;
    if (!book.topic && mode==='cetak' && book.words.length) return preview(book,filter==='belum',color==='mono');
    if (!book.words.length || mode!=='hafal') return catalog(book,customForm);
    return `<div class="v-session">
      <div class="study-head"><div>${backLink(listUrl(book.scope),'Kamus')}
        <h1>${book.title}</h1></div>${book.topic?'':printLink(book.scope)}</div>
      <section class="s-panel s-session">${workbench(book)}</section>
    </div>`;
  }

  // One unit holds a two-line entry. Reserve extra writing rows for long personal cards.
  function pages(sections,pending) {
    const pages=[];
    for (const group of sections) {
      const words=group.words.filter(w=>!pending||!w.known);
      const cost=w=>w.code==='mine'?Math.max(1,Math.ceil(w.en.length/26),Math.ceil(w.id.length/34)):1;
      let left=words.reduce((n,w)=>n+cost(w),0);
      let page,used=0,limit=0;
      for (const word of words) {
        const units=cost(word);
        if (used+units>limit) {
          limit=Math.ceil(left/Math.ceil(left/15));
          page={title:group.title,words:[]};
          pages.push(page);
          used=0;
        }
        page.words.push({word,units});
        used+=units;
        left-=units;
      }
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
    const sheets=pages(book.sections,pending);
    const count=sheets.reduce((n,s)=>n+s.words.length,0);
    return `<div class="v-preview">
      <div class="study-head"><div>${backLink(listUrl(book.scope),'Kamus')}<h1>Pratinjau cetak</h1></div>
        <button class="study-btn solid" data-study="print-words" ${count?'':'disabled'}>${ico('printer',18)}Cetak / Simpan PDF</button>
      </div>
      ${workbook.printTabs(false)}
      <form class="s-panel v-options">
        <label>Tingkat<select name="scope">${book.groups.map(g=>`<option value="${g.code}" ${g.code===book.scope?'selected':''}>${g.title}</option>`).join('')}</select></label>
        <label><input type="checkbox" name="pending" ${pending?'checked':''}>Hanya yang belum hafal</label>
        <label><input type="checkbox" name="mono" ${mono?'checked':''}>Hitam putih</label>
      </form>
      <p class="v-caption" role="status">${count?`${count} kata · ${sheets.length} halaman · A4 tegak`:'Semua kata sudah hafal. Nonaktifkan filter untuk mencetak seluruh daftar.'}</p>
      <div class="v-sheets${mono?' mono':''}">${sheets.map(sheet).join('')}</div>
    </div>`;
  }
  function changeOptions(form) {
    const {scope,pending,mono}=form.elements;
    const focus=document.activeElement.name;
    history.replaceState(null,'',listUrl(scope.value)+'/cetak/'+(pending.checked?'belum':'daftar')+(mono.checked?'/mono':''));
    render(true);
    document.querySelector('.v-options').elements.namedItem(focus)?.focus({preventScroll:true});
  }
  return {collection,topic,position,pages,page,status,finished,changeOptions,search};
})();
