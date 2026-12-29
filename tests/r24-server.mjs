import {createServer} from 'node:http';
import {once} from 'node:events';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {buildReact} from '../scripts/build-react.mjs';

// Only the guest build. Serve real byte ranges for media on WebKit.
export async function preview(){
  const root=resolve('tmp/r24-qa/site');
  await buildReact(undefined,undefined,root);
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
    '.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2',
    '.json':'application/json','.mp3':'audio/mpeg'};
  const server=createServer(async(req,res)=>{
    const url=new URL(req.url,'http://localhost');
    const path=resolve(root,url.pathname==='/'?'index.html':url.pathname.slice(1));
    const type=types[extname(path)];
    const file=path.startsWith(root+sep)&&type&&await stat(path).catch(()=>null);
    if(!file?.isFile())return res.writeHead(404).end();
    const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const start=Number(range?.[1]||0),end=Math.min(Number(range?.[2]||file.size-1),file.size-1);
    if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+file.size}).end();
    res.writeHead(range?206:200,{'Content-Type':type,'Content-Length':end-start+1,'Accept-Ranges':'bytes',
      ...(range?{'Content-Range':`bytes ${start}-${end}/${file.size}`}:{})});
    if(req.method==='HEAD')return res.end();
    const stream=createReadStream(path,{start,end});
    res.on('close',()=>stream.destroy());
    stream.on('error',()=>res.destroy()).pipe(res);
  });
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  return {base:'http://127.0.0.1:'+server.address().port+'/',close:()=>server.close()};
}
