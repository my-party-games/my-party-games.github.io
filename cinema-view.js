import {makeQuestions,createQuiz,answerQuiz,nextQuiz,skipUnavailable,expireQuiz,revealQuiz,judgeQuiz} from './cinema-engine.js?v=0.5.3';
import {demoFilms} from './cinema-demo.js';
import {fetchFilmPool,filmGenres,cinemaCategories} from './cinema-api.js?v=0.5.1';
import {translate} from './i18n.js?v=0.5.3';
import {readSavedKey,saveKey,forgetKey} from './cinema-key-store.js';
let initialKey=readSavedKey();
let remember=Boolean(initialKey),storageError=false;
let root,lang,active=false,state=null,phase='setup',settings={source:initialKey?'tmdb':'demo',media:'any',genre:'any',period:'any',yearFrom:new Date().getFullYear(),yearTo:new Date().getFullYear(),release:'released',category:'mixed',count:10,time:0,answerMode:'choice'},controller=null,timer=null,deadline=0,imageReady=false,imageError=false,error='',secret=initialKey;
initialKey='';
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
 if(tmdb&&remember&&!secret)secret=readSavedKey();
 const periods=[['any',t('cinemaAny')],['year',t('cinemaExactYear')],['range',t('cinemaYearRange')],...Array.from({length:12},(_,i)=>1920+i*10).map(n=>[n,n+'–'+(n+9)])];
 const yearField=(id,key,value)=>'<label class="field">'+t(key)+'<input type="number" inputmode="numeric" id="'+id+'" min="1800" max="2100" step="1" value="'+esc(value)+'"></label>';
 const filters=tmdb?'<fieldset class="cinema-filters"><legend>'+t('cinemaFilters')+'</legend>'+
  field('cinemaRelease','release',[['released',t('cinemaReleased')],['upcoming',t('cinemaUpcoming')],['all',t('cinemaAllReleases')]],settings.release)+
  field('cinemaMedia','media',[['any',t('cinemaMixed')],['film',t('cinemaFilms')],['animation',t('cinemaAnimation')]],settings.media)+
  field('cinemaGenre','genre',[['any',t('cinemaMixed')],...filmGenres.map(id=>[id,t('genre_'+id)])],settings.genre)+
  field('cinemaPeriod','period',periods,settings.period)+
  '<div class="settings-grid cinema-years" id="years" hidden>'+yearField('year-from','cinemaYearFrom',settings.yearFrom)+yearField('year-to','cinemaYearTo',settings.yearTo)+'</div>'+
  field('cinemaCategory','category',cinemaCategories.map(id=>[id,t('cinemaCategory_'+id)]),settings.category)+
  '<p class="muted rule-note">'+t('cinemaFiltersInfo')+'</p></fieldset>':'';
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<h1>'+t('cinema')+'</h1><p class="description">'+t('cinemaIntro')+'</p><form class="play-panel" id="cinema-form">'+field('cinemaSource','source',[['demo',t('cinemaDemo')],['tmdb','TMDB']],settings.source)+(tmdb?'<label class="field">'+t('cinemaKey')+'<input id="key" type="password" autocomplete="off" spellcheck="false" required></label><p class="muted rule-note">'+t('cinemaKeyInfo')+' <a class="cinema-link" href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">TMDB API</a></p><label class="cinema-confirm"><input id="remember-key" type="checkbox"'+(remember?' checked':'')+'><span>'+t('cinemaRemember')+'</span></label><p class="muted rule-note" id="key-storage-note">'+t(storageError?'cinemaStorageError':readSavedKey()?'cinemaKeySaved':'cinemaStoreInfo')+'</p>'+filters+field('cinemaCount','count',[5,10,15,20].map(n=>[n,n]),settings.count)+'<label class="cinema-confirm"><input id="rights" type="checkbox" required><span>'+t('cinemaRights')+'</span></label>':'<p class="muted">'+t('cinemaDemoInfo')+'</p>')+field('cinemaAnswerMode','answer-mode',[['choice',t('cinemaChoiceMode')],['open',t('cinemaOpenMode')]],settings.answerMode)+field('cinemaTime','time',[[0,t('cinemaNoTime')],[15,'15 '+t('seconds')],[30,'30 '+t('seconds')],[60,'60 '+t('seconds')]],settings.time)+(error?'<p class="cinema-error" role="alert">'+t(error)+'</p>':'')+'<button class="action wide" type="submit">'+t('createMatch')+'</button></form>'+(tmdb?tmdbCredits():'')+'</section>';
 const capture=()=>{settings.source=find('source').value;settings.time=Number(find('time').value);settings.answerMode=find('answer-mode').value;if(tmdb){for(const key of ['release','media','genre','period','category'])settings[key]=find(key).value;settings.yearFrom=find('year-from').value;settings.yearTo=find('year-to').value;settings.count=Number(find('count').value);secret=find('key').value}};
 const updatePeriod=()=>{
  const mode=find('period').value,custom=mode==='year'||mode==='range',range=mode==='range';
  find('years').hidden=!custom;
  const from=find('year-from'),to=find('year-to');
  from.disabled=!custom;from.required=custom;
  to.disabled=!range;to.required=range;to.closest('label').hidden=!range;
  from.closest('label').firstChild.textContent=t(range?'cinemaYearFrom':'cinemaExactYear');
 };
 if(tmdb){
  find('key').value=secret;updatePeriod();find('period').onchange=()=>{updatePeriod();capture()};
  find('remember-key').onchange=()=>{
   remember=find('remember-key').checked;
   if(!remember){storageError=!forgetKey();find('key-storage-note').textContent=t(storageError?'cinemaStorageError':'cinemaStoreInfo')}
   else find('key-storage-note').textContent=t('cinemaStoreInfo');
  };
 }
 find('cinema-form').oninput=capture;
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
   pool=await fetchFilmPool({credential:secret,lang,media:settings.media,genre:settings.genre,period:settings.period,yearFrom:settings.yearFrom,yearTo:settings.yearTo,release:settings.release,category:settings.category,count:requested,signal:task.signal});
   if(!active||controller!==task)return;
   if(remember)storageError=!saveKey(secret);
  }
  secret='';controller=null;state=createQuiz(makeQuestions(pool,requested),settings.answerMode);phase='question';resetQuestion();render();
 }catch(e){if(!active||(task&&controller!==task))return;controller=null;phase='setup';error=['authError','rateError','notEnough','filterConflict'].includes(e.message)?e.message:'apiError';render()}
}
function resetQuestion(){deadline=0;imageReady=false;imageError=false}
function question(){
 if(state.index>=state.questions.length){phase='result';return result()}
 imageReady=false;imageError=false;
 const q=state.questions[state.index],answered=state.answered,open=state.mode==='open',revealed=state.revealed;
 const elapsed=answered||state.expired?0:deadline?Math.max(0,Math.ceil((deadline-Date.now())/1000)):settings.time;
 const choices=open?'':'<div class="cinema-options">'+q.options.map((o,i)=>'<button class="action secondary cinema-option '+(answered?(o.id===q.id?'right':o.id===state.selected?'wrong':''):'')+'" data-index="'+i+'" disabled>'+esc(o.title)+'</button>').join('')+'</div>';
 const credits='<p class="muted cinema-credit"><a class="cinema-link" href="'+esc(q.source)+'" target="_blank" rel="noopener noreferrer">'+esc(q.author)+'</a>'+(q.license?' · <a class="cinema-link" href="'+esc(q.licenseURL)+'" target="_blank" rel="noopener noreferrer">'+esc(q.license)+'</a>':'')+'</p>';
 const answer=visibleLabel=>'<div class="cinema-feedback '+(open?'cinema-open-answer':'')+'" role="status"><strong>'+t(visibleLabel)+'</strong><span>'+esc(q.title)+(q.year?' · '+esc(q.year):'')+'</span></div>';
 let controls;
 if(answered)controls=answer(state.selected===q.id?'cinemaCorrect':'cinemaWrong')+'<button id="next" class="action wide">'+t('cinemaNext')+'</button>'+credits;
 else if(open&&revealed)controls=answer('cinemaWrong')+'<div class="cinema-options"><button id="mark-correct" class="action">'+t('cinemaMarkCorrect')+'</button><button id="mark-wrong" class="action secondary">'+t('cinemaMarkWrong')+'</button></div>'+credits;
 else if(open)controls='<p class="muted cinema-open-prompt" role="status">'+t(state.expired?'cinemaTimeUpOpen':'cinemaSpeak')+'</p><button id="reveal" class="action wide" disabled>'+t('cinemaReveal')+'</button>';
 else controls='<button id="skip" class="action secondary wide end-round" disabled>'+t('skip')+'</button>';
 if(!revealed&&!answered)controls+='<button id="skip-broken" class="action secondary wide" hidden>'+t('cinemaSkipBroken')+'</button>';
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<h2 class="game-title">'+t('cinema')+'</h2><div class="play-panel cinema-panel"><div class="round-header"><span>'+t('cinemaQuestion')+' '+(state.index+1)+' / '+state.questions.length+'</span><span>'+t('score')+' <strong>'+state.correct+'</strong></span>'+(settings.time&&!(open&&revealed)?'<span class="clock" id="cinema-clock">'+elapsed+'s</span>':'')+'</div><div class="cinema-frame"><img id="frame" referrerpolicy="no-referrer" alt="'+t('cinemaFrame')+'"><div id="frame-status" class="frame-status" role="status">'+t('cinemaLoading')+'</div></div>'+choices+controls+'</div>'+(!q.license?tmdbCredits():'')+(storageError?'<p class="cinema-error" role="status">'+t('cinemaStorageError')+'</p>':'')+'</section>';
 const image=find('frame'),status=find('frame-status');let didLoad=false;
 const loaded=()=>{
  if(didLoad||!active||find('frame')!==image)return;didLoad=true;imageReady=true;imageError=false;status.hidden=true;
  if(answered||revealed)return;
  root.querySelectorAll('.cinema-option').forEach(b=>b.disabled=false);
  const control=find(open?'reveal':'skip');if(control)control.disabled=false;
  if(settings.time&&!state.expired){deadline ||= Date.now()+settings.time*1000;tick();if(find('frame')===image&&!state.answered&&!state.expired&&!state.revealed)timer=setInterval(tick,200)}
 };
 const failed=()=>{
  if(!active||find('frame')!==image)return;stop();imageReady=false;imageError=true;deadline=0;status.hidden=false;status.textContent=t('cinemaImageError');
  if(!answered&&!revealed){root.querySelectorAll('.cinema-option').forEach(b=>b.disabled=true);const btn=find(open?'reveal':'skip');if(btn)btn.hidden=true;find('skip-broken').hidden=false}
 };
 image.onload=loaded;image.onerror=failed;
 if(!answered&&!revealed)find('skip-broken').onclick=()=>{state=skipUnavailable(state);resetQuestion();render()};
 root.querySelectorAll('.cinema-option').forEach(b=>b.onclick=()=>{if(imageReady)choose(q.options[Number(b.dataset.index)].id)});
 if(answered)find('next').onclick=()=>{state=nextQuiz(state);resetQuestion();render()};
 else if(open&&revealed){
  find('mark-correct').onclick=()=>judge(true);
  find('mark-wrong').onclick=()=>judge(false);
 }else if(open)find('reveal').onclick=()=>{if(!imageReady)return;state=revealQuiz(state);stop();render()};
 else find('skip').onclick=()=>{if(imageReady)choose(null)};
 image.src=q.image;
 if(image.complete&&image.naturalWidth)loaded();
}
function tick(){
 if(!deadline||state.answered||state.revealed||state.expired)return;
 const left=Math.max(0,Math.ceil((deadline-Date.now())/1000)),clock=find('cinema-clock');if(clock)clock.textContent=left+'s';
 if(left===0){state=expireQuiz(state);stop();render()}
}
function choose(id){
 if(state.answered||!imageReady)return;
 if(deadline&&Date.now()>=deadline)id=null;state=answerQuiz(state,id);stop();render()
}
function judge(correct){const next=judgeQuiz(state,correct);if(next===state)return;state=next;stop();render()}
function result(){
 const total=state.results.length;
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<div class="play-panel victory"><div class="trophy" aria-hidden="true">🎬</div><h1>'+t('finishMatch')+'</h1><div class="score">'+state.correct+' / '+total+'</div><p>'+t(total?'cinemaResult':'cinemaNoResult')+'</p><button id="again" class="action wide">'+t('newMatch')+'</button></div>'+(settings.source==='tmdb'?tmdbCredits():'')+'</section>';
 find('again').onclick=()=>{state=null;phase='setup';resetQuestion();render()};
}
