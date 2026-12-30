// Stable lesson IDs and Kamus numbers keep old bookmarks and attempts usable.
// Each pair names two topics with three companion sheets each.
const curriculum=(()=>{
  const levels=[
    ['Pre-basic','Dari kata ke perkenalan','Kenali kata, susun kalimat pendek, lalu perkenalkan diri.'],
    ['Basic','Percakapan sehari-hari','Ceritakan rutinitas, minta bantuan, dan bicarakan rencana.'],
    ['Intermediate','Makna dan konteks','Tafsirkan kosakata dan jelaskan peristiwa dari sudut pandang berbeda.'],
    ['Upper-intermediate','Membaca dengan teliti','Hubungkan gagasan dan periksa setiap klaim terhadap bukti dalam bacaan.'],
    ['Advanced','Argumen dan bukti','Bandingkan pandangan, tafsirkan data, dan tulis simpulan yang terukur.']
  ].map(([name,title,goal],i)=>({name,title,goal,number:i+1}));
  const outline=[
    ['parts',1,3,'Cari kata yang menerangkan tindakan drives. Ubah sifat careful menjadi keterangan cara.'],
    ['phrase',5,10,'Singkirkan bagian of pencils untuk sementara. Periksa jumlah benda yang tersisa sebelum memilih be.'],
    ['daily-words',2,6,'Bayangkan silsilah keluarga. Cari hubungan antaranak dari dua saudara kandung.'],
    ['sentence',8,9,'Garisbawahi subjek dan objek. Pertanyaan mana yang mengganti subjek? Pada pertanyaan lain, pindahkan penanda lampau ke kata bantu.'],
    ['introductions',4,7,'Balas sapaan dengan ungkapan yang sama, lalu tambahkan satu kata yang berarti juga.'],
    ['present',11,13,'He memerlukan kata bantu negatif untuk orang ketiga tunggal. Kembalikan watches ke bentuk dasar.'],
    ['ongoing',15,18,'Look menunjukkan peristiwa yang sedang terjadi. Sesuaikan be dengan children, lalu periksa ejaan run saat ditambah -ing.'],
    ['requests',14,20,'Tentukan siapa yang akan memakai telepon. Tempatkan orang itu setelah could, lalu gunakan bentuk dasar kata kerja.'],
    ['past',12,17,'Since menandai titik awal yang masih terhubung ke sekarang. Pilih have atau has untuk I, lalu gunakan V3.'],
    ['future',16,19,'By Friday menandai tenggat. Untuk hasil yang sudah selesai pada waktu itu, susun will, have, lalu V3.'],
    ['context',21,22,'Perhatikan jumlah jatah air. Apakah setiap keluarga mendapat banyak atau hanya sedikit?'],
    ['affixes',23,24,'Buat satu frasa dengan student dan satu kalimat dengan reads. Tentukan mana yang menjelaskan orang dan mana yang menjelaskan cara.'],
    ['passive',27,28,'Pindahkan the invitations ke depan. Gunakan be lampau untuk subjek jamak, lalu V3 dari send.'],
    ['conditionals',29,30,'Bandingkan kenyataan dengan pengandaian. Cari pasangan untuk if + bentuk lampau pada bagian hasil.'],
    ['learning',25,26,'Bayangkan lompatan yang jauh. Kaitkan gambaran itu dengan seberapa cepat kemampuan temanmu berubah.'],
    ['idioms',31,32,'Kata feeling memberi petunjuk tentang keadaan tubuh. Pikirkan alasan seseorang mungkin perlu istirahat.'],
    ['relative-clauses',33,34,'Nama orang sudah jelas. Ganti pengulangan namanya dengan kata penghubung, lalu sisipkan informasi itu di antara dua koma.'],
    ['sequence',37,38,'Pisahkan kedua bagian di sekitar because. Bagian mana yang menjawab pertanyaan “Why did the water level drop?”'],
    ['toefl-detail',36,39,'Bandingkan jarak suhu antara dua musim saat yang dingin makin dingin dan yang panas makin panas.'],
    ['truth',35,40,'Bandingkan kegiatan yang disebut dalam teks dengan klaim. Apakah informasi jam buka juga menentukan jam tutup?'],
    ['headings',44,46,'Cari satu akibat yang muncul dalam kedua contoh. Judul harus mencakup antrean dan tugas berulang.'],
    ['opinions',47,48,'Perhatikan pemilik kata kerja believes. Frasa unlike menandai perbedaan pandangan.'],
    ['toefl-purpose',41,45,'Bandingkan prediksi dan contoh yang dipilih. Tentukan apakah contoh menguatkan atau mempertanyakan teori.'],
    ['charts',42,43,'Hitung selisih kedua angka. Tempatkan selisih setelah by dan angka akhir setelah to.'],
    ['synthesis',49,50,'Mulai dengan While dan laporan pertama. Setelah koma, sebutkan sumber kedua beserta hasilnya.']
  ];
  const companion=n=>[n,51+(n-1)*3,52+(n-1)*3,53+(n-1)*3];
  const units=outline.map(([id,a,b,hint],i)=>({
    id,hint,index:i,level:levels[Math.floor(i/5)],number:i%5+1,
    lesson:lessons.find(l=>l.id===id),chapters:[...companion(a),...companion(b)]
  }));
  const byId=new Map(units.map(u=>[u.id,u]));
  const get=id=>byId.get(id);
  const mapUrl=unit=>'belajar/peta/'+unit.level.number;
  const practice=id=>'bank/bab/'+id;
  // Order guides the learner, never locks access. Only actual, completed
  // questions from R05 can mark mastery. Reading and placement never do.
  function plan({results,memory,checks,last,lastOpenedAt=0,placement}){
    const steps=units.map(unit=>{
      const {id}=unit;
      const draft=checks.drafts['cek-'+id];
      const record=memory['lesson/'+id];
      const score=results.get(id);
      const retry=!score.mastered&&score.count===mastery.sample;
      const status=draft?'Cek tertunda':score.mastered?'Dikuasai':retry?'Perlu latihan':
        record?.level===0?'Perlu diulang':record?'Dibaca':score.count?'Mulai berlatih':
        id===last?'Sedang dibaca':'Belum mulai';
      return {...unit,...score,status,draft,retry,read:!!record,again:record?.level===0};
    });
    const pending=steps.filter(s=>s.draft).sort((a,b)=>b.draft.started-a.draft.started)[0];
    const recent=checks.history.find(a=>lessonChecks.get(a.pack)&&a.order?.length&&a.answers?.length===a.order.length);
    const checked=recent&&lessonChecks.get(recent.pack).lesson;
    const focus=steps.find(s=>s.id===(recent&&recent.time>=lastOpenedAt?checked:last));
    const placed=placement&&['practice','tie'].includes(placement.reason)&&
      placement.time>Math.max(lastOpenedAt,recent?.time||0)&&
      steps.find(s=>s.id===placement.target&&!s.mastered);
    const remaining=steps.filter(s=>!s.mastered);
    const next=focus&&remaining.find(s=>s.index>=focus.index);
    const target=pending||placed||next||remaining[0];
    return {steps,target,...suggestion(target,target===placed),mastered:steps.length-remaining.length};
  }
  function suggestion(step,placed=false){
    if(!step)return {};
    if(step.draft)return {action:'Lanjut cek',to:'latihan/cek-'+step.id};
    const to='belajar/'+step.id;
    if(placed)return {action:'Saran tes awal',to};
    if(step.retry||step.again)return {action:'Pelajari lagi',to};
    if(step.read)return {action:'Cek penguasaan',to:practice(step.id)};
    return {action:step.status==='Sedang dibaca'?'Lanjut membaca':'Mulai belajar',to};
  }
  return {levels,units,get,mapUrl,practice,plan,suggestion};
})();
