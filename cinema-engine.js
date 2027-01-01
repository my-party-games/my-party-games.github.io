export function shuffle(items,rng=Math.random){
 const result=[...items];for(let i=result.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[result[i],result[j]]=[result[j],result[i]]}return result;
}
const normalize=s=>s.trim().toLocaleLowerCase();
export function makeQuestions(pool,count,rng=Math.random){
 const unique=[],ids=new Set(),titles=new Set();
 for(const film of pool){
  if(!film.title?.trim()||!film.image||ids.has(film.id)||titles.has(normalize(film.title)))continue;
  ids.add(film.id);titles.add(normalize(film.title));unique.push(film);
 }
 if(unique.length<4)throw new Error('notEnough');
 return shuffle(unique,rng).slice(0,count).map(film=>({...film,options:shuffle([film,...shuffle(unique.filter(f=>f.id!==film.id),rng).slice(0,3)],rng).map(({id,title})=>({id,title}))}));
}
export function createQuiz(questions,mode='choice'){return {questions,mode,index:0,correct:0,answered:false,revealed:false,expired:false,selected:null,results:[]}}
const canAnswer=state=>!state.answered&&state.index<state.questions.length;
function recordAnswer(state,id){
 if(!canAnswer(state))return state;
 const correct=id===state.questions[state.index].id;
 return {...state,answered:true,revealed:true,selected:id,correct:state.correct+Number(correct),results:[...state.results,{id:state.questions[state.index].id,correct}]};
}
export function answerQuiz(state,id){return state.mode==='open'?state:recordAnswer(state,id)}
export function expireQuiz(state){
 if(!canAnswer(state)||state.revealed||state.expired)return state;
 return state.mode==='open'?{...state,expired:true}:recordAnswer(state,null);
}
export function revealQuiz(state){
 if(state.mode!=='open'||!canAnswer(state)||state.revealed)return state;
 return {...state,revealed:true};
}
export function judgeQuiz(state,correct){
 if(state.mode!=='open'||!canAnswer(state)||!state.revealed)return state;
 return recordAnswer(state,correct?state.questions[state.index].id:null);
}
export function nextQuiz(state){return state.answered?{...state,index:state.index+1,answered:false,revealed:false,expired:false,selected:null}:state}
export function skipUnavailable(state){
 if(!canAnswer(state)||state.revealed)return state;
 return {...state,revealed:false,expired:false,questions:state.questions.filter((_,i)=>i!==state.index)};
}
