// Original RUNG dialogue. See docs/R07-listening.md for recording and review notes.
const listening=(()=>{
  const id='listening';
  const topic={id,topic:'Listening',title:'Percakapan kampus'};
  const duration=33.626;
  const lines=[
    [0,'Mia',"Hey, Ben. Are we still meeting at the library at three to practice our presentation?"],
    [4.43,'Ben',"Actually, the library's closing early today. I booked a study room in the science building instead."],
    [10.57,'Mia',"Oh, good thinking. My lab ends at three. Could we start half an hour later?"],
    [16.92,'Ben',"Sure. The room's ours until five. It's on the second floor, right across from the elevator."],
    [23.14,'Mia',"Great. I'll bring my laptop. Can you print a copy of the slides for each of us?"],
    [28.17,'Ben',"Of course. I'll stop by the copy shop on my way over. See you at three thirty."]
  ].map(([start,speaker,text])=>({start,speaker,text}));

  const questions=[
    {id:'listen-plans-01',cue:0,prompt:'Why are Mia and Ben meeting?',
      options:['To return a library book','To practice a presentation','To attend a science class','To buy a laptop'],answer:1,
      why:'Mia menyebut tujuan mereka saat menanyakan jadwal. “To practice our presentation” berarti berlatih membawakan presentasi.'},
    {id:'listen-plans-02',cue:1,prompt:'Why did Ben book a different room?',
      options:['The library is closing early.','The library is too noisy.','Their group needs more space.','Mia wants to be near her lab.'],answer:0,
      why:'Ben menjelaskan bahwa perpustakaan tutup lebih awal hari ini. Kata “instead” menandai tempat pengganti di gedung sains.'},
    {id:'listen-plans-03',cue:2,prompt:'What makes the original meeting time difficult for Mia?',
      options:['She needs to reserve a room.','She has to pick up her slides.','She has a class at five.','Her lab ends at three.'],answer:3,
      why:'“My lab ends at three” berarti praktikum Mia baru selesai tepat saat mereka semula berencana bertemu. Ia meminta tambahan waktu setengah jam.'},
    {id:'listen-plans-04',cue:3,prompt:'How can Mia find the new study room?',
      options:['Go behind the copy shop.','Look next to the library entrance.','Look opposite the elevator on the second floor.','Go to the lab on the first floor.'],answer:2,
      why:'“Right across from” berarti tepat di seberang. Ben memberi dua petunjuk, yaitu lantai dua dan posisi ruang di seberang lift.'},
    {id:'listen-plans-05',cue:5,prompt:'What time do they finally agree to meet?',
      options:['At 2:30','At 3:00','At 3:30','At 5:00'],answer:2,
      why:'Saat berpamitan, Ben memastikan waktu pertemuan dengan “See you at three thirty”. Pukul tiga adalah rencana awal dan pukul lima adalah batas pemakaian ruangan.'}
  ].map(q=>({...q,lesson:id}));
  const pack={id,title:'A Change of Plans',level:'Dasar',cat:'vocab',icon:'headphones',
    src:'./assets/a-change-of-plans.mp3',questions};
  const byKey=new Map(questions.map(q=>[q.id,q]));
  const resolve=key=>byKey.get(key);
  const stamp=t=>`${Math.floor(t/60)}:${String(Math.floor(t)%60).padStart(2,'0')}`;
  const endOf=i=>lines[i+1]?.start??duration;

  // The ITP form uses its own single-pass recording and section timer.
  const simulations=new Map([
    ['itp','TOEFL ITP'],['ibt','TOEFL iBT'],['ielts','IELTS']
  ]);
  function policy(kind,track){
    if(kind==='practice')return {enabled:true,rates:[0.75,1,1.25,1.5],transcript:true,replay:true};
    if(kind==='simulation'&&track==='itp')return {enabled:true,rates:[1],transcript:false,replay:false};
    const exam=simulations.get(track);
    return {enabled:false,message:exam?'Audio simulasi '+exam+' belum tersedia.':'Jalur ini tidak memiliki simulasi audio.'};
  }
  const action=()=>study.listening.drafts[id]?'Lanjut':study.listening.history.some(a=>a.pack===id)?'Ulangi':'Mulai';
  function description(){
    const draft=study.listening.drafts[id];
    const last=study.listening.history.find(a=>a.pack===id);
    const status=draft?draft.answers.length+'/'+questions.length+' terjawab':last?'Akurasi '+last.score+'%':questions.length+' soal';
    return `Percakapan kampus · ${Math.round(duration)} detik · ${status}`;
  }
  function banner(){
    return `<section class="listen-banner">
      <span>${ico(pack.icon,28)}</span>
      <div><h2>Latihan listening</h2><p>${description()}</p></div>
      <a class="btn" href="#latihan/${id}">${action()} listening ${ico('chevron-right',17)}</a>
    </section>`;
  }
  function search(query){
    if(!matches('Listening audio percakapan kampus '+pack.title,query))return '';
    return `<a class="hit" href="#latihan/${id}">${tile(pack)}<div class="grow"><strong>${pack.title}</strong><p>Latihan listening</p></div>${ico('chevron-right')}</a>`;
  }

  // Relative signal levels sampled from the dialogue, used as the seek bar.
  const levels=[6,89,69,74,71,74,55,51,47,39,41,7,69,48,43,89,59,59,50,30,53,77,79,59,53,51,48,5,73,43,59,68,20,46,73,76,82,43,24,58,68,64,56,34,23,69,5,68,82,45,49,12,77,67,51,40,68,74,58,36,7,54,5,68,67,31,20,62,78,54,68,58,55,8,63,72,5,79,72,56,47,51,19,22,76,65,38,5];
  function player(attempt){
    const locked=attempt.training==='test'&&!attempt.time;
    const rules=policy(attempt.kind??'practice',currentTrack().id);
    if(!rules.enabled)return `<p>${rules.message}</p>`;
    const track=globalThis.rungUI?.audio?.().pack(attempt.pack);
    const script=track?.lines||lines,length=track?.duration||duration;
    const segment=(track?.dictation||track?.segmented)&&!attempt.time?track.questions.find(q=>q.id===attempt.order[attempt.index]).cue:null;
    const title=track&&track.id!==id?track.topic:'Mia & Ben';
    return `<section class="panel listen-player" aria-label="Pemutar audio" data-pack="${track?.id||id}"
        data-view="${attempt.time?'review':attempt.library?'library':'exercise'}" ${locked?'data-locked':''}
        ${segment===null?'':'data-segment="'+segment+'"'}>
      <audio preload="auto"></audio>
      <div class="listen-top">${ico(pack.icon,21)}<h2>${escapeHTML(title)}</h2><span>${segment!==null?'Bagian '+(segment+1):track?.kind||'Percakapan kampus'}</span></div>
      <div class="listen-controls">
        <button type="button" class="listen-toggle" aria-label="${track?.pronunciation?'Putar cuplikan':'Putar percakapan'}" disabled>${ico('play',23)}</button>
        <div class="listen-wave">
          <svg viewBox="0 0 ${levels.length*5} 100" preserveAspectRatio="none" aria-hidden="true">
            <defs><mask id="dialogue-wave">${levels.map((h,i)=>`<rect x="${i*5}" y="${(100-h)/2}" width="3" height="${h}" rx="1.5" fill="white"/>`).join('')}</mask></defs>
            <g mask="url(#dialogue-wave)"><rect width="100%" height="100%" fill="#b9aceb"/><rect class="listened" height="100%"/></g>
          </svg>
          ${locked?'':`<input type="range" min="0" max="${length}" step="0.01" value="0" aria-label="Posisi audio" disabled>`}
        </div>
      </div>
      <div class="listen-tools">
        ${globalThis.rungUI?'<button type="button" class="plain" data-report-kind="audio">Laporkan audio</button>':''}
        <span class="listen-clock">0:00 / ${stamp(Math.round(length))}</span>
        ${rules.replay&&!locked?`<button type="button" class="listen-replay" disabled>${ico('rotate-ccw',16)} Dari awal</button>`:''}
        ${locked?'<small>Sekali putar · 1×</small>':`<select aria-label="Kecepatan audio">${rules.rates.map(rate=>`<option value="${rate}" ${rate===1?'selected':''}>${String(rate).replace('.',',')}×</option>`).join('')}</select>`}
      </div>
      <div class="listen-notice" role="status"><span>Memuat audio…</span> <button type="button" hidden>Coba lagi</button></div>
      ${rules.transcript&&!locked&&segment===null?`<details class="listen-script" ${attempt.library?'open':''}>
        <summary>${ico('text-quote',18)} Transkrip ${track?.kind==='Monolog'?'monolog':'percakapan'} ${ico('chevron-down',17)}</summary>
        ${script.map(({start,speaker,text},i)=>`<button type="button" data-cue="${i}" disabled>
          <b>${ico('play',13)} ${stamp(start)}</b><span lang="en"><strong>${speaker}</strong>${escapeHTML(text)}</span>
        </button>`).join('')}
      </details>`:''}
    </section>`;
  }
  function evidence(q,packId,review=false){
    const track=globalThis.rungUI?.audio?.().pack(packId);
    const audio=track?.clips?.[q.cue];
    if(audio)return `<p class="listen-quote"><span lang="en">“${escapeHTML(audio.text)}”</span>
      ${audio.ipa?escapeHTML(audio.ipa)+' · ':''}Inggris ${audio.accent==='uk'?'Britania':'Amerika'}</p>
      ${review?`<audio class="pronunciation-evidence" controls preload="none" src="${audio.src}" aria-label="Putar bukti soal ${q.cue+1}"></audio>`:''}
      <a href="#belajar/pelafalan/${audio.lesson}">Latih bunyi ini di Belajar</a>`;
    const line=(track?.lines||lines)[q.cue];
    return `${q.expected?'':`<p class="listen-quote" lang="en">“${escapeHTML(line.text)}”</p>`}
      <button type="button" class="listen-evidence" data-cue="${q.cue}">${ico('circle-play',19)} Dengarkan bukti · ${stamp(line.start)}</button>`;
  }
  return {id,topic,pack,lines,duration,endOf,resolve,stamp,policy,action,description,banner,search,player,evidence};
})();
