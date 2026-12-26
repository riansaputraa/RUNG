export const formats={general:'Belajar umum',itp:'TOEFL ITP',ibt:'TOEFL iBT',ielts:'IELTS'};
export const levels=['Sangat mudah','Mudah','Menengah','Sulit','Sangat sulit'];
export const states={draft:'Draf',published:'Terbit',archived:'Arsip'};
export const newQuestion=()=>({id:'',context:'',prompt:'',options:['','','',''],answer:null,why:''});
export const newPack=()=>({id:'',title:'',material:'',level:1,track:'general',lesson:'present',
  source:'',audio:'',transcript:'',questions:[]});
export const template={
  ...newPack(),id:'rutinitas',title:'Daily routines',source:'Soal orisinal RUNG',
  material:'Dalam simple present, tambahkan -s atau -es pada kata kerja untuk he, she, atau it.',
  questions:[
    {id:'pagi-01',context:'',prompt:'Mia ___ to school every day.',options:['walk','walks','walking'],answer:1,
      why:'Mia adalah subjek tunggal, jadi gunakan walks.'},
    {id:'pagi-02',context:'',prompt:'My friends ___ at seven.',options:['arrive','arrives','arriving'],answer:0,
      why:'My friends adalah subjek jamak, jadi gunakan arrive.'}
  ]
};
const idPattern=/^[a-z][a-z0-9-]{1,47}$/;
const validText=value=>typeof value==='string'&&value.trim().length>0;
const idHint='Gunakan 2–48 huruf kecil, angka atau tanda hubung. Awali dengan huruf.';
export function validAudio(value){
  if(/^\.\/assets\/[a-zA-Z0-9_-]+\.mp3$/.test(value))return true;
  if(!/^https:\/\/\S+$/.test(value))return false;
  try{const url=new URL(value);return !!url.hostname&&!url.username&&!url.password}
  catch{return false}
}

export function validate(doc,index={items:[],reserved:{}},editing=''){
  const errors=[],seen=new Set();
  if(!idPattern.test(doc.id))errors.push('ID paket belum valid. '+idHint);
  else if(!editing&&index.items.some(item=>item.document.id===doc.id))errors.push('ID paket sudah ada. Pilih paket itu untuk menyuntingnya.');
  if(!validText(doc.title))errors.push('Judul wajib diisi.');
  if(!validText(doc.source))errors.push('Sumber wajib diisi.');
  if(!Object.hasOwn(formats,doc.track)||!Number.isInteger(doc.level)||!levels[doc.level-1])errors.push('Periksa jalur dan tingkat soal.');
  if(!doc.questions.length&&!validText(doc.material))errors.push('Tambahkan materi atau minimal satu soal.');
  if(doc.audio&&!validAudio(doc.audio))errors.push('Gunakan URL HTTPS atau MP3 di folder ./assets/.');
  if(doc.audio&&!validText(doc.transcript))errors.push('Tambahkan transkrip audio.');
  const rows=doc.questions.map(q=>{
    const issues=[];
    if(!idPattern.test(q.id))issues.push('ID soal belum valid. '+idHint);
    else if(seen.has(q.id)||(Object.hasOwn(index.reserved,q.id)&&index.reserved[q.id]!==editing))
      issues.push('ID soal sudah digunakan.');
    seen.add(q.id);
    if(!validText(q.prompt))issues.push('Pertanyaan kosong.');
    if(q.options.length<2||q.options.length>4||!q.options.every(validText))issues.push('Isi 2–4 pilihan tanpa celah.');
    if(new Set(q.options.map(v=>v.trim().toLowerCase())).size!==q.options.length)issues.push('Pilihan harus berbeda.');
    if(!Number.isInteger(q.answer)||!validText(q.options[q.answer]))issues.push('Pilih kunci jawaban yang terisi.');
    if(!validText(q.why))issues.push('Isi pembahasan.');
    return issues;
  });
  return {errors,rows,valid:!errors.length&&rows.every(r=>r.length===0)};
}

const text=v=>typeof v==='string'?v:'';
export function parsePack(raw,lessons){
  let data;
  try{data=JSON.parse(raw.replace(/^\uFEFF/,''))}
  catch{throw Error('JSON tidak terbaca. Periksa tanda kutip dan koma pada berkas.') }
  const legacy=data?.status==='draft'&&Array.isArray(data.options)&&!data.questions;
  if(legacy){
    const topic={forms:'parts',agreement:'present',tense:'past',voice:'passive',vocab:'context',
      detail:'toefl-detail',order:'sequence',infer:'toefl-purpose',logic:'sequence',proof:'truth'};
    data={...newPack(),track:data.tracks?.[0],level:data.level,source:data.source,
      lesson:topic[data.topic]||'present',questions:[data]};
  }
  if(!Array.isArray(data?.questions))throw Error('Gunakan templat paket JSON atau draf dari katalog soal R03.');
  const doc=newPack();
  for(const field of ['id','title','material','source','audio','transcript'])doc[field]=text(data[field]);
  doc.track=data.track??'general';
  doc.lesson=data.lesson??'present';
  doc.level=data.level??1;
  if(!Object.hasOwn(formats,doc.track)||!lessons.some(l=>l.id===doc.lesson)||
     !Number.isInteger(doc.level)||!levels[doc.level-1])throw Error('Jalur, ID materi atau tingkat paket tidak dikenal. Periksa templat.');
  doc.questions=data.questions.map(row=>({
    id:text(row?.id),context:text(row?.context),prompt:text(row?.prompt),why:text(row?.why),
    options:Array.isArray(row?.options)?row.options.map(text):['',''],
    answer:Number.isInteger(row?.answer)&&row.answer>=0&&row.answer<4?row.answer:null
  }));
  return doc;
}
