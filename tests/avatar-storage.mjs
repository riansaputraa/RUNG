// Narrow Storage HTTP fixture backed by the actual R29 PostgreSQL policies.
export function avatarStorage(sql,identify,{createSchema=true}={}){
  if(createSchema)sql(`create schema storage;
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
    create table storage.objects(bucket_id text references storage.buckets(id),name text,body bytea,primary key(bucket_id,name));
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated;
    grant select,insert,update,delete on storage.objects to authenticated;`);
  const respond=(res,code,value)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(value))};
  const valid=path=>typeof path==='string'&&/^[a-f0-9-]{36}\/avatar\.jpg$/.test(path);
  return async(req,res)=>{
    const claims=identify(req.headers.authorization);
    if(!claims)return respond(res,403,{message:'Denied'});
    const chunks=[];
    for await(const chunk of req)chunks.push(chunk);
    const input=Buffer.concat(chunks);
    const query=statement=>sql(`begin; select set_config('request.jwt.claims','${JSON.stringify({sub:claims.sub})}',true);
      ${claims.role==='authenticated'?'set local role authenticated;':''}
      ${statement}; commit;`).split(/\r?\n/).filter(Boolean).at(-1);
    const path=req.url.split('?')[0].replace(/^\/storage\/v1\/object\/(?:authenticated\/)?rung-avatars\//,'');
    try{
      if(req.method==='DELETE'&&req.url==='/storage/v1/object/rung-avatars'){
        const paths=JSON.parse(input).prefixes;
        if(!paths.every(valid))return respond(res,400,{message:'Invalid path'});
        for(const key of paths)query(`delete from storage.objects where bucket_id='rung-avatars' and name='${key}'`);
        return respond(res,200,[]);
      }
      if(!valid(path))return respond(res,404,{message:'Missing'});
      if(req.method==='GET'){
        const result=query(`select encode(body,'hex') from storage.objects where bucket_id='rung-avatars' and name='${path}'`);
        if(!result||result.startsWith('{'))return respond(res,404,{message:'Missing'});
        res.writeHead(200,{'Content-Type':'image/jpeg'});
        return res.end(Buffer.from(result,'hex'));
      }
      if(req.method==='POST'||req.method==='PUT'){
        // supabase-js sends Blob uploads as multipart form data.
        const form=await new Response(input,{headers:{'Content-Type':req.headers['content-type']}}).formData();
        const photo=[...form.values()].find(value=>value instanceof Blob);
        if(!photo||photo.type!=='image/jpeg'||photo.size>262144)return respond(res,400,{message:'Invalid image'});
        const hex=Buffer.from(await photo.arrayBuffer()).toString('hex');
        query(`insert into storage.objects values ('rung-avatars','${path}',decode('${hex}','hex'))
          on conflict(bucket_id,name) do update set body=excluded.body`);
        return respond(res,200,{Key:'rung-avatars/'+path});
      }
      return respond(res,405,{message:'Method'});
    }catch{return respond(res,403,{message:'Denied'})}
  };
}
