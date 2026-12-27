// One lesson and one review record, with a separate bookmarkable URL for each section.
function sentenceLesson(lesson) {
  const sections = [
    ['', 'Susunan', structure],
    ['pola', 'Pola waktu', patterns],
    ['tanya', 'Pertanyaan', questions]
  ];
  const current = sections.find(([key]) => key === location.hash.split('/')[2]) || sections[0];
  const url = key => '#belajar/sentence' + (key ? '/' + key : '');
  const next = sections[sections.indexOf(current) + 1];
  return `<div class="sentence">
    <div class="sentence-tabs" role="navigation" aria-label="Bagian materi">
      ${sections.map(([key, label]) => `<a href="${url(key)}" ${key === current[0] ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
    </div>
    ${current[2]()}
    ${next ? `<a class="sentence-next" href="${url(next[0])}">Lanjut ke ${next[1]} ${ico('chevron-right',16)}</a>` : ''}
  </div>
  <div class="sentence-handout">
    ${sheet(1,'Susunan kalimat dan pemilihan predikat',structure(true) + questions(true))}
    ${sheet(2,'Pola waktu, aktif dan pasif',patterns(true))}
  </div>`;

  function sheet(page, title, body) {
    return `<section class="sentence-sheet">
      <header><b>Rung</b> Grammar dasar <span>Materi bahasa Inggris</span></header>
      <h2>${title}</h2>
      ${body}
      <footer><span>${lesson.title}</span><b>${page} / 2</b></footer>
    </section>`;
  }

  function structure(print = false) {
    const parts = [
      ['Subjek', 'Rani', 'Rani'],
      ['Kata kerja', 'checks', 'memeriksa'],
      ['Objek', 'the report', 'laporan itu'],
      ['Waktu', 'every morning.', 'setiap pagi.']
    ];
    const breakdown = `<div class="${print?'sheet-parts':'sentence-parts'}">${parts.map(([role, en, id]) =>
      `<div><span>${role}</span><strong lang="en">${en}</strong>${id}</div>`).join('')}</div>`;
    if (print) return `${breakdown}
      <p>Subjek adalah orang atau hal yang dibicarakan. Predikat menyatakan tindakan atau keadaannya. Pada contoh di atas, predikatnya adalah <em>checks the report every morning</em>.</p>
      <p><strong>Objek</strong> menerima tindakan. <strong>Pelengkap</strong> menjelaskan subjek, misalnya <em>careful</em> dalam <em>Rani is careful</em>. <strong>Keterangan</strong> menjelaskan waktu, tempat, atau cara. <em>Rani sleeps</em> sudah lengkap tanpa objek.</p>
      <h3>Cara memilih predikat</h3>
      <ol>
        <li><strong>Pilih kata sesuai makna.</strong> “Teliti” berarti <em>careful</em>. “Memeriksa” berarti <em>check</em>.</li>
        <li><strong>Pilih jenis predikat.</strong> Pola nonverbal memakai <em>be</em> untuk menyatakan sifat, identitas, atau lokasi. Pola verbal memakai verba utama untuk tindakan (<em>checks</em>) atau keadaan (<em>knows</em>).</li>
        <li><strong>Pilih fokus.</strong> Aktif menonjolkan pelaku (<em>Rani checks the report</em>). Dalam bentuk pasif, objek menjadi subjek (<em>The report is checked by Rani</em>). Periksa peran subjek sebelum mengandalkan awalan “di-”.</li>
        <li><strong>Tentukan situasi waktunya.</strong> Pilih pola di halaman 2 dan sesuaikan dengan subjek.</li>
      </ol>`;
    return `<p>${lesson.intro}</p>
      ${breakdown}
      <p>${lesson.rule} Di sini, seluruh bagian <em>checks the report every morning</em> adalah predikat.</p>
      <h2>Apa yang mengikuti kata kerja?</h2>
      <ul>
        <li><strong>Objek</strong> menerima tindakan. Apa yang Rani periksa? <em>The report</em> (laporan itu).</li>
        <li><strong>Pelengkap subjek</strong> menjelaskan subjek. Dalam <em>Rani is careful</em>, kata <em>careful</em> menjelaskan sifat Rani.</li>
        <li><strong>Keterangan</strong> memberi tahu kapan (<em>every morning</em>), di mana (<em>at home</em>), atau bagaimana (<em>carefully</em>).</li>
      </ul>
      <p><em>Rani sleeps</em> sudah lengkap. Kata kerja <em>sleep</em> tidak memerlukan objek.</p>
      <h2>Cara memilih predikat</h2>
      <ol>
        <li><strong>Pilih kata sesuai maksudmu.</strong> “Teliti” berarti <a href="#kamus/cari/careful">careful</a>. “Memeriksa” berarti <a href="#kamus/cari/check">check</a>.</li>
        <li><strong>Tentukan peran kata kerja.</strong> Gunakan <em>be</em> untuk menghubungkan Rani dengan sifat (<em>is careful</em>), identitas (<em>is a student</em>), atau lokasi (<em>is at home</em>). Dalam pola yang sering disebut nonverbal ini, <em>be</em> tetap kata kerja. Verba utama bisa menyatakan tindakan (<em>Rani checks the report</em>) atau keadaan (<em>I know the answer</em>).</li>
        <li><strong>Pilih fokus.</strong> Aktif menonjolkan pelaku, seperti <em>Rani checks the report</em>. Untuk menonjolkan laporan, jadikan objek tadi subjek pasif. Hasilnya <em>The report is checked by Rani</em>. Periksa peran subjek sebelum mengandalkan awalan “di-” dalam terjemahan.</li>
        <li><strong>Tentukan waktu dan bentuk.</strong> Apakah ini kebiasaan, kejadian yang selesai, atau kegiatan yang masih berjalan? Sesuaikan juga kata kerja dengan subjek.</li>
        <li><strong>Jika ingin bertanya,</strong> tentukan bagian yang belum kamu ketahui sebelum memilih kata bantu.</li>
      </ol>
      <div class="s-highlight"><strong>Satu kata, tiga fungsi</strong>
        <p><em>She is ready.</em> Kata <em>is</em> menghubungkan subjek dengan sifatnya.</p>
        <p><em>She is checking the report.</em> Di sini <em>is</em> membantu menyatakan proses yang sedang berlangsung.</p>
        <p><em>The report is checked daily.</em> Di sini <em>is</em> membantu membentuk pasif.</p>
      </div>`;
  }

  function table(title, columns, rows) {
    return `<table aria-label="${title}">
      <thead><tr>${columns.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(row => `<tr>${row.map(([label, example], i) => {
        const cell = `<strong>${label}</strong>${example ? `<span>${example}</span>` : ''}`;
        return i === 0 ? `<th scope="row">${cell}</th>` : `<td><small aria-hidden="true">${columns[i]}</small>${cell}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table>`;
  }

  function patterns(print = false) {
    const intro = print ? `<div class="sheet-forms"><span>V1 · dasar <b>write</b></span><span>V2 · lampau <b>wrote</b></span><span>V3 · past participle <b>written</b></span><span>V-ing · bentuk -ing <b>writing</b></span></div>` :
      `<p>Baca setiap pola mulai <strong>setelah subjek</strong>. Tekan bentuk kata berikut untuk membukanya di Kamus.</p>
      <div class="sentence-forms">${[['V1','write'], ['V2','wrote'], ['V3','written'], ['V-ing','writing']].map(([name, word]) =>
        `<a href="#kamus/cari/${word}">${name} · ${word}</a>`).join('')}</div>
      <p>V1 adalah bentuk dasar, V2 bentuk lampau, V3 bentuk <em>past participle</em>, dan V-ing bentuk berakhiran <em>-ing</em>.</p>`;
    const content = `${intro}
      <h2>Keadaan dengan <em>be</em>${print?' · nonverbal':''}</h2>
      ${table('Empat pola be', ['Bentuk dan situasi','Sebelum pelengkap'], [
        [['Simple present','Keadaan sekarang atau fakta umum'], ['am/is/are','Rani is at home now.']],
        [['Simple past','Keadaan pada waktu lampau yang sudah selesai'], ['was/were','Rani was at home yesterday.']],
        [['Simple future','Prediksi keadaan mendatang'], ['will be','Rani will be at home tomorrow.']],
        [['Present perfect','Keadaan yang masih berlangsung sejak dulu'], ['have/has been','Rani has been at home since noon.']]
      ])}
      <p>Gunakan <em>I am</em>, <em>he/she/it is</em>, dan <em>you/we/they are</em>. Untuk masa lampau, gunakan <em>I/he/she/it was</em> dan <em>you/we/they were</em>. Untuk bentuk perfect, gunakan <em>he/she/it has</em> dan <em>I/you/we/they have</em>.</p>
      <h2>Aktif dan pasif${print?' · verbal':''}</h2>
      ${print ? '<p>Baca pola setelah subjek. Untuk pasif, pindahkan objek ke posisi subjek dan pertahankan waktunya.</p>' :
        '<p>Pindahkan <em>the report</em> ke posisi subjek dan pertahankan waktunya. Nama pelaku boleh dihilangkan jika sudah jelas.</p>'}
      ${table('Enam pola aktif dan pasif', ['Bentuk dan situasi','Aktif','Pasif'], [
        [['Simple present','Rutinitas atau fakta'], ['V1 atau V1 + s/es','Rani checks the report daily.'], ['am/is/are + V3','The report is checked daily.']],
        [['Simple past','Kejadian yang sudah selesai'], ['V2','Rani checked the report yesterday.'], ['was/were + V3','The report was checked yesterday.']],
        [['Simple future','Tindakan mendatang dengan will'], ['will + V1','Rani will check the report tomorrow.'], ['will be + V3','The report will be checked tomorrow.']],
        [['Present perfect','Hasil yang relevan sekarang'], ['have/has + V3','Rani has checked the report.'], ['have/has been + V3','The report has been checked.']],
        [['Present continuous','Kegiatan yang sedang berlangsung'], ['am/is/are + V-ing','Rani is checking the report now.'], ['am/is/are being + V3','The report is being checked now.']],
        [['Present perfect continuous','Durasi kegiatan hingga sekarang'], ['have/has been + V-ing','Rani has been checking the report for an hour.'], ['have/has been being + V3 (jarang)','The report has been being checked for an hour.']]
      ])}`;
    if (print) return content + `
      <p>Dalam simple present aktif, tambahkan <em>-s</em> atau <em>-es</em> untuk orang ketiga tunggal, misalnya <em>Rani checks</em>.</p>
      <div class="s-highlight">
        <p><strong>Hasil atau durasi?</strong> <em>Rani has checked three reports</em> menekankan jumlah yang selesai. <em>Rani has been checking reports for an hour</em> menekankan lamanya proses.</p>
        <p>Pasif <em>has been being checked</em> jarang dipakai. Lebih alami memakai bentuk aktif atau <em>The report has been under review for an hour.</em></p>
      </div>
      <p>Keadaan yang masih berlanjut bisa memakai present perfect. <em>I have known Rani for two years.</em></p>`;
    return content + `<div class="s-highlight"><strong>Hasil atau durasi?</strong>
        <p><em>Rani has checked three reports</em> menekankan jumlah yang selesai. <em>Rani has been checking reports for an hour</em> menekankan lamanya proses.</p>
        <p>Pasif <em>has been being checked</em> sangat jarang dipakai. Gunakan bentuk aktif atau ungkapan yang lebih alami seperti <em>The report has been under review for an hour.</em></p>
      </div>
      <p>Untuk keadaan yang masih berlanjut, gunakan present perfect sederhana, misalnya <em>I have known Rani for two years.</em></p>
      <h2>Pelajari lebih lanjut</h2>
      <ul>${['present','past','future','ongoing','passive'].map(id =>
        `<li><a href="#belajar/${id}">${lessons.find(l => l.id === id).title}</a></li>`).join('')}</ul>`;
  }

  function questions(print = false) {
    const comparison = table('Pernyataan dan pertanyaan', ['Tujuan','Pola dan contoh'], [
        [['Pernyataan'], ['Subjek + predikat','Rani checks the report every morning.']],
        [['Ya atau tidak'], ['Kata bantu atau be + subjek + sisa predikat','Does Rani check the report every morning?']],
        [['Objek, tempat, waktu, atau cara'], ['Kata tanya + kata bantu atau be + subjek + bagian yang diperlukan','When does Rani check the report?']],
        [['Subjek'], ['Kata tanya sebagai subjek + predikat','Who checks the report every morning?']]
      ]);
    if (print) return `<h3>Pernyataan dan pertanyaan</h3>
      ${comparison}
      <h3>Cara memilih kata bantu</h3>
      <p><strong>Do / does.</strong> Untuk verba utama biasa dalam simple present, pakai <em>do</em> untuk I/you/we/they dan <em>does</em> untuk he/she/it atau satu nama. <em>Do they work here? Does Rani work here?</em></p>
      <p><strong>Did.</strong> Dalam simple past aktif, gunakan <em>did</em> untuk semua subjek dengan verba utama biasa. Setelah do, does, atau did, gunakan V1. Bandingkan <em>Rani wrote it</em> dengan <em>Did Rani write it?</em></p>
      <p><strong>Be, modal, atau kata bantu lain.</strong> Pindahkan yang pertama ke depan subjek. <em>Is she ready? Can she swim? Has she been working?</em></p>
      <div class="sheet-compare">${lesson.examples.map(([en,id])=>`<div><b>${en}</b>${id}</div>`).join('')}</div>
      <p>Jika <em>who</em> menggantikan subjek, pertahankan <em>called</em>. Jika <em>who</em> menanyakan objek, subjek <em>you</em> tetap ada. Gunakan <em>did</em> dan bentuk dasar <em>call</em>.</p>`;
    return `<p>Mulai dari pernyataan yang sama. Mana yang ingin kamu ketahui, apakah kegiatannya terjadi, kapan waktunya, atau siapa pelakunya?</p>
      ${comparison}
      <h2>Cara memilih kata bantu</h2>
      <p>Untuk pertanyaan ya/tidak atau ketika yang ditanyakan bukan subjek, periksa dulu kata kerjanya.</p>
      <ul>
        <li><strong>Simple present aktif.</strong> Dengan verba utama biasa, gunakan <em>do</em> untuk I/you/we/they dan <em>does</em> untuk he/she/it atau nama seperti Rani. <em>They check</em> menjadi <em>Do they check?</em> dan <em>She checks</em> menjadi <em>Does she check?</em></li>
        <li><strong>Simple past aktif.</strong> Gunakan <em>did</em> dengan verba utama biasa. <em>Rani wrote it</em> menjadi <em>Did Rani write it?</em> Setelah <em>do</em>, <em>does</em>, atau <em>did</em>, gunakan V1.</li>
        <li><strong>Sudah ada kata bantu atau modal.</strong> Pindahkan yang pertama ke depan subjek. <em>She has been working</em> menjadi <em>Has she been working?</em> dan <em>She can swim</em> menjadi <em>Can she swim?</em></li>
        <li><strong>Be sebagai penghubung.</strong> Pindahkan <em>be</em> ke depan subjek. <em>She is ready</em> menjadi <em>Is she ready?</em></li>
      </ul>
      <h2>Siapa yang menelepon siapa?</h2>
      ${lesson.examples.map(([en, id, why]) => `<div class="s-example"><strong lang="en">${en}</strong><span>${id}</span><p>${why}</p></div>`).join('')}
      <p>${lesson.tip}</p>`;
  }
}
