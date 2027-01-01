import test from 'node:test';
import assert from 'node:assert/strict';
import {createMatch,startTurn,answerMatch,finishTurn,standings,turnFinished,saveMatch,loadMatch} from './match-engine.js';
import {languages,translate} from './i18n.js';
const deck=['a','b','c'];
const teams=()=>createMatch({mode:'teams',names:['A','B'],duration:30,target:3});
test('team scores accumulate and rotate; the target does not end a timed turn',()=>{
 let m=startTurn(teams(),deck,0);
 m=answerMatch(m,true,100);m=answerMatch(m,false,200);m=finishTurn(m);
 assert.equal(m.participants[0].score,1);assert.equal(m.turn,1);assert.equal(m.history[0].skipped,1);
 m=startTurn(m,deck,1000);m=answerMatch(m,true,1100);m=finishTurn(m);assert.equal(m.turn,0);
 m=startTurn(m,deck,2000);m=answerMatch(m,true,2100);m=answerMatch(m,true,2200);
 assert.equal(turnFinished(m,2200),false);
 m=answerMatch(m,true,2300);assert.ok(turnFinished(m,2300));m=finishTurn(m);
 assert.deepEqual(m.winners,[]);assert.equal(m.participants[0].score,4);assert.equal(m.turn,1);
 m=startTurn(m,deck,3000);m=finishTurn(m);
 assert.deepEqual(m.winners,[0]);assert.equal(finishTurn(m),m);assert.equal(startTurn(m,deck),m);
});
test('individual scoring rewards only the current presenter and everyone completes the cycle',()=>{
 let m=createMatch({mode:'individual',names:['A','B','C'],duration:60,target:2});m=startTurn(m,deck,0);
 m=answerMatch(m,true,100);m=answerMatch(m,false,200);
 assert.deepEqual(standings(m).map(x=>[x.name,x.score]),[['A',1],['B',0],['C',0]]);
 m=finishTurn(m);assert.equal(m.turn,1);assert.deepEqual(m.winners,[]);
 m=startTurn(m,deck,1000);m=answerMatch(m,true,1100);m=finishTurn(m);assert.equal(m.turn,2);
 m=startTurn(m,deck,2000);m=finishTurn(m);assert.equal(m.turn,0);
 m=startTurn(m,deck,3000);m=answerMatch(m,true,3100);
 assert.equal(turnFinished(m,3100),false);m=finishTurn(m);assert.deepEqual(m.winners,[]);
 m=startTurn(m,deck,4000);m=finishTurn(m);assert.deepEqual(m.winners,[]);
 m=startTurn(m,deck,5000);m=finishTurn(m);assert.deepEqual(m.winners,[0]);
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

test('competitive preset deducts one point per skip in both modes and can produce negative scores',()=>{
 for(const mode of ['teams','individual']){
  const names=mode==='teams'?['A','B']:['A','B','C'];
  let m=createMatch({mode,names,duration:60,target:2,preset:'competitive'});m=startTurn(m,deck,0);
  m=answerMatch(m,false,100);m=answerMatch(m,false,200);m=answerMatch(m,true,300);
  assert.equal(standings(m).find(p=>p.id===0).score,-1);assert.equal(m.round.points[0],-1);
  m=finishTurn(m);assert.equal(m.participants[0].score,-1);assert.equal(m.participants[1].score,0);assert.equal(m.history[0].points[0],-1);assert.equal(m.turn,1);
 }
});
test('competitive scores must stay at the target after deducting skips; chill remains penalty-free',()=>{
 for(const preset of ['chill','competitive']){
  let m=createMatch({mode:'teams',names:['A','B'],duration:60,target:2,preset});m=startTurn(m,['a','b','c','d'],0);
  m=answerMatch(m,true,100);m=answerMatch(m,true,200);m=answerMatch(m,false,300);
  assert.equal(turnFinished(m,300),false);
  m=finishTurn(m);assert.deepEqual(m.winners,[]);
  m=startTurn(m,deck,1000);m=finishTurn(m);
  assert.deepEqual(m.winners,preset==='chill'?[0]:[]);assert.equal(m.participants[0].score,preset==='chill'?2:1);
 }
});
test('existing games without a preset migrate to chill without resetting points; selected rules persist',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 let m=teams();delete m.preset;m.participants[0].score=5;saveMatch('mime',m,storage);
 let restored=loadMatch('mime',storage);assert.equal(restored.preset,'chill');assert.equal(restored.participants[0].score,5);
 m=createMatch({mode:'teams',names:['A','B'],duration:60,target:60,preset:'competitive'});
 saveMatch('words',m,storage);assert.equal(loadMatch('words',storage).preset,'competitive');
 assert.throws(()=>createMatch({mode:'teams',names:['A','B'],duration:60,target:60,preset:'unknown'}));
});
test('both scoring presets have descriptions in all languages',()=>{for(const lang of languages)for(const key of ['preset','chill','chillDesc','competitive','competitiveDesc'])assert.notEqual(translate(lang,key),key)});

const timedDeck=Array.from({length:30},(_,i)=>'word'+i);
const scoreTurn=(m,points)=>{
 m=startTurn(m,timedDeck,0);
 for(let i=0;i<points;i++)m=answerMatch(m,true,i+1);
 assert.equal(turnFinished(m,1000),false);
 assert.equal(turnFinished(m,m.duration*1000),true);
 return finishTurn(m);
};
test('52–53 becomes 62–64, the second team wins despite the first crossing 60 earlier',()=>{
 let m=createMatch({mode:'teams',names:['A','B'],duration:60,target:60});
 m.participants[0].score=52;m.participants[1].score=53;
 m=scoreTurn(m,10);assert.deepEqual(m.winners,[]);assert.equal(m.turn,1);
 m=scoreTurn(m,11);assert.deepEqual(m.participants.map(p=>p.score),[62,64]);assert.deepEqual(m.winners,[1]);
 assert.equal(m.history.length,2);
});
test('equal highest scores share the victory; other participants above target do not win',()=>{
 let m=createMatch({mode:'teams',names:['A','B','C'],duration:60,target:3});
 m=scoreTurn(m,6);assert.deepEqual(m.winners,[]);
 m=scoreTurn(m,4);assert.deepEqual(m.winners,[]);
 m=scoreTurn(m,6);assert.deepEqual(m.winners,[0,2]);
});
test('when the last participant reaches the target, nobody gets an extra turn',()=>{
 let m=teams();m=scoreTurn(m,2);m=scoreTurn(m,4);assert.deepEqual(m.winners,[1]);
});
test('final cycle resumes after reloading the saved match',()=>{
 let m=teams();m=scoreTurn(m,4);
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 saveMatch('mime',m,storage);m=loadMatch('mime',storage);assert.equal(m.turn,1);assert.deepEqual(m.winners,[]);
 m=scoreTurn(m,5);assert.deepEqual(m.winners,[1]);
});
test('final cycle and tie labels are localized',()=>{for(const lang of languages)for(const key of ['finalCycle','tieHint','matchRule'])assert.notEqual(translate(lang,key),key)});
test('prompt type persists for both games and older matches default to mixed',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const settings={mode:'teams',names:['A','B'],duration:60,target:60};
 const single=createMatch({...settings,promptType:'single'});
 saveMatch('mime',single,storage);assert.equal(loadMatch('mime',storage).promptType,'single');
 const legacy=createMatch(settings);delete legacy.promptType;legacy.participants[0].score=23;
 saveMatch('words',legacy,storage);assert.equal(loadMatch('words',storage).promptType,'mixed');
 assert.equal(loadMatch('words',storage).participants[0].score,23);
 assert.throws(()=>createMatch({...settings,promptType:'invalid'}));
 for(const lang of languages)for(const key of ['promptType','prompt_mixed','prompt_single','promptCount'])assert.notEqual(translate(lang,key),key);
});
