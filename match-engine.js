import {createRound, advance, isFinished} from './round-engine.js';

export function createMatch({mode,names,target,duration}){
 const min=mode==='teams'?2:3,max=mode==='teams'?6:20;
 if(!['teams','individual'].includes(mode)||!Array.isArray(names)||names.length<min||names.length>max||
 !Number.isInteger(target)||target<1||target>999||![30,60,90,120].includes(duration))throw new Error('Invalid settings');
 return {version:1,mode,target,duration,participants:names.map((name,id)=>({id,name,score:0})),turn:0,round:null,history:[],winners:[]};
}
export function startTurn(match,deck,now=Date.now()){
 if(match.round||match.winners.length||!deck.length)return match;
 return {...match,round:{...createRound(deck,match.duration,now),points:match.participants.map(()=>0)}};
}
export function standings(match,includePending=true){
 return match.participants.map(p=>({...p,score:p.score+(includePending?(match.round?.points[p.id]??0):0)}))
  .sort((a,b)=>b.score-a.score||a.id-b.id);
}
export function targetReached(match){return standings(match).some(p=>p.score>=match.target)}
export function answerMatch(match,correct,guesser=null,now=Date.now()){
 const {round,turn,mode}=match;
 if(!round||isFinished(round,now)||targetReached(match))return match;
 if(correct&&mode==='individual'&&(!Number.isInteger(guesser)||guesser<0||guesser>=match.participants.length||guesser===turn))return match;
 const next=advance(round,correct,now),points=[...round.points];
 if(correct){points[turn]++;if(mode==='individual')points[guesser]++}
 return {...match,round:{...next,points}};
}
export function turnFinished(match,now=Date.now()){return Boolean(match.round&&(isFinished(match.round,now)||targetReached(match)))}
export function finishTurn(match){
 if(!match.round)return match;
 const {round,turn}=match,participants=match.participants.map(p=>({...p,score:p.score+round.points[p.id]}));
 const winners=participants.filter(p=>p.score>=match.target).map(p=>p.id);
 const record={turn,correct:round.correct,skipped:round.skipped,points:[...round.points]};
 return {...match,participants,winners,round:null,history:[...match.history,record],turn:winners.length?turn:(turn+1)%participants.length};
}
export function saveMatch(game,match,storage){
 try{storage??=globalThis.localStorage;if(match)storage.setItem('partygames.match.v1.'+game,JSON.stringify(match));else storage.removeItem('partygames.match.v1.'+game);return true}catch{return false}
}
export function loadMatch(game,storage){
 try{
 storage??=globalThis.localStorage;
 const raw=JSON.parse(storage.getItem('partygames.match.v1.'+game));
 if(raw?.version!==1||!['teams','individual'].includes(raw.mode)||!Array.isArray(raw.participants)||!raw.participants.length||!Array.isArray(raw.history)||!Array.isArray(raw.winners))return null;
 return raw;
 }catch{return null}
}
