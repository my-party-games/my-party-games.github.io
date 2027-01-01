export function createCinemaMatch({names,target,duration}){
 if(!Array.isArray(names)||names.length<2||names.length>6||!Number.isInteger(target)||target<1||target>999||![30,60,90,120,180].includes(duration))throw new Error('Invalid settings');
 return {teams:names.map((name,id)=>({id,name,score:0})),target,duration,turn:0,round:null,history:[],winners:[]};
}
export function beginCinemaTurn(match){
 if(match.round||match.winners.length)return match;
 return {...match,round:{points:0,answered:0}};
}
export function scoreCinemaTurn(match,correct){
 if(!match.round||match.winners.length)return match;
 const earned=correct?1:0;
 return {...match,teams:match.teams.map(t=>t.id===match.turn?{...t,score:t.score+earned}:t),round:{points:match.round.points+earned,answered:match.round.answered+1}};
}
export function finishCinemaTurn(match){
 if(!match.round)return match;
 const next=(match.turn+1)%match.teams.length,highest=Math.max(...match.teams.map(t=>t.score));
 const winners=next===0&&highest>=match.target?match.teams.filter(t=>t.score===highest).map(t=>t.id):[];
 return {...match,round:null,turn:winners.length?match.turn:next,history:[...match.history,{turn:match.turn,...match.round}],winners};
}
export const cinemaStandings=match=>[...match.teams].sort((a,b)=>b.score-a.score||a.id-b.id);
