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
export function createQuiz(questions){return {questions,index:0,correct:0,answered:false,selected:null,results:[]}}
export function answerQuiz(state,id){
 if(state.answered||state.index>=state.questions.length)return state;
 const correct=id===state.questions[state.index].id;
 return {...state,answered:true,selected:id,correct:state.correct+Number(correct),results:[...state.results,{id:state.questions[state.index].id,correct}]};
}
export function nextQuiz(state){return state.answered?{...state,index:state.index+1,answered:false,selected:null}:state}
export function skipUnavailable(state){
 if(state.answered||state.index>=state.questions.length)return state;
 return {...state,questions:state.questions.filter((_,i)=>i!==state.index)};
}
