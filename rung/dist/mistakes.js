// One entry per stable question ID. The exercise history remains the source
// of truth, including when a learner fixes an answer in a different mode.
const mistakeBook = (() => {
  const id='ulang-salah';
  const pack={id,title:'Buku kesalahan',cat:'toefl',icon:'notebook-pen'};
  const pageSize=10;
  const byLesson=new Map([...lessons,listening.topic].map(l=>[l.id,l]));
  const sources=new Map(availablePacks.flatMap(p=>p.questions.map(q=>[q.id,p])));

  function resolve(key) {
    if(typeof key==='string'&&key.startsWith('ed_'))return globalThis.rungAccount?.content.resolve(key);
    const audioQuestion=listening.resolve(key);
    if(audioQuestion)return [listening.pack,audioQuestion];
    // Keep reading passages with their questions, including old daily attempts.
    // Never reopen a preview-only question on an installation without that pack.
    if(legacyQuestions.has(key)&&!sources.has(key))return null;
    const q=lessonChecks.resolve(key);
    if(!q||!byLesson.has(q.lesson))return null;
    return [sources.get(key)||pack,q];
  }

  function collect(attempts,lookup) {
    const records=new Map();
    // allAttempts() is newest first. Within an attempt use the last answer first.
    for(const a of attempts) {
      if(!a.order.length||a.order.length!==a.answers.length)continue;
      for(let i=a.order.length-1;i>=0;i--){
        const [p,q]=lookup(a,i);
        const selected=a.answers[i];
        if(!q||!Number.isInteger(selected)||!q.options[selected])continue;
        if(!records.has(q.id))records.set(q.id,{q,p,tries:[],wrong:0,fixed:selected===q.answer});
        const item=records.get(q.id);
        if(selected!==q.answer)item.wrong++;
        item.tries.push({time:a.time,pack:a.pack,index:i,selected});
      }
    }
    return [...records.values()].filter(item=>item.wrong>0);
  }
  const entries=()=>collect(allAttempts(),at);
  const draft=()=>study.retries.drafts[id];
  const title=attempt=>byLesson.get(attempt.topic)?.title||pack.title;
  const date=time=>new Date(time).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
  const url=(fixed,topic='',page=1)=>'#kesalahan/'+(fixed?'selesai':'aktif')+'/'+(topic||'semua')+'/'+page;
  const back=attempt=>url(false,byLesson.has(attempt.topic)?attempt.topic:'',Number(attempt.page)||1);
  const action=(n,key='')=>`<button type="button" class="study-btn solid" data-retry="${key}">${ico('rotate-ccw',17)}${key?'Latih soal ini':'Latih yang salah · '+n}</button>`;
  const resume=()=>`<a class="study-btn solid" href="#latihan/${id}">${ico('play',17)} Lanjut latihan</a>`;

  function summary() {
    const list=entries();
    const n=list.filter(x=>!x.fixed).length;
    const pending=draft();
    const text=pending?`${pending.answers.length} dari ${pending.order.length} soal latihan ulang terjawab`:
      n?`${n} soal perlu dilatih · ${list.length-n} sudah diperbaiki`:
      list.length?'Semua kesalahan sudah diperbaiki. Riwayatmu tetap tersedia.':'Belum ada jawaban salah dari sesi yang selesai.';
    return `<section class="s-panel mistake-banner ${n?'s-mistakes':''}">
      <span class="mistake-icon">${ico('notebook-pen',24)}</span>
      <div class="s-info"><h2><a href="#kesalahan">Buku kesalahan</a></h2><p>${text}</p></div>
      <div class="study-actions"><a class="study-btn" href="#kesalahan">Buka buku</a>
      ${pending?resume():n?action(Math.min(n,pageSize)):''}</div>
    </section>`;
  }
  function view(list) {
    const [section,state,key,number]=location.hash.slice(1).split('/');
    const fixed=section==='kesalahan'&&state==='selesai';
    const topic=section==='kesalahan'&&byLesson.has(key)?key:'';
    const subset=topic?list.filter(r=>r.q.lesson===topic):list;
    const active=subset.filter(r=>!r.fixed).length;
    const results=subset.filter(r=>r.fixed===fixed);
    const pages=Math.max(1,Math.ceil(results.length/pageSize));
    const page=Math.min(pages,Math.max(1,parseInt(number,10)||1));
    const start=(page-1)*pageSize;
    return {fixed,topic,active,corrected:subset.length-active,pages,page,rows:results.slice(start,start+pageSize)};
  }
  function start(key) {
    const {rows,topic,page}=view(entries());
    const items=rows.filter(r=>!r.fixed&&(!key||r.q.id===key));
    if(!items.length){render(true);return}
    const order=items.map(r=>r.q.id);
    const previous=draft();
    if(previous&&previous.order.join('|')===order.join('|')){
      location.hash='latihan/'+id;
      return;
    }
    if(previous&&!confirm('Ganti latihan ulang yang belum selesai? Jawaban sementara pada sesi itu akan hilang. Riwayat sesi selesai tetap tersimpan.'))return;
    study.retries.drafts[id]={pack:id,topic,page,order,index:0,answers:[],started:Date.now()};
    study.savePractice();
    location.hash='latihan/'+id;
  }
  function item({q,p,tries,wrong,fixed}) {
    const lesson=byLesson.get(q.lesson);
    const lastWrong=tries.find(t=>t.selected!==q.answer);
    const initial=tries[tries.length-1];
    const icon=fixed?'circle-check':'rotate-ccw';
    return `<details class="mistake-item ${fixed?'fixed':''}" data-mistake="${q.id}">
      <summary>
        <span class="mistake-mark">${ico(icon,18)}</span>
        <span class="mistake-info">
          <span class="mistake-meta"><strong>${lesson.title}</strong><span>${tries.length} percobaan</span><span>${wrong} salah</span></span>
          <span class="mistake-question">${escapeHTML(q.prompt)}</span>
        </span>${ico('chevron-down',19)}
      </summary>
      <div class="mistake-body">
        ${q.context?`<blockquote lang="en">${escapeHTML(q.context)}</blockquote>`:''}
        ${p.passage?`<details class="mistake-passage"><summary>Teks bacaan ${ico('chevron-down',16)}</summary>${p.passage.map(t=>`<p lang="en">${t}</p>`).join('')}</details>`:''}
        <div class="mistake-answers">
          <div><small>${fixed?'Jawaban sebelum diperbaiki':'Jawaban terakhir'}</small><strong>${escapeHTML(q.options[lastWrong.selected])}</strong></div>
          <div><small>Jawaban benar</small><strong>${escapeHTML(q.options[q.answer])}</strong></div>
        </div>
        <p class="mistake-why">${escapeHTML(q.why)}</p>
        <div class="study-actions">
          ${q.lesson===listening.id
            ? `<a class="study-btn" href="#hasil/${lastWrong.time}/${lastWrong.index+1}">${ico('headphones',17)} Audio dan pembahasan</a>`
            : `<a class="study-btn" href="#belajar/${lesson.id}">${ico('book-open',17)} Pelajari ${lesson.title}</a>`}
          ${fixed?'':action(1,q.id)}
        </div>
        <section class="mistake-history"><h3>Riwayat jawaban</h3>
          ${tries.map(t=>`<a href="#hasil/${t.time}/${t.index+1}">
            <span>${t===initial?'Jawaban awal':practiceLabel(t.pack)}<small>${date(t.time)}</small></span>
            <strong class="${t.selected===q.answer?'good':'bad'}">${escapeHTML(q.options[t.selected])}</strong>
            ${ico('chevron-right',16)}
          </a>`).join('')}
        </section>
      </div>
    </details>`;
  }
  function page(){
    const list=entries(), pending=draft();
    const {topic,fixed,rows,active,corrected,page,pages}=view(list);
    const ids=new Set(list.map(r=>r.q.lesson));
    const options=[...byLesson.values()].filter(l=>ids.has(l.id)||l.id===topic);
    const emptyTitle=fixed?'Belum ada perbaikan':list.length?'Tidak ada kesalahan aktif':'Belum ada jawaban salah';
    const emptyText=fixed?'Soal yang kamu jawab benar setelah sempat salah akan muncul di sini.':
      topic?'Coba topik lain atau lihat soal yang sudah diperbaiki.':
      list.length?'Kamu sudah memperbaiki semua soal. Riwayatnya tetap bisa dibuka.':'Selesaikan satu sesi latihan. Soal yang belum tepat akan muncul di sini.';
    return `<a class="mistake-back" href="#bank">← Bank Soal</a>
      <div class="study-head mistake-heading"><div><h1>Buku kesalahan</h1>
        <p>Ulangi soal yang masih salah. Selesaikan sesi untuk memindahkan jawaban yang benar ke “Sudah diperbaiki”.</p></div>
      </div>
      ${pending?`<div class="mistake-resume"><div><b>Latihan ulang tersimpan</b>
        <p>${title(pending)} · ${pending.answers.length} dari ${pending.order.length} terjawab</p></div>${resume()}</div>`:''}
      <div class="mistake-controls">
        <div class="study-tabs">${[[false,'Perlu dilatih',active],[true,'Sudah diperbaiki',corrected]].map(([tab,label,n])=>
          `<a href="${url(tab,topic)}" class="study-btn ${fixed===tab?'marked':''}" ${fixed===tab?'aria-current="page"':''}>${label} · ${n}</a>`).join('')}</div>
        <label>Topik<select id="mistake-topic">
          <option value="">Semua topik</option>
          ${options.map(l=>`<option value="${l.id}" ${l.id===topic?'selected':''}>${l.title}</option>`).join('')}
        </select></label>
      </div>
      ${rows.length?`<section class="s-panel mistake-list">
        <div class="mistake-list-head"><div><h2>${topic?byLesson.get(topic).title:'Semua topik'}</h2>
          ${pages>1&&!fixed?'<small>Latihan mencakup soal di halaman ini.</small>':''}</div>
          ${fixed?'':action(rows.length)}</div>
        ${rows.map(item).join('')}
        ${pages>1?`<div class="mistake-pager">
          ${page>1?`<a class="study-btn" href="${url(fixed,topic,page-1)}">← Kembali</a>`:'<span></span>'}
          <span>${page} / ${pages}</span>
          ${page<pages?`<a class="study-btn" href="${url(fixed,topic,page+1)}">Berikutnya →</a>`:'<span></span>'}
        </div>`:''}
      </section>`:`<section class="s-panel mistake-empty">
        <span class="mistake-icon">${ico('circle-check',28)}</span>
        <h2>${emptyTitle}</h2><p>${emptyText}</p>
        ${topic?`<a class="study-btn" href="${url(fixed)}">Semua topik</a>`:
          !fixed&&corrected?`<a class="study-btn" href="${url(true)}">Lihat yang sudah diperbaiki</a>`:
          '<a class="study-btn" href="#bank">Buka Bank Soal</a>'}
      </section>`}`;
  }
  return {id,pack,resolve,collect,title,summary,page,start,back,url};
})();
