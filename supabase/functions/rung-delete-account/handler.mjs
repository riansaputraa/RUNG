// The client can confirm the displayed identity, but cannot choose a target.
export function deletionHandler(createClient,url,publicKey,serverKey){
  const headers={
    'Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Methods':'POST, OPTIONS',
    'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type',
    'Cache-Control':'no-store'
  };
  const reply=(status,code)=>Response.json({code},{status,headers});
  const auth={persistSession:false,autoRefreshToken:false,detectSessionInUrl:false};
  return async request=>{
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
    if(request.method!=='POST')return reply(405,'method');
    const token=request.headers.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
    if(!token)return reply(401,'unauthorized');
    if(!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return reply(415,'json');
    const body=await request.json().catch(()=>null);
    if(!body||body.confirmation!=='HAPUS AKUN'||body.acknowledged!==true||
      typeof body.expectedUser!=='string'||Object.keys(body).length!==3)return reply(400,'confirmation');
    if(!url||!publicKey||!serverKey)return reply(503,'unavailable');
    try{
      const caller=createClient(url,publicKey,{auth,global:{headers:{Authorization:'Bearer '+token}}});
      const {data:{user},error}=await caller.auth.getUser(token);
      if(error||!user||user.is_anonymous)return reply(401,'unauthorized');
      if(user.id!==body.expectedUser)return reply(403,'identity_changed');
      const status=await caller.rpc('rung_session_status');
      if(status.error)return reply(503,'unavailable');
      if(status.data!=='recent')return reply(403,'reauth_required');
      // Never attach the caller's session to the privileged client.
      const admin=createClient(url,serverKey,{auth});
      const removed=await admin.storage.from('rung-avatars').remove([user.id+'/avatar.jpg']);
      // Older installations may not have enabled the private bucket yet.
      if(removed.error&&!(await avatarBucketMissing(admin)))return reply(503,'unavailable');
      const result=await admin.auth.admin.deleteUser(user.id);
      return result.error?reply(503,'unavailable'):reply(200,'deleted');
    }catch{return reply(503,'unavailable')}
  };
}

async function avatarBucketMissing(admin){
  const {error,data}=await admin.storage.getBucket('rung-avatars');
  return !data&&String(error?.statusCode??error?.status)==='404';
}
