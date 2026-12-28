// R21. Each row is a new setting for applying a rule. Keep its key, slot and
// facts stable because saved attempts store the ID and the chosen option index.
function addTransferQuestions(register, forms) {
  const settings = [
    ['pier', 'West Pier', 'signal lamp', 'lampu isyarat', 'test', 'menguji', 'guide boats at night'],
    ['bakery', 'Hill Bakery', 'mixing bowl', 'mangkuk adonan', 'clean', 'membersihkan', 'mix the dough'],
    ['shelter', 'Pine Shelter', 'water tank', 'tangki air', 'inspect', 'memeriksa', 'store drinking water'],
    ['clinic', 'Valley Clinic', 'waiting room clock', 'jam ruang tunggu', 'repair', 'memperbaiki', 'show the time'],
    ['gallery', 'East Gallery', 'display case', 'lemari pajangan', 'polish', 'memoles', 'display rare coins'],
    ['arena', 'Bay Arena', 'scoreboard', 'papan skor', 'install', 'memasang', 'show the results'],
    ['market', 'Town Market', 'weighing scale', 'timbangan', 'calibrate', 'mengalibrasi', 'weigh fresh produce'],
    ['ferry', 'Lake Ferry Terminal', 'ticket machine', 'mesin tiket', 'check', 'mengecek', 'sell boarding tickets'],
    ['inn', 'Field Inn', 'luggage rack', 'rak bagasi', 'assemble', 'merakit', 'hold heavy bags'],
    ['garden', 'Rose Garden', 'plant label', 'label tanaman', 'print', 'mencetak', 'identify the plant'],
    ['hall', 'Memorial Hall', 'projector', 'proyektor', 'adjust', 'menyetel', 'show a short film'],
    ['lab', 'Orchard Lab', 'sample tray', 'baki sampel', 'disinfect', 'mendisinfeksi', 'hold samples'],
    ['station', 'South Station', 'route map', 'peta rute', 'update', 'memperbarui', 'help passengers plan trips'],
    ['diner', 'Canal Diner', 'coffee grinder', 'penggiling kopi', 'replace', 'mengganti', 'grind coffee beans'],
    ['press', 'Summit Press', 'printing press', 'mesin cetak', 'service', 'merawat', 'produce posters'],
    ['museum', 'Oak Museum', 'welcome sign', 'papan penyambutan', 'paint', 'mengecat', 'greet visitors'],
    ['camp', 'Forest Camp', 'solar panel', 'panel surya', 'mount', 'memasang pada penyangga', 'generate electricity'],
    ['school', 'Brook School', 'reading desk', 'meja baca', 'varnish', 'memernis', 'support large books'],
    ['stagehouse', 'Moon Theater', 'stage curtain', 'tirai panggung', 'hang', 'menggantung', 'hide scene changes'],
    ['rental', 'River Rentals', 'canoe', 'kano', 'wash', 'mencuci', 'carry two passengers']
  ];
  const names=['Ari','Bella','Chen','Dina','Evan','Farah','Gita','Hugo','Indra','Jo','Kai','Lina'];
  const rooms=['Blue Room','Green Room','Red Room','Gold Room'];
  const days=['Monday','Tuesday','Wednesday','Thursday','Friday'];
  for(const [i,[scene,site,item,meaning,v,action,purpose]] of settings.entries()){
    const add=register('v2',scene,v,site);
    const {third:s,past,pp,ing:g}=forms(v);
    const task=v+' the '+item;
    const [a,b,c,d]=[0,1,2,3].map(k=>names[(i+k)%names.length]);
    const [first,next,last,later]=[0,1,2,3].map(k=>days[i%2+k]);
    const [r1,r2,r3,r4]=[0,1,2,3].map(k=>rooms[(i+k)%4]);
    const plural=i%2===0, subject=plural?a+' and '+b:a;
    // Pair each option with its own reason before the bank shuffles the options.
    const ask=(topic,level,code,lesson,prompt,pairs,context='')=>
      add(topic,level,code,lesson,prompt,pairs.map(p=>p[0]),pairs[0][1],context,pairs.map(p=>p[1]));
    const grammar=(topic,lesson)=>(level,code,prompt,...pairs)=>ask(topic,level,code,lesson,prompt,pairs);
    const word=grammar('forms','parts'), agree=grammar('agreement','present'), passive=grammar('voice','passive');
    const time=(level,code,lesson,...args)=>grammar('tense',lesson)(level,code,...args);

    const [condition,state]=[['damaged','rusak'],['dirty','kotor'],['new','baru'],['old','lama']][i%4];
    word(1,'describer',`Which word describes the condition or age of the ${item} in “${a} found the ${condition} ${item}”?`,
      [condition,`${condition} menjelaskan bahwa barang itu ${state}.`],
      [a,'Nama ini menunjukkan siapa yang menemukan barang.'],
      ['found','Found adalah tindakan menemukan barang.'],
      ['the','The menandai benda tertentu, tanpa menjelaskan kondisinya.']);
    word(2,'command',`Complete the instruction on the work order. “Please ___ the ${item} before opening.”`,
      [v,`Instruksi setelah please memakai bentuk dasar ${v}.`],
      [s,'Akhiran orang ketiga tunggal tidak dipakai dalam perintah.'],
      [g,'Bentuk -ing tidak dapat menjadi perintah mandiri di sini.'],
      ['to '+v,'Setelah please langsung gunakan verba tanpa to.']);
    if(plural)word(3,'purpose-link',`${a} stayed late ___ ${b} could ${task} with help. Which phrase introduces the purpose?`,
      ['so that','So that menyatakan tujuan dan diikuti klausa lengkap dengan could.'],
      ['in order to','Sesudah to langsung letakkan kata kerja dasar, bukan nama orang.'],
      ['despite','Despite menyatakan pertentangan dan diikuti kelompok nomina atau gerund.'],
      ['rather than','Rather than menyatakan pilihan lain, bukan tujuan.']);
    else word(3,'purpose-link',`${a} stayed late ___ ${task}. Which phrase introduces the purpose?`,
      ['in order to',`In order to diikuti ${v} untuk menyatakan tujuan.`],
      ['because','Because membutuhkan klausa yang punya subjek dan predikat.'],
      ['so that','So that perlu diikuti klausa, misalnya she could work.'],
      ['for','For tidak langsung diikuti bentuk dasar untuk tujuan ini.']);
    word(4,'preposition-complement',`${a} objected to ___ the ${item} twice in one day. Choose the active form.`,
      [g,`To pada objected to adalah preposisi sehingga diikuti ${g}.`],
      [v,'To di sini bukan penanda infinitif.'],
      ['be '+pp,'Bentuk be ini tidak mengikuti preposisi dan maknanya pasif.'],
      [s,'Verba dengan akhiran orang ketiga tidak melengkapi preposisi.']);
    word(5,'perfect-infinitive',`${a} claims ___ the ${item} before the inspection took place. Use a perfect active infinitive.`,
      ['to have '+pp,`To have ${pp} menempatkan tindakan aktif sebelum pemeriksaan.`],
      ['to be '+g,'Infinitif progresif menekankan kegiatan yang berlangsung.'],
      ['to have been '+pp,'Bentuk ini pasif sehingga pelaku justru menerima tindakan.'],
      ['having '+pp,'Having dengan V3 bukan infinitif yang diminta setelah claims.']);

    agree(1,'ready',`${subject} ___ ready to ${task}. Choose the present form of be.`,
      [plural?'are':'is',plural?'Dua nama yang dihubungkan and memerlukan are.':'Satu nama merupakan subjek tunggal dan memakai is.'],
      [plural?'is':'are',plural?'Is untuk satu orang.':'Are tidak sesuai dengan satu nama.'],
      ['am','Am berpasangan dengan I.'],['be','Bentuk dasar be belum disesuaikan dengan subjek.']);
    const modal=plural?'can':'will';
    agree(2,'question-tag',`${a} and ${b} ${modal} ${task}, ___? Complete the standard negative question tag.`,
      [plural?"can't they":"won't they",`Ulangi ${modal} dalam bentuk negatif. They menggantikan dua nama.`],
      ["don't they",`Do tidak menggantikan modal ${modal} yang sudah ada.`],
      ["didn't they",`Did menandai masa lampau, sementara kalimat utama memakai ${modal}.`],
      [modal+' they','Kalimat utama positif dan soal meminta ekor negatif.']);
    agree(3,'number',plural?`A number of volunteers ___ waiting to ${task}. Use the present continuous.`:
      `The number of volunteers who can ${task} ___ increasing. Use the present continuous.`,
      [plural?'are':'is',plural?'A number of berarti sejumlah orang. Subjeknya jamak.':'The number merujuk pada satu angka, sehingga dipakai is increasing.'],
      [plural?'is':'are',plural?'Is dipakai jika yang dibicarakan the number, jumlah itu sendiri.':'Volunteers ada di dalam frasa of dan tidak menentukan predikat utama.'],
      ['has','Has tidak dapat langsung diikuti verba -ing.'],
      ['being','Being belum membentuk predikat utama.']);
    agree(4,'relative-head',plural?`${a} is one of several workers who ___ all qualified to ${task}. Use the present tense.`:
      `${a} is the only worker in a group of volunteers who ___ qualified to ${task}. The clause describes the one worker. Use the present tense.`,
      [plural?'are':'is',plural?'Who merujuk pada workers yang jamak sehingga dipakai are qualified.':'The only worker adalah satu orang yang dijelaskan oleh who.'],
      [plural?'is':'are',plural?'Is sudah menjadi predikat untuk nama di klausa utama.':'Volunteers adalah kelompoknya, bukan subjek klausa yang diminta.'],
      ['were','Were menyatakan masa lampau, tetapi yang diminta masa kini.'],
      ['being','Being tidak dapat menjadi satu-satunya kata kerja dalam klausa relatif ini.']);
    agree(5,'fraction',`Two thirds of the ${plural?'workers':'budget'} allocated to ${task} ___ still available. Use the simple present.`,
      [plural?'are':'is',plural?'Pecahan dari workers yang jamak memakai are.':'Budget merujuk pada satu anggaran sehingga predikatnya is.'],
      [plural?'is':'are',plural?'Workers merujuk pada beberapa orang.':'Two thirds tidak membuat budget menjadi jamak.'],
      ['were','Were menunjukkan masa lampau.'],['being','Being sendiri tidak menjadi predikat utama.']);

    time(1,'routine','present',`Every year at ${site}, ${a} ___ the ${item}. Use the simple present.`,
      [s,`Kebiasaan satu orang memakai ${s}.`],[past,'Bentuk ini menyatakan masa lampau.'],
      [g,'Bentuk -ing memerlukan kata bantu.'],['will '+v,'Will menandai masa mendatang.']);
    time(2,'ended','past',`${a} did not ___ the ${item} yesterday. Choose the missing verb.`,
      [v,'Did sudah menandai waktu lampau sehingga verba berikutnya berbentuk dasar.'],
      [s,'Tidak perlu penanda orang ketiga setelah did.'],[g,'Did not tidak diikuti bentuk -ing.'],
      [past,'Memakai bentuk lampau lagi akan menandai masa lampau dua kali.']);
    time(3,'duration','ongoing',`${subject} ___ the ${item} since noon and the work is still in progress. Use the present perfect continuous.`,
      [(plural?'have':'has')+' been '+g,'Since noon memberi titik awal. Gabungkan have atau has dengan been dan bentuk -ing.'],
      [(plural?'has':'have')+' been '+g,plural?'Dua orang membutuhkan have.':'Satu nama membutuhkan has.'],
      ['had been '+g,'Had been memerlukan titik acuan lampau.'],
      ['will be '+g,'Will be menunjuk pada proses di masa depan.']);
    time(4,'future-clause','future',`We will lock up as soon as ${subject} ___ the ${item}. Use the simple present in the time clause.`,
      [plural?v:s,plural?'Setelah as soon as, subjek jamak memakai bentuk dasar.':'Klausa waktu memakai simple present dengan subjek tunggal.'],
      [plural?s:v,plural?'Akhiran -s tidak cocok untuk dua nama.':'Satu nama membutuhkan verba orang ketiga tunggal.'],
      ['will '+v,'Will sudah ada di klausa utama. Klausa waktu memakai present.'],
      ['had '+pp,'Past perfect membutuhkan acuan waktu lampau.']);
    time(5,'wish-past','past',`The team missed the deadline. ${a} now wishes the team ___ the ${item} a day earlier. Express a past regret.`,
      ['had '+pp,'Penyesalan atas kejadian lampau memakai wish dan past perfect.'],
      ['will '+v,'Will mengacu pada waktu setelah sekarang.'],
      ['would '+v,'Would dengan bentuk dasar mengarah pada perubahan yang diharapkan.'],
      ['has '+pp,'Present perfect tidak menyatakan pengandaian masa lalu ini.']);

    passive(1,'receiver',`“${a} will ${task} for ${b} at ${site}.” What becomes the subject of the passive sentence?`,
      ['The '+item,'Objek tindakan aktif menjadi subjek kalimat pasif.'],
      [a,'Pelaku dapat disebut setelah by.'],[b,'Nama setelah for adalah penerima manfaat.'],[site,'Ini adalah tempat kegiatan.']);
    passive(2,'passive-command',`Staff need to ${task}. Complete “The ${item} needs to ___ by staff.”`,
      ['be '+pp,`Pasif setelah to memakai be dan V3, yaitu be ${pp}.`],
      [v,'Bentuk aktif membuat barang bertindak sebagai pelaku.'],
      ['is '+pp,'To diikuti bentuk dasar be, bukan is.'],['be '+g,'Be dengan -ing menyatakan proses aktif.']);
    passive(3,'past-progress',`${a} was ${g} the ${item} when ${b} arrived. Keep the same meaning. “The ${item} ___ when ${b} arrived.”`,
      ['was being '+pp,'Was being dan V3 menunjukkan proses pasif yang berlangsung saat seseorang tiba.'],
      ['was '+g,'Bentuk ini aktif sehingga barang menjadi pelaku.'],
      ['is being '+pp,'Is menunjukkan masa kini, sedangkan arrived berada di masa lalu.'],
      ['had been '+pp,'Had been menyatakan pekerjaan sudah selesai sebelum kedatangan.']);
    passive(4,'past-perfect-passive',`${a} had already ${pp} the ${item} before the visit. Preserve the tense. “The ${item} ___ before the visit.”`,
      ['had already been '+pp,'Had already been dan V3 mempertahankan pasif serta urutan dua kejadian lampau.'],
      ['has already been '+pp,'Has mengubah acuan waktunya menjadi sekarang.'],
      ['had already '+pp,'Tanpa been, barang menjadi pelaku tindakan aktif.'],
      ['was already being '+pp,'Was being menunjukkan proses yang belum selesai.']);
    passive(5,'reporting',`People believe that ${a} ${past} the ${item} last week. Complete the equivalent report. “${a} is believed ___ the ${item} last week.”`,
      ['to have '+pp,'Orang itu pelaku. To have dan V3 menyatakan tindakan sebelum laporan masa kini.'],
      ['to be '+g,'Bentuk progresif menyiratkan tindakan yang masih berlangsung.'],
      ['to have been '+pp,'Pasif membuat orang itu menerima tindakan dan menyisakan objek.'],
      ['having '+pp,'Is believed memerlukan infinitif untuk menyampaikan laporan ini.']);

    const vocab=(level,code,context,prompt,...pairs)=>ask('vocab',level,code,'context',prompt,pairs,context);
    const nearby=[0,1,3,7].map(k=>settings[(i+k)%settings.length]);
    vocab(1,'inventory',`Inventory at ${site} — one ${item}.`,`Barang apa yang tercatat?`,
      ...nearby.map(([, ,thing,id],n)=>[id,n?`${id} berarti ${thing}, yang tidak disebut di daftar.`:`${item} adalah ${meaning}.`]));
    vocab(2,'work-note',`Note for ${a} at ${site}. Please ${task} before lunch.`,'Apa instruksi dalam pesan ini?',
      [action+' '+meaning,`Kata ${v} berarti ${action} dan ${item} adalah ${meaning}.`],
      ['menjual '+meaning,'Menjual berarti sell. Pesan ini tidak menyebut penjualan.'],
      ['meminjam '+meaning,'Meminjam berarti borrow. Tidak ada permintaan pinjaman.'],
      [action+' '+nearby[1][3],`Tindakannya sesuai tetapi ${nearby[1][2]} tidak diminta.`]);
    function phrase(level,code,makeContext,entries){
      const key=(i+level)%entries.length;
      const [term,translation,reason]=entries[key];
      const order=[key,...entries.map((_,n)=>n).filter(n=>n!==key)];
      vocab(level,code,makeContext(term),`Makna mana yang paling tepat untuk “${term}” dalam pesan ini?`,
        ...order.map(n=>[entries[n][1],n===key?reason:`Makna itu sesuai untuk “${entries[n][0]}”. Di sini “${term}” berarti ${translation}.`]));
    }
    phrase(3,'available',term=>`Inventory update from ${site}. The ${item} is ${term}. Please inform ${a}.`,[
      ['on loan','sedang dipinjam','On loan berarti barang sedang dipakai oleh peminjam dan perlu dikembalikan.'],
      ['in storage','tersimpan di gudang','In storage menyatakan barang disimpan untuk digunakan nanti.'],
      ['on order','sudah dipesan dan belum tiba','On order berarti pemesanan sudah dilakukan dan barang ditunggu.'],
      ['on display','sedang dipamerkan','On display berarti barang ditempatkan agar dapat dilihat pengunjung.']
    ]);
    phrase(4,'defer',term=>`We planned to ${task} at ${site} on ${last}. The work has now been ${term}. Check the new schedule with ${b}.`,[
      ['put off','ditunda','Put off memindahkan pekerjaan ke waktu yang lebih lambat.'],
      ['brought forward','dimajukan','Brought forward memindahkan kegiatan ke waktu yang lebih awal.'],
      ['called off','dibatalkan','Called off berarti pekerjaan yang direncanakan tidak jadi dilakukan.'],
      ['handed over','diserahkan kepada pihak lain','Handed over menyatakan perpindahan tanggung jawab.']
    ]);
    phrase(5,'reservation',term=>`Minutes from ${site}. The board ${term} the plan to ${task}. A separate vote on funding will take place next week.`,[
      ['expressed reservations about','menyampaikan keraguan atas','Reservations menyatakan keberatan dalam pembahasan usulan. Di sini tidak ada pemesanan tempat.'],
      ['gave the green light to','memberi izin untuk melanjutkan','Green light memberi persetujuan atas rencana. Pendanaan masih memerlukan pemungutan suara.'],
      ['ruled out','mengesampingkan sebagai pilihan','Rule out menyingkirkan satu opsi dari pertimbangan. Ini lebih tegas daripada sekadar ragu.'],
      ['kept an open mind about','tetap terbuka untuk mempertimbangkan','Keep an open mind berarti bersedia mempertimbangkan tanpa menetapkan keputusan.']
    ]);

    const passage=(topic,lesson)=>(level,code,text,prompt,...pairs)=>ask(topic,level,code,lesson,prompt,pairs,text);
    const detail=passage('detail','toefl-detail'), order=passage('order','sequence');
    const infer=passage('infer','toefl-purpose'), logic=passage('logic','sequence');
    detail(1,'desk',`${site} notice. Ask ${a} at the front desk for the ${item}. ${b} handles room bookings.`,
      `Who can help you get the ${item}?`,
      [a,'Ask menyebut orang yang dapat dimintai bantuan untuk barang ini.'],
      [b,'Orang kedua mengurus pemesanan ruangan.'],[c,'Nama ini tidak ada di pengumuman.'],[d,'Teks tidak memberi tugas kepada orang ini.']);
    detail(2,'collection',`Collection slip for the ${item} at ${site}. Pay in the ${r1}, show your receipt in the ${r3}, then collect the item in the ${r2}. The ${r4} is closed.`,
      'Where do customers receive the item?',
      [r2,'Collect menandai titik pengambilan barang.'],[r1,'Di sini pelanggan membayar.'],
      [r3,'Di sini pelanggan menunjukkan bukti pembayaran.'],[r4,'Ruang ini tutup.']);
    detail(3,'substitute',`${site} rota. ${a} normally looks after the ${item}. While ${a} is away, ${b} covers mornings and ${c} covers afternoons. ${d} works nights only.`,
      `Who is on duty at 3 p.m. during ${a}’s absence?`,
      [c,'Pukul tiga sore masuk giliran afternoons.'],[a,'Petugas reguler sedang pergi.'],
      [b,'Mornings berakhir sebelum pukul tiga sore.'],[d,'Petugas malam tidak mengambil giliran sore.']);
    detail(4,'amendment',`The ${site} newsletter announced a demonstration of the ${item} on ${first}. A correction moved it to ${next}. A ${last} session for instructors was later added. The ${later} tour does not include the demonstration.`,
      'On which day can ordinary visitors still see the demonstration?',
      [next,'Pengumuman koreksi mengganti tanggal untuk pengunjung umum.'],[first,'Tanggal awal digantikan dalam koreksi.'],
      [last,'Sesi tambahan dibatasi untuk instruktur.'],[later,'Tur ini secara eksplisit tidak mencakup demonstrasi.']);
    detail(5,'minutes',`Extract from the minutes at ${site}. ${a} drafted the plan to ${task} and ${b} presented it. The board authorized the work on condition that ${c} verify the estimate. ${d} recorded the decision but had no vote.`,
      'Whose check is a condition of the authorization?',
      [c,'On condition that menghubungkan izin dengan pemeriksaan perkiraan biaya.'],
      [a,'Menyusun rencana berbeda dari memeriksa perkiraan biaya.'],[b,'Presentasi tidak memenuhi syarat pemeriksaan.'],
      [d,'Notulis mencatat keputusan dan tidak ditugasi memeriksa biaya.']);
    order(1,'handoff',`Log for the ${item} at ${site}. ${a} signed it out first. ${b} took over next, followed by ${c}. ${d} returned it at closing time.`,
      `Who took over directly from ${a}?`,
      [b,'Next menandai penerima kedua.'],[a,'Orang ini peminjam pertama.'],[c,'Followed by menandai giliran ketiga.'],[d,'Orang terakhir mengembalikan barang.']);
    order(2,'stops',`The ${item} at ${site} started in the ${r4}. From there it went to the ${r2}, then to the ${r1}. Its final stop was the ${r3}.`,
      'Which room was the penultimate stop?',
      [r1,'Penultimate berarti satu sebelum yang terakhir.'],[r4,'Barang berangkat dari sini.'],[r2,'Ruang ini dilewati sebelum dua pemberhentian terakhir.'],[r3,'Ini adalah tujuan terakhir.']);
    order(3,'timeline',`The ${site} diary says ${a} returned the ${item} on ${last}. ${b} had tested it the day before. ${c} had delivered it a day before the test. ${d} filed a report the day after the return.`,
      'When was the item delivered?',
      [first,`Pengiriman dua hari sebelum ${last}. Mundur satu hari ke ${next}, lalu satu lagi ke ${first}.`],
      [next,'Ini hari pengujian, sehari setelah pengiriman.'],[last,'Ini tanggal pengembalian.'],[later,'Laporan dibuat setelah barang kembali.']);
    order(4,'reassign',`The original inspection order for the ${item} was ${a}, ${b}, ${c}, ${d}. First, ${b} and ${d} swapped places. Then ${c} moved to the front, leaving the relative order of the others intact.`,
      'Who is third in the final order?',
      [d,`Setelah pertukaran, urutannya ${a}, ${d}, ${c}, ${b}. Setelah perpindahan menjadi ${c}, ${a}, ${d}, ${b}.`],
      [a,'Posisinya bergeser dari pertama menjadi kedua.'],[b,'Pertukaran memindahkannya ke urutan terakhir.'],[c,'Orang ini pindah ke paling depan.']);
    order(5,'adjacent',`Four staff members each examined the ${item} once at ${site}. ${a} came immediately after ${b}. ${c} came before ${a}, but after ${d}. Nobody examined it at the same time.`,
      'Who must have examined it second?',
      [c,`${b} dan ${a} berdampingan. ${c} harus sebelum keduanya tetapi setelah ${d}. Urutannya ${d}, ${c}, ${b}, ${a}.`],
      [a,'Dua orang dan pasangan langsungnya harus mendahuluinya.'],[b,'Pasangan yang berdampingan mengisi urutan ketiga dan keempat.'],[d,'Orang ini mendahului ketiga orang lainnya.']);
    // Rotate the claim, not the order of the three standard IELTS labels.
    function claim(level,code,text,...claims){
      const labels=['True','False','Not Given'];
      const key=(i+level)%3;
      const [prompt,evidence]=claims[key];
      const why=[
        ['','False membutuhkan bukti yang bertentangan.','Bukti langsung tersedia dalam teks.'],
        ['Pernyataan berlawanan dengan bukti di teks.','','Teks secara jelas membantah klaim ini.'],
        ['Tidak ada bukti yang memastikan klaim.','Tidak ada pula bukti yang menyangkal klaim.','']
      ][key];
      const pairs=[key,...[0,1,2].filter(j=>j!==key)].map(j=>[labels[j],j===key?evidence:why[j]]);
      ask('proof',level,code,'truth',prompt,pairs,text);
    }
    claim(1,'access',`The ${item} at ${site} can be used indoors only.`,
      ['The item may be used indoors.','Indoors only secara langsung mengizinkan penggunaan di dalam.'],
      ['The item may be used outdoors.','Only membatasi penggunaan di dalam ruangan.'],
      ['Using the item costs money.','Aturan lokasi tidak memberi informasi biaya.']);
    claim(2,'hours',`At ${site}, staff are available to explain how the ${item} works from nine until noon every weekday. No staff are available on Sundays.`,
      ['Help is available at ten on Monday morning.','Senin termasuk hari kerja dan pukul sepuluh masuk rentang layanan.'],
      ['Staff can help on Sunday morning.','Teks menyatakan petugas tidak tersedia pada hari Minggu.'],
      ['Staff can help on Saturday afternoon.','Jadwal hanya mencakup hari kerja dan Minggu. Sabtu tidak dijelaskan.']);
    claim(3,'loan',`New members at ${site} may borrow the ${item} for up to two days. Returning members may keep it for up to five days. Extensions are never granted.`,
      ['Returning members may borrow the item for longer than new members.','Batas lima hari lebih panjang dari dua hari.'],
      ['A new member can keep it for three days with an extension.','Batasnya dua hari dan perpanjangan dilarang.'],
      ['New members pay a higher deposit.','Durasi pinjaman tidak memberi tahu besarnya uang jaminan.']);
    claim(4,'proposal',`${site} considered three proposals to ${task}. Two passed the technical review. The less expensive of those two was selected, although the rejected third proposal was cheaper than both.`,
      ['The selected proposal passed the technical review.','Pilihan akhir berasal dari dua proposal yang lolos pemeriksaan.'],
      ['The least expensive of all three proposals was selected.','Proposal ketiga lebih murah dari keduanya, tetapi ditolak.'],
      ['The winning team had worked at this site before.','Teks membandingkan harga dan kelayakan tanpa membahas pengalaman tim.']);
    claim(5,'baseline',`At ${site}, fewer faults were logged after the ${item} was replaced. In the same week, staff stopped recording minor faults. The old records do not distinguish minor faults from serious ones.`,
      ['The definition of a reportable fault changed.','Gangguan kecil berhenti dicatat sehingga kriteria pelaporan berubah.'],
      ['The old records separate faults by severity.','Catatan lama tidak membedakan gangguan kecil dan serius.'],
      ['The replacement reduced the number of serious faults.','Jumlah gangguan serius sebelum penggantian tidak dapat dipisahkan.']);

    infer(1,'use',`“I need to ${purpose},” said ${a}. ${b} pointed to the ${item} and said, “That is exactly what this is for.”`,
      'What is the item intended to do?',
      ['To '+purpose,'This is for merujuk pada keperluan yang disebut di awal.'],
      ...nearby.slice(1).map(([, ,thing,,, ,use])=>['To '+use,`Tujuan ini sesuai dengan ${thing}, bukan kebutuhan yang diutarakan.`]));
    const notice=[
      ['Leave this here. A member of staff will collect it.', 'To prevent visitors from moving it','Leave this here meminta orang membiarkan barang di tempatnya.'],
      ['Ask the front desk before you use this.', 'To require permission before use','Ask before you use meminta izin lebih dahulu.'],
      ['Tell reception if you notice any damage.', 'To get visitors to report damage','Tell reception meminta pengunjung melaporkan kerusakan.'],
      ['Return this to the main office by noon.', 'To set a return deadline','By noon menetapkan batas waktu pengembalian.']
    ];
    const n=i%4;
    infer(2,'label',`A label on the ${item} at ${site} reads “${notice[n][0]}”`,
      'Why was the label probably attached?',
      [notice[n][1],notice[n][2]],
      ...notice.filter((_,j)=>j!==n).map(([message,answer])=>[answer,`Tujuan itu cocok untuk pesan “${message}”`]));
    if(plural)infer(3,'caution',`${a} called the ${item} at ${site} “a poor fit, even if the price falls”. ${b}, however, recommended buying it at a discount.`,
      `Which description best captures ${a}’s view?`,
      ['Unconvinced even at a lower price','Poor fit menunjukkan ketidakcocokan yang tetap ada meski harga turun.'],
      ['Eager to buy at a discount','Usulan membeli berasal dari pembicara kedua.'],
      ['Satisfied with the current price','Harga yang lebih murah pun belum meyakinkannya.'],
      ['Undecided until the price falls','Even if menunjukkan pendapatnya tidak bergantung pada penurunan harga.']);
    else infer(3,'caution',`${a} described the ${item} at ${site} as “promising, if the early results hold up”. ${b} asked for another week of testing before making a decision.`,
      `Which description best captures ${a}’s view?`,
      ['Hopeful but cautious','Promising menyiratkan harapan dan if memberi syarat pada penilaian itu.'],
      ['Certain of success','Kata if menunjukkan hasilnya belum pasti.'],
      ['Completely opposed','Promising memberi penilaian awal yang positif.'],
      ['Uninterested in the results','Penilaiannya justru bergantung pada hasil awal.']);
    if(plural)infer(4,'comparison',`At ${site}, ${a} timed a demonstration of the ${item}. The first group had to set it up before using it. For the second group, the clock started after setup. Both groups received the same training.`,
      'Why might the second group appear faster?',
      ['Setup time was excluded for that group.','Jam kelompok kedua baru dimulai setelah persiapan.'],
      ['It received extra training.','Pelatihannya disebut sama.'],
      ['It used a different item.','Kedua kelompok mengikuti uji barang yang sama.'],
      ['No timing took place.','Waktu dicatat dengan titik awal berbeda.']);
    else infer(4,'comparison',`During a trial at ${site}, experienced staff learned to use the ${item} in one hour. New recruits needed three hours. Only the experienced staff received a demonstration before the trial.`,
      'What limits the comparison between the two groups?',
      ['The groups received different preparation.','Demonstrasi hanya diberikan kepada satu kelompok sehingga pengaruh pengalaman sulit dipisahkan.'],
      ['The groups tested different items.','Teks menyebut satu barang yang diuji bersama.'],
      ['The trial recorded no learning times.','Durasi satu dan tiga jam dilaporkan.'],
      ['All participants were new recruits.','Kelompok pertama sudah berpengalaman.']);
    if(plural)infer(5,'nonresponse',`After ${site} acquired the ${item}, complaints about it dropped by half. Over the same period the number of users fell by three quarters. The director took the lower complaint count as proof that complaints per user had fallen.`,
      'What is wrong with the director’s argument?',
      ['The user base shrank faster than the complaint count.','Jumlah keluhan tersisa setengah, sedangkan pengguna tinggal seperempat. Keluhan per pengguna justru dua kali lipat.'],
      ['The number of users grew.','Jumlah pengguna turun tiga perempat.'],
      ['The complaint count stayed constant.','Keluhan berkurang setengah.'],
      ['The two changes concern different periods.','Over the same period menegaskan periode yang sama.']);
    else infer(5,'nonresponse',`${site} emailed every user of the ${item}. One in four replied, and every respondent favored a replacement. The manager wrote that most users favored it. No follow-up took place.`,
      'Which assumption is needed for the manager’s conclusion?',
      ['Enough nonrespondents also support replacement.','Seperempat pengguna belum mencapai mayoritas. Dukungan tambahan harus berasal dari yang tidak menjawab.'],
      ['Every respondent uses the item daily.','Frekuensi penggunaan tidak menambah jumlah pendukung.'],
      ['Everyone who was invited replied.','Hanya satu dari empat orang membalas.'],
      ['The replacement costs less.','Harga tidak menetapkan pendapat mayoritas pengguna.']);

    if(plural)logic(1,'reason',`The training room at ${site} was flooded, so ${a} moved the demonstration of the ${item} online. The tutor was ready.`,
      'Why was the demonstration moved online?',
      ['The room was flooded.','So menghubungkan penyebab berupa banjir dengan perubahan tempat.'],
      ['The tutor was absent.','Pengajar sudah siap.'],['The item was broken.','Tidak ada keterangan tentang kerusakan barang.'],
      ['The event was cancelled.','Acara dipindah ke daring dan tetap berlangsung.']);
    else logic(1,'reason',`Training on the ${item} at ${site} was cancelled because the tutor was ill. The room and materials were ready.`,
      'Why was training cancelled?',
      ['The tutor was sick.','Because memperkenalkan alasan. Sick dan ill sepadan di sini.'],
      ['The room was unavailable.','Ruangan sudah siap.'],['The materials were missing.','Materi juga sudah siap.'],
      ['Nobody signed up.','Teks tidak memberi jumlah pendaftar.']);
    logic(2,'eligibility',`To use the ${item} at ${site}, visitors need both a badge and a ticket. ${a} has a badge only, ${b} has both, ${c} has neither, and ${d} has a ticket only.`,
      'Who meets both requirements?',
      [b,'Both menunjukkan dua syarat harus terpenuhi bersamaan.'],[a,'Orang ini belum memiliki tiket.'],
      [c,'Neither berarti kedua persyaratan belum terpenuhi.'],[d,'Orang ini belum memiliki tanda pengenal.']);
    if(plural)logic(3,'alternative',`At ${site} visitors must have both a permit and a guide to use the ${item}. ${a} has a permit but no guide.`,
      `Which requirement does ${a} still need to meet?`,
      ['Find a guide.','Both menunjukkan dua syarat wajib. Pendamping belum ada.'],
      ['Get a permit.','Izin sudah dimiliki.'],['Pay a fee.','Aturan tidak menyebut pembayaran.'],
      ['None. The permit is enough.','And tidak memberi pilihan antara izin dan pendamping.']);
    else logic(3,'alternative',`${site} allows a visitor to use the ${item} if the visitor has a permit or is accompanied by a guide. No other conditions apply. ${a} has no permit but is with a guide.`,
      `What follows for ${a}?`,
      ['The guide is sufficient for access.','Or menyatakan salah satu syarat cukup. Pendamping sudah ada.'],
      ['A permit is still required.','Izin hanya satu dari dua jalur akses.'],
      ['The guide must also hold a permit.','Tidak ada aturan tambahan untuk pemandu.'],
      ['The visitor must wait until tomorrow.','Aturan tidak menyebut penundaan.']);
    if(plural)logic(4,'contrapositive',`At ${site}, every approved request to ${task} has a reference number. Some rejected requests also have numbers. The request from ${a} has a number.`,
      'What can be concluded about this request?',
      ['Its approval status is uncertain.','Permohonan yang disetujui maupun yang ditolak bisa memiliki nomor.'],
      ['It must have been approved.','Adanya nomor tidak cukup membuktikan persetujuan.'],
      ['It must have been rejected.','Permohonan yang disetujui juga bernomor.'],
      ['It cannot be processed.','Teks tidak memberikan aturan pemrosesan.']);
    else logic(4,'contrapositive',`At ${site}, every approved request to ${task} has a reference number. Some rejected requests also have numbers. The request from ${a} has no reference number.`,
      'Which conclusion is certain?',
      ['The request has not been approved.','Semua permohonan yang disetujui memiliki nomor. Ketiadaan nomor menyingkirkan persetujuan.'],
      ['The request was definitely rejected.','Permohonan mungkin masih menunggu keputusan.'],
      ['Every numbered request was approved.','Ada permohonan ditolak yang juga memiliki nomor.'],
      ['The request was approved without a number.','Hal ini bertentangan dengan syarat wajib nomor.']);
    logic(5,'exceptions',`To ${task} at ${site}, staff must have training and either written consent or a supervisor present. Only the training requirement is waived for specialists. ${a} is a specialist working alone without consent. ${b} is trained and supervised. ${c} is untrained and has consent. ${d} is trained but has neither consent nor supervision. Only ${a} is a specialist.`,
      'Who satisfies the full rule?',
      [b,'Pelatihan terpenuhi dan pengawas hadir. Izin tertulis hanya diperlukan jika tanpa pengawas.'],
      [a,'Pengecualian hanya berlaku bagi pelatihan. Syarat kedua belum dipenuhi.'],
      [c,'Izin tidak menggantikan pelatihan bagi orang yang bukan spesialis.'],
      [d,'Pelatihan saja belum cukup tanpa salah satu dari dua syarat tambahan.']);
  }
}
