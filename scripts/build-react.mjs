import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {copyFileSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import postcss from 'postcss';
import selectors from 'postcss-selector-parser';
import {buildPreview} from './build-preview.mjs';
import {accountDefines} from './build-account.mjs';
import {buildSearch} from './build-search.mjs';

const read=file=>readFileSync(file,'utf8');
export const reactDir='tmp/rung-react';

function scopedStyles(css,scope,targets){
  const fallback=postcss.parse(css);
  const gate=selectors().astSync(`:where(html[data-scope-fallback],html[data-scope-fallback] *):where(${targets})`).first;
  fallback.walkRules(rule=>{
    for(let parent=rule.parent;parent;parent=parent.parent){
      if(parent.type==='atrule'&&parent.name.endsWith('keyframes'))return;
    }
    rule.selector=selectors(list=>list.each(selector=>{
      const element=selector.nodes.find(node=>node.type==='pseudo'&&/^(:{2}|:(before|after|first-line|first-letter)$)/i.test(node.value));
      for(const condition of gate.nodes){
        if(element)selector.insertBefore(element,condition.clone());
        else selector.append(condition.clone());
      }
    })).processSync(rule.selector);
  });
  return `@scope ${scope} {\n${css}\n}\n${fallback}`;
}

export async function buildReact(url,key,out=reactDir){
  // A partial configuration must fail before we touch the last valid build.
  const online=Boolean(url||key);
  const define=online?accountDefines(url,key):{};
  buildPreview(out,{react:true});
  const lexiconVersion=buildSearch(out);
  const reportVersion=createHash('sha256').update(['app.js','itp-exam.js','listening.js','drill-bank.js','library.js']
    .map(file=>read('rung/dist/'+file)).concat(read('src/ui/pronunciation-practice.mjs')).join('\n')).digest('hex').slice(0,16);
  const bundle=await build({
    stdin:{contents:(online?'import "./src/account/index.jsx";':'')+'import "./src/ui/index.jsx";',resolveDir:process.cwd()},
    bundle:true,write:false,format:'iife',jsx:'automatic',minify:true,legalComments:'eof',target:['es2022','safari15.4'],
    define:{...define,RUNG_LEXICON_VERSION:JSON.stringify(lexiconVersion),RUNG_REPORT_VERSION:JSON.stringify(reportVersion),'process.env.NODE_ENV':'"production"'}
  });
  writeFileSync(join(out,'react-ui.js'),bundle.outputFiles[0].contents);
  const offlineFiles=['offline.html','offline.css','rung.webmanifest'];
  for(const file of offlineFiles)copyFileSync('src/offline/'+file,join(out,file));
  for(const size of [192,512]){
    const file='assets/rung-'+size+'.png';
    copyFileSync('rung/dist/'+file,join(out,file));
    offlineFiles.push(file);
  }
  const offline=await build({entryPoints:['src/offline/page.jsx'],bundle:true,write:false,minify:true,
    jsx:'automatic',target:['es2022','safari15.4'],define:{'process.env.NODE_ENV':'"production"'}});
  writeFileSync(join(out,'offline-page.js'),offline.outputFiles[0].contents);
  const version=createHash('sha256');
  for(const file of [...offlineFiles,'offline-page.js','assets/rung.svg'])version.update(readFileSync(join(out,file)));
  writeFileSync(join(out,'rung-worker.js'),read('src/offline/worker.js').replace('RUNG_SHELL_VERSION',JSON.stringify(version.digest('hex').slice(0,20))));
  // Keep the old reader, drills and printable sheets independent of glass components.
  const old=read(join(out,'style.css'));
  const boundary=old.indexOf('*{box-sizing');
  if(boundary<0)throw Error('Periksa batas gaya dasar RUNG.');
  writeFileSync(join(out,'react-base.css'),old.slice(0,boundary)+scopedStyles(old.slice(boundary),
    '(:root, .classic) to (.modern)',':not(.modern,.modern *),.classic,.classic *'));
  const glass=read('design/r17a/glass.css').replace(/^@import .*$/m,'');
  const css=[read('design/r17a/tokens.css'),
    scopedStyles(glass,'(:root) to (.classic, dialog, #toast, #account-status)',
      ':not(.classic,.classic *,dialog,dialog *,#toast,#toast *,#account-status,#account-status *)'),
    ...['site','modules','reading','listen','settings','search','personal-dictionary','reports','admin','pronunciation','writing','mock-exam','viewport'].map(name=>read(`src/ui/${name}.css`)),
    read('src/offline/offline.css')].join('\n').replaceAll('../../rung/dist/assets/','./assets/');
  writeFileSync(join(out,'react-ui.css'),css);
  const index=join(out,'index.html');
  // Resolve the preference before styles load, even on a slow connection.
  const theme=`<script>
    if(!window.CSSScopeRule)document.documentElement.dataset.scopeFallback='';
    let theme='dark';
    try{if(localStorage.getItem('rung.theme')==='light')theme='light'}catch{}
    document.documentElement.dataset.theme=theme;
  </script>`;
  writeFileSync(index,read(index)
    .replace('<link rel="icon"',theme+'\n  <link rel="manifest" href="./rung.webmanifest">\n  <link rel="apple-touch-icon" href="./assets/rung-192.png">\n  <link rel="icon"')
    .replace('href="./style.css"','href="./react-base.css"')
    .replace('</head>','  <link rel="stylesheet" href="./react-ui.css">\n</head>')
    .replace('<script defer src="./drill.js">','<script defer src="./react-ui.js"></script>\n  <script defer src="./drill.js">')
    .replace('<body>','<body class="page"><div class="sky" aria-hidden="true"></div>')
    .replace('<header id="header">','<header id="header" class="modern glass">')
    .replace(/(href|src)="\.\/([\w-]+\.(?:css|js))"/g,(_,attr,file)=>{
      const version=createHash('sha256').update(readFileSync(join(out,file))).digest('hex').slice(0,20);
      return `${attr}="./${file}?v=${version}"`;
    }));
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key}=process.env;
  const release=process.argv.includes('--require-account')||process.env.VERCEL==='1';
  if(release&&(!url||!key||new URL(url).protocol!=='https:')){
    throw Error('Build rilis memerlukan SUPABASE_URL HTTPS dan SUPABASE_PUBLISHABLE_KEY.');
  }
  await buildReact(url,key);
  console.log('RUNG React · '+(url?'Supabase':'tamu')+' · '+reactDir);
}
