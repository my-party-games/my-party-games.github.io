import test from 'node:test';
import assert from 'node:assert/strict';
import {makeQuestions,createQuiz,answerQuiz,nextQuiz,skipUnavailable} from './cinema-engine.js';
import {demoFilms} from './cinema-demo.js';
import {fetchFilmPool,buildCinemaParams,filmGenres,cinemaCategories} from './cinema-api.js';
import {translate,languages} from './i18n.js';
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
 const pool=await fetchFilmPool({credential:'token',lang:'uk',media:'animation',period:'1990',count:5,fetcher:fake});
 assert.equal(pool.length,8);assert.ok(pool.every(f=>f.image.endsWith('/clean.jpg')));assert.equal(calls[0].url.searchParams.get('with_genres'),'16');assert.equal(calls[0].url.searchParams.get('language'),'uk-UA');assert.equal(calls[0].url.searchParams.get('primary_release_date.lte'),'1999-12-31');assert.equal(calls[0].options.headers.Authorization,'Bearer token');
});
test('invalid API credential yields actionable error',async()=>assert.rejects(fetchFilmPool({credential:'bad',lang:'en',media:'any',period:'any',count:5,fetcher:async()=>({ok:false,status:401})}),{message:'authError'}));

const now=new Date(2027,0,1,18);
test('released is the default and current date is inclusive; upcoming starts tomorrow',()=>{
 const released=buildCinemaParams({now});
 assert.equal(released['primary_release_date.lte'],'2027-01-01');
 assert.equal(released['primary_release_date.gte'],undefined);
 const upcoming=buildCinemaParams({now,release:'upcoming'});
 assert.equal(upcoming['primary_release_date.gte'],'2027-01-02');
 assert.equal(upcoming['vote_count.gte'],undefined);
 const all=buildCinemaParams({now,release:'all'});
 assert.equal(all['primary_release_date.lte'],undefined);
 assert.equal(all['primary_release_date.gte'],undefined);
});
test('date and type/genre filters combine; exact year and inclusive custom range',()=>{
 const p=buildCinemaParams({now,media:'animation',genre:'35',period:'year',yearFrom:'2020',category:'hits'});
 assert.equal(p.with_genres,'16,35');assert.equal(p.sort_by,'vote_count.desc');
 assert.equal(p['primary_release_date.gte'],'2020-01-01');assert.equal(p['primary_release_date.lte'],'2020-12-31');
 const q=buildCinemaParams({now,media:'film',genre:'28',period:'range',yearFrom:2025,yearTo:2028});
 assert.equal(q.without_genres,16);assert.equal(q.with_genres,'28');assert.equal(q['primary_release_date.lte'],'2027-01-01');
 const r=buildCinemaParams({now,release:'all',period:'range',yearFrom:2025,yearTo:2028,category:'rating'});
 assert.equal(r.sort_by,'vote_average.desc');assert.equal(r['primary_release_date.lte'],'2028-12-31');
});
test('contradictory time ranges are rejected instead of loosening the filter',()=>{
 assert.throws(()=>buildCinemaParams({now,release:'upcoming',period:'year',yearFrom:1999}),/filterConflict/);
 assert.throws(()=>buildCinemaParams({now,period:'range',yearFrom:2020,yearTo:2010}),/filterConflict/);
 assert.throws(()=>buildCinemaParams({now,period:'year',yearFrom:''}),/filterConflict/);
});
test('every genre and catalog category is translated in all four languages',()=>{
 for(const lang of languages)for(const key of [...filmGenres.map(id=>'genre_'+id),...cinemaCategories.map(id=>'cinemaCategory_'+id),'cinemaReleased','cinemaUpcoming','cinemaAllReleases','cinemaExactYear','cinemaYearRange','filterConflict'])assert.notEqual(translate(lang,key),key);
});
test('future movies are excluded locally in released mode and accepted in upcoming mode without vote minimum',async()=>{
 const items=Array.from({length:10},(_,i)=>({id:i+1,title:'Film '+i,backdrop_path:'/test.jpg',release_date:i<5?'2027-01-01':'2027-01-02',genre_ids:[35]}));
 const fake=async(url)=>({ok:true,json:async()=>url.pathname.endsWith('/discover/movie')?{total_pages:1,results:items}:{backdrops:[{iso_639_1:null,width:1000,file_path:'/clean.jpg'}]}});
 const released=await fetchFilmPool({credential:'token',lang:'en',release:'released',count:5,now,fetcher:fake});
 assert.equal(released.length,5);assert.ok(released.every(f=>f.id<=5));
 const upcoming=await fetchFilmPool({credential:'token',lang:'en',release:'upcoming',count:5,now,fetcher:fake});
 assert.equal(upcoming.length,5);assert.ok(upcoming.every(f=>f.id>5));
});

import {readSavedKey,saveKey,forgetKey} from './cinema-key-store.js';
test('optional key storage handles save, reload, removal and denied storage',()=>{
 const values=new Map();
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 assert.equal(readSavedKey(storage),'');
 assert.equal(saveKey(' test-token ',storage),true);
 assert.equal(readSavedKey(storage),'test-token');
 assert.equal(forgetKey(storage),true);
 assert.equal(readSavedKey(storage),'');
 const denied={getItem(){throw Error('denied')},setItem(){throw Error('denied')},removeItem(){throw Error('denied')}};
 assert.equal(readSavedKey(denied),'');assert.equal(saveKey('token',denied),false);assert.equal(forgetKey(denied),false);
});

