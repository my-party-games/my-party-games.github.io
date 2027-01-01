// Pure round logic; UI and countdown are managed separately.
export function createRound(deck,duration,now=Date.now()){
 return {deck:[...deck],index:0,correct:0,skipped:0,deadline:now+duration*1000,duration};
}
export function remaining(round,now=Date.now()){return Math.max(0,Math.ceil((round.deadline-now)/1000))}
export function isFinished(round,now=Date.now()){return remaining(round,now)===0||round.index>=round.deck.length}
export function advance(round,correct,now=Date.now()){
 if(isFinished(round,now))return round;
 return {...round,index:round.index+1,correct:round.correct+Number(correct),skipped:round.skipped+Number(!correct)};
}
