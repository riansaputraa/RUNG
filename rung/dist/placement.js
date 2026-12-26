// One skill leads to one lesson on the active path. Each pair of IDs is
// a complete version of that skill check. Never reshuffle stored options.
const placement=(()=>{
  const reading=[
    ['closed','The pool is closed for repairs. It will reopen on Monday. Today is Saturday.',
      'What does the notice mean for swimmers today?',
      ['They can swim after lunch.','They need to pay extra.','They must wait until Monday.'],2,
      '“Closed for repairs” berarti tutup untuk perbaikan. “Reopen on Monday” memberi tahu kapan kolam dibuka kembali.'],
    ['free','Admission to the gallery is free. Visitors only pay if they want a printed guide.',
      'What can a visitor do without paying?',
      ['Enter the gallery','Buy a printed guide','Take a guide home for free'],0,
      '“Admission” berarti biaya masuk. Kata “free” berlaku untuk masuk ke galeri, sedangkan panduan cetak berbayar.'],
    ['delay','The train was due at nine. A delay of thirty minutes means it will now arrive at half past nine.',
      'How has the arrival time changed?',
      ['It is earlier.','It is later.','It is unchanged.'],1,
      '“Delay” berarti keterlambatan. Kedatangan bergeser dari pukul sembilan ke setengah sepuluh.'],
    ['sold','All tickets for the morning tour are sold out. There are still places on the afternoon tour.',
      'Which ticket can a visitor still buy?',
      ['A ticket for either tour','A morning ticket only','An afternoon ticket only'],2,
      '“Sold out” berarti habis terjual. Kalimat kedua memberi petunjuk bahwa tur sore masih tersedia.']
  ];
  const texts=new Map(reading.map(([key,context,prompt,options,answer,why])=>{
    const id='placement/v1/'+key;
    return [id,{id,lesson:'context',context,prompt,options,answer,why}];
  }));
  const resolve=id=>texts.get(id)||lessonChecks.resolve(id);
  const skills={
    present:{label:'Grammar',ids:['present-01','present-06','present-04','present-08']},
    'daily-words':{label:'Vocabulary',ids:['daily-words-03','daily-words-08','daily-words-05','daily-words-07']},
    context:{label:'Reading · Makna dalam konteks',ids:[...texts.keys()]},
    phrase:{label:'Grammar · Struktur frasa',ids:['check/v1/phrase/01','check/v1/phrase/02','check/v1/phrase/03','check/v1/phrase/05']},
    affixes:{label:'Vocabulary · Bentuk kata',ids:['affixes-01','affixes-04','affixes-03','affixes-05']},
    'toefl-detail':{label:'Reading · Detail',ids:[
      'v1/lib/catalog/detail/location','v1/cafe/serve/detail/replacement',
      'v1/paper/interview/detail/exception','v1/cafe/clean/detail/correction']},
    'toefl-purpose':{label:'Reading · Tujuan penulis',ids:[
      'check/v1/toefl-purpose/01','check/v1/toefl-purpose/03','check/v1/toefl-purpose/02','check/v1/toefl-purpose/05']},
    sequence:{label:'Reading · Urutan dan sebab',ids:[
      'v1/stage/rehearse/order/before','v1/art/organize/logic/cause',
      'v1/campus/deliver/order/delay','v1/radio/introduce/logic/transfer']},
    truth:{label:'Reading · Bukti dalam teks',ids:[
      'v1/cafe/prepare/proof/absent','v1/port/steer/proof/prior',
      'v1/hotel/confirm/proof/cost','v1/cafe/slice/proof/prior']},
    headings:{label:'Reading · Gagasan utama',ids:['check/v1/headings/01','check/v1/headings/02','check/v1/headings/03','check/v1/headings/04']},
    charts:{label:'Deskripsi tren',ids:['check/v1/charts/01','check/v1/charts/02','check/v1/charts/03','check/v1/charts/04']}
  };
  const tracks={
    general:['present','daily-words','context'],
    itp:['phrase','affixes','context'],
    ibt:['toefl-detail','toefl-purpose','sequence'],
    ielts:['truth','headings','charts']
  };
  const label=lesson=>skills[lesson].label;
  const sample=2;
  function start(track,round){
    const order=tracks[track].flatMap(lesson=>{
      const ids=skills[lesson].ids;
      const first=round*sample%ids.length;
      return ids.slice(first,first+sample);
    });
    return {track,order,answers:[]};
  }
  function evaluate(draft,fallback){
    const {track,order,answers}=draft;
    if(order.length!==answers.length)throw Error('Tes belum selesai.');
    const results=tracks[track].map(lesson=>{
      const row={lesson,right:0,answered:0};
      order.forEach((id,i)=>{
        const q=resolve(id);
        if(q.lesson!==lesson||answers[i]===null)return;
        row.answered++;
        if(q.answer===answers[i])row.right++;
      });
      return row;
    });
    // One answer is too little to rank. Resolve equal counts in the
    // order in which we introduced the skills, keeping the choice stable.
    const complete=results.filter(r=>r.answered===sample);
    const weakest=Math.min(...complete.map(r=>r.right));
    const candidates=complete.filter(r=>r.right===weakest&&r.right<sample);
    const target=candidates[0]?.lesson||fallback;
    const reason=candidates.length>1?'tie':candidates.length?'practice':
      complete.length===results.length?'clear':'limited';
    return {track,order,answers,results,target,reason,time:Date.now()};
  }
  return {tracks,label,sample,resolve,start,evaluate};
})();
