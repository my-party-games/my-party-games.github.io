const KEY='partygames.tmdbKey';
export function readSavedKey(storage){
 try{return (storage??globalThis.localStorage).getItem(KEY)||''}catch{return ''}
}
export function saveKey(value,storage){
 try{
  const target=storage??globalThis.localStorage,clean=String(value??'').trim();
  if(clean)target.setItem(KEY,clean);else target.removeItem(KEY);
  return true;
 }catch{return false}
}
export function forgetKey(storage){return saveKey('',storage)}
