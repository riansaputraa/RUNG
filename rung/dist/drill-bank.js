// Original RUNG exercises. A task has a permanent code, a lesson and an
// answer rule. The text, correct answer and explanation share the same facts.
const drillBank = (() => {
  const levels = ['Sangat mudah','Mudah','Menengah','Sulit','Sangat sulit'];
  const topics = {
    forms:'Kelas dan bentuk kata', agreement:'Subjek dan kata kerja', tense:'Tenses',
    voice:'Kalimat pasif', vocab:'Kosakata dalam konteks', detail:'Reading · Detail',
    order:'Reading · Urutan', proof:'Reading · True, False, Not Given',
    infer:'Reading · Kesimpulan', logic:'Reading · Syarat dan alasan'
  };
  const irregular = {
    write:['wrote','written'], lead:['led','led'], sweep:['swept','swept'],
    read:['read','read'], cut:['cut','cut'], teach:['taught','taught'],
    draw:['drew','drawn'], choose:['chose','chosen'], hang:['hung','hung'], sell:['sold','sold']
  };
  function forms(verb) {
    const y = /[^aeiou]y$/.test(verb);
    const third = y ? verb.slice(0,-1)+'ies' : verb+(/(ch|sh|[sxz])$/.test(verb)?'es':'s');
    const stem = ['scan','fit','wrap','plan','cut','submit'].includes(verb) ? verb+verb.slice(-1) : verb;
    const regular = y ? verb.slice(0,-1)+'ied' : stem.replace(/e$/,'')+'ed';
    const [past,pp] = irregular[verb] || [regular,regular];
    const ing = verb==='tie' ? 'tying' : stem.replace(/e$/,'')+'ing';
    return {third,past,pp,ing};
  }

  function grammar(e, add) {
    const {role,verb:v,object:o} = e;
    const {third:s,past,pp,ing:g} = forms(v);
    const h='the '+role, H='The '+role, O=o[0].toUpperCase()+o.slice(1);
    const noun=o.replace(/^(a|an|the) /,'');
    const task=v+' '+o;
    const ask=(topic,lesson)=>(level,id,prompt,answer,others,why)=>
      add(topic,level,id,lesson,prompt,[answer,...others],why);
    const word=ask('forms','parts'), agree=ask('agreement','present');
    const time=(n,id,lesson,...args)=>ask('tense',lesson)(n,id,...args);
    const passive=ask('voice','passive');
    const families=[
      ['careful','carefully','care','carefulness'],
      ['skillful','skillfully','skill','skills'],
      ['patient','patiently','patience','impatience'],
      ['efficient','efficiently','efficiency','inefficiency'],
      ['confident','confidently','confidence','confide'],
      ['competent','competently','competence','incompetence'],
      ['diligent','diligently','diligence','negligence'],
      ['professional','professionally','profession','professionalism']
    ];
    const [adj,adv,...nouns]=families[e.slot%families.length];
    const [quality,...others]=families[(e.slot+3)%families.length];
    word(1,'noun',`Which phrase names the person performing the action in “${H} can ${task}”?`,H,[v,o,'can'],'Frasa '+H+' menyebut pelaku. Kata can menyatakan kemampuan.');
    word(1,'verb',`“We ${task} carefully.” Which word expresses the action?`,v,['We',noun,'carefully'],`Kata ${v} menyatakan tindakan. Carefully menjelaskan caranya.`);
    word(2,'adverb',`${H} must ${task} ___. Choose the adverb of manner.`,adv,[adj,...nouns],`Kata ${adv} menerangkan cara melakukan tindakan. ${adj} adalah kata sifat.`);
    word(2,'adj',`A very ___ ${role} can ${task} without help.`,quality,others,`Sesudah very dan sebelum kata benda ${role} diperlukan kata sifat, yaitu ${quality}.`);
    word(3,'object',`In “Each week, ${h} will ${task} at work,” what is the direct object?`,o,[h,'Each week','at work'],`Apa yang dikenai tindakan ${v}? Jawabannya ${o}. Each week menyatakan waktu.`);
    word(3,'gerund',`${H} enjoys ___ ${o} without assistance.`,g,[v,s,'to '+v],`Enjoy diikuti gerund. Bentuk -ing dari ${v} adalah ${g}.`);
    word(4,'infinitive',`${H} was the only person ___ ${o} before noon. Use the active infinitive.`,'to '+v,[g,'to be '+pp,s],`Setelah the only person, bentuk to ${v} menjelaskan tindakan aktif pelaku.`);
    word(4,'relative',`${H}, ___ task was to ${task}, requested more time.`,'whose',['who','whom','which'],'Task adalah tugas milik orang yang disebut sebelumnya. Whose menyatakan hubungan kepemilikan.');
    word(5,'parallel',`The duties of ${h} include keeping records, attending meetings and ___ ${o}.`,g,['to '+v,'will '+v,s],`Daftar memakai bentuk sejajar. Pasangkan ${g} dengan keeping dan attending.`);
    word(5,'look-forward',`${H} looks forward to ___ ${o} independently for the first time.`,g,[v,s,'be '+pp],`To dalam look forward to adalah preposisi. Setelahnya gunakan gerund ${g}.`);

    agree(1,'habit',`Every day, ${h} ___ ${o}. Use the simple present.`,s,[v,g,'to '+v],`Subjek ${h} tunggal. Bentuk orang ketiga dari ${v} adalah ${s}.`);
    agree(1,'they',`They usually ___ ${o} together. Choose the simple present.`,v,[s,g,'to '+v],`They berpasangan dengan bentuk dasar ${v}, tanpa tambahan -s.`);
    if(e.slot%2) agree(2,'does',`___ ${h} and a trainee usually ${task} together? Use the simple present.`,'Do',['Does','Are','Has'],`Ada dua pelaku yang dihubungkan and. Awali pertanyaan dengan Do, lalu gunakan ${v}.`);
    else agree(2,'does',`___ ${h} usually ${task} alone? Use the simple present.`,'Does',['Do','Is','Has'],`Pertanyaan simple present dengan subjek tunggal memakai Does, lalu bentuk dasar ${v}.`);
    agree(2,'negative',`${H} does not ___ ${o} on Fridays.`,v,[s,g,'to '+v],`Does sudah menandai subjek dan waktu. Gunakan ${v} sesudah does not.`);
    if(e.slot%2) agree(3,'both',`Only one of the trainees helping ${h} ___ expected to ${task} today. Use the present tense.`,'is',['are','has','being'],'Inti subjeknya one. Meskipun trainees jamak, hanya satu orang yang diharapkan bertugas. Gunakan is.');
    else agree(3,'both',`Both ${h} and the new recruit ___ expected to ${task} today.`,'are',['is','has','being'],'Both … and menggabungkan dua pelaku. Bentuk be untuk subjek jamak adalah are.');
    agree(3,'every',`Everyone who helps ${h} ___ how to ${task}. Use the present simple.`,'knows',['know','knowing','have known'],'Everyone dihitung tunggal meskipun merujuk pada beberapa orang. Pilih knows.');
    if(e.slot%3) agree(4,'aside',`Two trainees, along with ${h}, ___ agreed to ${task}. Use the present perfect.`,'have',['has','are','having'],'Subjeknya two trainees. Frasa along with tidak mengubah subjek jamak sehingga bentuknya have agreed.');
    else agree(4,'aside',`${H}, along with two trainees, ___ agreed to ${task}. Use the present perfect.`,'has',['have','is','having'],`Along with hanya menyisipkan informasi. Kepala subjeknya ${role}, sehingga bentuknya has agreed.`);
    agree(4,'each',`Each of the people assigned to help ${h} ___ required to ${task}. Use the present tense.`,'is',['are','were','have'],'Each adalah inti subjek tunggal. People berada di dalam frasa of dan tidak menentukan bentuk be.');
    agree(5,'clause',`Why ${h} chose to ${task} twice ___ a mystery. Use the simple present.`,'remains',['remain','remaining','have remained'],'Seluruh klausa yang dimulai dengan Why menjadi satu subjek. Bentuk tunggalnya remains.');
    if(e.slot%2) agree(5,'inversion',`Only after the instructions arrive ___ the assistants working with ${h} normally ${task}. Use the simple present.`,'do',['does','are','have'],'Only after memicu inversi. Subjek utama assistants berbentuk jamak sehingga kata bantunya do.');
    else agree(5,'inversion',`Only after the instructions arrive ___ ${h} normally ${task}. Use the simple present.`,'does',['do','is','has'],`Only after di awal memicu inversi dalam klausa utama. Pasangan ${h} dan bentuk dasar ${v} memerlukan does.`);

    time(1,'yesterday','past',`Yesterday, ${h} ___ ${o} before lunch. Choose the simple past.`,past,[s,g,'will '+v],`Yesterday menandai masa lampau. Bentuk lampau ${v} adalah ${past}.`);
    time(1,'tomorrow','future',`Tomorrow, we will ___ ${o} together.`,v,[s,g,'to '+v],`Setelah will gunakan kata kerja dasar ${v}.`);
    time(2,'now','ongoing',`Look! ${H} ___ ${o} right now. Use the present continuous.`,'is '+g,['are '+g,'was '+g,'will '+v],`Subjek tunggal dan right now memerlukan is + ${g}.`);
    time(2,'did','past',`Did ${h} ___ ${o} during the last shift?`,v,[s,g,'to '+v],`Did sudah menyatakan waktu lampau, jadi kata kerja utamanya ${v}.`);
    time(3,'promise','future',`“I promise I ___ ${o} for you tomorrow,” said ${h}.`,'will '+v,['had '+pp,'was '+g,'have '+pp],`Janji untuk besok dapat dinyatakan dengan will ${v}.`);
    time(3,'interrupted','past',`At noon yesterday, ${h} ___ ${o} when the lights went out. Use the past continuous.`,'was '+g,['is '+g,'were '+g,'has '+pp],`Tindakan sedang berlangsung ketika peristiwa lain terjadi. Gunakan was ${g}.`);
    time(4,'already','past',`By the time the supervisor arrived yesterday, ${h} ___ already ___ ${o}.`,'had … '+pp,['has … '+pp,'will … '+v,'is … '+g],`Tindakan selesai lebih awal daripada arrived. Past perfect memakai had + ${pp}.`);
    time(4,'deadline','future',`By this time tomorrow, ${h} ___ ${o}. Choose the future perfect.`,'will have '+pp,['has '+pp,'would '+v,'will be '+g],`Untuk menyatakan sudah selesai pada batas waktu mendatang, gunakan will have ${pp}.`);
    time(5,'counterfactual','past',`If the instructions had arrived earlier, ${h} ___ ${o} before yesterday’s deadline.`,'would have '+pp,['will have '+pp,'would '+v,'has '+pp],`Kondisi yang tidak terjadi di masa lalu memakai if + had + V3 dan would have + ${pp}.`);
    time(5,'reported','future',`“I will ${task} tomorrow,” said ${h}. Report the promise using standard tense backshift: ${H} said they ___ ${o} the next day.`,'would '+v,['will '+v,'had '+pp,'have '+pp],`Saat kala digeser setelah said, will menjadi would. Bentuk utama tetap ${v}.`);

    passive(1,'agent',`“${O} was ${pp} by ${h}.” Who performed the action?`,h,[o,'Nobody','The reader'],`By ${h} menyebut pelaku dalam kalimat pasif.`);
    passive(1,'by',`${O} was ${pp} ___ ${h}. Which word introduces the agent?`,'by',['at','into','during'],'Gunakan by untuk memperkenalkan pelaku dalam kalimat pasif.');
    if(e.slot%2) passive(2,'be',`${O} ___ ${pp} by ${h} every week. Use the simple present passive.`,'is',['are','was','were'],`Subjek ${o} tunggal. Gunakan is diikuti bentuk ketiga ${pp} untuk kebiasaan ini.`);
    else passive(2,'be',`${O} ___ ${pp} by ${h} yesterday. Use the simple past passive.`,'was',['were','is','are'],`${O} diperlakukan sebagai tunggal. Yesterday mengharuskan bentuk lampau was.`);
    passive(2,'participle',`${O} is usually ___ by ${h}.`,pp,[s,g,'to '+v],`Pasif memakai be + past participle. Bentuk ketiga ${v} adalah ${pp}.`);
    passive(3,'modal',`Staff must ${task}. Complete the passive equivalent: ${O} ___ by staff.`,'must be '+pp,['must '+v,'must be '+g,'must have '+pp],`Pertahankan must. Ubah tindakan menjadi bentuk pasif be ${pp}.`);
    passive(3,'future-passive',`The staff will ${task}. Which verb phrase preserves the meaning in “${O} ___ by the staff”?`,'will be '+pp,['will '+v,'was '+pp,'has been '+pp],`Will be ${pp} mempertahankan waktu mendatang dan menempatkan objek sebagai subjek.`);
    passive(4,'being',`${H} is ${g} ${o}. Keep the same tense and meaning: ${O} ___ by ${h}.`,'is being '+pp,['was being '+pp,'has been '+pp,'is '+g],`Bentuk aktif is ${g} sedang berlangsung. Padanan pasifnya is being ${pp}.`);
    passive(4,'perfect-passive',`${H} has just ${pp} ${o}. Complete the passive form: ${O} has just ___ by ${h}.`,'been '+pp,['be '+pp,'being '+pp,'been '+g],`Has just been ${pp} menjaga makna present perfect dalam bentuk pasif.`);
    passive(5,'reduced',`${O} ___ by ${h} yesterday is mentioned in the report. Reduce “that was ${pp}”.`,pp,[s,g,'was '+pp],`Hilangkan that was dari klausa relatif pasif. Sisakan ${pp} sebagai penjelas kata benda.`);
    passive(5,'past-modal',`${H} should have ${pp} ${o} earlier. Preserve the time and criticism: ${O} ___ earlier.`,'should have been '+pp,['should be '+pp,'will have been '+pp,'should have '+pp],`Kritik atas masa lalu memakai should have. Tambahkan been ${pp} untuk bentuk pasif.`);
  }

  function vocabulary(group, cardGroup, add) {
    const [a,b,c,d]=group;
    const [word,,meaning,sentence,translation]=cardGroup[0];
    const task=e=>e.verb+' '+e.object;
    const action=e=>e.meaning+' '+e.what;
    function ask(n,id,prompt,options,why,lesson='daily-words'){
      add('vocab',n,id,lesson,prompt,options,why);
    }
    const pick=field=>group.slice(0,4).map(e=>e[field]);
    const cards=i=>cardGroup.slice(0,4).map(card=>card[i]);
    ask(1,'job',`Dalam frasa “the ${a.role}”, pekerjaan apa yang dimaksud?`,pick('who'),`${a.role} berarti ${a.who}. Contoh tugasnya adalah ${task(a)}.`);
    ask(1,'thing',`Pilih arti “${a.object}” dalam frasa “${task(a)}”.`,pick('what'),`Dalam konteks ini, ${a.object} berarti ${a.what}.`);
    ask(2,'action',`“The ${a.role} will ${task(a)}.” Apa arti kata kerja “${a.verb}” di sini?`,pick('meaning'),`${a.verb} di sini berarti ${a.meaning}. Frasa lengkapnya berarti ${action(a)}.`);
    ask(2,'word',`Kata atau ungkapan mana yang berarti “${meaning}”?`,cards(0),`${word} berarti ${meaning}. Contoh pemakaian: ${sentence}`,'context');
    ask(3,'object-en',`Instruksinya adalah “${action(a)}”. Lengkapi padanan Inggrisnya: “${a.verb} ___.”`,pick('object'),`Yang dikenai tindakan adalah ${a.what}, yaitu ${a.object}.`);
    ask(3,'translate',`“${sentence}” Makna mana yang paling tepat untuk “${word}” dalam konteks tersebut?`,cards(2),`${word} berarti ${meaning}. Kalimatnya bermakna “${translation}”`,'context');
    ask(4,'replace',`The ${a.role} must ${task(a)}, not ${task(b)}. Tindakan mana yang harus dilakukan?`,
      [action(a),action(b),a.meaning+' '+b.what,b.meaning+' '+a.what],`Must menandai tugas wajib, sedangkan not mengecualikan tindakan kedua. Pilih ${action(a)}.`,'context');
    ask(4,'example',`Kalimat mana yang sepadan dengan “${translation}”?`,cards(3),`“${word}” mengungkapkan makna “${meaning}”. Padanan lengkapnya adalah “${sentence}”`,'context');
    ask(5,'change',`Alihkan tugas “${action(a)}” dari ${a.who} ke ${b.who}. Which instruction reflects the change?`,
      [`The ${b.role} will ${task(a)}.`,`The ${a.role} will ${task(b)}.`,`The ${a.role} will ${task(a)}.`,`The ${b.role} will ${task(b)}.`],
      `Pelaku baru adalah ${b.role} (${b.who}), sedangkan tugasnya tetap ${task(a)}.`,'context');
    ask(5,'contrast',`“The ${c.role} was asked to ${task(c)} instead of helping the ${a.role} ${task(a)}.” Bagian mana yang digantikan?`,
      [a,b,c,d].map(e=>'Membantu '+e.who+' '+action(e)),`Tindakan setelah instead of ditinggalkan. Helping the ${a.role} berarti membantu ${a.who} untuk ${action(a)}.`,'context');
  }

  function reading(group, place, add) {
    // The first fact is not always the answer. Rotate related events within
    // the same setting and keep the underlying task codes stable.
    const [a,b,c,d]=group;
    const person=e=>'the '+e.role;
    const job=e=>e.verb+' '+e.object;
    const done=e=>person(e)+' '+forms(e.verb).past+' '+e.object;
    const doing=e=>forms(e.verb).ing+' '+e.object;
    const cap=s=>s[0].toUpperCase()+s.slice(1);
    const P=e=>cap(person(e)), D=e=>cap(done(e)), J=e=>cap(job(e));
    function item(topic,lesson) {
      return (n,key,context,prompt,correct,why,choice=P) => {
        const options = [correct, ...group.filter(e=>e!==correct).slice(0,3)].map(choice);
        add(topic,n,key,lesson,prompt,options,why,context);
      };
    }
    const detail=item('detail','toefl-detail'), order=item('order','sequence');
    const infer=item('infer','toefl-purpose'), logic=item('logic','sequence');
    detail(1,'actor',`At ${place}, ${done(b)} while ${done(a)}.`,`Who was responsible for ${doing(a)}?`,a,`Kalimat setelah while menyebut ${done(a)}.`);
    detail(1,'assignment',`Morning duties at ${place}: ${P(a)} will ${job(a)}. ${P(c)} will ${job(c)}.`,`What will ${person(a)} do?`,a,`Kalimat pertama menugaskan ${person(a)} untuk ${job(a)}.`,J);
    detail(2,'location',`${P(a)} worked upstairs to ${job(a)}, and ${person(b)} stayed downstairs. ${P(d)} worked outside. Only the person upstairs had a desk by the window.`,'Who had a desk by the window?',a,`Desk by the window hanya ada di lantai atas, tempat ${person(a)} bekerja.`);
    detail(2,'exception',`Everyone assigned to help ${job(b)} at ${place} except ${person(a)} attended a briefing. ${P(c)} took notes for the absent colleague.`,'Who missed the briefing?',a,`Except mengecualikan ${person(a)} dari peserta pengarahan.`);
    detail(3,'replacement',`${P(b)} was originally listed to ${job(a)}. A revised roster put ${person(a)} in charge of that task, with ${person(c)} as a backup.`,`Who had primary responsibility for ${doing(a)} on the final roster?`,a,`Revised roster menggantikan daftar awal. ${P(c)} hanya cadangan.`);
    detail(3,'correction',`A notice asked staff to ${job(b)} on Friday. The correction reads: “Keep Friday, but replace that activity with a different one: ${job(a)}.”`,'Which instruction remains in effect for Friday?',a,`Yang tetap adalah hari Jumat. Tindakan pengganti tertulis setelah a different one.`,J);
    detail(4,'attribution',`${P(c)} shared a proposal written by ${person(a)} to ${job(d)} earlier. ${P(b)} endorsed it but requested a trial period.`,'Whose idea was it to change the timing?',a,`Written by menunjukkan penulis usulan. Orang yang menyebarkan dan mendukung usulan memiliki peran lain.`);
    detail(4,'scope',`The grant covered the cost of ${doing(b)} and ${doing(c)} in full. It paid only half the cost of ${doing(a)}. No funds went toward ${doing(d)}.`,'For which activity did the grant provide partial funding?',a,`Only half berarti sebagian biaya. In full berarti seluruh biaya.`,doing);
    detail(5,'audit',`${P(a)} signed a report on ${doing(c)} that ${person(b)} had drafted. Asked who had checked it, ${person(d)} named ${person(c)}. The person who signed it accepted final responsibility.`,'Who accepted final responsibility, according to the report procedure?',a,`Tanggung jawab akhir mengikuti tanda tangan. ${P(a)} menandatangani, sedangkan penyusun dan pemeriksa berbeda.`);
    detail(5,'reversal',`At ${place}, the plan to ${job(a)} was initially rejected and later reinstated. The plan to ${job(c)} was approved and then withdrawn. The other proposals remained under review.`,'Which proposal had been rejected but was active again at the end?',a,`Reinstated berarti diberlakukan kembali. Kata itu merujuk pada rencana untuk ${job(a)}.`,J);

    order(1,'first',`First, ${done(a)}. Next, ${done(c)}. Finally, ${done(b)}.`,'Who acted first?',a,`First menandai kegiatan pertama, yaitu ${doing(a)}.`);
    order(1,'last',`The log for a session on ${doing(a)} lists three people in order of arrival: ${person(c)}, ${person(b)} and ${person(a)}.`,'Who arrived last?',a,`Daftar mengikuti waktu kedatangan. ${P(a)} disebut terakhir.`);
    order(2,'before',`Before ${done(b)}, ${done(a)}. ${P(c)} started work only after both had finished.`,'Which activity came first?',a,`Before di awal menempatkan tindakan ${person(b)} setelah tindakan ${person(a)}.`,doing);
    order(2,'between',`At a demonstration of ${doing(a)}, ${person(d)} arrived just before ${person(a)}. ${P(c)} arrived just after ${person(a)}.`,`Who arrived between ${person(d)} and ${person(c)}?`,a,`Urutannya adalah ${d.role}, ${a.role}, lalu ${c.role}.`);
    order(3,'flashback',`By the time ${done(c)}, ${person(a)} had already finished. ${P(b)} finished after ${person(c)}.`,'Which of the three finished earliest?',a,`Had already finished menunjukkan ${person(a)} sudah selesai sebelum ${person(c)}.`);
    order(3,'delay',`The staff planned to ${job(a)} in the morning and ${job(b)} in the afternoon. Rain delayed the morning task until the following day. The afternoon plan stayed unchanged.`,'Which task was postponed?',a,`Yang ditunda adalah kegiatan pagi, yaitu ${doing(a)}.`,doing);
    order(4,'reverse-log',`A log lists completed tasks from newest to oldest: ${doing(b)}, ${doing(d)}, ${doing(a)}, ${doing(c)}.`,'Which task was completed second in chronological order?',a,`Balik daftar sehingga kegiatan tertua berada di awal. Setelah ${doing(c)} muncul ${doing(a)}.`,doing);
    order(4,'reschedule',`At a discussion about how to ${job(a)}, the initial speaking order was ${person(c)}, ${person(a)}, ${person(b)}, then ${person(d)}. The first two speakers swapped positions. Later the last speaker withdrew.`,'Who opened the revised session?',a,`Dua pembicara pertama bertukar tempat. Mundurnya pembicara terakhir tidak mengubah giliran pertama.`);
    order(5,'chain',`${P(d)} finished ${doing(d)} before ${person(b)} but after ${person(a)}. ${P(c)} finished before ${person(a)}. Nobody tied.`,'Who finished second among the four people?',a,`Gabungkan kedua informasi. Urutannya adalah ${c.role}, ${a.role}, ${d.role}, ${b.role}.`);
    order(5,'window',`${P(c)} opened a meeting about ${doing(a)}. ${P(a)} spoke after ${person(b)} but before ${person(d)}. ${P(b)} spoke immediately after the opening speaker. Each of the four spoke once.`,'Who spoke immediately before the final speaker?',a,`Dua giliran pertama milik ${c.role} dan ${b.role}. ${P(a)} harus mendahului ${person(d)}, sehingga berada di urutan ketiga.`);

    // Each passage has three distinct claims with evidence or a precise gap.
    function tf(n,key,context,yes,no,unknown){
      const claims=[yes,no,unknown];
      const choice=(a.slot+key.length)%3;
      const [claim,why]=claims[choice];
      const values=['True','False','Not Given'];
      const value=values[choice];
      add('proof',n,key,'truth',claim,[value,...values.filter(t=>t!==value)],why,context);
    }
    tf(1,'match',`At ${place}, ${done(a)} before lunch.`,
      [`${P(a)} finished the task before lunch.`,'Before lunch disebut langsung dalam teks.'],
      [`${P(a)} finished the task after lunch.`,'Before lunch bertentangan dengan after lunch.'],
      [`${P(a)} had help with the task.`,'Teks menyebut waktu pengerjaan tanpa menjelaskan apakah ada yang membantu.']);
    tf(1,'absent',`${P(a)} missed the entire meeting about ${doing(a)}. ${P(b)} attended in person.`,
      [`${P(b)} came to the meeting.`,'Attended in person berarti hadir secara langsung.'],
      [`${P(a)} attended the meeting in person.`,'Missed the entire meeting berarti tidak hadir selama rapat.'],
      [`${P(b)} chaired the meeting.`,'Kehadiran seseorang tidak memberi tahu siapa yang memimpin rapat.']);
    tf(2,'cost',`${P(a)} agreed in writing to ${job(a)} next week.`,
      ['The agreement was recorded in writing.','In writing berarti kesepakatan itu tertulis.'],
      ['The agreement was purely verbal.','Purely verbal berarti hanya lisan, bertentangan dengan in writing.'],
      [`${P(a)} will receive extra pay for this task.`,'Persetujuan tertulis tidak menjelaskan bayaran tambahan.']);
    tf(2,'neither',`Neither ${person(a)} nor ${person(b)} worked on Sunday. ${P(c)} was on duty and had to ${job(c)}.`,
      [`${P(c)} was assigned work on Sunday.`,'On duty menunjukkan sedang bertugas pada hari Minggu.'],
      [`${P(a)} worked on Sunday.`,'Neither … nor meniadakan kedua pelaku yang disebut.'],
      [`${P(b)} worked on Saturday.`,'Jadwal hari Sabtu tidak disebutkan.']);
    tf(3,'prior',`This year ${person(a)} started working at ${place} and learned how to ${job(a)}. ${P(b)} joined the same month.`,
      ['The two employees joined in the same month.','The same month menandai bulan mulai kerja yang sama.'],
      [`${P(b)} joined a year earlier than ${person(a)}.`,'Selisih satu tahun bertentangan dengan the same month dalam tahun yang sama.'],
      [`${P(a)} had never held a job before.`,'Waktu mulai di tempat itu tidak mengungkap seluruh riwayat kerja.']);
    tf(3,'exception-rule',`Everyone at ${place} except ${person(a)} had to attend a workshop on ${doing(a)}. Those exempt were welcome to attend voluntarily.`,
      [`Training was optional for ${person(a)}.`,'Except mengecualikan orang itu dari kewajiban. Peserta yang dikecualikan boleh hadir.'],
      ['Attendance was compulsory for every worker.','Except menunjukkan ada pengecualian terhadap kewajiban hadir.'],
      [`${P(a)} attended voluntarily.`,'Izin untuk ikut tidak membuktikan kehadiran.']);
    tf(4,'necessary',`The only way to enter a demonstration of ${doing(a)} was to show a pass. ${P(a)} entered the demonstration.`,
      [`${P(a)} showed a pass.`,'The only way menandai syarat wajib. Karena orang itu masuk, syaratnya pasti dipenuhi.'],
      [`${P(a)} entered without showing a pass.`,'Tidak ada cara masuk lain selain menunjukkan kartu.'],
      [`${P(a)} bought the pass online.`,'Aturan masuk tidak menjelaskan cara memperoleh kartu.']);
    tf(4,'enough',`To receive funding for ${doing(a)}, ${person(a)} must submit a proposal. The proposal has been submitted. The committee meets tomorrow.`,
      [`${P(a)} fulfilled the proposal requirement.`,'Has been submitted menunjukkan persyaratan pengajuan terpenuhi.'],
      ['Applicants can receive funding without submitting a proposal.','Must submit menetapkan proposal sebagai syarat wajib untuk permohonan dana.'],
      [`Funding for ${person(a)} is guaranteed.`,'Pengajuan adalah syarat awal. Hasil peninjauan atau jaminan pendanaan tidak disebutkan.']);
    tf(5,'qualifier',`${P(a)} tested a new method of ${doing(a)}. Some, but not all, trials took less time. No other outcomes were measured.`,
      ['At least one trial failed to show a time saving.','Not all berarti setidaknya ada satu percobaan yang tidak lebih cepat.'],
      ['Every trial was faster with the new method.','Some, but not all secara langsung bertentangan dengan every.'],
      ['Most trials were faster with the new method.','Some tidak menunjukkan apakah jumlahnya melebihi separuh.']);
    tf(5,'causality',`Productivity rose after ${person(a)} introduced new equipment for ${doing(a)}. The same week, two new workers joined. The report did not isolate either factor.`,
      ['Staffing and equipment both changed in the same week.','The same week menghubungkan penambahan pekerja dengan masuknya peralatan.'],
      ['The report measured the separate contribution of each change.','Did not isolate berarti pengaruh masing-masing perubahan tidak diukur secara terpisah.'],
      ['The new equipment caused the entire increase.','Teks tidak menentukan besarnya pengaruh masing-masing perubahan terhadap produktivitas.']);

    infer(1,'request',`A note for ${person(a)} reads, “Please ${job(a)} today. Thank you!”`,'What does the note ask the reader to do?',a,'Please menandai permintaan, dan kegiatan yang diminta mengikuti kata itu.',J);
    infer(1,'missing',`Four people were invited to help ${job(a)} at ${place}. ${P(b)}, ${person(c)} and ${person(d)} accepted. ${P(a)} declined.`,'Who turned down the invitation?',a,'Declined dan turned down sama-sama berarti menolak.');
    infer(2,'return',`${P(a)} left a notebook at ${place} after ${doing(a)}. ${P(d)} found it, and ${person(b)} returned it to its owner.`,'Who received the notebook back?',a,`Its owner merujuk pada ${person(a)}, orang yang meninggalkan buku itu.`);
    infer(2,'pronoun',`${P(c)} called ${person(a)}. The latter agreed to ${job(a)} later that day.`,'Who agreed to do the work?',a,`The latter merujuk pada pihak kedua dari dua pihak yang disebut, yaitu ${person(a)}.`);
    infer(3,'evidence',`The report says that ${person(b)} was away when the team needed to ${job(b)}. To back this up, ${person(a)} attached a signed leave request. ${P(d)} filed the report.`,'Who supplied supporting evidence?',a,'To back this up berarti mendukung sebuah pernyataan dengan bukti. Cari pelaku yang melampirkan surat.');
    infer(3,'purpose',`A poster at ${place} says, “Could you help us ${job(a)}? Sign up today.” Next to it is a photograph of ${person(b)} at work.`,'Which task is the poster recruiting people for?',a,`Sign up adalah ajakan mendaftar. Tugasnya tertulis setelah help us, yaitu ${job(a)}.`,J);
    infer(4,'bias',`${P(a)} owns shares in a supplier competing for a contract to ${job(a)} at ${place}. ${P(b)} chairs the selection meeting. ${P(d)} takes notes.`,'Whose stated financial interest might affect their judgment?',a,'Owns shares menunjukkan kepemilikan saham yang nilainya bisa terpengaruh oleh keputusan.');
    infer(4,'hedge',`${P(d)} predicted that a plan to ${job(a)} was certain to succeed. ${P(a)} argued that the plan might work if costs fell. ${P(b)} called it impossible.`,'Who expressed cautious optimism?',a,'Might work menunjukkan kemungkinan berhasil, sedangkan if costs fell membatasi optimisme itu.');
    infer(5,'critique',`${P(b)} claimed a new method of ${doing(a)} at ${place} always saved time. ${P(c)} reported one faster trial. ${P(a)} documented a slower trial under the same conditions.`,'Whose evidence directly challenges the word “always”?',a,'Satu percobaan yang lebih lambat sudah cukup untuk membantah klaim selalu lebih cepat.');
    infer(5,'sampling',`${P(c)} wanted to survey all workers at ${place} about how to ${job(a)} safely. ${P(a)} suggested interviewing only award winners. ${P(b)} proposed drawing names at random from the complete staff list.`,'Whose method would systematically exclude anyone who had never won an award?',a,'Only award winners mengecualikan seluruh pekerja yang belum pernah mendapat penghargaan.');

    logic(1,'permission',`At ${place}, only ${person(a)} may use the storage room to ${job(a)}. ${P(d)} works near it.`,'Who has permission to use the storage room for that task?',a,`Only membatasi akses pada ${person(a)}.`);
    logic(1,'cause',`A meeting about ${doing(a)} at ${place} was delayed because ${person(a)} was still traveling. ${P(b)} announced the delay.`,'Whose journey caused the delay?',a,'Because menandai penyebab. Bedakan orang yang masih bepergian dari orang yang mengumumkan kabar.');
    logic(2,'choice',`${P(a)} and ${person(c)} were available to ${job(b)}. ${P(c)} then withdrew. Nobody else was available.`,'Who remained available?',a,`Withdrew berarti mengundurkan diri, sehingga hanya ${person(a)} yang masih tersedia.`);
    logic(2,'transfer',`${P(b)} usually takes the first shift to ${job(b)}. Today ${person(a)} is covering that shift because ${person(b)} is on leave.`,'Who is working the first shift today?',a,'Covering that shift berarti menggantikan orang yang biasanya bertugas.');
    logic(3,'priority',`At ${place}, urgent tasks come first. Of the plans to ${job(c)}, ${job(a)} and ${job(b)}, only the second was urgent.`,'Which instruction has priority?',a,`Kegiatan kedua dalam daftar adalah ${doing(a)}. Hanya kegiatan itu yang mendesak.`,J);
    logic(3,'unless',`Unless ${person(d)} returns by noon, ${person(a)} will ${job(b)}. At noon, ${person(d)} is still away.`,'Who is expected to carry out the task under this rule?',a,`Unless berarti kecuali jika. Karena ${person(d)} belum kembali, tugas jatuh pada ${person(a)}.`);
    logic(4,'exclusion',`A committee at ${place} needs someone who is trained and available to ${job(a)}. ${P(b)} is trained but away. ${P(c)} is available but untrained. ${P(a)} meets both conditions. All others are away.`,'Who meets both requirements for this task?',a,'And mewajibkan dua syarat sekaligus. Meets both conditions memenuhi keduanya.');
    logic(4,'dependency',`The team can ${job(c)} only after it can ${job(b)}. Before it can ${job(b)}, it must ${job(a)}. All three tasks remain pending.`,'Which task must come first?',a,`Urutkan prasyarat dari belakang. ${job(a)} harus mendahului ${job(b)}, yang kemudian mendahului ${job(c)}.`,J);
    logic(5,'exclusive',`Exactly one of ${person(a)} and ${person(c)} will represent the team at a workshop on ${doing(a)}. If ${person(c)} attends, ${person(b)} must attend too. ${P(b)} cannot attend. The representative must attend.`,'Who must represent the team?',a,`Karena ${person(b)} berhalangan, ${person(c)} juga tidak dapat hadir. Dari dua kandidat hanya ${person(a)} yang tersisa.`);
    logic(5,'deduce',`Three people each chose a different task: ${job(b)}, ${job(a)} or ${job(c)}. ${P(d)} chose to ${job(c)}. ${P(b)} did not choose to ${job(a)}. ${P(a)} took the remaining task.`,`Which task did ${person(a)} take?`,a,`${P(d)} mengambil tugas ketiga. ${P(b)} menolak tugas kedua sehingga harus mengambil tugas pertama. Tugas kedua tersisa untuk ${person(a)}.`,J);
  }

  function build() {
    const items = new Map();
    const register=(version,scene,verb,site)=>(topic,level,code,lesson,prompt,answers,why,context='',notes)=>{
      const id = [version,scene,verb,topic,code].join('/');
      if (items.has(id)) throw Error('ID soal ganda '+id);
      const [solution] = answers;
      const options = answers.slice();
      if (topic==='proof') options.splice(0,3,'True','False','Not Given');
      else {
        // Reproducible order across reloads, independent of the global list.
        let seed=1;
        for (const ch of id) seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
        for(let i=options.length-1;i>0;i--) {
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const j=Math.floor((seed/4294967296)*(i+1));
          [options[i],options[j]]=[options[j],options[i]];
        }
      }
      const cat = topic==='vocab'?'vocab':topic==='proof'?'ielts':
        ['detail','order','infer','logic'].includes(topic)?'toefl':'grammar';
      const tracks = cat==='grammar'?['general','itp']:cat==='vocab'?['general','itp','ibt','ielts']:
        cat==='ielts'?['ielts']:['itp','ibt','ielts'];
      const answer=options.indexOf(solution);
      const reasons=notes&&options.map(text=>notes[answers.indexOf(text)]);
      if(reasons){
        const wrong=options.flatMap((_,i)=>i===answer?[]:['ABCD'[i]+' · '+reasons[i]]);
        why=[reasons[answer],...wrong].join('\n');
      }
      items.set(id,{id,version,topic,level,lesson,prompt,context,options,answer,reasons,
        why,cat,tracks,code,scene,source:notes?'RUNG · '+site+' · '+version:'RUNG · Drilling orisinal',
        skill:cat==='grammar'||cat==='vocab'?cat:'reading',publication:'original'});
    };
    const byKey=new Map(vocabDecks.flatMap(deck=>deck.cards.map(c=>[deck.id+'/'+c[0],c])));
    const cards=[];
    for (const event of drillScenes.flatMap(scene=>scene.events)) {
      if (!byKey.has(event.card) || cards[event.slot]) throw Error('Periksa kartu drilling '+event.card);
      cards[event.slot]=byKey.get(event.card);
    }
    for (const scene of drillScenes) {
      const events=scene.events.slice().sort((a,b)=>a.slot-b.slot);
      for (const [index,event] of events.entries()) {
        const around = [0,1,2,3,4].map(n=>events[(index+n)%5]);
        const offset = event.slot;
        const nearby = Array.from({length:4},(_,k)=>cards[Math.floor(offset/10)*10+(offset+k*3)%10]);
        const add=register('v1',scene.code,event.verb);
        grammar(event,add);
        vocabulary(around,nearby,add);
        reading(around,scene.place,add);
      }
    }
    addTransferQuestions(register,forms);
    return items;
  }
  let cache;
  return {levels,topics,forms, get size(){return this.items.size}, get items(){return cache ||= build()}};
})();
