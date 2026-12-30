const placementView=(()=>{
  const state=()=>study.placement[currentTrack().id];
  const latest=()=>state()?.history[0];
  const lessonFor=id=>lessons.find(l=>l.id===id);
  const label=placement.label;
  const action=(key,text,style='soft')=>`<button type="button" class="btn ${style}" data-placement="${key}">${text}</button>`;
  const total=()=>placement.tracks[currentTrack().id].length*placement.sample;
  const name=()=>currentTrack().name;
  const formatDate=time=>new Date(time).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
  function banner(home=false){
    const draft=state()?.draft, result=latest();
    if(home&&!draft&&(result||state()?.skipped))return '';
    const title=draft?'Lanjutkan tes awal':result?'Hasil tes awal':'Bingung mulai dari mana?';
    const text=draft?`${draft.answers.length} dari ${draft.order.length} soal selesai · ${name()}`:
      result?`${name()} · Mulai dari ${lessonFor(result.target).title}`:
      `Dapatkan saran materi untuk jalur ${name()}. ${total()} soal · ± 4 menit`;
    return `<section class="panel placement-banner">
      <span class="placement-symbol">${ico('clipboard-list',25)}</span>
      <div><h2>${title}</h2><p>${text}</p></div>
      <div class="placement-actions">
        ${home&&!draft?action('skip','Lewati','quiet'):''}
        <a class="btn soft" href="#tes-awal${draft?'/soal':''}">${draft?'Lanjut tes':result?'Lihat hasil':'Tes awal'} ${ico('chevron-right',16)}</a>
      </div></section>`;
  }
  function mapLink(){
    const text=state()?.draft?'Lanjut tes awal':latest()?'Lihat hasil tes awal':'Ikuti tes awal';
    return `<a href="#tes-awal${state()?.draft?'/soal':''}" class="placement-map-link">${ico('clipboard-list',18)} ${text} ${ico('chevron-right',16)}</a>`;
  }
  const head=title=>`<div class="placement-head"><span>${ico('clipboard-list',18)} Tes awal · ${name()}</span><h1>${title}</h1></div>`;
  function intro(){
    const draft=state()?.draft;
    return `${head('Temukan titik awal belajarmu')}
      <section class="panel placement-card">
        <h2>${total()} soal · Sekitar 4 menit</h2>
        <p>Jawab sebisamu tanpa batas waktu. Hasilnya memberi satu saran materi di Belajar.</p>
        <ul class="placement-skills">${placement.tracks[currentTrack().id].map((id,i)=>`<li>
          <b>${i+1}</b><strong>${label(id)}</strong><small>${placement.sample} soal</small></li>`).join('')}</ul>
        <p>Soal yang dilewati tidak dihitung salah. Tes ini tidak mengubah penguasaan materi atau rata-rata latihan.</p>
        <div class="placement-actions">
          ${draft?resume(draft):action('start','Mulai tes '+ico('chevron-right',17),'primary')}
          ${draft?'<a class="btn soft" href="#bank/drill">Kembali ke Bank Soal</a>':action('skip','Lewati tes')}
        </div>
      </section>`;
  }
  function resume(draft){
    return `<a class="btn primary" href="#tes-awal/soal">Lanjut tes · ${draft.answers.length}/${draft.order.length}</a>`;
  }
  function question(draft){
    const i=draft.answers.length, size=draft.order.length;
    const q=placement.resolve(draft.order[i]);
    const chosen=draft.choice;
    return `<div class="session">
      <div class="session-title"><div><span class="purple">Tes awal · ${name()}</span><h1>${label(q.lesson)}</h1></div>
        <a class="btn soft" href="#beranda">Simpan & keluar</a></div>
      <div class="meter"><span style="width:${i*100/size}%"></span></div>
      <article class="panel question">
        <div class="section-head"><strong>Soal ${i+1} dari ${size}</strong>${ico('clipboard-list')}</div>
        ${q.topic==='proof'?'<p class="drill-hint">Pilih True jika sesuai bacaan, False jika bertentangan, atau Not Given jika informasi tidak cukup.</p>':''}
        <form id="placement-answer" data-question="${q.id}">
          <fieldset><legend lang="en">${questionText(q)}</legend>
            ${q.options.map((option,n)=>`<label class="answer"><input type="radio" name="option" value="${n}" required ${chosen===n?'checked':''}>
              <b>${'ABCD'[n]}</b><span lang="en">${escapeHTML(option)}</span></label>`).join('')}
          </fieldset>
          <div class="placement-actions">
            ${action('pass','Lewati soal','quiet')}
            <button class="btn primary" type="submit" ${chosen===undefined?'disabled':''}>${i+1===size?'Lihat hasil':'Berikutnya'} ${ico('chevron-right',16)}</button>
          </div>
        </form>
      </article></div>`;
  }
  function reason(result){
    if(result.reason==='clear')return 'Semua jawaban benar. Buka Bank Soal untuk mencoba latihan yang lebih lengkap.';
    if(result.reason==='limited')return 'Jawaban belum cukup untuk menentukan bagian yang perlu dilatih. Saran ini mengikuti materi yang sudah kamu pelajari.';
    const row=result.results.find(r=>r.lesson===result.target);
    const text=`Di bagian ${label(row.lesson).replace(' · ',' tentang ').toLowerCase()}, ${row.right} dari ${row.answered} jawabanmu benar.`;
    if(result.reason==='tie')return text+' Ada beberapa bagian dengan hasil terendah yang sama. Saran ini mengikuti urutan bagian di tes.';
    return text+' '+lessonFor(row.lesson).summary;
  }
  function breakdown(result){
    return `<ul class="placement-skills">${result.results.map(({lesson,right,answered})=>{
      const limited=answered<placement.sample;
      const status=!answered?'Belum diuji':limited?'Belum cukup jawaban':right<answered?'Perlu latihan':'Keduanya benar';
      return `<li data-skill="${lesson}" class="${limited?'limited':right<answered?'practice':'good'}">
        <b>${ico(limited?'circle-help':right<answered?'target':'check',17)}</b>
        <div><strong>${label(lesson)}</strong><small>${status}</small></div>
        <strong>${answered?right+' / '+answered:'—'}</strong>
      </li>`;
    }).join('')}</ul>`;
  }
  function review(result){
    return `<details class="panel placement-card placement-review">
      <summary>Jawaban dan pembahasan ${ico('chevron-down',18)}</summary>
      ${result.order.map((id,i)=>{
        const q=placement.resolve(id), answer=result.answers[i];
        const status=answer===null?'Dilewati':answer===q.answer?'Benar':'Belum tepat';
        return `<article><strong>${i+1}. ${label(q.lesson)} · ${status}</strong>
          <p lang="en">${questionText(q)}</p>
          ${answer!==null&&answer!==q.answer?`<p>Jawabanmu <b lang="en">${escapeHTML(q.options[answer])}</b></p>`:''}
          <p>Jawaban benar <b lang="en">${escapeHTML(q.options[q.answer])}</b></p>
          <p>${escapeHTML(q.why)}</p></article>`;
      }).join('')}
    </details>`;
  }
  function results(result){
    const {draft,history}=state();
    const l=lessonFor(result.target);
    const unit=globalThis.rungUI&&curriculum.get(l.id);
    const index=unit?unit.index+1:trackLessons().indexOf(l)+1;
    return `${head('Hasil tes awal')}
      <section class="panel placement-card placement-target" data-target="${l.id}">
        <span>${ico('target',18)} Saran awal · Langkah ${index}</span>
        <h2>${l.title}</h2><p>${reason(result)}</p>
        <div class="placement-actions">
          <a class="btn primary" href="#belajar/${l.id}">Buka materi ${ico('chevron-right',17)}</a>
          ${unit?`<a class="btn soft" href="#${curriculum.mapUrl(unit)}">Lihat di peta</a>`:'<a class="btn soft" href="#belajar">Lihat semua materi</a>'}
        </div>
      </section>
      <section class="panel placement-card">
        <h2>Hasil per keterampilan</h2><p>${formatDate(result.time)} · Soal yang dilewati tidak dihitung.</p>
        ${breakdown(result)}
        <p>Dua soal per bagian hanya memberi gambaran awal. Listening, speaking, dan writing belum diuji.</p>
        <div class="placement-actions">${draft?resume(draft):action('start',ico('rotate-ccw',16)+' Tes ulang')}</div>
      </section>
      ${review(result)}
      ${history.length>1?`<details class="panel placement-card placement-history"><summary>Tes sebelumnya (${history.length-1}) ${ico('chevron-down',18)}</summary>
        ${history.slice(1).map(test=>`<article><strong>${formatDate(test.time)} · ${lessonFor(test.target).title}</strong>${breakdown(test)}</article>`).join('')}
      </details>`:''}`;
  }
  function page(part){
    const draft=state()?.draft, result=latest();
    const body=part==='soal'&&draft?question(draft):result?results(result):intro();
    return `<div class="narrow placement-page">${body}</div>`;
  }

  function choose(input){
    const draft=state()?.draft;
    if(!draft||draft.order[draft.answers.length]!==input.form.dataset.question)return;
    draft.choice=Number(input.value);
    study.savePractice();
    input.form.querySelector('[type=submit]').disabled=false;
  }
  function advance(form,pass=false){
    const data=state(), draft=data?.draft;
    if(!draft||draft.order[draft.answers.length]!==form.dataset.question)return;
    if(!pass&&draft.choice===undefined)return;
    draft.answers.push(pass?null:draft.choice);
    delete draft.choice;
    if(draft.answers.length===draft.order.length){
      const fallback=study.journey(false).target.lesson.id;
      data.history.unshift(placement.evaluate(draft,fallback));
      delete data.draft;
      study.savePractice();
      location.replace('#tes-awal');
    }else{
      study.savePractice();
      render();
    }
  }
  function handle(button){
    const key=button.dataset.placement;
    if(key==='pass')return advance(button.form,true);
    const track=currentTrack().id;
    const data=study.placement[track]??={history:[]};
    if(key==='start'){
      data.draft??=placement.start(track,data.history.length);
      delete data.skipped;
      study.savePractice();
      if(route()[0]==='tes-awal'&&route()[1]==='soal')render();
      else location.hash='tes-awal/soal';
    }else if(key==='skip'){
      data.skipped=true;
      study.savePractice();
      if(route()[0]==='beranda')render(true);
      else location.hash='bank/drill';
    }
  }
  return {latest,banner,mapLink,page,choose,advance,handle};
})();
