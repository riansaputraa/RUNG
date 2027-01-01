const marker='rung.offline.owner.v1';
const outbox='rung.offline.result.v1.';
function validId(id){return typeof id==='string'&&/^[a-z0-9-]{1,80}$/i.test(id)}
export function verifyOfflineAccess(storageKey,owner){
  if(validId(owner))localStorage.setItem(marker,JSON.stringify({storageKey,owner}));
}
export function offlineOwner(){
  try{
    const gate=JSON.parse(localStorage.getItem(marker));
    if(!gate?.storageKey?.startsWith('rung.auth.')||!validId(gate.owner))return null;
    const session=JSON.parse(localStorage.getItem(gate.storageKey));
    return session?.user?.id===gate.owner&&session.access_token&&session.expires_at*1000>Date.now()?gate.owner:null;
  }catch{return null}
}
function database(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('rung-downloads',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('materials',{keyPath:['owner','id']});
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
async function materialOp(mode,dispatch){
  const db=await database();
  try{
    return await new Promise((resolve,reject)=>{
      const tx=db.transaction('materials',mode);
      const request=dispatch(tx.objectStore('materials'));
      tx.oncomplete=()=>resolve(request?.result);
      tx.onabort=tx.onerror=()=>reject(tx.error||Error('Penyimpanan tidak tersedia'));
    });
  }finally{db.close()}
}
const ownerRange=owner=>IDBKeyRange.bound([owner,''],[owner,'\uffff']);
export async function downloads(owner){
  if(offlineOwner()!==owner)return [];
  const all=await materialOp('readonly',store=>store.getAll(ownerRange(owner)));
  return offlineOwner()===owner?all:[];
}
export function saveDownload(owner,data){
  return materialOp('readwrite',store=>{
    if(offlineOwner()!==owner)throw Error('Sesi berubah');
    return store.put({...data,owner});
  });
}
export function removeDownload(owner,id){
  return materialOp('readwrite',store=>{
    if(offlineOwner()!==owner)throw Error('Sesi berubah');
    return store.delete([owner,id]);
  });
}
export async function clearDownloads(owner){
  const gate=JSON.parse(localStorage.getItem(marker)||'null');
  if(gate?.owner===owner)localStorage.removeItem(marker);
  if(!validId(owner))return;
  for(const key of Object.keys(localStorage)){
    if(key.startsWith(outbox+owner+'.'))localStorage.removeItem(key);
  }
  await materialOp('readwrite',store=>{
    const cursor=store.openKeyCursor(ownerRange(owner));
    cursor.onsuccess=()=>{const row=cursor.result;if(row){store.delete(row.primaryKey);row.continue()}};
  });
}
export function queueOfflineResult(owner,result){
  if(offlineOwner()!==owner)throw Error('Masuk kembali untuk menyimpan hasil.');
  localStorage.setItem(outbox+owner+'.'+result.id,JSON.stringify(result));
}
export function pendingOffline(owner){
  if(!validId(owner))return [];
  return Object.keys(localStorage).filter(key=>key.startsWith(outbox+owner+'.')).flatMap(key=>{
    try{const value=JSON.parse(localStorage.getItem(key));
      return validId(value?.id)&&typeof value.title==='string'&&Number.isFinite(value.time)&&
        Number.isInteger(value.score)&&value.score>=0&&value.score<=100?[[key,value]]:[];
    }catch{return []}
  });
}