import {revealQuiz,judgeQuiz,expireQuiz} from './cinema-engine.js';
test('open answer never scores or reveals before host explicitly reveals it',()=>{
 let s=createQuiz(makeQuestions(films,5),'open');
 assert.equal(s.revealed,false);assert.equal(s.answered,false);
 assert.equal(answerQuiz(s,s.questions[0].id),s);assert.equal(judgeQuiz(s,true),s);assert.equal(nextQuiz(s),s);
 s=expireQuiz(s);assert.equal(s.expired,true);assert.equal(s.revealed,false);assert.equal(s.correct,0);assert.equal(s.answered,false);
 s=revealQuiz(s);assert.equal(s.revealed,true);assert.equal(s.answered,false);assert.equal(s.correct,0);
 assert.equal(revealQuiz(s),s);assert.equal(skipUnavailable(s),s);
 s=judgeQuiz(s,true);assert.equal(s.correct,1);assert.equal(s.answered,true);
 assert.equal(judgeQuiz(s,true),s);
 s=nextQuiz(s);assert.equal(s.index,1);assert.equal(s.revealed,false);assert.equal(s.expired,false);assert.equal(s.correct,1);
 s=judgeQuiz(revealQuiz(s),false);assert.equal(s.correct,1);assert.equal(s.results.length,2);
});
test('multiple-choice timer remains automatic and open reveal cannot affect it',()=>{
 let s=createQuiz(makeQuestions(films,5),'choice');assert.equal(revealQuiz(s),s);assert.equal(judgeQuiz(s,true),s);
 s=expireQuiz(s);assert.equal(s.answered,true);assert.equal(s.revealed,true);assert.equal(s.correct,0);
});
test('all four languages have the open-answer labels',()=>{
 for(const lang of languages)for(const key of ['cinemaAnswerMode','cinemaChoiceMode','cinemaOpenMode','cinemaSpeak','cinemaReveal','cinemaMarkCorrect','cinemaMarkWrong','cinemaTimeUpOpen'])assert.notEqual(translate(lang,key),key);
});

import {createCinemaMatch,beginCinemaTurn,scoreCinemaTurn,finishCinemaTurn,cinemaStandings} from './cinema-team.js';
test('cinema teams rotate and winner is decided only after an equal cycle',()=>{
 let m=createCinemaMatch({names:['A','B','C'],target:2,duration:60});
 m=beginCinemaTurn(m);m=scoreCinemaTurn(m,true);m=scoreCinemaTurn(m,true);
 assert.equal(m.teams[0].score,2);assert.equal(m.round.points,2);assert.deepEqual(m.winners,[]);
 m=finishCinemaTurn(m);assert.equal(m.turn,1);assert.deepEqual(m.winners,[]);
 m=beginCinemaTurn(m);for(let i=0;i<3;i++)m=scoreCinemaTurn(m,true);
 m=finishCinemaTurn(m);assert.equal(m.turn,2);assert.deepEqual(m.winners,[]);
 m=beginCinemaTurn(m);m=scoreCinemaTurn(m,false);m=finishCinemaTurn(m);
 assert.deepEqual(m.winners,[1]);assert.equal(cinemaStandings(m)[0].score,3);
 assert.equal(beginCinemaTurn(m),m);assert.equal(scoreCinemaTurn(m,true),m);
});
test('a same-score final cycle is a tie, and scoring is disabled outside a turn',()=>{
 let m=createCinemaMatch({names:['A','B'],target:1,duration:30});
 assert.equal(scoreCinemaTurn(m,true),m);
 for(let i=0;i<2;i++){m=beginCinemaTurn(m);m=scoreCinemaTurn(m,true);m=finishCinemaTurn(m)}
 assert.deepEqual(m.winners,[0,1]);assert.equal(m.history.length,2);
});
test('team TMDB refill excludes used IDs and accepts a partial pool of four or more',async()=>{
 const items=Array.from({length:10},(_,i)=>({id:i+1,title:'Film '+i,backdrop_path:'/test.jpg',release_date:'1999-01-01'}));
 const fake=async(url)=>({ok:true,json:async()=>url.pathname.endsWith('/discover/movie')?{total_pages:1,results:items}:{backdrops:[{iso_639_1:null,width:1000,file_path:'/clean.jpg'}]}});
 const pool=await fetchFilmPool({credential:'token',lang:'en',count:16,excludeIds:[1,2,3,4,5],allowPartial:true,fetcher:fake});
 assert.equal(pool.length,5);assert.ok(pool.every(f=>f.id>5));
});
test('team cinema labels translated in four languages',()=>{
 for(const lang of languages)for(const key of ['cinemaSolo','cinemaTeamRules','cinemaTeamDemo','cinemaTeamTimeUp','cinemaTeamEndTurn','cinemaTeamEmpty','cinemaTeamRetry','cinemaTeamStopped','cinemaTeamEndConfirm'])assert.notEqual(translate(lang,key),key);
});
