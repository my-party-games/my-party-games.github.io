import {createRound, advance, isFinished} from './round-engine.js';

export function createMatch({mode,names,target,duration,preset='chill',promptType='mixed'}){
 const min=mode==='teams'?2:3,max=mode==='teams'?6:20;
 if(!['mixed','single'].includes(promptType)||!['chill','competitive'].includes(preset)||!['teams','individual'].includes(mode)||!Array.isArray(names)||names.length<min||names.length>max||
 !Number.isInteger(target)||target<1||target>999||![30,60,90,120].includes(duration))throw new Error('Invalid settings');
 return {version:1,mode,target,duration,preset,promptType,participants:names.map((name,id)=>({id,name,score:0})),turn:0,round:null,history:[],winners:[]};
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
export function answerMatch(match,correct,now=Date.now()){
 const {round,turn}=match;
 if(!round||isFinished(round,now))return match;
 const next=advance(round,correct,now),points=[...round.points];
 points[turn]+=correct?1:match.preset==='competitive'?-1:0;
 return {...match,round:{...next,points}};
}
export function turnFinished(match,now=Date.now()){return Boolean(match.round&&(isFinished(match.round,now)))}
export function finishTurn(match){
 if(!match.round)return match;
 const {round,turn}=match,participants=match.participants.map(p=>({...p,score:p.score+round.points[p.id]}));
 const nextTurn=(turn+1)%participants.length;
 // Only decide the result after every participant has had the same number of turns.
 const highest=Math.max(...participants.map(p=>p.score));
 const winners=nextTurn===0&&highest>=match.target?participants.filter(p=>p.score===highest).map(p=>p.id):[];
 const record={turn,correct:round.correct,skipped:round.skipped,points:[...round.points]};
 return {...match,participants,winners,round:null,history:[...match.history,record],turn:winners.length?turn:nextTurn};
}
export function saveMatch(game,match,storage){
 try{storage??=globalThis.localStorage;if(match)storage.setItem('partygames.match.v1.'+game,JSON.stringify(match));else storage.removeItem('partygames.match.v1.'+game);return true}catch{return false}
}
export function loadMatch(game,storage){
 try{
 storage??=globalThis.localStorage;
 const raw=JSON.parse(storage.getItem('partygames.match.v1.'+game));
 if(raw?.version!==1||!['teams','individual'].includes(raw.mode)||!Array.isArray(raw.participants)||!raw.participants.length||!Array.isArray(raw.history)||!Array.isArray(raw.winners))return null;
 return {...raw,preset:raw.preset==='competitive'?'competitive':'chill',promptType:raw.promptType==='single'?'single':'mixed'};
 }catch{return null}
}
