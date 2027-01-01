import test from 'node:test';
import assert from 'node:assert/strict';
import {createMatch,startTurn,answerMatch,finishTurn,standings,turnFinished,saveMatch,loadMatch} from './match-engine.js';
import {languages,translate} from './i18n.js';
const deck=['a','b','c'];
const teams=()=>createMatch({mode:'teams',names:['A','B'],duration:30,target:3});
test('team scores accumulate, skips do not score, turn rotates and winning stops immediately',()=>{
 let m=startTurn(teams(),deck,0);
 m=answerMatch(m,true,null,100);m=answerMatch(m,false,null,200);m=finishTurn(m);
 assert.equal(m.participants[0].score,1);assert.equal(m.turn,1);assert.equal(m.history[0].skipped,1);
 m=startTurn(m,deck,1000);m=answerMatch(m,true,null,1100);m=finishTurn(m);assert.equal(m.turn,0);
 m=startTurn(m,deck,2000);m=answerMatch(m,true,null,2100);m=answerMatch(m,true,null,2200);
 assert.ok(turnFinished(m,2200));assert.equal(answerMatch(m,true,null,2300),m);
 m=finishTurn(m);assert.deepEqual(m.winners,[0]);assert.equal(m.participants[0].score,3);
 assert.equal(finishTurn(m),m);assert.equal(startTurn(m,deck),m);
});
test('individual correctly rewards presenter and guesser, rejects invalid guesser and supports shared victory',()=>{
 let m=createMatch({mode:'individual',names:['A','B','C'],duration:30,target:1});m=startTurn(m,deck,0);
 assert.equal(answerMatch(m,true,0,100),m);assert.equal(answerMatch(m,true,null,100),m);
 m=answerMatch(m,true,2,100);assert.deepEqual(standings(m).map(x=>[x.name,x.score]),[['A',1],['C',1],['B',0]]);
 m=finishTurn(m);assert.deepEqual(m.winners,[0,2]);
});
test('timeout preserves pending points, prevents late guesses and is saved independently for each game',()=>{
 let m=startTurn(teams(),deck,0);m=answerMatch(m,true,null,100);assert.ok(turnFinished(m,30000));
 assert.equal(answerMatch(m,true,null,30000),m);m=finishTurn(m);assert.equal(m.participants[0].score,1);
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.ok(saveMatch('mime',m,storage));assert.deepEqual(loadMatch('mime',storage),m);assert.equal(loadMatch('words',storage),null);
 saveMatch('mime',null,storage);assert.equal(loadMatch('mime',storage),null);
});
test('all competition settings are localized',()=>{for(const lang of languages)for(const key of ['matchMode','teamMode','individualMode','target','leaderboard','currentTurn','guesser','winner','winners','roundHistory','saved'])assert.notEqual(translate(lang,key),key)});
