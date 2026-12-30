// Supplement the canonical lessons. IDs, notes, bookmarks and exercises stay with R25.
// Rows are affirmative, negative and interrogative, each with its Indonesian meaning.
const form=(title,pattern,positive,negative,question)=>({title,pattern,rows:[positive,negative,question]});
const entry=(id,keywords,word,error,correction,reason,...forms)=>({id,keywords,word,error,correction,reason,forms});

export const grammarGroups=[
  {name:'Kelas kata dan frasa',items:[
    entry('parts','kelas kata noun verb adjective adverb kata sifat kata keterangan','carefully',
      'She drives careful.','She drives carefully.','Careful menjelaskan orang atau benda. Carefully menjelaskan cara mengemudi.',
      form('Adverb untuk menjelaskan tindakan','Subjek + kata kerja + keterangan cara',
        ['She drives carefully.','Dia mengemudi dengan hati-hati.'],
        ['She does not drive carefully.','Dia tidak mengemudi dengan hati-hati.'],
        ['Does she drive carefully?','Apakah dia mengemudi dengan hati-hati?'])),
    entry('phrase','frasa nomina frasa kata benda subject verb agreement singular plural','box',
      'The box of pens are on the desk.','The box of pens is on the desk.','Cocokkan kata kerja dengan box yang tunggal. Pens menjelaskan isi kotak.',
      form('Menentukan kata inti','Penentu + kata benda inti + of + pelengkap',
        ['The box of pens is on the desk.','Kotak berisi pulpen itu ada di atas meja.'],
        ['The box of pens is not on the desk.','Kotak berisi pulpen itu tidak ada di atas meja.'],
        ['Is the box of pens on the desk?','Apakah kotak berisi pulpen itu ada di atas meja?']))
  ]},
  {name:'Susunan kalimat, aktif dan pasif',items:[
    entry('sentence','struktur kalimat subjek predikat objek pola kalimat nominal nonverbal to be','ready',
      'Do you ready?','Are you ready?','Ready adalah kata sifat. Letakkan bentuk be yang sesuai di depan subjek untuk bertanya.',
      form('Menyatakan keadaan sekarang','Subjek + am, is atau are + pelengkap',
        ['You are ready.','Kamu siap.'],
        ['You are not ready.','Kamu tidak siap.'],
        ['Are you ready?','Apakah kamu siap?'])),
    entry('passive','kalimat aktif dan pasif active voice passive voice diubah menjadi pasif','deliver',
      'The orders were deliver.','The orders were delivered.','Pada bentuk pasif, ikuti be dengan bentuk ketiga kata kerja. Waktu dan jumlah menentukan bentuk be.',
      form('Aktif · fokus pada pelaku','Subjek + kata kerja lampau + objek',
        ['Rina delivered the orders.','Rina mengantar pesanan itu.'],
        ['Rina did not deliver the orders.','Rina tidak mengantar pesanan itu.'],
        ['Did Rina deliver the orders?','Apakah Rina mengantar pesanan itu?']),
      form('Pasif · fokus pada penerima tindakan','Objek semula + was atau were + bentuk ketiga',
        ['The orders were delivered.','Pesanan itu diantar.'],
        ['The orders were not delivered.','Pesanan itu tidak diantar.'],
        ['Were the orders delivered?','Apakah pesanan itu diantar?']))
  ]},
  {name:'Tenses',items:[
    entry('present','simple present tense present simple kebiasaan do does does not','study',
      'Does she studies?','Does she study?','Does sudah menandai subjek she. Sesudah does atau does not, gunakan study tanpa akhiran.',
      form('Menyatakan kebiasaan','He, she, it + kata kerja dengan -s atau -es',
        ['She studies.','Dia belajar.'],
        ['She does not study.','Dia tidak belajar.'],
        ['Does she study?','Apakah dia belajar?'])),
    entry('ongoing','present continuous tense present progressive sedang berlangsung','run',
      'They are run now.','They are running now.','Setelah are, tindakan yang sedang berlangsung memakai bentuk -ing. Gandakan n pada run.',
      form('Kegiatan yang sedang terjadi','Subjek + am, is atau are + kata kerja berakhiran -ing',
        ['They are running now.','Mereka sedang berlari sekarang.'],
        ['They are not running now.','Mereka tidak sedang berlari sekarang.'],
        ['Are they running now?','Apakah mereka sedang berlari sekarang?'])),
    entry('past','simple past tense present perfect tense past simple lampau did have has','write',
      'Did you wrote it?','Did you write it?','Did sudah menunjukkan waktu lampau. Gunakan bentuk dasar write. Setelah have atau has, gunakan written.',
      form('Simple past · waktu sudah selesai','Subjek + kata kerja lampau',
        ['You wrote a letter yesterday.','Kamu menulis surat kemarin.'],
        ['You did not write a letter yesterday.','Kamu tidak menulis surat kemarin.'],
        ['Did you write a letter yesterday?','Apakah kamu menulis surat kemarin?']),
      form('Present perfect · hasilnya penting sekarang','Subjek + have atau has + bentuk ketiga',
        ['You have written the letter.','Kamu sudah menulis surat itu.'],
        ['You have not written the letter yet.','Kamu belum menulis surat itu.'],
        ['Have you written the letter yet?','Apakah kamu sudah menulis surat itu?'])),
    entry('future','simple future tense future continuous tense future perfect tense be going to rencana masa depan','finish',
      'She will finishes early.','She will finish early.','Gunakan bentuk dasar setelah will, termasuk untuk she.',
      form('Will · prediksi','Subjek + will + kata kerja dasar',
        ['She will finish early.','Dia akan selesai lebih awal.'],
        ['She will not finish early.','Dia tidak akan selesai lebih awal.'],
        ['Will she finish early?','Apakah dia akan selesai lebih awal?']),
      form('Going to · rencana','Subjek + am, is atau are + going to + kata kerja dasar',
        ['She is going to travel.','Dia berencana bepergian.'],
        ['She is not going to travel.','Dia tidak berencana bepergian.'],
        ['Is she going to travel?','Apakah dia berencana bepergian?']),
      form('Future continuous · sedang berlangsung nanti','Subjek + will be + kata kerja berakhiran -ing',
        ['She will be working at noon.','Nanti siang dia akan sedang bekerja.'],
        ['She will not be working at noon.','Nanti siang dia tidak sedang bekerja.'],
        ['Will she be working at noon?','Apakah nanti siang dia sedang bekerja?']),
      form('Future perfect · selesai sebelum tenggat','Subjek + will have + bentuk ketiga',
        ['She will have finished by noon.','Saat tengah hari nanti, dia sudah selesai.'],
        ['She will not have finished by noon.','Saat tengah hari nanti, dia belum selesai.'],
        ['Will she have finished by noon?','Apakah dia sudah selesai saat tengah hari nanti?']))
  ]},
  {name:'Pola lanjutan',items:[
    entry('requests','permintaan sopan izin modal could meminta bantuan','borrow',
      'Could I to borrow this?','Could I borrow this?','Setelah could dan subjek, pakai bentuk dasar tanpa to. Could I meminta izin, sedangkan Could you meminta bantuan.',
      form('Could · menyarankan dan meminta dengan sopan','Subjek + could + kata kerja dasar',
        ['We could borrow a pen.','Kita bisa meminjam pulpen.'],
        ['We could not borrow a pen.','Kita tidak bisa meminjam pulpen.'],
        ['Could we borrow a pen?','Bolehkah kami meminjam pulpen?'])),
    entry('conditionals','conditional sentences if clause kalimat pengandaian kalimat bersyarat','rain',
      'If it rains, I will stayed home.','If it rains, I will stay home.','Pada hasil yang mungkin terjadi, gunakan will diikuti kata kerja dasar. Untuk pengandaian, pasangkan bentuk lampau dengan would.',
      form('First conditional · kemungkinan nyata','If + simple present, subjek + will + kata kerja dasar',
        ['If it rains, you will stay home.','Jika hujan, kamu akan tetap di rumah.'],
        ['If it rains, you will not stay home.','Jika hujan, kamu tidak akan tetap di rumah.'],
        ['Will you stay home if it rains?','Apakah kamu akan tetap di rumah jika hujan?']),
      form('Second conditional · situasi khayalan','If + simple past, subjek + would + kata kerja dasar',
        ['If you had time, you would travel.','Seandainya ada waktu, kamu akan bepergian.'],
        ['If you had time, you would not travel.','Seandainya ada waktu, kamu tidak akan bepergian.'],
        ['Would you travel if you had time?','Apakah kamu akan bepergian seandainya ada waktu?'])),
    entry('relative-clauses','relative clause adjective clause klausa relatif klausa pembatas who which that','teach',
      'The woman who she teaches us is here.','The woman who teaches us is here.','Who sudah menjadi subjek teaches. Jangan menambahkan she lagi.',
      form('Who · menjelaskan orang','Kata benda orang + who + predikat penjelas + predikat utama',
        ['The woman who teaches us is here.','Perempuan yang mengajar kami ada di sini.'],
        ['The woman who teaches us is not here.','Perempuan yang mengajar kami tidak ada di sini.'],
        ['Is the woman who teaches us here?','Apakah perempuan yang mengajar kami ada di sini?'])),
    entry('synthesis','hedging synthesis sintesis argumen akademik kemungkinan modal may might','suggest',
      'The findings may suggests a link.','The findings may suggest a link.','May menunjukkan kemungkinan dan diikuti bentuk dasar. Pertanyaan dengan might dapat dipakai untuk menguji dugaan secara hati-hati.',
      form('Membatasi kepastian klaim','Subjek + may atau might + kata kerja dasar',
        ['The findings might suggest a link.','Temuan itu mungkin menunjukkan hubungan.'],
        ['The findings might not suggest a link.','Temuan itu mungkin tidak menunjukkan hubungan.'],
        ['Might the findings suggest a link?','Mungkinkah temuan itu menunjukkan hubungan?']))
  ]}
];

