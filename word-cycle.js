import {wordList,wordDeck} from './words.js?v=0.4.0';

// Shared per-language history for both word games. Only words actually
// displayed are counted, not unseen cards reserved in a round's deck.
export function createWordCycle(storage,random=Math.random){
 const memory=new Map(),pools=new Map();
 function pool(lang,promptType='mixed'){
  const id=lang+':'+promptType;
  if(!pools.has(id))pools.set(id,new Set(wordList(lang,promptType)));
  return pools.get(id);
 }
 const key=lang=>'partygames.words.seen.v1.'+lang;
 const lastRaw=new Map();
 function getSeen(lang){
  let seen=memory.get(lang)??new Set();
  try{
   const source=storage??globalThis.localStorage,raw=source.getItem(key(lang));
   if(!lastRaw.has(lang)||lastRaw.get(lang)!==raw){
    const stored=JSON.parse(raw);
    if(Array.isArray(stored))seen=new Set(stored.filter(word=>pool(lang).has(word)));
    else if(lastRaw.has(lang)&&raw===null)seen=new Set();
    lastRaw.set(lang,raw);
   }
  }catch{}
  memory.set(lang,seen);return seen;
 }
 function saveSeen(lang,seen){
  memory.set(lang,seen);
  try{
   const raw=JSON.stringify([...seen]);
   (storage??globalThis.localStorage).setItem(key(lang),raw);
   lastRaw.set(lang,raw);
  }catch{}
 }
 function deck(lang,promptType='mixed'){
  const shuffled=wordDeck(lang,random,promptType),seen=getSeen(lang);
  if(shuffled.every(w=>seen.has(w))){
   // Avoid an immediate repeat across the cycle boundary if possible.
   const eligible=new Set(shuffled);
   const last=[...seen].filter(w=>eligible.has(w)).at(-1);
   if(shuffled.length>1&&shuffled[0]===last)[shuffled[0],shuffled[1]]=[shuffled[1],shuffled[0]];
   return shuffled;
  }
  return [...shuffled.filter(w=>!seen.has(w)),...shuffled.filter(w=>seen.has(w))];
 }
 function markShown(lang,word,promptType='mixed'){
  const list=pool(lang,promptType);
  if(!list.has(word))return;
  let seen=getSeen(lang);
  // A cycle only resets when the next word is actually displayed.
  if(seen.size>=list.size&&[...list].every(w=>seen.has(w))){
   // Reset only the selected pool; preserve phrase history in single-word mode.
   for(const w of list)seen.delete(w);
  }
  seen.add(word);saveSeen(lang,seen);
 }
 return {deck,markShown,count:(lang,promptType='mixed')=>{const seen=getSeen(lang);return wordList(lang,promptType).filter(w=>seen.has(w)).length}};
}
