import test from 'node:test';
import assert from 'node:assert/strict';
import {wordList} from './words.js';
import {extraWordRows} from './word-bank.js';
import {createWordCycle} from './word-cycle.js';
const storage=()=>{const map=new Map();return {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)}};
test('extra bank has unique fully translated rows and exactly 458 entries per language',()=>{
 assert.equal(extraWordRows.length,410);
 for(const row of extraWordRows){assert.equal(row.length,4);assert.ok(row.every(word=>word.trim().length>0))}
 for(const lang of ['ru','uk','de','en']){const list=wordList(lang);assert.equal(list.length,458);assert.equal(new Set(list.map(w=>w.normalize('NFC').toLocaleLowerCase(lang))).size,458)}
});
test('new rounds or matches on the same device draw unused words first and count only displayed cards',()=>{
 const store=storage(),c=createWordCycle(store,()=>0.45),first=c.deck('ru');
 assert.equal(c.count('ru'),0);
 for(const word of first.slice(0,12))c.markShown('ru',word);
 assert.equal(c.count('ru'),12);
 const reopened=createWordCycle(store,()=>0.45),next=reopened.deck('ru');
 assert.ok(next.slice(0,446).every(w=>!first.slice(0,12).includes(w)));
 assert.equal(new Set(next).size,458);
 assert.equal(reopened.count('uk'),0);
});
test('word cycle restarts only after every word is actually displayed, with no immediate boundary repeat',()=>{
 const c=createWordCycle(storage(),()=>0.3),first=c.deck('en');
 for(const word of first)c.markShown('en',word);
 assert.equal(c.count('en'),458);
 const next=c.deck('en');assert.equal(c.count('en'),458);
 assert.notEqual(next[0],first.at(-1));c.markShown('en',next[0]);assert.equal(c.count('en'),1);
});
test('partially remaining bank is exhausted first when a round crosses the cycle boundary',()=>{
 const c=createWordCycle(storage(),()=>0.2),first=c.deck('de');
 for(const word of first.slice(0,-2))c.markShown('de',word);
 const next=c.deck('de');assert.deepEqual(new Set(next.slice(0,2)),new Set(first.slice(-2)));
 for(const word of next.slice(0,5))c.markShown('de',word);
 assert.equal(c.count('de'),3);assert.equal(new Set(next).size,458);
});
test('unavailable storage keeps history in memory, and invalid word is ignored',()=>{
 const bad={getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}};
 const c=createWordCycle(bad,()=>0.7),d=c.deck('uk');c.markShown('uk',d[0]);c.markShown('uk','not-in-bank');
 assert.equal(c.count('uk'),1);assert.notEqual(c.deck('uk')[0],d[0]);
});
