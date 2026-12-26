// Check only the published view URLs in the local reference shelf.
// A successful HEAD response does not establish sharing permission.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=['library','drive-links'].map(file=>readFileSync(new URL('../rung/dist/'+file+'.js',import.meta.url),'utf8')).join('\n');
const {books,folders}=runInNewContext(source+'\n({books,folders})');
assert.equal(books.length,14);
assert.equal(folders.length,3);
const links=[...folders,...books.map(b=>[b.title,b.url])];
assert.equal(new Set(links.map(([,url])=>url)).size,links.length);
for(const [i,[label,url]] of links.entries()){
  assert.match(url,i<folders.length?/^https:\/\/drive\.google\.com\/drive\/folders\/[\w-]+$/:/^https:\/\/drive\.google\.com\/file\/d\/[\w-]+\/view$/);
  let status;
  try{
    const response=await fetch(url,{method:'HEAD',redirect:'manual',signal:AbortSignal.timeout(12000)});
    status=response.status;
    if(!response.ok)process.exitCode=1;
  }catch(error){status=error.name;process.exitCode=1}
  console.log(status,label);
}