const rules=new Map(grammarGroups.flatMap(group=>group.items.map(rule=>[rule.id,rule])));
const labels=['Positif','Negatif','Interogatif'];

// The existing lesson reader renders HTML. All copy here is authored with the lesson.
export const grammarBook={
  keywords(id){
    const rule=rules.get(id);
    if(!rule)return '';
    return [rule.keywords,rule.word,rule.correction,...rule.forms.flatMap(f=>[f.title,f.pattern,...f.rows.flat()])].join(' ');
  },
  render(id){
    const rule=rules.get(id);
    if(!rule)return '';
    const forms=rule.forms.map(f=>`<section class="grammar-form">
      <h3>${f.title}</h3><p>${f.pattern}</p>
      <table aria-label="${f.title}"><tbody>${f.rows.map(([en,indo],i)=>`<tr>
        <th scope="row">${labels[i]}</th><td><strong lang="en">${en}</strong><span>${indo}</span></td>
      </tr>`).join('')}</tbody></table></section>`).join('');
    return `<section class="grammar-rule">
      <h2>Pola dan contoh</h2>${forms}
      <div class="grammar-fix"><h3>Kesalahan umum</h3>
        <div>Keliru <del lang="en">${rule.error}</del></div>
        <div>Benar <strong lang="en">${rule.correction}</strong></div>
        <p>${rule.reason}</p>
      </div>
      <div class="study-actions"><a href="#kamus/cari/${rule.word}">Kamus · ${rule.word}</a>
        <a href="#belajar/grammar">Indeks Grammar Book</a></div>
    </section>`;
  }
};
