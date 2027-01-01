import test from 'node:test';
import assert from 'node:assert/strict';
import {createMatch,startTurn,answerMatch,finishTurn,standings,turnFinished,saveMatch,loadMatch} from './match-engine.js';
import {languages,translate} from './i18n.js';
const deck=['a','b','c'];
const teams=()=>createMatch({mode:'teams',names:['A','B'],duration:30,target:3});
test('team scores accumulate, skips do not score, turn rotates and winning stops immediately',()=>{
 let m=startTurn(teams(),deck,0);
 m=answerMatch(m,true,100);m=answerMatch(m,false,200);m=finishTurn(m);
 assert.equal(m.participants[0].score,1);assert.equal(m.turn,1);assert.equal(m.history[0].skipped,1);
 m=startTurn(m,deck,1000);m=answerMatch(m,true,1100);m=finishTurn(m);assert.equal(m.turn,0);
 m=startTurn(m,deck,2000);m=answerMatch(m,true,2100);m=answerMatch(m,true,2200);
 assert.ok(turnFinished(m,2200));assert.equal(answerMatch(m,true,2300),m);
 m=finishTurn(m);assert.deepEqual(m.winners,[0]);assert.equal(m.participants[0].score,3);
 assert.equal(finishTurn(m),m);assert.equal(startTurn(m,deck),m);
});
test('individual scoring rewards only the current presenter and rotates turns',()=>{
 let m=createMatch({mode:'individual',names:['A','B','C'],duration:60,target:2});m=startTurn(m,deck,0);
 m=answerMatch(m,true,100);m=answerMatch(m,false,200);
 assert.deepEqual(standings(m).map(x=>[x.name,x.score]),[['A',1],['B',0],['C',0]]);
 m=finishTurn(m);assert.equal(m.turn,1);assert.deepEqual(m.winners,[]);
 m=startTurn(m,deck,1000);m=answerMatch(m,true,1100);m=finishTurn(m);assert.equal(m.turn,2);
 m=startTurn(m,deck,2000);m=finishTurn(m);assert.equal(m.turn,0);
 m=startTurn(m,deck,3000);m=answerMatch(m,true,3100);
 assert.ok(turnFinished(m,3100));m=finishTurn(m);assert.deepEqual(m.winners,[0]);
 assert.deepEqual(m.participants.map(p=>p.score),[2,1,0]);
});
test('timeout preserves pending points, prevents late guesses and is saved independently for each game',()=>{
 let m=startTurn(teams(),deck,0);m=answerMatch(m,true,100);assert.ok(turnFinished(m,30000));
 assert.equal(answerMatch(m,true,30000),m);m=finishTurn(m);assert.equal(m.participants[0].score,1);
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.ok(saveMatch('mime',m,storage));assert.deepEqual(loadMatch('mime',storage),m);assert.equal(loadMatch('words',storage),null);
 saveMatch('mime',null,storage);assert.equal(loadMatch('mime',storage),null);
});
test('all competition settings are localized',()=>{for(const lang of languages)for(const key of ['matchMode','teamMode','individualMode','target','leaderboard','currentTurn','individualRule','winner','winners','roundHistory','saved'])assert.notEqual(translate(lang,key),key)});
