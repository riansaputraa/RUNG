export const searchKey=text=>String(text??'').normalize('NFKC').trim().toLowerCase().replaceAll('’',"'").replace(/\s+/g,' ');
export function searchShard(term){
  let hash=2166136261;
  for(const char of term)hash=Math.imul(hash^char.codePointAt(0),16777619);
  return (hash&255).toString(16).padStart(2,'0');
}
export const searchFiles=Array.from({length:256},(_,i)=>i.toString(16).padStart(2,'0')+'.json');
