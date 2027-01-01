import test from 'node:test';
import assert from 'node:assert/strict';
import {makeQuestions,createQuiz,answerQuiz,nextQuiz,skipUnavailable} from './cinema-engine.js';
import {demoFilms} from './cinema-demo.js';
import {fetchFilmPool} from './cinema-api.js';
const films=demoFilms.map(f=>({...f,title:f.titles.en}));
test('questions are unique and have four distinct options including answer',()=>{
 const qs=makeQuestions([...films,films[0]],5);
 assert.equal(qs.length,5);assert.equal(new Set(qs.map(q=>q.id)).size,5);
 for(const q of qs){assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o.id)).size,4);assert.ok(q.options.some(o=>o.id===q.id))}
});
test('answer is locked and score accumulates, skip scores zero',()=>{
 let s=createQuiz(makeQuestions(films,5));s=answerQuiz(s,s.questions[0].id);assert.equal(s.correct,1);assert.equal(answerQuiz(s,null),s);s=nextQuiz(s);assert.equal(s.index,1);s=answerQuiz(s,null);assert.equal(s.correct,1);assert.equal(s.results.length,2);
});
test('only unavailable question is removed without score or progress loss',()=>{
 let s=createQuiz(makeQuestions(films,5));s=skipUnavailable(s);assert.equal(s.questions.length,4);assert.equal(s.index,0);assert.equal(s.correct,0);assert.equal(s.results.length,0);
});
test('API client sends genre, language, dates, filters non-language backdrops and uses no posters',async()=>{
 const calls=[];const fake=async(url,options)=>{
  calls.push({url,options});
  return {ok:true,json:async()=>url.pathname.endsWith('/discover/movie')?{total_pages:1,results:Array.from({length:8},(_,i)=>({id:i+1,title:'Film '+i,backdrop_path:'/test.jpg',release_date:'1999-01-01'}))}:{backdrops:[{iso_639_1:'en',width:1000,file_path:'/title.jpg'},{iso_639_1:null,width:1000,file_path:'/clean.jpg'}]}};
 };
 const pool=await fetchFilmPool({credential:'token',lang:'uk',genre:'animation',decade:'1990',count:5,fetcher:fake});
 assert.equal(pool.length,8);assert.ok(pool.every(f=>f.image.endsWith('/clean.jpg')));assert.equal(calls[0].url.searchParams.get('with_genres'),'16');assert.equal(calls[0].url.searchParams.get('language'),'uk-UA');assert.equal(calls[0].url.searchParams.get('primary_release_date.lte'),'1999-12-31');assert.equal(calls[0].options.headers.Authorization,'Bearer token');
});
test('invalid API credential yields actionable error',async()=>assert.rejects(fetchFilmPool({credential:'bad',lang:'en',genre:'any',decade:'any',count:5,fetcher:async()=>({ok:false,status:401})}),{message:'authError'}));
