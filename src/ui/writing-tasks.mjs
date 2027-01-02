const ibt='TOEFL iBT';
const academic='IELTS Academic';
const general='IELTS General Training';
const essayCriteria=[
  ['Posisi dan relevansi','Jawab kedua sisi pertanyaan atau seluruh bagiannya. Nyatakan posisi yang konsisten.'],
  ['Pengembangan','Dukung tiap alasan dengan penjelasan atau contoh yang terkait.'],
  ['Keterpaduan','Gunakan paragraf dengan urutan yang membantu pembaca mengikuti argumen.'],
  ['Bahasa','Periksa ketepatan pilihan kata, struktur, dan bentuk kata kerja.']
];

export const writingTasks=[
  {
    id:'sentence',level:'Kalimat',format:'Umum',title:'Susun kalimat',
    prompt:'Arrange the fragments to make a sentence. Add punctuation and capitals where needed.',
    cues:['after lunch','the reading group','meets','in the courtyard'],
    example:'On Fridays, the science club meets in the lab.',
    modelAnswer:'The reading group meets in the courtyard after lunch.',
    criteria:[['Struktur','Susun kelompok subjek, verba utama, dan keterangan.'],['Kelengkapan','Gunakan semua potongan satu kali dan akhiri dengan tanda baca.']]
  },
  {
    id:'paragraph',level:'Paragraf',format:'Umum',title:'Paragraf tentang ruang belajar',
    prompt:'Explain how students find and reserve a quiet place to study at your library. Start with a main idea, then add a practical detail.',
    example:'The library makes group work easier. For example, students can book a room online before they arrive.',
    criteria:[['Ide utama','Nyatakan satu hal yang ingin pembaca pahami.'],['Dukungan','Tambahkan detail seperti cara memesan, kapan, atau siapa yang boleh memakai ruang.'],['Tata bahasa','Periksa subjek utama dan kecocokannya dengan verba.']]
  },
  {
    id:'essay',level:'Esai',format:'Umum',title:'Esai tentang pilihan transportasi',
    prompt:'Should a town spend more on shaded walking paths or on short-distance bus routes? Explain your choice and discuss one drawback.',
    example:'A bus route can connect areas that are too far apart to reach on foot.',
    criteria:essayCriteria
  },
  {
    id:'ibt-sentence',level:'Kalimat',format:ibt,title:'Build a Sentence',
    prompt:'A classmate asks why the workshop was moved. Arrange the fragments to make a complete reply.',
    cues:['because the lab was closed','the workshop','to Friday','was moved'],
    example:'The field trip was moved to Thursday because the buses were unavailable.',
    modelAnswer:'The workshop was moved to Friday because the lab was closed.',
    criteria:[['Makna','Jawab pertanyaan teman dengan informasi dari potongan.'],['Susunan','Tempatkan subjek, verba pasif, waktu baru, dan klausa alasan dengan tepat.']]
  },
  {
    id:'ibt-email',level:'Paragraf',format:ibt,title:'Write an Email',
    prompt:'Your project team needs a projector on Thursday. Write an email to the campus equipment desk. Explain the purpose, ask how to collect the equipment, and propose a pickup time.',
    example:'Could you let us know where to collect the projector?',
    criteria:[['Tujuan email','Sampaikan alasan menghubungi meja peralatan sejak awal.'],['Tindakan','Minta petunjuk pengambilan dan usulkan jam yang jelas.'],['Pembaca dan bahasa','Gunakan pembuka, permintaan, dan penutup yang sesuai dengan staf kampus.']]
  },
  {
    id:'ibt-discussion',level:'Paragraf',format:ibt,title:'Write for an Academic Discussion',
    prompt:'A lecturer asks whether lecture notes should be shared before class. Nora thinks early access helps students prepare. Bao worries that students may stop taking their own notes. Add your view and one original example.',
    example:'Early access would be especially useful in a class with unfamiliar technical terms.',
    criteria:[['Kontribusi','Tanggapi pertanyaan dosen dengan pendapat yang menambah sesuatu pada diskusi.'],['Dukungan','Hubungkan alasan atau contoh dengan pendapatmu.'],['Keterbacaan','Pakai kosakata dan struktur yang cukup jelas untuk peserta diskusi.']]
  },
  {
    id:'academic-chart',level:'Esai',format:academic,title:'Task 1 · Deskripsi data',
    prompt:'Summarise the table by selecting the main features and making relevant comparisons. Describe the information shown.',
    chart:{title:'Daily visits to two campus study spaces',years:['2023','2024','2025'],rows:[
      ['Atrium',90,130,170],['Quiet Room',160,145,120]
    ]},
    example:'The two spaces followed opposite trends over the period.',
    criteria:[['Overview','Rangkum pola utama dan bandingkan arah perubahan.'],['Data','Gunakan angka dan tahun yang tersedia untuk mendukung perbandingan. Hindari menebak penyebab.'],['Organisasi dan bahasa','Kelompokkan informasi dan gunakan ungkapan perbandingan yang tepat.']]
  },
  {
    id:'general-letter',level:'Esai',format:general,title:'Task 1 · Surat',
    prompt:'You borrowed a tool from your neighbour and broke it while repairing a shelf. Write a letter to your neighbour.',
    cues:['Explain what happened.','Apologise and offer a solution.','Say when you can return or replace the tool.'],
    example:'I’m sorry the handle cracked while I was using the tool.',
    criteria:[['Tujuan dan poin','Jelaskan kejadian, minta maaf, dan sebutkan solusi serta waktunya.'],['Nada surat','Sesuaikan sapaan dan pilihan kata dengan tetangga yang kamu kenal.'],['Organisasi dan bahasa','Gunakan paragraf yang jelas dan detail yang mudah ditindaklanjuti.']]
  },
  {
    id:'academic-essay',level:'Esai',format:academic,title:'Task 2 · Esai',
    prompt:'Some universities require students to take a course outside their main field. Discuss one benefit and one drawback, then give your opinion.',
    example:'A course in another field can introduce students to unfamiliar methods of solving problems.',
    criteria:essayCriteria
  },
  {
    id:'general-essay',level:'Esai',format:general,title:'Task 2 · Esai',
    prompt:'Many workplaces allow staff to change their starting and finishing times. Do the advantages of flexible hours outweigh the disadvantages?',
    example:'Flexible hours may help staff avoid the busiest commuting period.',
    criteria:essayCriteria
  }
];

export const writingTask=id=>writingTasks.find(task=>task.id===id);
