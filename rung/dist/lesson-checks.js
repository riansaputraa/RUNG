// Short, original exercises for lessons without a varied standalone practice set.
// Keep the slot and option order stable. Checks share IDs with the original
// pack or drill when reusing one of its questions.
const lessonChecks = (() => {
  const extra = new Map();
  function group(lesson,rows) {
    for (const row of rows.trim().split('\n')) {
      const [slot,prompt,choices,key,why,context='']=row.split('|');
      const id='check/v1/'+lesson+'/'+slot;
      if(extra.has(id))throw Error('ID ganda '+id);
      extra.set(id,{id,lesson,prompt,options:choices.split('/'),answer:'ABCD'.indexOf(key),why,context,
        source:'Soal orisinal RUNG'});
    }
  }

  group('phrase',`
01|In “three red bicycles”, which word is the head noun?|three/red/bicycles|C|Bicycles adalah benda yang dibicarakan. Three menyatakan jumlah dan red menyatakan warna.
02|The key to the lockers ___ missing. Choose the simple present.|is/are/be|A|Inti subjeknya key, tunggal. Lockers berada setelah to sehingga tidak menentukan bentuk be.
03|Choose the correct noun phrase.|a blue two bags/two blue bags/two bags blue|B|Jumlah mendahului kata sifat, lalu kata benda jamak. Urutannya two, blue, bags.
04|Which phrase is the complete subject in “The woman by the stairs reads a book”?|The woman/by the stairs/The woman by the stairs|C|By the stairs menjelaskan woman dan termasuk dalam frasa subjek. Reads mengawali predikat.
05|The photos in this album ___ old. Choose the simple present.|are/is/was|A|Photos adalah inti jamak sehingga memakai are. Album hanya melengkapi frasa in this album.
`);
  group('sentence',`
01|Susun “at home · Rani · is · now” menjadi pernyataan yang diawali dengan Rani.|Rani at home is now./Rani is at home now./Rani does at home now.|B|Rani adalah subjek. Is menghubungkan subjek dengan lokasi at home. Now menerangkan waktunya.
02|Ubah “They work here” dan “Rani works here” menjadi pertanyaan ya atau tidak.|Do they work here? · Does Rani work here?/Does they work here? · Do Rani work here?/Do they work here? · Does Rani works here?|A|They memakai do dan Rani memakai does. Sesudah keduanya gunakan bentuk dasar work. Akhiran -s pada works sudah diwakili oleh does.
03|Dari “Rani called you”, tanyakan siapa yang menelepon. Lalu dari “You called Rani”, tanyakan siapa yang kamu telepon.|Who did you call? · Who called you?/Who called you? · Who did you called?/Who called you? · Who did you call?|C|Who menggantikan subjek pada pertanyaan pertama. Pada pertanyaan kedua you tetap subjek, sedangkan who menggantikan objek. Did menandai waktu lampau sehingga kata kerjanya call.
04|Ubah “Rani is checking the reports now” menjadi pasif tanpa menyebut pelaku. Pertahankan waktu dan maknanya.|The reports are checked daily./The reports are being checked now./The reports is being checked now.|B|The reports menjadi subjek jamak sehingga memakai are. Being mempertahankan makna sedang berlangsung dan checked adalah V3 dari check.
05|Rani mulai menulis satu jam lalu dan masih menulis. Pilih bentuk write yang menekankan durasi proses itu.|has been writing/has been written/wrote|A|Rani has been writing the report for an hour. Gunakan has untuk Rani, lalu been dan writing. Rani melakukan tindakan yang masih berlangsung.|Rani ___ the report for an hour.
`);
  group('ongoing',`
01|Listen! The baby ___ upstairs right now.|cry/is crying/are crying|B|Baby tunggal. Gunakan is dengan bentuk crying untuk tindakan yang sedang berlangsung.
02|We ___ the kitchen at the moment. Use the present continuous.|are painting/painted/is painting|A|Subjek we membutuhkan are. At the moment menandai tindakan yang sedang berlangsung.
03|Choose the present continuous question.|Do they waiting?/They are wait?/Are they waiting?|C|Pertanyaan menempatkan are sebelum they, lalu kata kerja berakhiran -ing.
04|Which sentence describes a usual habit?|I am taking the bus right now./I take the bus every day./I took the bus yesterday.|B|Every day menunjukkan kebiasaan. Untuk rutinitas biasa gunakan simple present.
05|My friends are not ___ today. Use the verb “swim”.|swimming/swim/swiming|A|Sesudah are not pakai bentuk -ing. Huruf m pada swim digandakan menjadi swimming.
`);
  group('idioms',`
01|What does “put off” mean here?|start early/postpone/forget permanently|B|Until Monday menunjukkan penundaan. Put off berarti menunda.|We had to put off the picnic until Monday because of the rain.
02|“We have run out of milk.” How much milk is left?|A full bottle/A little/None|C|Run out of berarti kehabisan persediaan.
03|Which expression means “find information in a reference book”?|look up/come across/put off|A|Look up berarti mencari informasi tertentu. Come across berarti menemukan secara tidak sengaja.
04|Why did the host tell a funny story?|To end the event/To help guests feel relaxed/To delay the meal|B|Break the ice berarti mencairkan suasana agar orang yang baru bertemu lebih nyaman.|The guests were quiet and nervous, so the host told a funny story to break the ice.
05|What do the speakers agree about?|They need a new book./They have different plans./They share the same plan.|C|On the same page berarti sepaham tentang rencana atau gagasan.|“So we will all arrive at six?” “Yes, we are on the same page.”
`);
  group('toefl-purpose',`
01|Why does the writer mention the school garden?|To give an example of reusing water/To compare two schools/To suggest buying more water|A|For instance memperkenalkan kebun sekolah sebagai contoh pemakaian ulang air.|Rainwater can serve many purposes. For instance, a local school collects it to water its garden.
02|Why are the two travel times included?|To list ticket prices/To show a reduction in travel time/To describe a route closure|B|Perbandingan waktu sebelum dan sesudah menunjukkan perjalanan menjadi lebih singkat.|Before the bridge opened, the journey took an hour. It now takes fifteen minutes.
03|What is the purpose of the last sentence?|To confirm the claim/To explain how to buy tickets/To challenge the claim with evidence|C|However memperkenalkan bukti yang bertentangan dengan klaim bahwa semua tiket terjual.|Organizers claimed that every ticket had been sold. However, the sales record showed fifty unsold tickets.
04|Why does the author explain what insulation is?|To introduce a technical term/To reject a building plan/To advertise a product|A|Frasa setelah koma menjelaskan arti insulation sebelum fungsinya dibahas.|Insulation, a material that slows the transfer of heat, helps keep homes warm.
05|Why does the author mention the size of the survey?|To demonstrate a national trend/To explain a limitation/To recommend the winning meal|B|Kata only dan peringatan di akhir menekankan keterbatasan sampel survei.|Most participants preferred the new menu. Only twelve people took part, so the result may not represent the whole campus.
`);
  group('headings',`
01|Which heading best covers the paragraph?|One busy bus stop/Longer library hours/A new timetable for trains|B|Kedua kalimat membahas perpanjangan jam buka perpustakaan pada hari berbeda.|The library now opens earlier on weekdays. On Saturdays, it stays open until evening.
02|Choose the best heading.|Ways to reduce food waste/The cost of rice/A shortage of kitchen staff|A|Mengurangi porsi awal dan menyimpan sisa makanan sama-sama mengurangi pemborosan.|The kitchen serves smaller portions first and lets diners ask for more. Leftover ingredients are used in soup the next day.
03|Which heading best summarizes the paragraph?|New parking rules/Buying a bicycle/Benefits of cycling to work|C|Hemat ongkos dan olahraga adalah dua manfaat bersepeda ke tempat kerja.|People who cycle to work spend less on fuel. They also get regular exercise during their commute.
04|Choose the most complete heading.|A leaking roof/Several causes of delays/Finishing the project early|B|Atap bocor, keterlambatan bahan, dan kekurangan pekerja adalah tiga penyebab penundaan.|A leaking roof stopped work on Monday. Late supplies and staff shortages caused further delays.
05|Which heading fits the whole paragraph?|How a market changed over time/Opening a fish stall/The price of fresh fruit|A|Dulu, kemudian, dan kini menunjukkan perubahan jenis dagangan dari waktu ke waktu.|The market once sold only fish. Later, fruit sellers arrived. Today, visitors can also buy clothing and crafts.
`);
  group('opinions',`
01|Which statement is an opinion?|The museum opened in May./It has six rooms./It is the finest museum in town.|C|Finest menyatakan penilaian pribadi. Bulan pembukaan dan jumlah ruangan dapat diperiksa.|The museum opened in May and has six rooms. I think it is the finest museum in town.
02|Who considers the plan too costly?|The manager/The accountant/Both speakers|B|But memisahkan pendapat kedua pembicara. Too expensive adalah penilaian akuntan.|The manager supports the proposal, but the accountant says it is too expensive.
03|Which detail can be checked against a schedule?|The train leaves at eight./The train is delightful./The seats are beautiful.|A|Jam keberangkatan bisa dicocokkan dengan jadwal. Delightful dan beautiful bersifat subjektif.
04|Whose view is that online meetings save time?|Only Lia’s/Only Kim’s/Both Lia’s and Kim’s|C|Agrees menunjukkan Kim sependapat tentang penghematan waktu meskipun ia lebih menyukai pertemuan langsung.|Lia says online meetings save time. Kim agrees, although he prefers meeting in person.
05|What is the writer’s position on the proposal?|The writer rejects it./The writer reports other views without taking a side./The writer fully supports it.|B|Teks menyebut penilaian dua kelompok tanpa menyatakan keberpihakan penulis.|Some residents call the proposal essential. Others believe it is unnecessary. The council will hear both groups on Tuesday.
`);
  group('charts',`
01|Sales rose from 40 to 65 units. How large was the increase?|25 units/40 units/65 units|A|Besar kenaikan adalah selisih nilai akhir dan awal. 65 dikurangi 40 sama dengan 25.
02|Attendance fell from 120 to 90. Complete “Attendance fell ___ 90.”|by/at/to|C|To memperkenalkan nilai akhir, yaitu 90. Gunakan by untuk selisih 30.
03|Which description matches the data?|Sales fell steadily./Sales remained stable./Sales doubled.|B|Ketiga nilai sama sehingga remained stable paling tepat.|Units sold in April, May and June were 80, 80 and 80.
04|When did visitor numbers peak?|March/February/April|A|Peak merujuk pada nilai tertinggi. Bulan Maret mencatat 320 kunjungan.|Visitors per month were 200 in January, 270 in February, 320 in March and 290 in April.
05|Which description covers the entire period?|Prices rose steadily./Prices never changed./Prices fluctuated but ended higher than they began.|C|Nilainya naik, turun, lalu naik lagi. Angka terakhir 16 lebih tinggi daripada angka awal 12.|The average price in dollars over four weeks was 12, 15, 11 and 16 respectively.
`);

  group('introductions',`
01|Introduce yourself. “Hello, ___ Rina.”|I’m/you’re/she’s|A|I’m adalah I am. Gunakan I untuk memperkenalkan diri sendiri.
02|Ask a new classmate their name.|What’s my name?/What’s your name?/What’s his name?|B|Your menunjuk lawan bicara. My untuk diri sendiri dan his untuk orang lain.
03|You are introducing your friend. “___ my friend, Ali.”|They are/I am/This is|C|This is diikuti orang yang diperkenalkan, yaitu Ali.
04|You arrive at an evening class at 7 p.m. Choose a greeting.|Good evening!/Good night!/Goodbye!|A|Good evening adalah sapaan saat bertemu. Dua ungkapan lainnya biasanya dipakai saat berpisah.
05|Which reply gives your hometown? “Where are you from?”|I’m a student./I’m from Malang./I’m fine, thanks.|B|Where menanyakan tempat. From diikuti nama daerah asal.
`);
  group('requests',`
01|Ask a passenger to move their bag.|Could I sit here?/Could you move your bag?/Could I move my bag?|B|Penumpang itu yang diminta memindahkan tas. Gunakan you sebagai pelaku.
02|“Could you ___ me the menu, please?”|bring/brings/to bring|A|Modal could diikuti subjek dan bentuk dasar bring, tanpa to.
03|Ask for permission to leave early yourself.|Could you leave early?/You can leave early./Could I leave early?|C|I adalah pelaku yang meminta izin. Could you justru meminta lawan bicara pergi.
04|Choose the correct question.|Could repeat you that?/Could you repeat that?/You could that repeat?|B|Urutan pertanyaan adalah could, subjek you, lalu kata kerja dasar repeat dan objek.
05|Your friend asks, “Can I borrow your pen?” Give permission.|Sorry, I need it./Could you return it?/Sure, here you are.|C|Sure menyatakan persetujuan dan here you are menyertai penyerahan pena.
`);
  group('conditionals',`
01|Use the first conditional. “If the bus ___ late tomorrow, I’ll call.”|will be/is/would be|B|Syarat nyata setelah if memakai simple present. Subjek the bus berpasangan dengan is.
02|You do not own a car. “If I ___ a car, I would drive to work.”|have/will have/had|C|Khayalan tentang keadaan sekarang memakai bentuk lampau had setelah if.
03|Which sentence treats the weather as a real possibility for tomorrow?|If it rains, we’ll stay in./If it rained, we would stay in./If it had rained, we would have stayed in.|A|Rains dan will menandakan kemungkinan terbuka untuk besok. Bentuk kedua lebih hipotetis dan yang terakhir membayangkan masa lalu.
04|“I would join the team if I had time.” What does the speaker imply now?|I have plenty of time./I joined yesterday./I don’t have enough time.|C|Had berpasangan dengan would untuk membayangkan syarat yang tidak terpenuhi saat ini.
05|Complete the plan. “We’ll start as planned if everyone ___ on time.”|arrives/would arrive/arrived|A|Gunakan simple present di bagian if. Everyone dianggap tunggal sehingga memakai arrives.
`);
  group('relative-clauses',`
01|“The engineer ___ designed the bridge is here.” Choose a subject pronoun for a person.|which/who/whose|B|Who adalah subjek designed dan merujuk pada engineer. Whose menandai kepunyaan.
02|Which sentence restricts the invitation to people with tickets?|Guests, who have tickets, may enter./All guests may enter./Guests who have tickets may enter.|C|Tanpa koma, who have tickets membatasi kelompok tamu yang boleh masuk.
03|Add a detail about one specific building. “The town hall, ___ opened in 1905, is closed.”|which/that/who|A|Which dipakai untuk benda pada klausa tambahan. That tidak dipakai setelah koma pembuka klausa ini.
04|Choose the sentence with no repeated subject.|The editor who she called me left./The editor who called me left./The editor who he called me left.|B|Who sudah berperan sebagai subjek called. Tidak perlu menambahkan she atau he.
05|What does the punctuation suggest? “My two colleagues, who live nearby, walk to work.”|Only one lives nearby./Neither lives nearby./Both live nearby.|C|Koma membuat who live nearby menjadi keterangan tambahan untuk kedua rekan itu.
`);
  group('synthesis',`
01|Which conclusion respects the sample and the limits of the evidence?|Cycling makes everyone happy./Cycling may be linked to higher satisfaction among these respondents./All commuters prefer cycling.|B|Sampel terbatas pada responden survei dan hubungan tidak membuktikan sebab. May be linked to menjaga kedua batas itu.|In a survey of 60 commuters, cyclists reported higher satisfaction. Researchers did not assign transport modes.
02|Which sentence preserves both findings?|Both labs found a decline./Neither lab found a change./While Lab A recorded a decline, Lab B found no change.|C|While mempertahankan perbedaan kedua hasil beserta sumbernya.|Lab A measured a decline in waste. Lab B measured no change.
03|Choose the grammatical hedge. “The difference might ___ seasonal variation.”|reflect/reflects/to reflect|A|Might diikuti bentuk dasar reflect. Pilihan ini menyatakan salah satu kemungkinan.
04|What can the report support?|The policy never works./This study found no clear benefit during the first month./The policy caused lasting damage.|B|Batas waktu dan tingkat kepastian tetap sama. Tidak adanya bukti yang jelas selama sebulan tidak menentukan hasil jangka panjang.|A one-month study found no clear benefit from the policy.
05|Which summary correctly attributes the disagreement?|Both teams blame demand./Lee blames demand and Noor blames delays./Lee points to delays, whereas Noor cites demand.|C|Whereas menghubungkan dua penjelasan berbeda. Lee menyebut keterlambatan dan Noor menyebut permintaan.|Lee attributes the shortage to delivery delays. Noor argues that rising demand is the main cause.
`);

  const checks = new Map(lessons.map(l=>['cek-'+l.id,{
    id:'cek-'+l.id, lesson:l.id, title:l.title, level:'5 soal', icon:'target',
    cat:categories.find(c=>c.name===l.topic).id
  }]));
  const get = id=>checks.get(id);
  const resolve = id=>extra.get(id)||legacyQuestions.get(id)||drillBank.items.get(id);
  function pick(lesson) {
    // Every lesson has either a dedicated check, a sufficiently large original
    // pack, or a drilling pool mapped to precisely this lesson.
    const own=[...extra.values()].filter(q=>q.lesson===lesson);
    const existing=[...legacyQuestions.values()].filter(q=>q.lesson===lesson&&q.publication==='original');
    const pool=own.length?own:existing;
    if(pool.length<5)return drilling.select({lesson,count:5,level:'up'},new Map());
    const order=[];
    while(order.length<5)order.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0].id);
    return order;
  }
  return {get,resolve,pick};
})();
