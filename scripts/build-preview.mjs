import {copyFileSync,existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {join,relative,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {searchFiles} from '../src/ui/search-key.mjs';
import pronunciation from '../src/ui/pronunciation.json' with {type:'json'};
import repeatLines from '../src/ui/speaking-repeat.json' with {type:'json'};
import {mockScripts} from '../src/ui/mock-content.mjs';

const root=fileURLToPath(new URL('../rung/dist/',import.meta.url));
export const previewDir=fileURLToPath(new URL('../tmp/rung-preview/',import.meta.url));
const assets=['a-change-of-plans.mp3','itp-01.mp3','itp-check.mp3','jakarta.woff2','jakarta-LICENSE.txt',
  'listen-parcel.mp3','listen-interview.mp3','listen-canopy.mp3','listen-shuttle.mp3',
  'lucide-LICENSE.txt','london.webp','profile.svg','rung.svg','topics.webp','RUNG-Susunan-Kalimat.pdf',
  'wordnet-ind.json','vocabulary-LICENSE.txt','dictionary.json','dictionary-reviews.json','dictionary-LICENSE.txt','collocations.json'];

// Export just the browser entry points and reviewed assets, never the project directory.
export function buildPreview(out=previewDir,{account=false,react=false}={}){
  const source=readFileSync(join(root,'index.html'),'utf8');
  const html=source.replace(/^[ \t]*<script defer data-local src="\.\/[\w-]+\.js"><\/script>\r?\n/gm,'');
  const scripts=[...html.matchAll(/<script defer src="\.\/([\w-]+\.js)"><\/script>/g)].map(m=>m[1]);
  const sheets=[...html.matchAll(/<link rel="stylesheet" href="\.\/([\w-]+\.css)">/g)].map(m=>m[1]);
  const speech=react?pronunciation.flatMap(chapter=>chapter.samples.flatMap((_,i)=>
    ['us','uk'].map(accent=>`pron-${chapter.id}-${i+1}-${accent}.mp3`))):[];
  if(react)for(const [i] of repeatLines.entries())speech.push('speak-repeat-'+(i+1)+'.mp3');
  if(react)for(const name of Object.keys(mockScripts))speech.push('mock-'+name+'.mp3');
  const files=[...scripts,...sheets,...[...assets,...speech].map(name=>'assets/'+name)];
  assert.ok(scripts.includes('app.js')&&sheets.includes('style.css'));
  assert.ok(!scripts.includes('reading.js')&&!scripts.includes('drive-links.js'));
  assert.doesNotMatch(html,/data-local|\.\/(reading|drive-links)\.js/);
  const expected=new Set(['index.html','assets',...files]);
  if(account)expected.add('account.js');
  if(react)for(const file of ['react-ui.js','react-ui.css','react-base.css','offline.html','offline.css',
    'offline-page.js','rung-worker.js','rung.webmanifest','assets/rung-192.png','assets/rung-512.png'])expected.add(file);
  if(react){
    expected.add('assets/search-lexicon');
    for(const file of searchFiles)expected.add('assets/search-lexicon/'+file);
  }
  if(existsSync(out)){
    for(const entry of readdirSync(out,{recursive:true,withFileTypes:true})){
      const path=relative(out,join(entry.parentPath,entry.name)).replaceAll('\\','/');
      assert.ok(expected.has(path)&&!entry.isSymbolicLink(),'Berkas di luar daftar pratinjau. Gunakan folder kosong. '+path);
    }
  }
  mkdirSync(join(out,'assets'),{recursive:true});
  for(const path of files){
    if(!path.startsWith('assets/'))assert.doesNotMatch(readFileSync(join(root,path),'utf8'),/drive\.google\.com/);
    copyFileSync(join(root,path),join(out,path));
  }
  writeFileSync(join(out,'index.html'),html);
  return files.length+1;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  console.log(`Pratinjau tamu · ${buildPreview()} berkas · ${previewDir}`);
}
