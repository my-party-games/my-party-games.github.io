import {nostalgiaBank} from './nostalgia-bank.js?v=0.11.0';
export function filterNostalgia(decade='all',category='all'){
 return nostalgiaBank.filter(q=>(decade==='all'||q.decade===decade)&&(category==='all'||q.category===category));
}
function shuffle(values,rng){const result=[...values];for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]]}return result}
export function createNostalgia(config,rng=Math.random){
 const pool=filterNostalgia(config.decade,config.category), names=config.names;
 const rounds=Math.min(config.count,Math.floor(pool.length/names.length));
 if(!rounds)throw Error('Not enough questions');
 // Prefer one question about each subject before returning to a second fact.
 const primary=[],secondary=[],seen=new Set();
 for(const q of shuffle(pool,rng)){const key=q.subject??'original:'+q.id;if(seen.has(key))secondary.push(q);else{seen.add(key);primary.push(q)}}
 const deck=[...primary,...secondary];
 return {names:[...names],scores:names.map(()=>0),mode:config.mode,seconds:config.seconds,questions:deck.slice(0,rounds*names.length).map(q=>({...q,order:shuffle([0,1,2,3],rng)})),index:0,phase:'ready',selected:null,correct:null,reason:null,history:[]};
}
export function startNostalgia(s){if(s.phase==='ready')s.phase='asking'}
export function resolveNostalgia(s,choice){
 if(s.phase!=='asking')return false;
 if(choice==='reveal'&&s.mode==='open'){s.phase='judge';return true}
 if(choice==='skip'||choice==='timeout')return record(s,false,choice);
 if(s.mode!=='choice'||!Number.isInteger(choice)||choice<0||choice>3)return false;
 s.selected=choice;return record(s,choice===0,'answer');
}
function record(s,correct,reason){s.correct=correct;s.reason=reason;s.phase='feedback';const team=s.index%s.names.length;if(correct)s.scores[team]++;s.history.push({question:s.questions[s.index].id,team,correct,reason});return true}
export function judgeNostalgia(s,correct){return s.phase==='judge'&&record(s,Boolean(correct),'answer')}
export function nextNostalgia(s){if(s.phase!=='feedback')return false;s.index++;s.phase=s.index===s.questions.length?'finished':'ready';s.selected=null;s.correct=null;s.reason=null;return true}
export function nostalgiaWinners(s){const max=Math.max(...s.scores);return s.names.filter((_,i)=>s.scores[i]===max)}
