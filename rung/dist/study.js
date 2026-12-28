const study = (() => {
  const key = 'rung.study.v1';
  const icon = glyph => ico(glyph, 19);
  const esc = text => escapeHTML(text);
  const packFor = {
    parts: 'parts', phrase: 'parts', present: 'present', ongoing: 'tenses',
    past: 'tenses', future: 'tenses', 'daily-words': 'daily-words',
    learning: 'idioms', idioms: 'idioms', context: 'toefl-words', affixes: 'affixes',
    'toefl-detail': 'dinosaurs', 'toefl-purpose': 'dinosaurs', sequence: 'mediterranean',
    truth: 'tourism', headings: 'boredom', opinions: 'artists'
  };
  const byLesson = id => lessons.find(x => x.id === id);
  const category = lesson => categories.find(c => c.name === lesson.topic);
  const freshData = () => ({
    checks: { drafts:{}, history:[] },
    retries: { drafts:{}, history:[] },
    listening: { drafts:{}, history:[] },
    placement: {}, plans: {},
    memory: {}, notes: {}, custom: [], sessions: {}, saved: [], days: {},
    last: '', lastByTrack: {}
  });
  function readData() {
    try {
      const state = { ...freshData(), ...JSON.parse((globalThis.rungAccount?.store??localStorage).getItem(key)) };
      // The first IELTS lesson used to share its ID with the whole category.
      if (state.last === 'ielts') state.last = 'truth';
      if (state.last && !Object.keys(state.lastByTrack).length) {
        const previous = byLesson(state.last);
        const track = {TOEFL:'ibt', IELTS:'ielts'}[previous?.topic] || 'general';
        state.lastByTrack[track] = state.last;
      }
      if (state.saved.includes('ielts')) {
        state.saved = [...new Set(state.saved.map(id => id === 'ielts' ? 'truth' : id))];
      }
      if (state.notes.ielts) {
        const notes = [state.notes.truth, state.notes.ielts].filter(Boolean);
        state.notes.truth = [...new Set(notes)].join('\n\n');
        delete state.notes.ielts;
      }
      if (state.memory['lesson/ielts']) {
        state.memory['lesson/truth'] ??= state.memory['lesson/ielts'];
        delete state.memory['lesson/ielts'];
        for (const [day, ids] of Object.entries(state.days)) {
          if (ids.includes('lesson/ielts')) {
            state.days[day] = [...new Set(ids.map(id => id === 'lesson/ielts' ? 'lesson/truth' : id))];
          }
        }
      }
      return state;
    } catch {
      return freshData();
    }
  }
  let data = readData();
  let revealed = false;
  let undo = null;
  let wordList = false;
  let filter = 'all';
  let reviewFilter = 'all';
  let section, detail;
  function save() {
    try { (globalThis.rungAccount?.store??localStorage).setItem(key, JSON.stringify(data)); }
    catch { toast('Penyimpanan browser tidak tersedia. Progres hanya berlaku sementara.'); }
  }
  const decks = () => [...vocabDecks, { id: 'mine', name: 'Kata buatanku', icon: 'pencil', cards: data.custom }];
  const allWords = () => decks().flatMap(deck => deck.cards.map(([en, type, id, example, translation, level]) =>
    ({ en, type, id, example, translation, level, deck, key: deck.id + '/' + en.toLowerCase() })
  ));
  const lessonKey = item => 'lesson/' + item.id;
  const stateOf = key => recall.status(data.memory[key]);
  // A scheduled review doesn't erase the last successful recall.
  const rememberedWord = word => data.memory[word.key]?.level > 0;
  const isDue = key => ['again', 'due'].includes(stateOf(key));
  const reviewPool = () => allWords().concat(workbook.extraWords);
  const dueWords = () => reviewPool().filter(w => isDue(w.key));
  const dueLessons = () => lessons.filter(l => isDue(lessonKey(l)));
  const studied = () => lessons.filter(l => data.memory[lessonKey(l)]);
  const dueCount = () => dueWords().length + dueLessons().length;
  function reviewDue(){
    const keys=recall.queue(lessons.map(lessonKey),data.memory,'due');
    return {lessons:keys.map(key=>key.slice('lesson/'.length)),words:dueWords().length};
  }
  function dueWordKeys(){
    const queue=recall.queue(reviewPool().map(w=>w.key),data.memory,'due');
    const session=data.sessions.due;
    if(session?.day!==recall.dateKey())return queue;
    const pending=session.order.slice(session.index).filter(k=>queue.includes(k));
    return [...new Set([...pending,...queue])];
  }
  function journey(usePlacement=true) {
    const attempts=allAttempts();
    const results=mastery.evaluate(attempts,(a,i)=>at(a,i)[1]);
    const track=currentTrack().id;
    const initial=usePlacement&&data.placement[track]?.history[0];
    // A finished session on the suggested topic replaces the initial signal.
    const practised=initial&&attempts.some(a=>a.time>=initial.time&&
      a.order.some((_,i)=>at(a,i)[1].lesson===initial.target));
    const start=initial&&!practised?initial.target:undefined;
    return mastery.plan(trackLessons(),results,data.memory,data.checks.drafts,data.lastByTrack[track],start);
  }
  const date = day => new Date(day + 'T12:00:00').toLocaleDateString('id-ID', { day:'numeric', month:'short' });
  const progress = (n, total) => `<progress class="study-progress" max="${total || 1}" value="${n}" aria-label="${n} dari ${total}"></progress>`;
  const btn = (action, label, glyph = '', kind = '', attrs = '') => `<button type="button" class="study-btn ${kind}" data-study="${action}" ${attrs}>${glyph ? icon(glyph) : ''}${label}</button>`;
  const link = (path, label, glyph = '', kind = '') => `<a class="study-btn ${kind}" href="#${path}">${glyph ? icon(glyph) : ''}${label}</a>`;
  const heading = (title, text, actions = '') => `<div class="study-head"><div><h1>${title}</h1><p>${text}</p></div><div class="study-actions">${actions}</div></div>`;
  const noteSaved = id => data.saved.includes(id);
  function bookmark(l) {
    const selected = noteSaved(l.id);
    const title = selected ? 'Hapus dari materi tersimpan' : 'Simpan untuk review';
    return btn('pin/' + l.id, '', selected ? 'bookmark-check' : 'bookmark', 'study-square' + (selected ? ' marked' : ''),
      `aria-label="${title} · ${l.title}" title="${title}" aria-pressed="${selected}"`);
  }
  const rule=`Jawab benar minimal ${mastery.required} dari ${mastery.sample} soal berbeda terakhir untuk materi ini.`;
  function labelFor(item) {
    if(item.mastered)return 'Dikuasai';
    if(item.count===mastery.sample)return 'Perlu latihan';
    if(item.read)return 'Sudah dibaca';
    if(item.draft)return 'Sedang berlatih';
    if(item.count)return 'Mulai berlatih';
    return item.opened?'Sedang dibaca':'Belum mulai';
  }
  function statusFor(l,plan) {
    return {...plan.results.get(l.id),read:!!data.memory[lessonKey(l)],draft:data.checks.drafts['cek-'+l.id],
      opened:Object.values(data.lastByTrack).includes(l.id)};
  }
  function checkLink(l,solid=false){
    const draft=data.checks.drafts['cek-'+l.id];
    return link('latihan/cek-'+l.id,draft?'Lanjut cek · '+draft.answers.length+'/5':'Cek penguasaan · 5 soal','target',solid?'solid':'');
  }
  function evidenceText(item) {
    if(!item.count)return 'Belum ada hasil latihan.';
    const left=mastery.sample-item.count;
    return `${item.right} dari ${item.count} benar`+(left?` · Butuh ${left} soal berbeda lagi.`:'.');
  }
  function pathSummary() {
    const plan=journey();
    return `<section class="panel path-summary">
      <div><strong>${currentTrack().name}</strong>
      <p>${plan.read} materi dibaca · ${plan.mastered} dari ${plan.steps.length} dikuasai</p></div>
      ${progress(plan.mastered,plan.steps.length)}
      ${link('peta','Peta belajar','rows-3')}
    </section>`;
  }
  function mapPage(){
    const plan=journey();
    const suggestion=placementView.latest()?.target;
    const {steps,target,mastered,read}=plan;
    const complete=plan.done&&!target.draft;
    const focus=target.lesson;
    const position=`Langkah ${target.index+1} dari ${steps.length}`;
    const subtitle=complete?'Semua materi sudah dikuasai':target.draft?position+' · Lanjut cek':plan.practice?position+' · Latihan':position;
    return `<div class="path-page">
      <div class="study-head"><h1>Peta belajar</h1>${trackButton()}</div>
      <section class="study-hero path-focus">
        <div class="study-art ${category(focus).id}" aria-hidden="true"></div>
        <div class="s-info"><small>${subtitle}</small><h2>${focus.title}</h2><p>${focus.summary}</p></div>
        ${link(plan.targetUrl,complete?'Ulangi materi':'Lanjut belajar',plan.practice?'target':'book-open','solid')}
      </section>
      <div class="path-layout">
        <aside class="s-panel path-progress">
          <h2>Progres jalur</h2>
          <div class="path-score">
            <div class="ring" style="--pct:${mastered*100/steps.length}%"><b>${Math.round(mastered*100/steps.length)}%</b></div>
            <div><strong>${mastered} dari ${steps.length} dikuasai</strong><p>${read} materi dibaca</p></div>
          </div>
          <p>Untuk menguasai materi, jawab benar minimal <b>${mastery.required} dari ${mastery.sample} soal berbeda terakhir</b>.</p>
          <details><summary>Cara menghitung progres ${icon('chevron-down')}</summary>
          <p>Pilih “Sudah paham” atau “Perlu diulang” setelah membaca. Keduanya menandai materi sebagai <b>sudah dibaca</b>.</p>
          <p>Status <b>dikuasai</b> mengikuti hasil latihan yang sudah selesai. Jika soal diulang, hanya jawaban terakhir yang dihitung. Hasil baru bisa mengubah status.</p></details>
          ${placementView.mapLink()}
        </aside>
        <section class="s-panel path-list">
          <h2>Urutan materi</h2>
          <ol>${steps.map(s=>{
            const l=s.lesson, current=s===target&&!complete;
            return `<li class="path-step ${current?'current':''} ${s.mastered?'mastered':''}" data-lesson="${l.id}" ${current?'aria-current="step"':''}>
              <span class="path-number">${s.mastered?icon('check'):s.index+1}</span>
              <div class="path-info">
                <a class="path-title" href="#belajar/${l.id}">${l.title} ${icon('chevron-right')}</a>
                <p>${l.summary}</p>
                <div class="path-meta">
                  ${current?'<span class="path-here">Posisi kamu</span>':''}
                  ${l.id===suggestion?'<a class="placement-tip" href="#tes-awal">Saran tes awal</a>':''}
                  <span class="path-status">${labelFor(s)}</span>
                  ${s.count?`<span>${s.right}/${s.count} benar</span>`:''}
                  ${s.draft||s.read||s.count||current?`<a href="#latihan/cek-${l.id}">${s.draft?'Lanjut cek':s.mastered?'Uji lagi':'Cek penguasaan'}</a>`:''}
                </div>
              </div>
            </li>`;
          }).join('')}</ol>
        </section>
      </div></div>`;
  }
  function lessonStatus(l){
    const item=statusFor(l,journey());
    return `<h2>Penguasaan materi</h2>
      <strong class="path-status ${item.mastered?'mastered':''}">${labelFor(item)}</strong>
      <p>${evidenceText(item)} ${rule}</p>${checkLink(l,true)}`;
  }
  function resultSummary(a,plan) {
    const ids=[...new Set(a.order.map((_,i)=>at(a,i)[1].lesson))].filter(id=>plan.results.has(id));
    if(!ids.length)return '';
    const rows=ids.map(id=>{
      const l=byLesson(id),item=statusFor(l,plan);
      return `<p><strong>${l.title}</strong> · ${labelFor(item)} · ${evidenceText(item)}</p>`;
    }).join('');
    return `<section class="panel path-result"><h2>Penguasaan saat ini</h2>
      ${ids.length>3?`<details><summary>Lihat hasil ${ids.length} materi</summary>${rows}</details>`:rows}
      <div class="study-actions">${link('peta','Peta belajar','rows-3')}</div></section>`;
  }
  function row(l,plan) {
    const cat = category(l);
    const item=statusFor(l,plan);
    const badge=item.mastered||item.count||item.read||item.draft||item.opened?labelFor(item):'';
    return `<div class="lesson-row">
      <a href="#belajar/${l.id}">
        <span class="s-chip ${cat.id}">${icon(item.mastered ? 'circle-check' : cat.icon)}</span>
        <span class="s-info"><strong>${l.title}</strong><small>${l.summary}</small></span>
        ${badge ? `<span class="s-tag ${item.mastered?'':item.count===5?'warm':'read'}">${badge}</span>` : ''}
      </a>${bookmark(l)}
    </div>`;
  }
  function catalog() {
    const list = lessons.filter(l => filter === 'all' || category(l).id === filter);
    const plan=journey();
    const next=plan.target.lesson;
    const target = list.includes(next) ? next : list.find(l => !data.memory[lessonKey(l)]&&!plan.results.get(l.id).mastered) || list[0];
    const count = list.filter(l => data.memory[lessonKey(l)]).length;
    const selected = category(target);
    return heading('Belajar', 'Baca penjelasannya, lihat contoh, lalu coba ingat dengan bahasamu sendiri.',
      link('peta','Peta belajar','rows-3')+link('materi', 'Pustaka & ringkasan', 'library-big')) + `
      <section class="study-hero">
        <div class="study-art ${selected.id}"></div>
        <div class="s-info"><small>${target===next?`${currentTrack().name} · Langkah ${plan.target.index+1} dari ${plan.steps.length}`:selected.name}</small><h2>${target.title}</h2>
        <p>${target.summary}</p></div>
        ${link(target===next?plan.targetUrl:'belajar/'+target.id,target===next?'Lanjut belajar':'Buka materi','book-open','solid')}
      </section>
      <div class="study-head"><h2>Daftar materi</h2><span class="s-muted">${count} dibaca · ${list.filter(l=>plan.results.get(l.id).mastered).length} dari ${list.length} dikuasai</span></div>
      <div class="study-tabs">${[{ id:'all', name:'Semua' }, ...categories].map(c =>
        link('belajar' + (c.id === 'all' ? '' : '/' + c.id), c.name, '', filter === c.id ? 'marked' : '')).join('')}</div>
      <div class="lesson-grid">${categories.map(c => {
        const items = list.filter(l => l.topic === c.name);
        return items.length ? `<section class="s-panel lesson-group"><div class="study-head"><h2>${c.name}</h2>${link('bank/'+c.id,'Latihan '+c.name,'notebook-pen','quiet')}</div>
        ${c.id==='vocab'?link('kamus/bab','Kamus · Hafalan & cetak','book-a','vocab-entry'):''}
        ${items.map(l => row(l,plan)).join('')}</section>` : '';
      }).join('')}</div>`;
  }

  function chapterLink(lesson) {
    const chapter=workbook.related(lesson.deck);
    return chapter ? link('kamus/bab/'+chapter.number, 'Kamus · '+chapter.indo, 'book-a')
      : link('kamus/bab', 'Kamus · Per tema', 'book-a');
  }
  function lessonWords(lesson) {
    const topic=vocabDecks.find(d=>d.id===lesson.deck);
    return vocabulary.collection(allWords(),topic,data.sessions,rememberedWord);
  }
  function lessonPage(l) {
    const path = trackLessons();
    data.last = l.id;
    if (path.includes(l)) data.lastByTrack[currentTrack().id] = l.id;
    save();
    const source = l.sourceName ? {title:l.sourceName} : books[l.source];
    const practice=lessonWords(l);
    if (location.hash.split('/')[2]==='hafal') {
      return `<div class="v-session">
        <div class="study-head"><div>${workbook.back('#belajar/'+l.id,l.title)}<h1>${practice.title}</h1></div></div>
        <section class="s-panel s-session">${workbench(practice)}</section>
      </div>`;
    }
    const pack = availablePacks.find(p => p.id === packFor[l.id]);
    const sequence = path.includes(l) ? path : lessons.filter(item => item.topic === l.topic);
    const idx = sequence.indexOf(l);
    const next = sequence[idx+1];
    const rec = data.memory[lessonKey(l)];
    const printActions = l.id === 'sentence' ? `<div class="sentence-actions">
      ${btn('print-sentence','Cetak','printer','quiet','title="Cetak semua bagian materi dalam dua halaman A4"')}
      <a class="study-btn quiet" href="./assets/RUNG-Susunan-Kalimat.pdf" download title="Unduh materi lengkap · PDF 2 halaman">${icon('file-text')}Unduh PDF</a>
    </div>` : '';
    return `<div class="study-line"><div class="study-actions">${link('belajar', 'Daftar materi', 'rows-3', 'quiet')}${link('peta','Peta belajar','target','quiet')}${link('rencana','Rencana harian','calendar-days','quiet')}${printActions}</div>${bookmark(l)}</div>
      <div class="study-split">
      <article class="s-panel study-article">
        <strong class="s-topic">${l.topic==='TOEFL'?'TOEFL iBT':l.topic} · Materi ${idx + 1} dari ${sequence.length}</strong>
        <h1>${l.title}</h1>
        ${l.id==='sentence'?sentenceLesson(l):`<p>${l.intro}</p>
        <div class="s-highlight"><strong>${icon('lightbulb')} Inti materi</strong><p>${l.rule}</p></div>
        <h2>Contoh pemakaian</h2>
        ${l.examples.map(([en, id, why]) => `<div class="s-example"><strong lang="en">${en}</strong><span>${id}</span><p>${why}</p></div>`).join('')}
        <p><strong>Ingat juga.</strong> ${l.tip}</p>`}
        <section class="s-prompt" id="study-question">
          <h2>Coba ingat</h2><p>${l.prompt}</p>
          <details><summary>Lihat pembahasan ${icon('chevron-down')}</summary>
          <strong>${l.answer}</strong><p>${l.why}</p></details>
          <p class="path-note">Pilih salah satu untuk menandai materi sudah dibaca dan mengatur jadwal review.</p>
          <div class="study-actions">
            ${btn('rate-lesson/again', 'Perlu diulang', 'rotate-ccw')}
            ${btn('rate-lesson/known', 'Sudah paham', 'check', 'solid')}
          </div>
          <div class="lesson-feedback" role="status">${rec ? feedback(l) : ''}</div>
        </section>
        ${source.url?`<a class="s-source" href="${source.url}" target="_blank" rel="noopener noreferrer">`:'<div class="s-source">'}
          ${icon('file-text')}<span>${source.title}<small>${l.section}</small></span>${source.url?'</a>':'</div>'}
      </article>
      <aside class="study-aside">
        <div class="s-panel path-lesson" id="lesson-status">${lessonStatus(l)}</div>
        <div class="s-panel"><h2>Catatanku</h2>
          <textarea data-study-note="${l.id}" aria-label="Catatan ${l.title}" rows="5" maxlength="3000" placeholder="Tulis contohmu sendiri atau bagian yang ingin kamu ingat…">${esc(data.notes[l.id] || '')}</textarea>
          <small class="s-muted">${globalThis.rungAccount?.signedIn()?'Catatan ikut disinkronkan ke akun.':'Tersimpan otomatis di browser ini.'}</small>
        </div>
        <div class="s-panel"><h2>Latihan terkait</h2>
          ${chapterLink(l)}
          ${btn('memorize/'+(practice.index%practice.words.length), vocabulary.actionLabel(practice), 'play')}
          ${pack ? link('latihan/' + pack.id, 'Soal · ' + pack.title, 'notebook-pen') : ''}
        </div>
        <div class="s-panel"><h2>${next ? 'Materi berikutnya' : 'Selesai membaca?'}</h2>
          ${next ? link('belajar/' + next.id, next.title, 'book-open') : link('review', 'Review materi', 'history')}</div>
      </aside></div>`;
  }
  function feedback(l) {
    const record = data.memory[lessonKey(l)];
    return `<p>Sudah dibaca. ${isDue(lessonKey(l)) ? 'Masuk antrean review hari ini.' : 'Review berikutnya pada ' + date(record.due) + '.'}</p>
      ${checkLink(l)}
      ${link('review', 'Buka review', 'history', 'quiet')}`;
  }
  function reviewModel() {
    const ready = dueLessons();
    const words = dueWords().length;
    const collected = lessons.filter(l => data.notes[l.id] || noteSaved(l.id) || data.memory[lessonKey(l)]);
    const filters = [
      ['all', 'Semua materi', lessons], ['mine', 'Materi saya', collected], ['due', 'Perlu diulang', ready],
      ['pinned', 'Disimpan', collected.filter(l => noteSaved(l.id))],
      ['notes', 'Catatan', collected.filter(l => data.notes[l.id])]
    ];
    const list = filters.find(([id]) => id === reviewFilter)[2];
    const next = Object.values(data.memory).filter(r => r.due > recall.dateKey()).map(r => r.due).sort()[0];
    return {ready,words,filters,list,next,reviewFilter};
  }
  function reviewPage() {
    const {ready,words,filters,list,next}=reviewModel();
    return heading('Review', 'Coba jawab dari ingatan, lalu buka ringkasan untuk mengecek jawabanmu.',
      link('belajar', 'Pilih materi', 'book-open')) +
      `<section class="study-hero">
        <div class="study-art vocab"></div><div class="s-info">
        <small>Jadwal hari ini</small><h2>${ready.length} materi · ${words} kata</h2>
        <p>${ready.length + words ? 'Ulangi yang masih sulit dan yang sudah waktunya diingat lagi.' : next ? 'Review berikutnya pada ' + date(next) + '. Kamu tetap bisa mengulang sekarang.' : 'Pilih “Sudah ingat” atau “Perlu diulang” untuk menjadwalkan review.'}</p>
        </div><div class="study-actions">
        ${ready.length ? btn('review-filter/due','Ulangi materi','history','solid') : ''}
        ${link(words ? 'review/kata' : 'kamus/bab', words ? 'Ulangi kata' : 'Hafalkan kata', 'book-a', ready.length ? '' : 'solid')}
        </div></section>
      ${mistakeBook.summary()}
      <div class="study-head" id="saved-lessons"><h2>Review materi</h2></div>
      <div class="study-tabs">${filters.map(([id, label, items]) =>
        btn('review-filter/' + id, label + ' · ' + items.length, '', reviewFilter === id ? 'marked' : '', `aria-pressed="${reviewFilter === id}"`)).join('')}</div>
      <div class="s-review-list">${list.map(l => {
        const note = data.notes[l.id];
        const rec = data.memory[lessonKey(l)];
        const status = !rec ? 'Belum dinilai' : isDue(lessonKey(l)) ? 'Ulangi hari ini' : 'Review ' + date(rec.due);
        return `<section class="s-panel review-card">
          <div class="study-head"><div><small>${l.topic} · ${status}</small><h2>${l.title}</h2></div>${bookmark(l)}</div>
          <p>${l.prompt}</p>
          <details><summary>Lihat ringkasan & jawaban ${icon('chevron-down')}</summary>
            <strong>${l.answer}</strong><p>${l.why}</p><p class="s-highlight">${l.rule}</p>
            <div class="study-actions">${btn('review-again/' + l.id, 'Perlu diulang', 'rotate-ccw')}${btn('review-known/' + l.id, 'Sudah ingat', 'check', 'solid')}</div>
          </details>
          ${note ? `<div class="study-note"><strong>Catatanku</strong><p>${esc(note)}</p></div>` : ''}
          ${link('belajar/' + l.id, 'Baca materi', 'book-open', 'quiet')}
        </section>`;
      }).join('') || `<section class="s-panel s-empty"><h2>${reviewFilter === 'due' ? 'Tidak ada materi yang perlu diulang.' : 'Belum ada materi di sini.'}</h2>
      <p>Buka materi, lalu tekan ikon penanda atau tulis catatan untuk menyimpannya di sini.</p>${link('belajar', 'Jelajahi materi', 'book-open', 'solid')}</section>`}</div>`;
  }

  function currentDeck() {
    if (section === 'review') return {id:'due'};
    if (section==='belajar') return lessonWords(byLesson(detail));
    if (detail==='mine') return vocabulary.collection(allWords(),null,data.sessions,rememberedWord);
    return workbook.deck(detail,data.sessions,rememberedWord);
  }
  function activeSession(deck) {
    if (deck.ordered) return {order:deck.words.map(w=>w.key), index:deck.index};
    const current=data.sessions.due;
    const keys=new Set(reviewPool().map(w=>w.key));
    if(current && current.order.every(key=>keys.has(key))) return current;
    data.sessions.due={order:recall.queue([...keys],data.memory,'due'),index:0,day:recall.dateKey()};
    save();
    return data.sessions.due;
  }
  function savePosition(deck, index) {
    if (!deck.ordered) return;
    data.sessions[deck.id] = vocabulary.position(deck.words, index);
  }
  function gradeWord(known) {
    const deck = currentDeck();
    const session = activeSession(deck);
    const key = session.order[session.index];
    if (!key || !revealed) return;
    const day=recall.dateKey();
    undo = { key, previous: data.memory[key], day, alreadyRated: data.days[day]?.includes(key) };
    data.memory[key] = recall.rate(data.memory[key], known);
    recordDay(key);
    session.index++;
    savePosition(deck, session.index);
    revealed = false;
    if (deck.id !== 'due') delete data.sessions.due;
    save();
    refresh('flip');
    if (deck.ordered) document.querySelector('.v-session')?.scrollIntoView({block:'start'});
  }
  function undoWord() {
    const deck = currentDeck();
    const session = activeSession(deck);
    if (!undo || session.order[session.index-1] !== undo.key) return;
    if (undo.previous) data.memory[undo.key] = undo.previous;
    else delete data.memory[undo.key];
    if(!undo.alreadyRated)data.days[undo.day]=data.days[undo.day].filter(key=>key!==undo.key);
    session.index--;
    savePosition(deck, session.index);
    undo = null;
    revealed = true;
    save();
    refresh('again');
  }
  function workbench(deck) {
    const session = activeSession(deck);
    const { order, index } = session;
    const word = deck.ordered?deck.words[index]:reviewPool().find(w => w.key === order[index]);
    const back = undo ? btn('undo', 'Batalkan penilaian', 'rotate-ccw', 'quiet') : '';
    if (!word) {
      if (deck.ordered) return vocabulary.finished(deck, back);
      const again = order.filter(k => isDue(k)).length;
      const completed = order.length - again;
      const text = !order.length ? 'Antrean review hari ini kosong.' :
        `${completed} kata diingat · ${again} perlu diulang`;
      return `<div class="s-empty study-card"><span class="s-chip vocab">${icon('trophy')}</span>
        <h2>${order.length ? 'Sesi selesai!' : 'Semua sudah diulang'}</h2><p>${text}</p>
        <div class="study-actions">
          ${again ? btn('restart/due','Ulangi ' + again + ' kata','history','solid') : ''}
          ${link('review','Kembali ke Review','history')}
        </div>${back}</div>`;
    }
    const speak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ?
      btn('speak', '', 'speech', 'study-square', 'aria-label="Dengarkan pelafalan" title="Dengarkan pelafalan"') : '';
    const next = recall.rate(data.memory[word.key], true);
    const due = next.due === recall.dateKey(1) ? 'besok' : date(next.due);
    const status = deck.ordered ? vocabulary.status(deck) : `<div class="study-line card-status">
      <strong>Kata ${index + 1} dari ${order.length}</strong></div>`;
    return `${status}
    ${deck.ordered ? progress(deck.words[index].offset,deck.words[index].total) : progress(index + 1, order.length)}
    <div class="study-card ${revealed ? 'is-open' : ''}" aria-live="polite">
      <span class="s-kicker">${esc(word.type)}</span>
      <div class="study-term"><h2 lang="en">${esc(word.en)}</h2>${speak}</div>
      ${word.forms ? workbook.pronunciation(word,revealed) : ''}
      ${revealed ? `<h3 lang="id">${esc(word.id)}</h3>
        ${word.example ? `<div class="study-sample"><strong lang="en">${esc(word.example)}</strong><p>${esc(word.translation)}</p></div>` : ''}` :
        `<p>Masih ingat artinya?</p>${btn('flip', 'Lihat arti', 'book-a', 'solid')}`}
    </div>
    ${revealed ? `<div class="study-grades">
        ${btn('again','<span>Belum hafal<small>Ulangi hari ini</small></span>', 'history', 'grade-again')}
        ${btn('remember','<span>Sudah hafal<small>Review ' + due + '</small></span>', 'check', 'grade-known')}
      </div>` : ''}
    <div class="study-line study-foot">${back || '<span>Progres tersimpan di browser ini.</span>'}
      ${deck.topic ? link('belajar/'+detail,'Kembali ke materi','book-open','quiet') :
        deck.ordered ? link('kamus/'+deck.scope,deck.chapter?'Kembali ke bab':'Kata saya','rows-3','quiet') :
        link('review','Kembali ke Review','history','quiet')}</div>`;
  }
  function reviewWords() {
    const words=dueWords();
    return `<div class="v-session v-review">
      <div class="study-head"><div>${workbook.back('#review','Review')}<h1>Review kosakata</h1></div>
        ${link('rencana','Rencana harian','calendar-days')}</div>
      <section class="s-panel s-session">
        <div class="study-line"><h2>Hari ini</h2>
          ${btn('list',wordList?'Lanjut review':'Daftar kata','rows-3','quiet')}</div>
        ${wordList ? `<div class="s-words">${words.map(w=>`<div class="s-word"><div>
          <strong lang="en">${esc(w.en)}</strong><p>${esc(w.id)}</p>
          ${w.example?`<small lang="en">${esc(w.example)}</small>`:''}
        </div></div>`).join('')||'<p>Tidak ada kata untuk diulang hari ini.</p>'}</div>` : workbench(currentDeck())}
      </section></div>`;
  }
  function customForm() {
    return `<details class="s-add" ${!data.custom.length ? 'open' : ''}><summary>Tambah kata sendiri ${icon('pencil')}</summary>
      <form id="study-create">
        <label>Kata atau frasa Inggris<input name="en" maxlength="70" required placeholder="take notes" autocomplete="off"></label>
        <label>Arti dalam bahasa Indonesia<input name="meaning" maxlength="100" required placeholder="mencatat" autocomplete="off"></label>
        <label>Contoh kalimat (opsional)<input name="example" maxlength="180" placeholder="I take notes in class."></label>
        <button class="study-btn solid" type="submit">${icon('check')} Simpan kata</button>
      </form></details>`;
  }
  function createWord(form) {
    const formData = new FormData(form);
    const [word, meaning, example] = ['en','meaning','example'].map(field => formData.get(field).trim());
    if (!word || !meaning) return toast('Isi kata dan artinya dulu.');
    if (data.custom.some(c => c[0].toLowerCase() === word.toLowerCase())) return toast('Kata ini sudah kamu simpan.');
    data.custom.unshift([word, 'Kata buatanku', meaning, example, '']);
    delete data.sessions.mine;
    wordList = revealed = false;
    undo = null;
    save();
    refresh();
    toast('Kata baru disimpan.');
  }
  function removeWord(index) {
    const word = data.custom[index]?.[0];
    if (!word || !confirm('Hapus kata “' + word + '” dan riwayat hafalannya?')) return;
    data.custom.splice(index, 1);
    delete data.memory['mine/' + word.toLowerCase()];
    delete data.sessions.mine;
    delete data.sessions.due;
    undo = null;
    save();
    refresh();
  }
  function pronounce() {
    const s = activeSession(currentDeck());
    const w = reviewPool().find(w => w.key === s.order[s.index]);
    if (!w) return;
    const voice = new SpeechSynthesisUtterance(w.en);
    voice.lang = 'en-US';
    voice.rate = 0.85;
    voice.onerror = e => {
      if (!['canceled','interrupted'].includes(e.error)) toast('Suara bahasa Inggris belum tersedia di perangkat ini.');
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(voice);
  }

  function recordDay(key) {
    const day = recall.dateKey();
    const entries = data.days[day] ||= [];
    if (!entries.includes(key)) entries.push(key);
  }
  function activity(day) {
    return data.days[day]?.length || 0;
  }
  function practiceLinks(p) {
    const mainLesson = p.lesson || { idioms:'learning', tenses:'past' }[p.id] || p.id;
    const lesson = byLesson(mainLesson) || lessons.find(l => packFor[l.id] === p.id);
    if (!lesson) return '';
    return `<div class="study-actions">
      ${link('belajar/' + lesson.id, 'Pelajari ' + lesson.title, 'book-open')}
      ${chapterLink(lesson)}
    </div>`;
  }
  function savedRows(cat, q) {
    const plan=journey();
    return lessons.filter(l => noteSaved(l.id) && (!cat || category(l).id === cat)
      && matches(l.title + ' ' + l.summary + ' ' + l.topic, q)).map(l => row(l,plan)).join('');
  }
  function search(q) {
    if (!q.trim()) return '';
    const found = lessons.filter(l => matches(l.title + ' ' + l.summary + ' ' + l.topic, q));
    const words = allWords().filter(w => matches(w.en + ' ' + w.id, q)).slice(0,10);
    return found.map(l => `<a class="hit" href="#belajar/${l.id}">${icon('book-open')}<div class="grow"><strong>${l.title}</strong><p>Belajar · ${l.topic}</p></div></a>`).join('')
      + words.map(w => `<a class="hit" href="#kamus/cari/${encodeURIComponent(w.en)}">${icon('book-a')}<div class="grow"><strong>${esc(w.en)}</strong><p>Kamus · ${esc(w.id)}</p></div></a>`).join('');
  }
  function stats() {
    const words = reviewPool();
    const known = words.filter(rememberedWord).length;
    const tiles = [
      ['belajar', 'Materi dibaca', studied().length + ' / ' + lessons.length, 'book-open'],
      ['kamus/bab', 'Kata diingat', known + ' / ' + words.length, 'book-a'],
      ['review', 'Review hari ini', dueCount(), 'history']
    ];
    return `<div class="stats">${tiles.map(([url, title, n, glyph]) =>
      `<a href="#${url}" class="panel">${ico(glyph,24)}<div>${title}<strong>${n}</strong></div></a>`).join('')}</div>`;
  }
  function content() {
    if (section === 'kamus') {
      if (!detail || detail==='cari') return wordLookup.page();
      const deck=currentDeck();
      if (!deck) return wordLookup.page();
      return deck.chapter ? workbook.page(deck,workbench,rememberedWord) : vocabulary.page(deck,workbench,customForm);
    }
    if (section === 'kesalahan') return mistakeBook.page();
    if (section === 'peta') return mapPage();
    if (section === 'review') return detail==='kata' ? reviewWords() : reviewPage();
    const found = byLesson(detail);
    return found ? lessonPage(found) : catalog();
  }
  function enter(name, param) {
    section = name;
    detail = param;
    filter = categories.some(c => c.id === param) ? param : 'all';
    undo = null;
    wordList = revealed = false;
    if (section === 'review') reviewFilter = globalThis.rungUI?.view.reviewFilter ||
      (dueLessons().length ? 'due' :
      (studied().length || data.saved.length || Object.keys(data.notes).length) ? 'mine' : 'all');
    if (section==='review' && detail==='kata') {
      const pending=data.sessions.due;
      if (pending && (pending.day!==recall.dateKey() || pending.index===pending.order.length)) delete data.sessions.due;
    }
  }
  function page(name,param) {
    enter(name,param);
    return `<div class="study-page">${content()}</div>`;
  }
  function refresh(focus) {
    const root = document.querySelector('.study-page');
    if (!root) return;
    if(!globalThis.rungUI?.refreshStudy(section))root.innerHTML = content();
    header(section);
    if (focus) root.querySelector('[data-study="' + focus + '"]')?.focus({preventScroll:true});
  }
  function rateLesson(l, known) {
    const key = lessonKey(l);
    data.memory[key] = recall.rate(data.memory[key], known);
    recordDay(key);
    save();
    if (section === 'belajar') {
      document.querySelector('.lesson-feedback').innerHTML = feedback(l);
      document.querySelector('#lesson-status').innerHTML = lessonStatus(l);
      header(section);
    } else {
      const cards=[...document.querySelectorAll('.review-card')];
      const index=cards.findIndex(card=>card.contains(document.activeElement));
      refresh();
      const updated=document.querySelectorAll('.review-card');
      if(index!==-1){
        const next=updated[Math.min(index,updated.length-1)]?.querySelector('summary');
        (next||document.querySelector('[data-study^="review-filter/"][aria-pressed=true]'))?.focus();
      }
      toast(known ? 'Review berikutnya pada ' + date(data.memory[key].due) + '.' : 'Masuk antrean review hari ini.');
    }
  }
  function handle(button) {
    const [action, value] = button.dataset.study.split('/');
    switch (action) {
      case 'print-sentence': window.print(); break;
      case 'memorize': {
        const deck = currentDeck();
        const index = Number(value);
        if (!deck.ordered || !deck.words[index]) break;
        savePosition(deck, index);
        save();
        const target = deck.topic?'#belajar/'+detail+'/hafal':'#kamus/'+deck.scope+'/hafal';
        if (location.hash === target) render();
        else location.hash = target;
        break;
      }
      case 'print-words': window.print(); break;
      case 'pin': {
        const already = noteSaved(value);
        data.saved = already ? data.saved.filter(id => id !== value) : [...data.saved, value];
        save();
        if (route()[0] === 'tersimpan') $('#listings').innerHTML = listings('tersimpan', route()[1], $('main input').value);
        else if (route()[0] === 'review' || globalThis.rungUI?.catalogOpen()) {
          refresh('pin/'+value);
          if(!button.isConnected&&document.activeElement===document.body)
            document.querySelector('.review-filters [aria-pressed=true]')?.focus();
        }else{
          const row=button.parentElement;
          button.outerHTML = bookmark(byLesson(value));
          row.querySelector('[data-study^="pin/"]')?.focus({preventScroll:true});
        }
        toast(already ? 'Penanda dihapus.' : 'Materi disimpan untuk Review.');
        break;
      }
      case 'rate-lesson': rateLesson(byLesson(detail), value === 'known'); break;
      case 'review-known':
      case 'review-again': rateLesson(byLesson(value), action === 'review-known'); break;
      case 'review-filter':
        reviewFilter = value;
        if(globalThis.rungUI)rungUI.view.reviewFilter=value;
        refresh(action + '/' + value);
        if (value === 'due') document.getElementById('saved-lessons').scrollIntoView({block:'nearest'});
        break;
      case 'list': wordList = !wordList; refresh('list'); break;
      case 'remove': removeWord(Number(value)); break;
      case 'flip':
        revealed = true;
        refresh('again');
        document.querySelector('.study-grades')?.scrollIntoView({block:'nearest'});
        break;
      case 'speak': pronounce(); break;
      case 'undo': undoWord(); break;
      case 'again':
      case 'remember': gradeWord(action === 'remember'); break;
      case 'restart':
        delete data.sessions.due;
        undo=null;
        revealed=false;
        refresh('flip');
        break;
    }
  }
  document.addEventListener('click', e => {
    const retry=e.target.closest('[data-retry]');
    if(retry)mistakeBook.start(retry.dataset.retry);
    const button = e.target.closest('[data-study]');
    if (button) handle(button);
  });
  document.addEventListener('change',e=>{
    if (e.target.closest('.v-preview .v-options')) vocabulary.changeOptions(e.target.form);
    if(e.target.id==='mistake-topic')location.hash=mistakeBook.url(detail==='selesai',e.target.value);
  });
  document.addEventListener('input', e => {
    if (e.target.id === 'v-search') return vocabulary.search(e.target);
    const id = e.target.dataset.studyNote;
    if (!id) return;
    if (e.target.value.trim()) data.notes[id] = e.target.value;
    else delete data.notes[id];
    save();
  });
  document.addEventListener('submit', e => {
    if (e.target.id !== 'study-create') return;
    e.preventDefault();
    createWord(e.target);
  });
  window.addEventListener('storage', e => {
    if (e.key === key&&!globalThis.rungAccount?.signedIn()) {
      data = readData();
      if (!document.activeElement.matches('[data-study-note], input')) render(true);
    }
  });
  return {page,activity,journey,pathSummary,resultSummary,dueCount,reviewDue,stats,savedRows,practiceLinks,search,studied,
    enter,reviewModel,currentDeck,
    dictionaryBody(deck){
      return deck.chapter?workbook.reader(deck,rememberedWord,true):vocabulary.catalog(deck,customForm,true);
    },
    lessonState(l){
      const rec=data.memory[lessonKey(l)];
      return {pinned:noteSaved(l.id),note:data.notes[l.id],read:!!rec,
        status:!rec?'Belum dinilai':isDue(lessonKey(l))?'Ulangi hari ini':'Review '+date(rec.due)};
    },
    personalWords:()=>data.custom.map(([en,type,id,example])=>({en,type,id,example})),
    reload(){data=readData();undo=null},
    dayKeys:day=>new Set(data.days[day]),dueWordKeys,get plans(){return data.plans},
    get checks(){return data.checks},get retries(){return data.retries},get listening(){return data.listening},
    get placement(){return data.placement},savePractice:save};
})();
