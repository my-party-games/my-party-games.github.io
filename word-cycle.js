import {wordList,wordDeck} from './words.js?v=0.3.1';

// Shared per-language history for both word games. Only words actually
// displayed are counted, not unseen cards reserved in a round's deck.
export function createWordCycle(storage,random=Math.random){
 const memory=new Map();
 const key=lang=>'partygames.words.seen.v1.'+lang;
 function getSeen(lang){
  let raw=memory.get(lang)??[];
  try{const source=storage??globalThis.localStorage;const stored=JSON.parse(source.getItem(key(lang)));if(Array.isArray(stored))raw=stored}catch{}
  const valid=new Set(wordList(lang));
  return new Set(raw.filter(word=>valid.has(word)));
 }
 function saveSeen(lang,seen){
  const stored=[...seen];memory.set(lang,stored);
  try{(storage??globalThis.localStorage).setItem(key(lang),JSON.stringify(stored))}catch{}
 }
 function deck(lang){
  const shuffled=wordDeck(lang,random),seen=getSeen(lang);
  if(seen.size===shuffled.length){
   // Avoid an immediate repeat across the cycle boundary if possible.
   const last=[...seen].at(-1);
   if(shuffled.length>1&&shuffled[0]===last)[shuffled[0],shuffled[1]]=[shuffled[1],shuffled[0]];
   return shuffled;
  }
  return [...shuffled.filter(w=>!seen.has(w)),...shuffled.filter(w=>seen.has(w))];
 }
 function markShown(lang,word){
  const list=wordList(lang);
  if(!list.includes(word))return;
  let seen=getSeen(lang);
  // A cycle only resets when the next word is actually displayed.
  if(seen.size===list.length)seen=new Set();
  seen.add(word);saveSeen(lang,seen);
 }
 return {deck,markShown,count:lang=>getSeen(lang).size};
}
