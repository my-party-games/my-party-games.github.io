import {makeQuestions,createQuiz,answerQuiz,nextQuiz,skipUnavailable} from './cinema-engine.js';
import {demoFilms} from './cinema-demo.js';
import {fetchFilmPool} from './cinema-api.js';
import {translate} from './i18n.js?v=0.5.0';
let root,lang,active=false,state=null,phase='setup',settings={source:'demo',genre:'any',decade:'any',count:10,time:0},controller=null,timer=null,deadline=0,imageReady=false,imageError=false,error='',secret='';
const t=k=>translate(lang,k),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stop=()=>{clearInterval(timer);timer=null};
const tmdbCredits=()=>'<div class="tmdb-credits"><a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer"><img src="https://upload.wikimedia.org/wikipedia/commons/8/89/Tmdb.new.logo.svg" alt="TMDB" width="42"></a><p class="muted cinema-credit">'+t('cinemaAttribution')+'</p></div>';
const back=()=>'<a class="back" href="#home">← '+t('back')+'</a>';
const find=id=>root.querySelector('#'+id);
const opt=(values,selected)=>values.map(([value,label])=>'<option value="'+esc(value)+'"'+(String(value)===String(selected)?' selected':'')+'>'+esc(label)+'</option>').join('');
const field=(key,id,values,selected)=>'<label class="field">'+t(key)+'<select id="'+id+'">'+opt(values,selected)+'</select></label>';
export function closeCinema(){active=false;stop();controller?.abort();controller=null;state=null;phase='setup';secret='';error='';deadline=0;imageReady=false;imageError=false}
export function openCinema(container,language){root=container;lang=language;active=true;render()}
function render(){
 stop();
 if(phase==='setup')return setup();
 if(phase==='loading'){root.innerHTML='<section class="play-area">'+back()+'<h1>'+t('cinema')+'</h1><div class="play-panel" role="status">'+t('cinemaLoading')+'<button class="action secondary wide end-round" id="cancel">'+t('cinemaCancel')+'</button></div></section>';find('cancel').onclick=()=>{controller?.abort();controller=null;secret='';phase='setup';render()};return}
 if(phase==='result')return result();
 return question();
}
function setup(){
 const tmdb=settings.source==='tmdb';
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<h1>'+t('cinema')+'</h1><p class="description">'+t('cinemaRule')+'</p><form class="play-panel" id="cinema-form">'+field('cinemaSource','source',[['demo',t('cinemaDemo')],['tmdb','TMDB']],settings.source)+(tmdb?'<label class="field">'+t('cinemaKey')+'<input id="key" type="password" autocomplete="off" spellcheck="false" required></label><p class="muted rule-note">'+t('cinemaKeyInfo')+' <a class="cinema-link" href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">TMDB API</a></p>'+field('cinemaGenre','genre',[['any',t('cinemaAny')],['film',t('cinemaFilms')],['animation',t('cinemaAnimation')]],settings.genre)+field('cinemaDecade','decade',[['any',t('cinemaAny')],...['1980','1990','2000','2010','2020'].map(n=>[n,n+'–'+(Number(n)+9)])],settings.decade)+field('cinemaCount','count',[5,10,15,20].map(n=>[n,n]),settings.count)+'<label class="cinema-confirm"><input id="rights" type="checkbox" required><span>'+t('cinemaRights')+'</span></label>':'<p class="muted">'+t('cinemaDemoInfo')+'</p>')+field('cinemaTime','time',[[0,t('cinemaNoTime')],[15,'15 '+t('seconds')],[30,'30 '+t('seconds')],[60,'60 '+t('seconds')]],settings.time)+(error?'<p class="cinema-error" role="alert">'+t(error)+'</p>':'')+'<button class="action wide" type="submit">'+t('createMatch')+'</button></form>'+(tmdb?tmdbCredits():'')+'</section>';
 const capture=()=>{settings.source=find('source').value;settings.time=Number(find('time').value);if(tmdb){settings.genre=find('genre').value;settings.decade=find('decade').value;settings.count=Number(find('count').value);secret=find('key').value}};
 if(tmdb)find('key').value=secret;
 find('source').onchange=()=>{capture();secret='';error='';setup()};
 find('cinema-form').onsubmit=e=>{e.preventDefault();capture();start()};
}
async function start(){
 error='';const isDemo=settings.source==='demo', requested=isDemo?demoFilms.length:settings.count;
 let task=null;
 try{
  let pool;
  if(isDemo)pool=demoFilms.map(f=>({...f,title:f.titles[lang]??f.titles.en}));
  else{
   controller?.abort();task=new AbortController();controller=task;phase='loading';render();
   pool=await fetchFilmPool({credential:secret,lang,genre:settings.genre,decade:settings.decade,count:requested,signal:task.signal});
   if(!active||controller!==task)return;
  }
  secret='';controller=null;state=createQuiz(makeQuestions(pool,requested));phase='question';resetQuestion();render();
 }catch(e){if(!active||(task&&controller!==task))return;controller=null;secret='';phase='setup';error=['authError','rateError','notEnough'].includes(e.message)?e.message:'apiError';render()}
}
function resetQuestion(){deadline=0;imageReady=false;imageError=false}
function question(){
 if(state.index>=state.questions.length){phase='result';return result()}
 imageReady=false;imageError=false;
 const q=state.questions[state.index],answered=state.answered,elapsed=answered?0:deadline?Math.max(0,Math.ceil((deadline-Date.now())/1000)):settings.time;
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<h2 class="game-title">'+t('cinema')+'</h2><div class="play-panel cinema-panel"><div class="round-header"><span>'+t('cinemaQuestion')+' '+(state.index+1)+' / '+state.questions.length+'</span><span>'+t('score')+' <strong>'+state.correct+'</strong></span>'+(settings.time?'<span class="clock" id="cinema-clock">'+elapsed+'s</span>':'')+'</div><div class="cinema-frame"><img id="frame" referrerpolicy="no-referrer" alt="'+t('cinemaFrame')+'"><div id="frame-status" class="frame-status" role="status">'+t('cinemaLoading')+'</div></div><div class="cinema-options">'+q.options.map((o,i)=>'<button class="action secondary cinema-option '+(answered?(o.id===q.id?'right':o.id===state.selected?'wrong':''):'')+'" data-index="'+i+'" '+(answered||!imageReady?'disabled':'')+'>'+esc(o.title)+'</button>').join('')+'</div>'+(answered?'<div class="cinema-feedback" role="status"><strong>'+t(state.selected===q.id?'cinemaCorrect':'cinemaWrong')+'</strong><span>'+esc(q.title)+' · '+esc(q.year)+'</span></div><button id="next" class="action wide">'+t('cinemaNext')+'</button><p class="muted cinema-credit"><a class="cinema-link" href="'+esc(q.source)+'" target="_blank" rel="noopener noreferrer">'+esc(q.author)+'</a>'+(q.license?' · <a class="cinema-link" href="'+esc(q.licenseURL)+'" target="_blank" rel="noopener noreferrer">'+esc(q.license)+'</a>':'')+'</p>':'<button id="skip" class="action secondary wide end-round" '+(!imageReady?'disabled':'')+'>'+t('skip')+'</button>')+'</div>'+(!q.license?tmdbCredits():'')+'</section>';
 const image=find('frame'),status=find('frame-status');let didLoad=false;
 const loaded=()=>{if(didLoad||!active||find('frame')!==image)return;didLoad=true;imageReady=true;imageError=false;status.hidden=true;if(answered)return;root.querySelectorAll('.cinema-option').forEach(b=>b.disabled=false);find('skip').disabled=false;if(settings.time){deadline ||= Date.now()+settings.time*1000;tick();if(!state.answered)timer=setInterval(tick,200)}};
 const failed=()=>{if(!active||find('frame')!==image)return;stop();imageReady=false;imageError=true;deadline=0;status.hidden=false;status.textContent=t('cinemaImageError');if(!answered){root.querySelectorAll('.cinema-option').forEach(b=>b.disabled=true);const btn=find('skip');btn.disabled=false;btn.textContent=t('cinemaSkipBroken');btn.onclick=()=>{state=skipUnavailable(state);resetQuestion();render()}}};
 image.onload=loaded;image.onerror=failed;image.src=q.image;
 if(image.complete&&image.naturalWidth)loaded();
 root.querySelectorAll('.cinema-option').forEach(b=>b.onclick=()=>{if(imageReady)choose(q.options[Number(b.dataset.index)].id)});
 if(answered)find('next').onclick=()=>{state=nextQuiz(state);resetQuestion();render()};
 else if(!imageError)find('skip').onclick=()=>{if(imageReady)choose(null)};
}
function tick(){if(!deadline||state.answered)return;const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));const clock=find('cinema-clock');if(clock)clock.textContent=left+'s';if(left===0)choose(null)}
function choose(id){if(state.answered||!imageReady)return;if(deadline&&Date.now()>=deadline)id=null;state=answerQuiz(state,id);stop();render()}
function result(){
 const total=state.results.length;
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<div class="play-panel victory"><div class="trophy" aria-hidden="true">🎬</div><h1>'+t('finishMatch')+'</h1><div class="score">'+state.correct+' / '+total+'</div><p>'+t(total?'cinemaResult':'cinemaNoResult')+'</p><button id="again" class="action wide">'+t('newMatch')+'</button></div>'+(settings.source==='tmdb'?tmdbCredits():'')+'</section>';
 find('again').onclick=()=>{state=null;phase='setup';resetQuestion();render()};
}
