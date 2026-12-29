import {build} from 'esbuild';
import {cpSync,readFileSync,writeFileSync} from 'node:fs';
import {buildPreview} from './build-preview.mjs';

export function accountDefines(url,key,googleId=process.env.GOOGLE_WEB_CLIENT_ID?.trim()||''){
  if(!url||!key)throw Error('Isi SUPABASE_URL dan SUPABASE_PUBLISHABLE_KEY di .env.local.');
  const host=new URL(url);
  if(host.protocol!=='https:'&&!['127.0.0.1','localhost'].includes(host.hostname))
    throw Error('Gunakan HTTPS untuk Supabase.');
  if(!key.startsWith('sb_publishable_'))throw Error('Gunakan publishable key Supabase untuk browser.');
  if(googleId&&!/^\d+-[a-z0-9_-]+\.apps\.googleusercontent\.com$/i.test(googleId))
    throw Error('Gunakan Client ID web Google yang berakhiran .apps.googleusercontent.com.');
  return {SUPABASE_URL:JSON.stringify(host.origin),SUPABASE_KEY:JSON.stringify(key),
    GOOGLE_OAUTH_ENABLED:JSON.stringify(process.env.GOOGLE_OAUTH_ENABLED==='true'),
    GOOGLE_WEB_CLIENT_ID:JSON.stringify(googleId)};
}
export async function buildAccount(url,key,out='build',{preview=false}={}){
  const define=accountDefines(url,key);
  if(preview)buildPreview(out,{account:true});
  else cpSync('rung/dist',out,{recursive:true});
  await build({
    entryPoints:['src/account/index.jsx'],bundle:true,minify:true,format:'iife',target:'es2022',
    outfile:out+'/account.js',legalComments:'eof',
    define
  });
  const file=out+'/index.html';
  const index=readFileSync(file,'utf8');
  writeFileSync(file,index.replace('<script defer src="./drill.js">','<script defer src="./account.js"></script>\n  <script defer src="./drill.js">'));
}
if(process.argv[1]?.replaceAll('\\','/').endsWith('/scripts/build-account.mjs')){
  const preview=process.argv.includes('--preview');
  const out=preview?'tmp/rung-preview-account':'build';
  await buildAccount(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,out,{preview});
  console.log('Versi akun · '+out);
}
