import test from 'node:test';
import assert from 'node:assert/strict';
import {newPack,parsePack,template,validate,validAudio} from '../src/content/model.mjs';
import {contentCatalog} from '../src/content/catalog.mjs';

const topics=[{id:'present',topic:'Grammar'}];
const parse=data=>parsePack(JSON.stringify(data),topics);
test('Templat, materi mandiri dan draf satu soal dari katalog R03',()=>{
  assert.deepEqual(parse(template),template);
  assert.equal(validate(template).valid,true);
  assert.equal(validate({...template,questions:[]}).valid,true);
  assert.equal(validate({...template,material:' ',questions:[]}).valid,false);
  const source={...template.questions[1],status:'draft',tracks:['general'],topic:'agreement',level:2,source:'RUNG'};
  delete source.id;
  const doc=parse(source);
  assert.equal(doc.lesson,'present');
  assert.equal(doc.questions[0].answer,0);
  assert.equal(validate(doc).valid,false);
  Object.assign(doc,{id:'baru',title:'Pagi hari'});
  doc.questions[0].id='baru-01';
  assert.equal(validate(doc).valid,true);
  assert.throws(()=>parsePack('{',topics),/JSON/);
  assert.throws(()=>parse(newPack().questions),/templat/);
});
test('Impor melaporkan baris yang salah tanpa mengubah kunci atau menimpa ID lama',()=>{
  const doc=parse(template);
  const q=doc.questions[1];
  for(const key of [null,4,3,-1,'0',false]){
    const check=validate(parse({...doc,questions:[template.questions[0],{...q,answer:key}]}));
    assert.equal(check.rows[0].length,0);
    assert.match(check.rows[1].join(),/kunci/);
  }
  const registry={items:[{document:template}],reserved:{'pagi-01':'rutinitas'}};
  assert.equal(validate(doc,registry).valid,false);
  assert.equal(validate(doc,registry,'rutinitas').valid,true);
  q.id='pagi-01';
  assert.match(validate(doc).rows[1].join(),/sudah digunakan/);
  q.options=[' ','walk',' WALK '];
  assert.match(validate(doc).rows[1].join(),/berbeda/);
  assert.match(validate(doc).rows[1].join(),/kunci/);
});
test('Audio membutuhkan alamat yang didukung dan transkrip',()=>{
  assert.ok(validAudio('https://example.test/kelas.mp3'));
  assert.ok(validAudio('./assets/a-change-of-plans.mp3'));
  assert.equal(validAudio('file:///rekaman.mp3'),false);
  assert.equal(validate({...template,audio:'./assets/tes.mp3'}).valid,false);
  assert.equal(validate({...template,audio:'./assets/tes.mp3',transcript:'Hi!'}).valid,true);
});
test('Versi di progres tidak tertimpa saat katalog diperbarui atau diarsipkan',async()=>{
  const saved={document:template,revision:1};
  const doc=parse(template);doc.questions[0].answer=0;
  let live=[{document:doc,revision:2}];
  const api=contentCatalog({rpc:async name=>({data:name==='rung_catalog'?live:false})});
  await api.init(topics);
  api.restore({ed_rutinitas_1:saved});
  assert.equal(api.resolve('ed_rutinitas_1_pagi-01')[1].answer,1);
  assert.equal(api.resolve('ed_rutinitas_2_pagi-01')[1].answer,0);
  live=[];
  await api.refresh();
  assert.equal(api.published.length,0);
  assert.equal(api.get('ed_rutinitas_2'),undefined);
  assert.equal(api.resolve('ed_rutinitas_1_pagi-01')[1].answer,1);
});
