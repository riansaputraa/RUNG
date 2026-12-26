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
    last: '', lastByTrack: {}, deck: 'daily', reverse: false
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
        ${c.id==='vocab'?link('vocabulary','Hafalan bertingkat & cetak','book-a','vocab-entry'):''}
        ${items.map(l => row(l,plan)).join('')}</section>` : '';
      }).join('')}</div>`;
  }

  function lessonPage(l) {
    const path = trackLessons();
    data.last = l.id;
    if (path.includes(l)) data.lastByTrack[currentTrack().id] = l.id;
    save();
    const source = books[l.source];
    const deck = decks().find(d => d.id === l.deck);
    const pack = availablePacks.find(p => p.id === packFor[l.id]);
    const sequence = path.includes(l) ? path : lessons.filter(item => item.topic === l.topic);
    const idx = sequence.indexOf(l);
    const next = sequence[idx+1];
    const rec = data.memory[lessonKey(l)];
    return `<div class="study-line"><div class="study-actions">${link('belajar', 'Daftar materi', 'rows-3', 'quiet')}${link('peta','Peta belajar','target','quiet')}${link('rencana','Rencana harian','calendar-days','quiet')}</div>${bookmark(l)}</div>
      <div class="study-split">
      <article class="s-panel study-article">
        <strong class="s-topic">${l.topic==='TOEFL'?'TOEFL iBT':l.topic} · Materi ${idx + 1} dari ${sequence.length}</strong>
        <h1>${l.title}</h1><p>${l.intro}</p>
        <div class="s-highlight"><strong>${icon('lightbulb')} Inti materi</strong><p>${l.rule}</p></div>
        <h2>Contoh pemakaian</h2>
        ${l.examples.map(([en, id, why]) => `<div class="s-example"><strong lang="en">${en}</strong><span>${id}</span><p>${why}</p></div>`).join('')}
        <p><strong>Ingat juga.</strong> ${l.tip}</p>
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
          ${link('flashcard/' + deck.id, 'Flashcard · ' + deck.name, 'layers')}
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
  function reviewPage() {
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
    return heading('Review', 'Coba jawab dari ingatan, lalu buka ringkasan untuk mengecek jawabanmu.',
      link('belajar', 'Pilih materi', 'book-open')) +
      `<section class="study-hero">
        <div class="study-art vocab"></div><div class="s-info">
        <small>Jadwal hari ini</small><h2>${ready.length} materi · ${words} kata</h2>
        <p>${ready.length + words ? 'Ulangi yang masih sulit dan yang sudah waktunya diingat lagi.' : next ? 'Review berikutnya pada ' + date(next) + '. Kamu tetap bisa mengulang sekarang.' : 'Pilih “Sudah ingat” atau “Perlu diulang” untuk menjadwalkan review.'}</p>
        </div><div class="study-actions">
        ${ready.length ? btn('review-filter/due','Ulangi materi','history','solid') : ''}
        ${link(words ? 'flashcard/due' : 'flashcard', words ? 'Ulangi kata' : 'Hafalkan kata', 'layers', ready.length ? '' : 'solid')}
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
    if (section === 'vocabulary') return workbook.deck(detail,data.sessions,rememberedWord) ||
      vocabulary.collection(allWords(), detail, data.sessions, rememberedWord);
    const choices = decks();
    return detail === 'due' ? { id: 'due', name: 'Review hari ini', icon: 'history' } :
      choices.find(d => d.id === detail) || choices.find(d => d.id === data.deck) || choices[0];
  }
  function startSession(deck, keys, mode = 'all') {
    const order = recall.queue(keys, data.memory, mode);
    data.sessions[deck.id] = { order, index: 0, day: recall.dateKey() };
    revealed = false;
    undo = null;
    save();
    return data.sessions[deck.id];
  }
  function activeSession(deck) {
    if (deck.ordered) return { order:deck.words.map(w=>w.key), index:deck.index };
    const id = deck.id;
    const words = id==='due'?reviewPool():allWords();
    const keys = words.filter(w => id === 'due' || id === w.deck.id).map(w => w.key);
    const session = data.sessions[id];
    if (!session || session.order.some(k => !keys.includes(k))) {
      return startSession(deck, keys, id === 'due' ? 'due' : 'all');
    }
    return session;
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
          ${deck.id === 'due' ? link('flashcard/' + data.deck, 'Kembali ke kartu', 'layers') :
            btn('restart/all', 'Acak & ulangi', 'refresh-cw', again ? '' : 'solid')}
        </div>${back}</div>`;
    }
    const reverse = !deck.ordered && data.reverse;
    const speak = (!reverse || revealed) && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ?
      btn('speak', '', 'speech', 'study-square', 'aria-label="Dengarkan pelafalan" title="Dengarkan pelafalan"') : '';
    const next = recall.rate(data.memory[word.key], true);
    const due = next.due === recall.dateKey(1) ? 'besok' : date(next.due);
    const status = deck.ordered ? vocabulary.status(deck) : `<div class="study-line card-status">
      <span>Kartu ${index + 1} dari ${order.length}</span>
      ${btn('reverse', reverse ? 'Indonesia ke Inggris' : 'Inggris ke Indonesia', 'refresh-cw', 'quiet', 'title="Balik arah hafalan"')}
    </div>`;
    return `${status}
    ${deck.ordered ? progress(deck.words[index].offset,deck.words[index].total) : progress(index + 1, order.length)}
    <div class="study-card ${revealed ? 'is-open' : ''}" aria-live="polite">
      <span class="s-kicker">${esc(word.type)}</span>
      <div class="study-term"><h2 lang="${reverse ? 'id' : 'en'}">${esc(reverse ? word.id : word.en)}</h2>${speak}</div>
      ${word.forms && (!reverse || revealed) ? workbook.pronunciation(word,revealed) : ''}
      ${revealed ? `<h3 lang="${reverse ? 'en' : 'id'}">${esc(reverse ? word.en : word.id)}</h3>
        ${word.example ? `<div class="study-sample"><strong lang="en">${esc(word.example)}</strong><p>${esc(word.translation)}</p></div>` : ''}` :
        `<p>${reverse ? 'Apa bahasa Inggrisnya?' : 'Masih ingat artinya?'}</p>${btn('flip', reverse ? 'Lihat jawaban' : 'Lihat arti', 'layers', 'solid')}`}
    </div>
    ${revealed ? `<div class="study-grades">
        ${btn('again','<span>Belum hafal<small>Ulangi hari ini</small></span>', 'history', 'grade-again')}
        ${btn('remember','<span>Sudah hafal<small>Review ' + due + '</small></span>', 'check', 'grade-known')}
      </div>` : ''}
    <div class="study-line study-foot">${back || '<span>Progres tersimpan di browser ini.</span>'}
      ${deck.ordered ? link('vocabulary/'+deck.scope,'Daftar kata','rows-3','quiet') :
        btn('shuffle', 'Acak sisa kartu', 'refresh-cw', 'quiet', order.length - index <= 1 ? 'disabled' : '')}</div>`;
  }
  function listWords(deck) {
    const words = deck.id === 'due' ? dueWords() : allWords().filter(w => w.deck.id === deck.id);
    return `<div class="s-words">${words.map((w, i) => `
      <div class="s-word${String(i) === location.hash.split('/')[2] ? ' s-found' : ''}">
        <div><strong lang="en">${esc(w.en)}</strong><p>${esc(w.id)}</p>
          ${w.example ? `<small lang="en">${esc(w.example)}</small>` : ''}
        </div>
        ${isDue(w.key) ? '<span class="s-tag warm">Ulangi</span>' : data.memory[w.key] ? '<span class="s-tag">Hafal</span>' : ''}
        ${deck.id === 'mine' ? btn('remove/' + i,'','x','study-square', 'aria-label="Hapus kata ' + esc(w.en) + '"') : ''}
      </div>`).join('') || '<p>Tidak ada kartu untuk diulang hari ini.</p>'}</div>`;
  }
  function customForm() {
    return `<details class="s-add" ${!data.custom.length ? 'open' : ''}><summary>Tambah kata sendiri ${icon('pencil')}</summary>
      <form id="study-create">
        <label>Kata atau frasa Inggris<input name="en" maxlength="70" required placeholder="take notes" autocomplete="off"></label>
        <label>Arti dalam bahasa Indonesia<input name="meaning" maxlength="100" required placeholder="mencatat" autocomplete="off"></label>
        <label>Contoh kalimat (opsional)<input name="example" maxlength="180" placeholder="I take notes in class."></label>
        <button class="study-btn solid" type="submit">${icon('check')} Simpan kartu</button>
      </form></details>`;
  }
  function cardsPage() {
    const deck = currentDeck();
    const words = allWords();
    const ready = dueWords().length;
    const remembered = words.filter(rememberedWord).length;
    return heading('Flashcard', `${remembered} dari ${words.length} kata diingat · ${ready} perlu diulang`,
      link('vocabulary','Vocabulary','book-a') +
      (deck.id === 'due' ? link('rencana','Rencana harian','calendar-days') :
        ready ? link('flashcard/due', 'Review ' + ready + ' kata', 'history') : '') +
      (deck.id !== 'mine' ? link('flashcard/mine','Tambah kata','pencil','solid') : '')) + `
      <div class="study-split study-deck">
        <section class="s-panel s-session">
          <div class="study-line">
            <h2>${deck.name}</h2>
            ${deck.cards?.length || deck.id === 'due' ? btn('list', wordList ? 'Kembali ke kartu' : 'Daftar kata', wordList ? 'layers' : 'rows-3', 'quiet') : ''}
          </div>
          ${deck.id === 'mine' ? customForm() : ''}
          ${deck.id === 'mine' && !data.custom.length ? '' : wordList ? listWords(deck) : workbench(deck)}
        </section>
        <aside class="s-panel s-decks">
          <h2>Pilih tema</h2>
          ${decks().map(d => {
            const count = words.filter(w => w.deck.id === d.id && rememberedWord(w)).length;
            return `<a href="#flashcard/${d.id}" ${d.id === deck.id ? 'aria-current="page"' : ''}>${icon(d.icon)}
              <span>${d.name}</span><small>${count}/${d.cards.length}</small></a>`;
          }).join('')}
        </aside>
      </div>`;
  }
  function createWord(form) {
    const formData = new FormData(form);
    const [word, meaning, example] = ['en','meaning','example'].map(field => formData.get(field).trim());
    if (!word || !meaning) return toast('Isi kata dan artinya dulu.');
    if (data.custom.some(c => c[0].toLowerCase() === word.toLowerCase())) return toast('Kata ini sudah ada di kartu pribadimu.');
    data.custom.unshift([word, 'Kata buatanku', meaning, example, '']);
    delete data.sessions.mine;
    wordList = revealed = false;
    undo = null;
    save();
    refresh();
    toast('Kartu baru disimpan.');
  }
  function removeWord(index) {
    const word = data.custom[index]?.[0];
    if (!word || !confirm('Hapus kartu “' + word + '” dan riwayat hafalannya?')) return;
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
    const deck = decks().find(d => d.id === lesson.deck);
    return `<div class="study-actions">
      ${link('belajar/' + lesson.id, 'Pelajari ' + lesson.title, 'book-open')}
      ${link('flashcard/' + deck.id, 'Kartu ' + deck.name, 'layers')}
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
      + words.map(w => `<a class="hit" href="#flashcard/${w.deck.id}/${w.deck.cards.findIndex(c => c[0] === w.en)}">${icon('layers')}<div class="grow"><strong>${esc(w.en)}</strong><p>Flashcard · ${esc(w.id)}</p></div></a>`).join('');
  }
  function stats() {
    const words = reviewPool();
    const known = words.filter(rememberedWord).length;
    const tiles = [
      ['belajar', 'Materi dibaca', studied().length + ' / ' + lessons.length, 'book-open'],
      ['vocabulary', 'Kata diingat', known + ' / ' + words.length, 'layers'],
      ['review', 'Review hari ini', dueCount(), 'history']
    ];
    return `<div class="stats">${tiles.map(([url, title, n, glyph]) =>
      `<a href="#${url}" class="panel">${ico(glyph,24)}<div>${title}<strong>${n}</strong></div></a>`).join('')}</div>`;
  }
  function content() {
    if (section === 'vocabulary') {
      const deck=currentDeck();
      return deck.chapter ? workbook.page(deck,workbench,rememberedWord) : vocabulary.page(deck,workbench);
    }
    if (section === 'kesalahan') return mistakeBook.page();
    if (section === 'peta') return mapPage();
    if (section === 'flashcard') return cardsPage();
    if (section === 'review') return reviewPage();
    const found = byLesson(detail);
    return found ? lessonPage(found) : catalog();
  }
  function page(name, param) {
    section = name;
    detail = param;
    filter = categories.some(c => c.id === param) ? param : 'all';
    undo = null;
    wordList = revealed = false;
    if (section === 'review') reviewFilter = dueLessons().length ? 'due' :
      (studied().length || data.saved.length || Object.keys(data.notes).length) ? 'mine' : 'all';
    if (section === 'flashcard') {
      const deck = currentDeck();
      const searchIndex = location.hash.split('/')[2];
      if (searchIndex != null && deck.cards?.[Number(searchIndex)]) {
        wordList = true;
        requestAnimationFrame(() => document.querySelector('.s-found')?.scrollIntoView({block:'center'}));
      }
      if (deck.id === 'due') {
        const pending = data.sessions.due;
        if (pending && (pending.day !== recall.dateKey() || pending.index === pending.order.length)) delete data.sessions.due;
      }
      if (deck.id !== 'due' && data.deck !== deck.id) {
        data.deck = deck.id;
        save();
      }
    }
    return `<div class="study-page">${content()}</div>`;
  }
  function refresh(focus) {
    const root = document.querySelector('.study-page');
    if (!root) return;
    root.innerHTML = content();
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
      refresh();
      toast(known ? 'Review berikutnya pada ' + date(data.memory[key].due) + '.' : 'Masuk antrean review hari ini.');
    }
  }
  function shuffle() {
    const { order, index } = activeSession(currentDeck());
    for (let i = order.length - 1; i > index; i--) {
      const j = index + Math.floor(Math.random() * (i - index + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    revealed = false;
    save();
    refresh('flip');
  }
  function handle(button) {
    const [action, value] = button.dataset.study.split('/');
    switch (action) {
      case 'memorize': {
        const deck = currentDeck();
        const index = Number(value);
        if (!deck.ordered || !deck.words[index]) break;
        savePosition(deck, index);
        save();
        const target = '#vocabulary/'+deck.scope+'/hafal';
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
        else if (route()[0] === 'review') refresh();
        else button.outerHTML = bookmark(byLesson(value));
        toast(already ? 'Penanda dihapus.' : 'Tersimpan di Review dan Tersimpan.');
        break;
      }
      case 'rate-lesson': rateLesson(byLesson(detail), value === 'known'); break;
      case 'review-known':
      case 'review-again': rateLesson(byLesson(value), action === 'review-known'); break;
      case 'review-filter':
        reviewFilter = value;
        refresh(action + '/' + value);
        if (value === 'due') document.getElementById('saved-lessons').scrollIntoView({block:'nearest'});
        break;
      case 'reverse':
        data.reverse = !data.reverse;
        revealed = false;
        save();
        refresh('flip');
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
      case 'shuffle': shuffle(); break;
      case 'restart': {
        const deck = currentDeck();
        const keys = reviewPool().filter(w => deck.id === 'due' || w.deck.id === deck.id).map(w => w.key);
        startSession(deck, keys, value);
        if (value === 'all') shuffle();
        else refresh('flip');
        break;
      }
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
    personalWords:()=>data.custom.map(([en,type,id,example])=>({en,type,id,example})),
    reload(){data=readData();undo=null},
    dayKeys:day=>new Set(data.days[day]),dueWordKeys,get plans(){return data.plans},
    get checks(){return data.checks},get retries(){return data.retries},get listening(){return data.listening},
    get placement(){return data.placement},savePractice:save};
})();
