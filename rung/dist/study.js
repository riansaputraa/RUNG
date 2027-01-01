const study = (() => {
  const key = 'rung.study.v1';
  const icon = glyph => ico(glyph, 19);
  const esc = text => escapeHTML(text);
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
  let filter = 'all';
  let section, detail;
  function save() {
    try { (globalThis.rungAccount?.store??localStorage).setItem(key, JSON.stringify(data)); }
    catch { toast('Penyimpanan browser tidak tersedia. Progres hanya berlaku sementara.'); }
  }
  const decks = () => [...vocabDecks, { id: 'mine', name: 'Kata buatanku', icon: 'pencil', cards: data.custom }];
  const allWords = () => decks().flatMap(deck => deck.cards.map(([en, type, id, example, translation, level, citation]) =>
    ({ en, type, id, example, translation, level, citation, deck, key: deck.id + '/' + (citation?.key||en.toLowerCase()) })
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
  const noteSaved = id => data.saved.includes(id) || db.saved.some(key=>materialIndex.pinFor(key)===id);
  function bookmark(l) {
    const selected = noteSaved(l.id);
    const title = selected ? 'Hapus dari materi tersimpan' : 'Simpan materi';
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
  function coursePlan(results=journey().results){
    return curriculum.plan({...data,results,placement:data.placement[currentTrack().id]?.history[0]});
  }
  function lessonStatus(l){
    const item=statusFor(l,journey());
    return `<h2>Penguasaan materi</h2>
      <strong class="path-status ${item.mastered?'mastered':''}">${labelFor(item)}</strong>
      <p>${evidenceText(item)} ${rule}</p>`;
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
  function row(l,plan,href='#belajar/'+l.id) {
    const cat = category(l);
    const item=statusFor(l,plan);
    const badge=item.mastered||item.count||item.read||item.draft||item.opened?labelFor(item):'';
    return `<div class="lesson-row">
      <a href="${href}">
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
      link('peta','Peta belajar','rows-3')) + `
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
    if (location.hash.startsWith('#bank/hafalan/')) {
      const practice=lessonWords(l);
      return `<div class="v-session">
        <div class="study-head"><div>${workbook.back('#bank','Bank Soal')}<h1>${practice.title}</h1></div></div>
        <section class="s-panel s-session">${workbench(practice)}</section>
      </div>`;
    }
    if(data.last!==l.id||!data.lastOpenedAt||data.lastOpenedAt<Math.max(
      data.placement[currentTrack().id]?.history[0]?.time||0,data.checks.history[0]?.time||0
    ))data.lastOpenedAt=Date.now();
    data.last = l.id;
    if (trackLessons().includes(l)) data.lastByTrack[currentTrack().id] = l.id;
    save();
    const unit = globalThis.rungUI && curriculum.get(l.id);
    const sequence = lessons.filter(item => item.topic === l.topic);
    const idx = sequence.indexOf(l);
    const next = unit ? curriculum.units[unit.index+1]?.lesson : sequence[idx+1];
    const before = unit && curriculum.units[unit.index-1]?.lesson;
    const rec = data.memory[lessonKey(l)];
    const printActions = l.id === 'sentence' ? `<div class="sentence-actions">
      ${btn('print-sentence','Cetak','printer','quiet','title="Cetak semua bagian materi dalam dua halaman A4"')}
      <a class="study-btn quiet" href="./assets/RUNG-Susunan-Kalimat.pdf" download title="Unduh materi lengkap · PDF 2 halaman">${icon('file-text')}Unduh PDF</a>
    </div>` : '';
    return `<div class="study-line"><div class="study-actions">${link('belajar', 'Daftar materi', 'rows-3', 'quiet')}${printActions}</div>${bookmark(l)}</div>
      <div class="study-split">
      <article class="s-panel study-article">
        <strong class="s-topic">${unit?unit.level.name+' · Bab '+unit.number+' dari 5':l.topic+' · Materi '+(idx+1)+' dari '+sequence.length}</strong>
        <h1>${l.title}</h1>
        ${unit?`<p class="course-goal"><strong>Tujuan</strong> · ${l.summary}</p>`:''}
        ${l.id==='sentence'?sentenceLesson(l):`<p>${l.intro}</p>
        <div class="s-highlight"><strong>${icon('lightbulb')} Inti materi</strong><p>${l.rule}</p></div>`}
        ${globalThis.rungUI?.grammarBook?.render(l.id)||''}
        ${l.id==='sentence'?'':`<h2>Contoh pemakaian</h2>
        ${l.examples.map(([en, id, why]) => `<div class="s-example"><strong lang="en">${en}</strong><span>${id}</span><p>${why}</p></div>`).join('')}
        <p><strong>Ingat juga.</strong> ${l.tip}</p>`}
        ${materialIndex.extra(l)}
        <section class="s-prompt" id="study-question">
          <h2>Tandai pemahamanmu</h2>
          <div class="study-actions">
            ${btn('rate-lesson/again', 'Perlu diulang', 'rotate-ccw')}
            ${btn('rate-lesson/known', 'Sudah paham', 'check', 'solid')}
          </div>
          <div class="lesson-feedback" role="status">${feedback(l)}</div>
        </section>
        ${materialIndex.references(l)}
      </article>
      <aside class="study-aside">
        <div class="s-panel path-lesson" id="lesson-status">${lessonStatus(l)}</div>
        <div class="s-panel"><h2>Catatanku</h2>
          <textarea id="catatan" data-study-note="${l.id}" aria-label="Catatan ${l.title}" rows="5" maxlength="3000" placeholder="Tulis contohmu sendiri atau bagian yang ingin kamu ingat…">${esc(data.notes[l.id] || '')}</textarea>
          <small class="s-muted">${globalThis.rungAccount?.signedIn()?'Catatan ikut disinkronkan ke akun.':'Tersimpan otomatis di browser ini.'}</small>
        </div>
        ${unit?`<div class="s-panel course-resources">
          ${link(curriculum.mapUrl(unit),'Peta belajar','rows-3','quiet')}
          ${before?`<p>Bekal yang disarankan<br><a href="#belajar/${before.id}">${before.title}</a></p>`:'<p>Mulai di sini tanpa prasyarat.</p>'}
          <details><summary>Kamus · ${unit.chapters.length} tema</summary>
          ${unit.chapters.map(n=>`<a href="#kamus/bab/${n}">${n} · ${esc(workbook.chapters[n-1].indo)}</a>`).join('')}</details>
        </div>`:`<div class="s-panel"><h2>Kosakata materi</h2>${chapterLink(l)}</div>`}
        <div class="s-panel"><h2>${next ? 'Materi berikutnya' : 'Selesai membaca?'}</h2>
          ${next ? link('belajar/' + next.id, next.title, 'book-open') : link('belajar','Semua materi','book-open')}</div>
      </aside></div>`;
  }
  function feedback(l) {
    const rec=data.memory[lessonKey(l)];
    const marked=rec?'<p>Materi sudah ditandai dibaca.</p>':'';
    if(!globalThis.rungUI)return marked;
    return marked+(rec?.level===0?'<p>Baca lagi contohnya, lalu coba dengan petunjuk.</p>':'')+
      link(curriculum.practice(l.id),'Latihan di Bank Soal','notebook-pen','quiet');
  }
  function currentDeck() {
    if (section==='belajar') return lessonWords(byLesson(detail));
    if (detail==='mine') return vocabulary.collection(allWords(),null,data.sessions,rememberedWord);
    return workbook.deck(detail,data.sessions,rememberedWord);
  }
  function activeSession(deck) {
    return {order:deck.words.map(w=>w.key), index:deck.index};
  }
  function savePosition(deck, index) {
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
    save();
    refresh('flip');
    document.querySelector('.v-session')?.scrollIntoView({block:'start'});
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
    const {index} = session;
    const word = deck.words[index];
    const back = undo ? btn('undo', 'Batalkan penilaian', 'rotate-ccw', 'quiet') : '';
    if (!word) return vocabulary.finished(deck, back);
    const speak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ?
      btn('speak', '', 'speech', 'study-square', 'aria-label="Dengarkan pelafalan" title="Dengarkan pelafalan"') : '';
    const next = recall.rate(data.memory[word.key], true);
    const due = next.due === recall.dateKey(1) ? 'besok' : date(next.due);
    return `${vocabulary.status(deck)}
    ${progress(word.offset,word.total)}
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
        ${btn('remember','<span>Sudah hafal<small>Ulangi ' + due + '</small></span>', 'check', 'grade-known')}
      </div>` : ''}
    <div class="study-line study-foot">${back || '<span>Progres tersimpan di browser ini.</span>'}
      ${deck.topic ? link('belajar/'+detail,'Kembali ke materi','book-open','quiet') :
        link('kamus/'+deck.scope,deck.chapter?'Kembali ke bab':'Kata saya','rows-3','quiet')}</div>`;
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
    revealed = false;
    undo = null;
    save();
    refresh();
    toast('Kata baru disimpan.');
  }
  function saveReadingWord({term,quote,pack,n},meaning){
    const api=globalThis.rungUI?.wordSenses;
    if(api){
      const id=api.sense(term,meaning);
      const current=api.wordGroups(data.custom).find(row=>row.id===id);
      const source={slug:pack.slug,paragraph:n,quote};
      if(current?.sources.some(c=>c.slug===source.slug&&c.paragraph===n&&c.quote===quote))return toast('Kutipan ini sudah ada di Kata saya.');
      data.custom=api.applyWord(data.custom,{word:term,meaning,example:'',folder:'',note:'',...current,sources:[source]},id);
      save();toast('Kutipan tersimpan di Kata saya.');return;
    }
    const normalized=s=>s.trim().toLowerCase().replace(/\s+/g,' ');
    const key='reading/'+encodeURIComponent(JSON.stringify([pack.slug,n,quote,normalized(term),normalized(meaning)]));
    if(data.custom.some(card=>card[6]?.key===key))return toast('Kutipan ini sudah ada di Kata saya.');
    const citation={slug:pack.slug,paragraph:n,key};
    data.custom.unshift([term,'Reading Corner',meaning,quote,'',null,citation]);
    delete data.sessions.mine;
    undo=null;
    save();
    toast('Kutipan tersimpan di Kata saya.');
  }
  const personalLibrary=()=>rungUI.wordSenses.wordGroups(data.custom,data.memory);
  function editSense(entry,id){
    const fields={word:70,meaning:100,example:180,folder:50,note:600};
    for(const [key,length] of Object.entries(fields))entry[key]=String(entry[key]||'').trim().slice(0,length);
    if(!entry.word||!entry.meaning)throw Error('Isi kata dan artinya.');
    const api=rungUI.wordSenses;
    if(!id&&personalLibrary().some(row=>row.id===api.sense(entry.word,entry.meaning)))throw Error('Makna ini sudah tersimpan.');
    data.custom=api.applyWord(data.custom,entry,id);
    save();
  }
  function importSenses(raw){
    const api=rungUI.wordSenses;
    const records=api.parseWords(raw,personalLibrary());
    for(const {entry,id} of records.filter(row=>row.mode!=='error')){
      const current=personalLibrary().find(row=>row.id===id);
      data.custom=api.applyWord(data.custom,{...entry,...current,sources:entry.sources},id);
      const cards=data.custom.filter(card=>api.sense(card[0],card[2])===id);
      for(const review of entry.reviews){
        const found=review.source&&cards.find(card=>api.citations(card).some(c=>c.slug===review.source.slug&&c.paragraph===review.source.paragraph&&c.quote===review.source.quote));
        const key='mine/'+api.cardKey(found||cards[0]);
        data.memory[key]??={level:review.level,due:review.due};
      }
    }
    save();
  }
  function removeSense(id){
    const api=rungUI.wordSenses;
    data.custom=data.custom.filter(card=>{
      if(api.sense(card[0],card[2])!==id)return true;
      delete data.memory['mine/'+api.cardKey(card)];
      return false;
    });
    delete data.sessions.mine;delete data.sessions.due;
    save();
  }
  function removeWord(index) {
    const word = data.custom[index]?.[0];
    if (!word || !confirm('Hapus kata “' + word + '” dan riwayat hafalannya?')) return;
    const [removed]=data.custom.splice(index, 1);
    delete data.memory['mine/' + (removed[6]?.key||word.toLowerCase())];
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
    if(globalThis.rungUI)return rungUI.pronounce(w.en);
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
  function savedRows(cat, q) {
    const plan=journey();
    return lessons.filter(l => noteSaved(l.id) && (!cat || category(l).id === cat)).map(l=>{
      const href=materialIndex.result(l,q);
      return href?row(l,plan,href):'';
    }).join('');
  }
  function search(q) {
    if (!q.trim()) return '';
    const found = lessons.map(l=>({l,href:materialIndex.result(l,q)})).filter(item=>item.href);
    const words = allWords().filter(w => matches(w.en + ' ' + w.id, q)).slice(0,10);
    return found.map(({l,href}) => `<a class="hit" href="${href}">${icon('book-open')}<div class="grow"><strong>${l.title}</strong><p>Belajar · ${l.topic}</p></div></a>`).join('')
      + words.map(w => `<a class="hit" href="#kamus/cari/${encodeURIComponent(w.en)}">${icon('book-a')}<div class="grow"><strong>${esc(w.en)}</strong><p>Kamus · ${esc(w.id)}</p></div></a>`).join('');
  }
  function stats() {
    const words = reviewPool();
    const known = words.filter(rememberedWord).length;
    const tiles = [
      ['belajar', 'Materi dibaca', studied().length + ' / ' + lessons.length, 'book-open'],
      ['kamus/bab', 'Kata diingat', known + ' / ' + words.length, 'book-a'],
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
    if (section === 'peta') return mapPage();

    const found = byLesson(detail);
    return found ? lessonPage(found) : catalog();
  }
  function enter(name, param) {
    section = name;
    detail = param;
    filter = categories.some(c => c.id === param) ? param : 'all';
    undo = null;
    revealed = false;
  }
  function page(name,param) {
    enter(name,param);
    return `<div class="study-page">${content()}</div>`;
  }
  function refresh(focus) {
    const root = document.querySelector('.study-page');
    if (!root) return;
    if(!globalThis.rungUI?.refreshStudy(section))root.innerHTML = content();
    header(location.hash.startsWith('#bank/hafalan/')?'bank':section);
    if (focus) root.querySelector('[data-study="' + focus + '"]')?.focus({preventScroll:true});
  }
  function rateLesson(l, known) {
    const key = lessonKey(l);
    data.memory[key] = recall.rate(data.memory[key], known);
    recordDay(key);
    save();
    document.querySelector('.lesson-feedback').innerHTML = feedback(l);
    document.querySelector('#lesson-status').innerHTML = lessonStatus(l);
    header(section);
  }
  function handle(button) {
    const [action, value] = button.dataset.study.split('/');
    switch (action) {
      case 'print-sentence': globalThis.rungUI?rungUI.print(button):window.print(); break;
      case 'memorize': {
        const deck = currentDeck();
        const index = Number(value);
        if (!deck.ordered || !deck.words[index]) break;
        savePosition(deck, index);
        save();
        const target = deck.topic?'#bank/hafalan/'+detail:'#kamus/'+deck.scope+'/hafal';
        if (location.hash === target) render();
        else location.hash = target;
        break;
      }
      case 'print-words': globalThis.rungUI?rungUI.print(button):window.print(); break;
      case 'pin': {
        const already = noteSaved(value);
        if(already)materialIndex.removePins(value);
        data.saved = already ? data.saved.filter(id => id !== value) : [...data.saved, value];
        save();
        if (route()[0] === 'tersimpan') $('#listings').innerHTML = listings('tersimpan', route()[1], $('main input').value);
        else if (globalThis.rungUI?.catalogOpen()) {
          refresh('pin/'+value);
        }else{
          const row=button.parentElement;
          button.outerHTML = bookmark(byLesson(value));
          row.querySelector('[data-study^="pin/"]')?.focus({preventScroll:true});
        }
        toast(already ? 'Penanda dihapus.' : 'Materi masuk ke Tersimpan.');
        break;
      }
      case 'rate-lesson': rateLesson(byLesson(detail), value === 'known'); break;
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
    }
  }
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-study]');
    if (button) handle(button);
  });
  document.addEventListener('change',e=>{
    if (e.target.closest('.v-preview .v-options')) vocabulary.changeOptions(e.target.form);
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
  return {page,activity,journey,coursePlan,pathSummary,resultSummary,dueCount,reviewDue,stats,savedRows,search,studied,
    enter,currentDeck,
    dictionaryBody(deck){
      return deck.chapter?workbook.reader(deck,rememberedWord,true):vocabulary.catalog(deck,customForm,true);
    },
    lessonState(l){
      const rec=data.memory[lessonKey(l)];
      return {pinned:noteSaved(l.id),note:data.notes[l.id],read:!!rec,
        status:!rec?'Belum dinilai':isDue(lessonKey(l))?'Ulangi hari ini':'Ulangi '+date(rec.due)};
    },
    saveReadingWord,personalLibrary,editSense,removeSense,importSenses,
    personalWords:()=>data.custom.map(([en,type,id,example])=>({en,type,id,example})),
    reload(){data=readData();undo=null},
    dayKeys:day=>new Set(data.days[day]),activityDays:()=>Object.keys(data.days),dueWordKeys,get plans(){return data.plans},
    get checks(){return data.checks},get retries(){return data.retries},get listening(){return data.listening},
    get placement(){return data.placement},savePractice:save};
})();
