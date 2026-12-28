import {useLayoutEffect} from 'react';
import {Classic,Go,Goal,Heading,Icon,Item} from './shared.jsx';

function Lookup(){
  // The offline index and its result list are shared with the printable dictionary.
  useLayoutEffect(()=>{wordLookup.mount()},[]);
  return <div className="classic wb-dict inset">
    <form className="wb-query">
      <label><Icon name="search" size={19}/><input type="search" aria-label="Cari di kamus" placeholder="Inggris atau Indonesia" maxLength={90}/></label>
      <select aria-label="Kelas kata"><option value="">Semua kelas kata</option></select>
    </form>
    <div className="wb-samples">Coba {['went','sikat gigi','break the ice','towel','bank','personal experience'].map(w=>
      <button key={w} data-example={w}>{w}</button>)}</div>
    <div className="wb-info">
      <div className="wb-stats"/>
      <details><summary>Rincian &amp; sumber</summary>
        <p className="wb-counts"/>
        <p>Hasil persis muncul lebih dulu. Periksa kelas kata dan konteks sebelum menyimpan kata.
          Padanan dari sumber terbuka belum semuanya ditinjau satu per satu. Bentuk turunan dan contoh kalimat dihitung terpisah dari kata dan frasa Inggris.
          Tingkat A1–C2, IPA Amerika dan contoh tampil jika tersedia.</p>
        <a href="./assets/dictionary-LICENSE.txt" target="_blank" rel="noopener">Sumber kamus dan contoh</a> ·{' '}
        <a href="./assets/vocabulary-LICENSE.txt" target="_blank" rel="noopener">WordNet dan CMUdict</a>
      </details>
    </div>
    <div className="wb-samples wb-suggest"/>
    <p role="status">Memuat kamus…</p>
    <div className="wb-results"/>
  </div>;
}
export function Dictionary({param}){
  const deck=study.currentDeck();
  const tab=deck?param:'cari';
  const chapter=deck?.chapter?.number??rungUI.chapter;
  const tabs=[['cari','#kamus','Cari arti','search'],['bab','#kamus/bab'+(chapter?'/'+chapter:''),'Per tema','layers'],
    ['mine','#kamus/mine','Kata saya','bookmark']];
  const print=deck?.chapter?'#kamus/cetak/'+deck.chapter.number:'#kamus/mine/cetak';
  return <div className="study-page dictionary">
    <Heading title="Kamus">
      <div className="seg wb-tabs" role="navigation" aria-label="Bagian Kamus">{tabs.map(([id,to,title,icon])=>
        <a key={id} href={to} aria-current={tab===id?'page':undefined}><Icon name={icon} size={17}/>{title}</a>)}</div>
      {deck?.words.length>0&&<a className="small-btn" href={print}><Icon name="printer" size={18}/>Cetak / PDF</a>}
    </Heading>
    {deck?<Classic className="inset" html={study.dictionaryBody(deck)}/>:<Lookup/>}
  </div>;
}

export function Bank({cat}){
  const query=rungUI.view.query||'';
  function focusSearch(){
    const input=document.getElementById('bank-search');
    input.focus({preventScroll:true});
    input.scrollIntoView({block:'center'});
  }
  return <div className="catalog">
    <Heading title="Bank Soal"><button className="small-btn" onClick={focusSearch}>
      <Icon name="search" size={17}/>Cari paket</button></Heading>
    <p>Pilih dari {catalogPacks().length} paket latihan dengan pembahasan di setiap soal.</p>
    {account?.signedIn()&&<div className="buttons">
      {editorial.editor&&<a className="small-btn" href="#admin">Kelola konten</a>}
      <button className="text-link" data-reload-catalog="">Perbarui katalog</button>
      {editorial.failed&&<p role="alert">Katalog pengelola belum bisa dimuat. Periksa koneksi lalu coba lagi.</p>}
    </div>}
    <Classic className="supplement" html={itpView.banner()+'<div class="practice-banners">'+drilling.banner()+listening.banner()+'</div>'}/>
    <div className="classic inset">
      <div className="controls">
        <div className="filters">{[{id:'',name:'Semua'},...categories].map(c=>
          <a key={c.id} href={'#bank'+(c.id?'/'+c.id:'')} aria-current={cat===c.id?'true':undefined}>{c.name}</a>)}</div>
        <label className="search"><Icon name="search" size={21}/><input id="bank-search" aria-label="Cari paket latihan" type="search" placeholder="Cari paket latihan…" defaultValue={query}/></label>
      </div>
      <Classic id="listings" html={listings('bank',cat,query)}/>
    </div>
  </div>;
}

export function Progress({attempts}){
  const answered=Object.values(db.dates).reduce((sum,n)=>sum+n,0);
  const offered=new Set(catalogPacks().map(p=>p.id));
  const finished=new Set(attempts.map(h=>h.pack).filter(id=>offered.has(id))).size;
  const avg=attempts.length?Math.round(attempts.reduce((s,h)=>s+h.score,0)/attempts.length):null;
  const stats=[['Soal terjawab',answered,'list-checks'],['Paket selesai',finished+' / '+offered.size,'circle-check'],['Rata-rata latihan',avg===null?'—':avg+'%','trophy']];
  return <>
    <Heading title="Progres belajar"><Go to="rencana" kind="small-btn">Agenda</Go></Heading>
    <div className="summaries">{stats.map(([label,value,icon])=>
      <div key={label} className="glass list"><Icon name={icon} size={24}/><div><small>{label}</small><h2>{value}</h2></div></div>)}</div>
    <p className="hint">Rata-rata dari {attempts.length} sesi latihan selesai. Tes awal dan simulasi dihitung terpisah.</p>
    {attempts.length<histories().reduce((n,list)=>n+list.length,0)&&<p>Sebagian riwayat disimpan, tetapi paketnya tidak tersedia di versi ini.</p>}
    <section className="classic inset" id="dashboard" aria-label="Perkembangan per keterampilan"/>
    <h2 className="subheading">Agenda dan jalur belajar</h2>
    <Classic className="supplement" html={dailyPlanView.banner()+(db.itpExam?.draft?itpView.banner():'')+
      study.pathSummary()+placementView.banner()+itpView.records()+study.stats()}/>
    <div className="columns progress">
      <section className="glass list">
        <div className="row"><h2>Riwayat latihan</h2><a className="text-link" href="#kesalahan">Buku kesalahan</a></div>
        {attempts.map(h=><Item key={h.time} to={'hasil/'+h.time} icon="list-checks" title={titleFor(h.pack,h)}
          detail={practiceLabel(h.pack)+' · '+h.answers.filter((_,i)=>correct(h,i)).length+'/'+h.order.length+' benar · '+
            new Date(h.time).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})} side={h.score+'%'}/>)}
        {!attempts.length&&<><p>Selesaikan satu paket untuk melihat skor dan pembahasannya.</p><Go to="bank" kind="text-link">Pilih latihan</Go></>}
      </section>
      <Goal onProgress/>
    </div>
  </>;
}
