// Read the same base vocabulary and form index as the browser.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../rung/dist/'+name,import.meta.url),'utf8');
const scripts=['lessons','vocab','scenarios','chapter-data','workbook','word-lookup'];
const source=scripts.map(file=>read(file+'.js')).join('\n');
const base=await runInNewContext(source+'\nwordLookup.baseWords()',{
  document:{addEventListener(){}},
  fetch:async name=>({ok:true,json:()=>JSON.parse(read(name))})
});
mkdirSync('tmp/lex2',{recursive:true});
writeFileSync('tmp/lex2/base.json',JSON.stringify(base));
console.log(base.words.length,'kata dan frasa,',base.forms.length,'bentuk turunan');
