const itpView=(()=>{
  const {items,sections,clock,stats,live}=itpExam;
  const data=()=>db.itpExam??{history:[],draft:null};
  const selected=()=>['listening','structure','reading'].indexOf(route()[1]);
  const date=time=>new Date(time).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
  const letter=i=>'ABCD'[i];
  const remaining=d=>clock(d.end-Date.now());
  const goResult=d=>history.replaceState(null,'','#simulasi/'+d.started);
  function advance(manual=false){
    const store=data(),d=store.draft;
    if(!itpExam.advance(store,Date.now(),manual))return false;
    if(!store.draft&&d.answers.some(answer=>answer!==null)){
      markActivity(store.history[0].time);
      account?.trackUsage(d.answers.flatMap((answer,i)=>answer===null?[]:[{
        kind:'attempt',event_key:String(d.started),content:items[i].id,
        topic:i<50?'listening':i<90?'structure':'reading',track:'itp',wrong:items[i].answer!==answer
      }]));
    }
    save();
    if(!store.draft&&route()[0]==='simulasi')goResult(d);
    return true;
  }
  function banner(){
    const d=data().draft;
    return `<a class="panel exam-entry" href="#simulasi">
      <span>${ico('graduation-cap',26)}</span><div>
      <h2>Simulasi TOEFL ITP</h2>
      <p>Level 1 · ${d?sections[d.section].short+' · Sesi berjalan':'140 soal · 115 menit'}</p></div>
      <strong>${d?'Lanjutkan':'Lihat petunjuk'} ${ico('chevron-right',18)}</strong>
    </a>`;
  }
  function records(){
    const list=data().history;
    if(!list.length)return '';
    return `<section class="exam-records"><h2>Riwayat simulasi</h2>${list.map(h=>{
      const right=sections.reduce((n,_,i)=>n+stats(h,i).right,0);
      return `<a class="panel exam-entry" href="#simulasi/${h.started}"><span>${ico('graduation-cap',24)}</span>
        <div><h3>TOEFL ITP · Level 1</h3><p>${date(h.time)}</p></div>
        <strong>${right}/140 benar ${ico('chevron-right',18)}</strong></a>`;
    }).join('')}</section>`;
  }
  function intro(){
    const ready=itpPlayer.status()==='ready';
    return `<div class="exam-home">
      <a class="exam-link" href="#bank">${ico('notebook-pen',17)} Bank Soal</a>
      <div class="exam-heading"><h1>Simulasi TOEFL ITP</h1><p>Level 1 · Paket 01 · Soal orisinal RUNG</p></div>
      <div class="columns">
        <section class="panel exam-intro">
          <h2>140 soal dalam 115 menit</h2>
          ${sections.map((s,i)=>`<div class="exam-section"><span>${ico(s.icon,22)}</span><div>
            <strong>${i+1}. ${s.name}</strong><p>${s.count} soal · ${s.minutes} menit</p>
          </div></div>`).join('')}
          <h3>Sebelum mulai</h3>
          <ul>
            <li>Listening diputar satu kali. Kamu boleh mencatat. Nomor berganti mengikuti rekaman.</li>
            <li>Pilih satu dari empat jawaban. Tebakan salah tidak mengurangi nilai. Tandai soal yang masih ragu dan periksa kembali dalam bagian yang sama.</li>
            <li>Waktu terus berjalan meski halaman ditutup. Bagian berikutnya dimulai otomatis saat waktu habis. Bagian yang sudah ditutup tidak bisa dibuka lagi.</li>
            <li>Jawaban disimpan otomatis. Nilai dan pembahasan terbuka setelah ujian selesai.</li>
          </ul>
        </section>
        <aside class="panel exam-audio" data-pack="itp-check">
          <h2>${ico('headphones',23)} Cek suara</h2>
          <p>Gunakan headphone dan atur volume sebelum memulai.</p>
          <audio controls preload="metadata" src="./assets/itp-check.mp3" aria-label="Contoh suara"></audio>
          ${globalThis.rungUI?'<button type="button" class="exam-link" data-report-kind="audio">Laporkan audio</button>':''}
          <p class="exam-load" role="status"></p>
          <button class="btn primary" data-exam="begin" ${ready?'':'disabled'}>Mulai simulasi ${ico('chevron-right',17)}</button>
          <small>Paket latihan mandiri. Hasil dilaporkan sebagai jumlah benar dan akurasi.</small>
        </aside>
      </div>${records()}
    </div>`;
  }
  function passage(q){
    return `<article class="panel exam-story" tabindex="0" lang="en"><h2>${q.passage.title}</h2>
      ${q.passage.paragraphs.map(p=>`<p>${p}</p>`).join('')}</article>`;
  }
  function prompt(q){
    let pos=0;
    return q.prompt.replace(/\[([^\]]+)\]/g,(_,word)=>`<u>${word}</u><sup>${letter(pos++)}</sup>`);
  }
  function grid(d,s){
    const limit=d.section===0&&d.training!=='learn'?live(d,Date.now()):items.length;
    return Array.from({length:s.count},(_,n)=>{
      const i=n+s.first,flag=d.flags.includes(i),answered=d.answers[i]!==null;
      if(d.subset&&!d.subset.includes(i))return '';
      return `<button type="button" data-exam="jump" data-index="${i}" ${i>limit?'disabled':''}
        class="${answered?'filled':''} ${flag?'flagged':''}" ${i===d.index?'aria-current="step"':''}
        aria-label="Soal ${n+1}, ${answered?'terjawab':'kosong'}${flag?', ragu':''}">${n+1}${flag?ico('flag',11):''}</button>`;
    }).join('');
  }
  function work(d){
    const learn=d.training==='learn',answered=d.answers[d.index]!==null;
    const s=sections[d.section],q=items[d.index],audio=d.section===0&&!learn;
    // Parts B and C share a recording across a group of questions.
    const audioStart=learn&&q.transcript?items.findIndex(item=>item.transcript===q.transcript):d.index;
    const size=d.subset?.length||s.count,number=d.subset?d.subset.indexOf(d.index)+1:d.index-s.first+1;
    const marked=d.flags.includes(d.index),state=stats(d,d.section);
    const instruction=q.part==='Written Expression'?'Pilih bagian bergaris bawah yang harus diperbaiki.':
      audio?'Dengarkan pertanyaan dan pilih jawaban terbaik.':q.part==='Structure'?'Lengkapi kalimat berikut.':'Jawab berdasarkan bacaan.';
    const last=number===size;
    return `<section class="exam-work">
      <div class="exam-top"><div><small>TOEFL ITP · ${d.only!=null?'Latihan keterampilan':'Bagian '+(d.section+1)+' dari 3'}</small><h1>${s.name}</h1></div>
        ${learn?'<strong>Mode Belajar</strong>':`<div class="exam-timer" role="timer" aria-label="Sisa waktu bagian ini">${ico('clock-3',20)} <b>${remaining(d)}</b></div>`}</div>
      <div class="exam-meter"><span style="width:${100*(size-state.blank)/size}%"></span></div>
      ${audio?`<div class="exam-live">${ico('audio-lines',23)}<strong>Rekaman · <span id="exam-playing"></span></strong>
        <span class="exam-load" role="status"></span>${globalThis.rungUI?'<button type="button" class="exam-link" data-report-kind="audio">Laporkan audio</button>':''}</div>`:''}
      <div class="exam-layout ${q.passage?'with-reading':''}">
        ${q.passage?passage(q):''}
        <article class="panel exam-question">
          <div class="exam-line"><strong>Soal ${number} dari ${size}</strong>
            ${globalThis.rungUI?'<button type="button" class="exam-link" data-report-kind="question">Laporkan soal</button>':''}
            <button class="exam-flag" data-exam="flag" aria-pressed="${marked}">${ico('flag',16)} Ragu</button>
          </div>
          <p>${audio?'Part '+q.part+' · ':''}${instruction}</p>
          ${learn&&d.section===0?`<audio controls preload="metadata" src="./assets/itp-01.mp3#t=${itpCues[audioStart][0]},${itpCues[d.index][1]}"></audio>`:''}
          <fieldset ${learn&&answered?'disabled':''} aria-label="Soal ${number}" data-question="${q.id}">
            ${audio?'':`<legend lang="en">${prompt(q)}</legend>`}
            ${q.options.map((text,i)=>`<label lang="en"><input type="radio" name="exam-answer" value="${i}" ${d.answers[d.index]===i?'checked':''}>
              <span>${letter(i)}</span>${text}</label>`).join('')}
          </fieldset>
          ${learn&&answered?`<div class="feedback ${q.answer===d.answers[d.index]?'right':'wrong'}" role="status">
            <strong>${q.answer===d.answers[d.index]?'Benar':'Belum tepat'} · ${letter(q.answer)}. ${escapeHTML(q.options[q.answer])}</strong>
            <p>${escapeHTML(q.why)}</p>
            ${q.transcript?`<p lang="en">${escapeHTML(q.transcript.join(' '))}</p>`:''}</div>`:''}
          <div class="exam-line exam-actions">
            <button class="btn soft" data-exam="prev" ${number===1?'disabled':''}>Sebelumnya</button>
            ${last?`<button class="btn primary" data-exam="finish">${d.section===2?'Akhiri ujian':'Tutup bagian'}</button>`:
              audio&&live(d,Date.now())===d.index?'<small>Berikutnya otomatis</small>':
                `<button class="btn primary" data-exam="next">Berikutnya ${ico('chevron-right',16)}</button>`}
          </div>
        </article>
        <aside class="panel exam-map">
          <h2>Navigasi soal</h2><p>${size-state.blank} terjawab · ${state.marked} ragu</p>
          <div class="exam-grid">${grid(d,s)}</div>
          <small>${canSave?'Tersimpan di perangkat ini.':'Penyimpanan perangkat bermasalah.'} ${learn?'Pilihan pertama dicatat.':'Waktu tetap berjalan saat kamu keluar.'}</small>
          ${audio?'':`<button class="btn soft" data-exam="finish">${d.section===2?'Akhiri ujian':'Tutup bagian'}</button>`}
        </aside>
      </div>
    </section>`;
  }

  function result(h){
    const counts=sections.map((s,i)=>({...stats(h,i),i})).filter(({i})=>h.only==null||h.only===i);
    const total=h.subset?.length||(h.only==null?items.length:sections[h.only].count);
    const right=counts.reduce((n,v)=>n+v.right,0);
    const choice=(q,i)=>i===null?'Kosong':letter(i)+'. '+escapeHTML(q.options[i]);
    return `<section class="exam-result">
      <div class="exam-heading"><p>TOEFL ITP · Level 1 · ${h.training==='learn'?'Mode Belajar':'Mode Tes'} · ${date(h.time)}</p><h1>${h.only==null?'Hasil simulasi':'Hasil latihan · '+sections[h.only].name}</h1></div>
      <div class="panel exam-summary">
        <div><strong>${right} / ${total} benar</strong><h2>Akurasi ${Math.round(100*right/total)}%</h2></div>
        <p><b>Estimasi skor ITP belum tersedia.</b> Paket ini belum melalui penyetaraan skor. Akurasi simulasi dihitung terpisah dari rata-rata latihan.</p>
      </div>
      <div class="exam-scores">${counts.map(({right,wrong,blank,i})=>`<div class="panel">
        <h2>${sections[i].short}</h2><strong>${right}/${h.subset?.length||sections[i].count} benar</strong>
        <p>${wrong} salah · ${blank} kosong${h.timeouts.includes(i)?' · Waktu habis':''}</p></div>`).join('')}
      </div>
      <div class="exam-line"><h2>Pembahasan</h2><a class="exam-link" href="#progres">Lihat progres ${ico('chevron-right',16)}</a></div>
      ${sections.filter((s,i)=>h.only==null||h.only===i).map(s=>`<details class="panel exam-review" open>
        <summary>${s.name} ${ico('chevron-down',18)}</summary>
        ${!data().draft&&missed(h,s).length?`<button class="btn soft" data-exam="missed" data-section="${sections.indexOf(s)}">Ulangi yang salah atau kosong · ${missed(h,s).length}</button>`:''}
        ${items.slice(s.first,s.first+s.count).map((q,n)=>{
          const index=s.first+n,value=h.answers[index],good=value===q.answer;
          if(h.subset&&!h.subset.includes(index))return '';
          return `<details class="exam-explain" ${good?'':'open'}>
            <summary><b>Soal ${n+1}</b>${h.flags.includes(index)?ico('flag',16):''}
              <span class="${good?'right':''}">${good?'Benar':value===null?'Kosong':'Salah'}</span> ${ico('chevron-down',16)}</summary>
            ${q.passage?passage(q):''}
            ${q.transcript?`<div class="exam-script" lang="en">${q.transcript.map(line=>`<p>${line}</p>`).join('')}</div>`:''}
            <p lang="en"><strong>${prompt(q)}</strong></p>
            <p>Jawabanmu · ${choice(q,value)}</p>
            <p>Kunci · <strong>${choice(q,q.answer)}</strong></p><p>${q.why}</p>
          </details>`;
        }).join('')}
      </details>`).join('')}
      <a class="btn soft" href="#simulasi">Kembali ke petunjuk</a>
    </section>`;
  }
  function page(param){
    const {draft,history:list}=data();
    const h=list.find(entry=>String(entry.started)===param);
    if(h)return result(h);
    if(draft){
      if(draft.training!=='learn'&&draft.section===0&&lastLive!==live(draft,Date.now()))draft.index=live(draft,Date.now());
      return work(draft);
    }
    const i=selected(),s=sections[i];
    if(!s)return intro();
    return `<section class="panel exam-heading">
      <a class="exam-link" href="#bank/skill/itp">Bank Soal</a>
      <p>Latihan TOEFL ITP · Level 1</p><h1>${s.name}</h1>
      <p>${s.count} soal dari simulasi ITP 01 · Hanya bagian ini yang dinilai.</p>
      <div class="practice-choice">
        <label><input type="radio" name="itp-mode" value="test" checked>Mode Tes · ${s.minutes} menit</label>
        <label><input type="radio" name="itp-mode" value="learn">Mode Belajar · Tanpa timer</label>
      </div>
      <p>Di Mode Belajar, pilihan pertama langsung dibahas. Di Mode Tes, pembahasan muncul setelah selesai.</p>
      ${i===0?'<p>Di Mode Tes, rekaman diputar sekali. Pastikan suara perangkat aktif.</p><p class="exam-load" role="status"></p>':''}
      <button class="btn primary" data-exam="begin" ${i===0?'disabled':''}>Mulai latihan</button></section>`;
  }
  function confirmEnd(d){
    const s=sections[d.section],{blank,marked}=stats(d,d.section),last=d.only!=null||d.section===2;
    modal.innerHTML=`<div class="exam-dialog"><h2 id="modal-title">${last?'Akhiri ujian?':'Tutup bagian '+s.short+'?'}</h2>
      <p>${blank} soal kosong · ${marked} ditandai ragu</p>
      <p>${last?'Jawaban akan dinilai dan pembahasan akan dibuka.':'Timer bagian berikutnya langsung dimulai.'} Kamu tidak bisa kembali ke bagian ini.</p>
      <button class="btn soft" data-action="close">Periksa lagi</button>
      <button class="btn primary" data-exam="confirm">${last?'Ya, akhiri ujian':'Ya, lanjutkan'}</button></div>`;
    modal.showModal();
  }
  function missed(h,s){
    return (h.subset||Array.from({length:s.count},(_,i)=>s.first+i)).filter(i=>h.answers[i]!==items[i].answer);
  }
  function handle(button){
    const action=button.dataset.exam;
    if(advance())return render();
    const d=data().draft;
    if(action==='missed'&&!d){
      const past=data().history.find(h=>String(h.started)===route()[1]),only=Number(button.dataset.section);
      if(!past||!sections[only]||(past.only!=null&&past.only!==only))return;
      const subset=missed(past,sections[only]);
      if(!subset.length)return;
      data().draft={...itpExam.begin(Date.now(),only),training:'learn',subset,index:subset[0],end:null};
      save();
      location.hash='simulasi';
      return;
    }
    if(action==='retry'){
      itpPlayer.retry(d);
      return;
    }
    if(action==='begin'&&!d&&(selected()>0||itpPlayer.status()==='ready')){
      const draft=itpExam.begin(Date.now(),selected()<0?undefined:selected());
      draft.training=draft.only!=null&&document.querySelector('[name=itp-mode]:checked')?.value==='learn'?'learn':'test';
      if(draft.training==='learn')draft.end=null;
      db.itpExam={...data(),draft};
      save();
      history.replaceState(null,'','#simulasi');
      return render();
    }
    if(!d)return;
    if(action==='finish')return confirmEnd(d);
    if(action==='confirm'){
      advance(true);
      return render();
    }
    if(action==='flag'){
      d.flags=d.flags.includes(d.index)?d.flags.filter(i=>i!==d.index):d.flags.concat(d.index);
      save();
      const pressed=d.flags.includes(d.index);
      button.setAttribute('aria-pressed',String(pressed));
      return updateMap(d);
    }
    const delta=action==='next'?1:-1;
    const target=action==='jump'?Number(button.dataset.index):d.subset?d.subset[d.subset.indexOf(d.index)+delta]:d.index+delta;
    if(!itpExam.canVisit(d,target,Date.now()))return;
    visit(d,target);
  }
  function visit(d,target){
    const story=$('.exam-story'),pos=story?.scrollTop;
    const keepStory=story&&items[d.index].passage===items[target].passage;
    d.index=target;
    save();
    render();
    if(keepStory)$('.exam-story').scrollTop=pos;
    if(story&&innerWidth<901&&keepStory)$('.exam-question').scrollIntoView({block:'start'});
  }
  function updateMap(d){
    const s=sections[d.section],state=stats(d,d.section);
    $('.exam-grid').innerHTML=grid(d,s);
    $('.exam-map p').textContent=`${s.count-state.blank} terjawab · ${state.marked} ragu`;
    $('.exam-meter span').style.width=100*(s.count-state.blank)/s.count+'%';
  }
  function choose(input){
    if(advance())return render();
    const d=data().draft;
    if(!d||items[d.index].id!==input.closest('fieldset').dataset.question)return;
    if(itpExam.respond(d,d.index,Number(input.value),Date.now())){
      save();
      if(d.training==='learn')return render(true);
      updateMap(d);
    }
  }
  let timer,lastLive;
  function audioStatus(d){
    const target=$('.exam-load');
    if(!target)return;
    const status=itpPlayer.status();
    if(d&&status==='ready'){
      const index=live(d,Date.now()),elapsed=itpExam.elapsed(d,Date.now());
      const next=itpCues[index+1]?.[0]??sections[0].minutes*60;
      const label=elapsed>=itpCues[index][1]?'Jeda jawab · '+clock((next-elapsed)*1000):'Sekali putar';
      target.dataset.status=status;
      if(target.textContent!==label)target.textContent=label;
      return;
    }
    if(target.dataset.status===status)return;
    target.dataset.status=status;
    const start=$('[data-exam=begin]');
    if(start)start.disabled=status!=='ready';
    target.innerHTML=status==='ready'?(d?'Sekali putar':'Rekaman siap.'):
      status==='loading'?'Memuat rekaman…':
      `${status==='blocked'?'Izinkan audio.':'Audio tidak termuat.'} <button class="exam-link" data-exam="retry">${d?'Lanjutkan audio':'Coba lagi'}</button>${d?' Waktu terus berjalan.':''}`;
  }
  function tick(){
    if(advance())return render();
    const d=data().draft;
    if(!d){
      audioStatus(null);
      if(itpPlayer.status()==='ready')clearInterval(timer);
      return;
    }
    const counter=$('.exam-timer');
    if(!counter)return;
    counter.querySelector('b').textContent=remaining(d);
    counter.classList.toggle('urgent',d.end-Date.now()<=60000);
    if(d.section!==0)return;
    const index=live(d,Date.now());
    if(index!==lastLive){
      lastLive=index;
      if(d.index!==index)return visit(d,index);
    }
    itpPlayer.follow(d);
    $('#exam-playing').textContent='Soal '+(index+1);
    audioStatus(d);
  }
  function mount(page){
    clearInterval(timer);
    const d=page==='simulasi'?data().draft:null;
    if(d?.training==='learn'){itpPlayer.mount(null);return}
    itpPlayer.mount(d);
    if(page!=='simulasi'||$('.exam-result')||(!d&&selected()>0)){lastLive=null;return}
    if(!d)itpPlayer.prepare();
    lastLive=d?.section===0?live(d,Date.now()):null;
    timer=setInterval(tick,250);
    tick();
  }
  return {banner,records,page,mount,handle,choose,advance};
})();
