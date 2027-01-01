import test from 'node:test';
import assert from 'node:assert/strict';
import {wordList,situationCount} from './words.js';
import {moreRows} from './word-bank-more.js';
import {extraWordRows} from './word-bank.js';
import {createWordCycle} from './word-cycle.js';
const storage=()=>{const map=new Map();return {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)}};
test('extra bank has unique fully translated rows and exactly 5000 entries per language',()=>{
 assert.equal(extraWordRows.length,410);assert.equal(moreRows.length,1113);assert.equal(situationCount,3429);
 for(const row of [...extraWordRows,...moreRows]){assert.equal(row.length,4);assert.ok(row.every(word=>word.trim().length>0))}
 for(const lang of ['ru','uk','de','en']){const list=wordList(lang);assert.equal(list.length,5000);assert.equal(new Set(list.map(w=>w.normalize('NFC').toLocaleLowerCase(lang))).size,5000)}
});
test('new rounds or matches on the same device draw unused words first and count only displayed cards',()=>{
 const store=storage(),c=createWordCycle(store,()=>0.45),first=c.deck('ru');
 assert.equal(c.count('ru'),0);
 for(const word of first.slice(0,12))c.markShown('ru',word);
 assert.equal(c.count('ru'),12);
 const reopened=createWordCycle(store,()=>0.45),next=reopened.deck('ru');
 assert.ok(next.slice(0,4988).every(w=>!first.slice(0,12).includes(w)));
 assert.equal(new Set(next).size,5000);
 assert.equal(reopened.count('uk'),0);
});
test('word cycle restarts only after every word is actually displayed, with no immediate boundary repeat',()=>{
 const c=createWordCycle(storage(),()=>0.3),first=c.deck('en');
 for(const word of first)c.markShown('en',word);
 assert.equal(c.count('en'),5000);
 const next=c.deck('en');assert.equal(c.count('en'),5000);
 assert.notEqual(next[0],first.at(-1));c.markShown('en',next[0]);assert.equal(c.count('en'),1);
});
test('partially remaining bank is exhausted first when a round crosses the cycle boundary',()=>{
 const c=createWordCycle(storage(),()=>0.2),first=c.deck('de');
 for(const word of first.slice(0,-2))c.markShown('de',word);
 const next=c.deck('de');assert.deepEqual(new Set(next.slice(0,2)),new Set(first.slice(-2)));
 for(const word of next.slice(0,5))c.markShown('de',word);
 assert.equal(c.count('de'),3);assert.equal(new Set(next).size,5000);
});
test('unavailable storage keeps history in memory, and invalid word is ignored',()=>{
 const bad={getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}};
 const c=createWordCycle(bad,()=>0.7),d=c.deck('uk');c.markShown('uk',d[0]);c.markShown('uk','not-in-bank');
 assert.equal(c.count('uk'),1);assert.notEqual(c.deck('uk')[0],d[0]);
});
test('single-word pool excludes whitespace in all four languages, mixed pool retains everything',()=>{
 for(const lang of ['ru','uk','de','en']){
  const single=wordList(lang,'single'),all=wordList(lang);
  assert.ok(single.length>0&&single.length<all.length);
  assert.deepEqual(single,all.filter(w=>! /\s/u.test(w.trim())));
  const c=createWordCycle(storage(),()=>0.5);
  assert.deepEqual(new Set(c.deck(lang,'single')),new Set(single));
  assert.equal(new Set(c.deck(lang)).size,all.length);
 }
});
test('single-word history is shared with mixed mode and resetting single pool preserves phrase history',()=>{
 const store=storage(),c=createWordCycle(store,()=>0.3);
 const single=c.deck('ru','single'),phrase=wordList('ru').find(w=>/\s/u.test(w));
 c.markShown('ru',phrase);c.markShown('ru',single[0],'single');
 assert.equal(c.count('ru','single'),1);assert.equal(c.count('ru'),2);
 assert.ok(!c.deck('ru').slice(0,4998).includes(single[0]));
 assert.ok(!c.deck('ru','single').slice(0,-1).includes(single[0]));
 for(const w of single.slice(1))c.markShown('ru',w,'single');
 const reopened=createWordCycle(store,()=>0.3);
 const next=reopened.deck('ru','single');assert.notEqual(next[0],single.at(-1));
 reopened.markShown('ru',next[0],'single');
 assert.equal(reopened.count('ru','single'),1);assert.equal(reopened.count('ru'),2);
 assert.ok(!reopened.deck('ru').slice(0,4998).includes(phrase));
});
test('a phrase cannot be marked in single-word mode',()=>{
 const c=createWordCycle(storage()),phrase=wordList('en').find(w=>/\s/u.test(w));
 c.markShown('en',phrase,'single');assert.equal(c.count('en'),0);
});

test('expanded bank contains substantial single-word and mixed pools, preserving every old word',()=>{
 for(const lang of ['ru','uk','de','en']){
  const list=wordList(lang),single=wordList(lang,'single');
  assert.ok(single.length>=1000,lang+' needs at least 1000 individual words');
  assert.ok(list.every(w=>w.trim()===w&&!w.includes('{x}')));
  assert.ok(list.length-single.length>3000,lang+' has diverse phrases');
 }
});
