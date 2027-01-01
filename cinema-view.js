import {makeQuestions,createQuiz,answerQuiz,nextQuiz,skipUnavailable,expireQuiz,revealQuiz,judgeQuiz} from './cinema-engine.js?v=0.6.0';
import {demoFilms} from './cinema-demo.js';
import {fetchFilmPool,filmGenres,cinemaCategories} from './cinema-api.js?v=0.6.0';
import {translate} from './i18n.js?v=0.6.0';
import {readSavedKey,saveKey,forgetKey} from './cinema-key-store.js';
import {createCinemaMatch,beginCinemaTurn,scoreCinemaTurn,finishCinemaTurn,cinemaStandings} from './cinema-team.js';
let team=null,teamBank=[],teamUsed=new Set(),teamCredential='',roundRemaining=0,teamError='',teamStopped=false;
let initialKey=readSavedKey();
let remember=Boolean(initialKey),storageError=false;
let root,lang,active=false,state=null,phase='setup',settings={source:initialKey?'tmdb':'demo',media:'any',genre:'any',period:'any',yearFrom:new Date().getFullYear(),yearTo:new Date().getFullYear(),release:'released',category:'mixed',count:10,time:0,answerMode:'choice',playMode:'solo',teamCount:2,teamNames:[],teamTarget:10,teamDuration:60,rights:false},controller=null,timer=null,deadline=0,imageReady=false,imageError=false,error='',secret=initialKey;
initialKey='';
const t=k=>translate(lang,k),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stop=()=>{clearInterval(timer);timer=null};
const pauseTeamClock=()=>{if(deadline){roundRemaining=Math.max(0,deadline-Date.now());deadline=0}stop()};
const tmdbCredits=()=>'<div class="tmdb-credits"><a href="https://www.themoviedb.org" target="_blank" rel="noopener noreferrer"><img src="https://upload.wikimedia.org/wikipedia/commons/8/89/Tmdb.new.logo.svg" alt="TMDB" width="42"></a><p class="muted cinema-credit">'+t('cinemaAttribution')+'</p></div>';
const back=()=>'<a class="back" href="#home">← '+t('back')+'</a>';
const find=id=>root.querySelector('#'+id);
const opt=(values,selected)=>values.map(([value,label])=>'<option value="'+esc(value)+'"'+(String(value)===String(selected)?' selected':'')+'>'+esc(label)+'</option>').join('');
const field=(key,id,values,selected)=>'<label class="field">'+t(key)+'<select id="'+id+'">'+opt(values,selected)+'</select></label>';
export function closeCinema(){active=false;team=null;teamBank=[];teamUsed.clear();teamCredential='';teamStopped=false;roundRemaining=0;stop();controller?.abort();controller=null;state=null;phase='setup';secret='';error='';deadline=0;imageReady=false;imageError=false}
export function openCinema(container,language){root=container;lang=language;active=true;render()}
function render(){
 if(team&&deadline)pauseTeamClock();
 stop();
 if(phase==='setup')return setup();
 if(phase==='loading'){root.innerHTML='<section class="play-area">'+back()+'<h1>'+t('cinema')+'</h1><div class="play-panel" role="status">'+t('cinemaLoading')+'<button class="action secondary wide end-round" id="cancel">'+t('cinemaCancel')+'</button></div></section>';find('cancel').onclick=()=>{controller?.abort();controller=null;secret='';phase='setup';render()};return}
 if(phase==='result')return result();
 if(phase==='team-lobby'||phase==='team-result'||phase==='team-empty')return teamLobby();
 if(phase==='team-loading')return teamLoading();
 return question();
}
function setup(){
 const tmdb=settings.source==='tmdb',teamMode=settings.playMode==='teams';
 if(tmdb&&remember&&!secret)secret=readSavedKey();
 const periods=[['any',t('cinemaAny')],['year',t('cinemaExactYear')],['range',t('cinemaYearRange')],...Array.from({length:12},(_,i)=>1920+i*10).map(n=>[n,n+'–'+(n+9)])];
 const yearField=(id,key,value)=>'<label class="field">'+t(key)+'<input type="number" inputmode="numeric" id="'+id+'" min="1800" max="2100" step="1" value="'+esc(value)+'"></label>';
 const teamFields=teamMode?'<fieldset class="cinema-filters"><legend>'+t('teamMode')+'</legend>'+field('teamCount','team-count',[2,3,4,5,6].map(n=>[n,n]),settings.teamCount)+'<div class="name-grid">'+Array.from({length:settings.teamCount},(_,i)=>'<label class="name-field"><span>'+t('team')+' '+(i+1)+'</span><input id="team-name-'+i+'" maxlength="40" type="text" placeholder="'+t('team')+' '+(i+1)+'" value="'+esc(settings.teamNames[i]??'')+'"></label>').join('')+'</div><div class="settings-grid"><label class="field">'+t('target')+'<input type="number" id="team-target" min="1" max="999" step="1" required value="'+settings.teamTarget+'"></label>'+field('duration','team-duration',[30,60,90,120,180].map(n=>[n,n+' '+t('seconds')]),settings.teamDuration)+'</div><p class="muted rule-note">'+t('cinemaTeamRules')+(tmdb?'':' '+t('cinemaTeamDemo'))+'</p></fieldset>':'';
 const filters=tmdb?'<fieldset class="cinema-filters"><legend>'+t('cinemaFilters')+'</legend>'+
  field('cinemaRelease','release',[['released',t('cinemaReleased')],['upcoming',t('cinemaUpcoming')],['all',t('cinemaAllReleases')]],settings.release)+
  field('cinemaMedia','media',[['any',t('cinemaMixed')],['film',t('cinemaFilms')],['animation',t('cinemaAnimation')]],settings.media)+
  field('cinemaGenre','genre',[['any',t('cinemaMixed')],...filmGenres.map(id=>[id,t('genre_'+id)])],settings.genre)+
  field('cinemaPeriod','period',periods,settings.period)+
  '<div class="settings-grid cinema-years" id="years" hidden>'+yearField('year-from','cinemaYearFrom',settings.yearFrom)+yearField('year-to','cinemaYearTo',settings.yearTo)+'</div>'+
  field('cinemaCategory','category',cinemaCategories.map(id=>[id,t('cinemaCategory_'+id)]),settings.category)+
  '<p class="muted rule-note">'+t('cinemaFiltersInfo')+'</p></fieldset>':'';
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<h1>'+t('cinema')+'</h1><p class="description">'+t('cinemaIntro')+'</p><form class="play-panel" id="cinema-form">'+field('matchMode','play-mode',[['solo',t('cinemaSolo')],['teams',t('teamMode')]],settings.playMode)+teamFields+field('cinemaSource','source',[['demo',t('cinemaDemo')],['tmdb','TMDB']],settings.source)+(tmdb?'<label class="field">'+t('cinemaKey')+'<input id="key" type="password" autocomplete="off" spellcheck="false" required></label><p class="muted rule-note">'+t('cinemaKeyInfo')+' <a class="cinema-link" href="https://www.themoviedb.org/settings/api" target="_blank" rel="noopener noreferrer">TMDB API</a></p><label class="cinema-confirm"><input id="remember-key" type="checkbox"'+(remember?' checked':'')+'><span>'+t('cinemaRemember')+'</span></label><p class="muted rule-note" id="key-storage-note">'+t(storageError?'cinemaStorageError':readSavedKey()?'cinemaKeySaved':'cinemaStoreInfo')+'</p>' +filters+(teamMode?'':field('cinemaCount','count',[5,10,15,20].map(n=>[n,n]),settings.count))+'<label class="cinema-confirm"><input id="rights" type="checkbox" required'+(settings.rights?' checked':'')+'><span>'+t('cinemaRights')+'</span></label>':'<p class="muted">'+t('cinemaDemoInfo')+'</p>')+field('cinemaAnswerMode','answer-mode',[['choice',t('cinemaChoiceMode')],['open',t('cinemaOpenMode')]],settings.answerMode)+(teamMode?'':field('cinemaTime','time',[[0,t('cinemaNoTime')],[15,'15 '+t('seconds')],[30,'30 '+t('seconds')],[60,'60 '+t('seconds')]],settings.time))+(error?'<p class="cinema-error" role="alert">'+t(error)+'</p>':'')+'<button class="action wide" type="submit">'+t('createMatch')+'</button></form>'+(tmdb?tmdbCredits():'')+'</section>';
 const capture=()=>{
  settings.source=find('source').value;settings.playMode=find('play-mode').value;settings.answerMode=find('answer-mode').value;
  if(find('time'))settings.time=Number(find('time').value);
  if(teamMode){settings.teamNames=Array.from({length:settings.teamCount},(_,i)=>find('team-name-'+i)?.value??'');settings.teamTarget=Number(find('team-target').value)||10;settings.teamDuration=Number(find('team-duration').value)}
  if(tmdb){for(const key of ['release','media','genre','period','category'])settings[key]=find(key).value;settings.yearFrom=find('year-from').value;settings.yearTo=find('year-to').value;if(find('count'))settings.count=Number(find('count').value);secret=find('key').value;settings.rights=find('rights').checked}
 };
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
 find('play-mode').onchange=()=>{capture();setup()};
 if(teamMode)find('team-count').onchange=()=>{capture();settings.teamCount=Number(find('team-count').value);setup()};
 find('cinema-form').onsubmit=e=>{e.preventDefault();capture();start()};
}
async function start(){
 error='';const isDemo=settings.source==='demo', teamMode=settings.playMode==='teams', requested=isDemo?demoFilms.length:teamMode?16:settings.count;
 let task=null;
 try{
  let pool;
  if(isDemo)pool=demoFilms.map(f=>({...f,title:f.titles[lang]??f.titles.en}));
  else{
   controller?.abort();task=new AbortController();controller=task;phase='loading';render();
   pool=await fetchFilmPool({credential:secret,lang,media:settings.media,genre:settings.genre,period:settings.period,yearFrom:settings.yearFrom,yearTo:settings.yearTo,release:settings.release,category:settings.category,count:requested,signal:task.signal,allowPartial:teamMode});
   if(!active||controller!==task)return;
   if(remember)storageError=!saveKey(secret);
  }
  if(teamMode){
   team=createCinemaMatch({names:Array.from({length:settings.teamCount},(_,i)=>settings.teamNames[i]?.trim()||t('team')+' '+(i+1)),target:settings.teamTarget,duration:settings.teamDuration});
   teamBank=makeQuestions(pool,pool.length);teamUsed.clear();teamCredential=secret;teamStopped=false;teamError='';secret='';controller=null;phase='team-lobby';resetQuestion();render();
  }else{state=createQuiz(makeQuestions(pool,requested),settings.answerMode);secret='';controller=null;phase='question';resetQuestion();render()}
 }catch(e){if(!active||(task&&controller!==task))return;controller=null;phase='setup';error=['authError','rateError','notEnough','filterConflict'].includes(e.message)?e.message:'apiError';render()}
}
function teamRanking(){
 const rows=cinemaStandings(team).map(p=>'<tr class="'+(team.winners.includes(p.id)?'winner-row':p.id===team.turn&&!teamStopped?'active-row':'')+'"><td>'+esc(p.name)+'</td><td class="number">'+p.score+'</td></tr>').join('');
 return '<section class="ranking cinema-team-table"><div class="ranking-heading"><h2>'+t('leaderboard')+'</h2><span class="target-pill">'+t('goal')+': '+team.target+'</span></div><table><thead><tr><th>'+t('team')+'</th><th class="number">'+t('score')+'</th></tr></thead><tbody>'+rows+'</tbody></table></section>';
}
function teamLobby(){
 const win=team.winners.length,finished=phase==='team-result',empty=phase==='team-empty',last=team.history.at(-1);
 const title=finished?(win?t(win===1?'winner':'winners')+': '+team.winners.map(i=>esc(team.teams[i].name)).join(' · '):t('finishMatch')):empty?t('cinemaTeamEmpty'):t('currentTurn')+': '+esc(team.teams[team.turn].name);
 const detail=finished?(win?t('winHint'):t('cinemaTeamStopped')):empty?t(teamError||'notEnough'):last?t('roundNumber')+' '+(team.history.length+1):t('roundNumber')+' 1';
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<h2 class="game-title">'+t('cinema')+'</h2><div class="play-panel"><p class="eyebrow">'+detail+'</p><h1>'+title+'</h1>'+(!finished&&!empty?'<button id="team-start" class="action wide">'+t('startTurn')+'</button>':empty?'<button id="team-retry" class="action wide">'+t('cinemaTeamRetry')+'</button>':'')+'</div><div class="play-panel">'+teamRanking()+(!finished&&team.teams.some(p=>p.score>=team.target)?'<p class="muted final-cycle">'+t('finalCycle')+'</p>':'')+'</div><button id="team-reset" class="action secondary wide end-round">'+t(finished?'newMatch':'finishMatch')+'</button>'+(settings.source==='tmdb'?tmdbCredits():'')+'</section>';
 if(!finished&&!empty)find('team-start').onclick=()=>{team=beginCinemaTurn(team);roundRemaining=team.duration*1000;takeTeamQuestion()};
 if(empty)find('team-retry').onclick=()=>loadMoreTeamQuestions();
 find('team-reset').onclick=()=>{if(finished){team=null;teamBank=[];teamUsed.clear();teamCredential='';phase='setup';render()}else{if(!confirm(t('cinemaTeamEndConfirm')))return;teamStopped=true;teamCredential='';phase='team-result';render()}};
}
function teamLoading(){
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<h2>'+t('cinema')+'</h2><div class="play-panel" role="status">'+t('cinemaLoading')+'<button id="team-cancel" class="action secondary wide end-round">'+t('cinemaCancel')+'</button></div><div class="play-panel">'+teamRanking()+'</div></section>';
 find('team-cancel').onclick=()=>{controller?.abort();controller=null;teamError='notEnough';phase='team-empty';render()};
}
async function loadMoreTeamQuestions(){
 if(settings.source==='demo'){teamUsed.clear();const pool=demoFilms.map(f=>({...f,title:f.titles[lang]??f.titles.en}));teamBank=makeQuestions(pool,pool.length);takeTeamQuestion();return}
 controller?.abort();const task=new AbortController();controller=task;phase='team-loading';render();
 try{
  const pool=await fetchFilmPool({credential:teamCredential,lang,media:settings.media,genre:settings.genre,period:settings.period,yearFrom:settings.yearFrom,yearTo:settings.yearTo,release:settings.release,category:settings.category,count:16,signal:task.signal,excludeIds:[...teamUsed],allowPartial:true,maxPages:12});
  if(!active||controller!==task||!team)return;
  controller=null;teamBank=makeQuestions(pool,pool.length);takeTeamQuestion();
 }catch(e){if(!active||controller!==task||!team)return;controller=null;teamError=['authError','rateError','notEnough','filterConflict'].includes(e.message)?e.message:'apiError';phase='team-empty';render()}
}
function finishTeamRound(){
 pauseTeamClock();team=finishCinemaTurn(team);state=null;roundRemaining=0;phase=team.winners.length?'team-result':'team-lobby';if(team.winners.length)teamCredential='';render();
}
function takeTeamQuestion(){
 if(roundRemaining<=0){finishTeamRound();return}
 if(!teamBank.length){loadMoreTeamQuestions();return}
 const q=teamBank.shift();teamUsed.add(q.id);state=createQuiz([q],settings.answerMode);phase='question';resetQuestion();render();
}
function nextQuestion(){
 if(team){takeTeamQuestion();return}
 state=nextQuiz(state);resetQuestion();render();
}
function applyAnswer(next){
 if(next!==state&&next.answered&&!state.answered&&team)team=scoreCinemaTurn(team,next.selected===state.questions[state.index].id);
 state=next;
}
function resetQuestion(){deadline=0;imageReady=false;imageError=false}
function question(){
 if(state.index>=state.questions.length){phase='result';return result()}
 imageReady=false;imageError=false;
 const q=state.questions[state.index],answered=state.answered,open=state.mode==='open',revealed=state.revealed;
 const elapsed=team?Math.max(0,Math.ceil(roundRemaining/1000)):answered||state.expired?0:deadline?Math.max(0,Math.ceil((deadline-Date.now())/1000)):settings.time;
 const choices=open?'':'<div class="cinema-options">'+q.options.map((o,i)=>'<button class="action secondary cinema-option '+(answered?(o.id===q.id?'right':o.id===state.selected?'wrong':''):'')+'" data-index="'+i+'" disabled>'+esc(o.title)+'</button>').join('')+'</div>';
 const credits='<p class="muted cinema-credit"><a class="cinema-link" href="'+esc(q.source)+'" target="_blank" rel="noopener noreferrer">'+esc(q.author)+'</a>'+(q.license?' · <a class="cinema-link" href="'+esc(q.licenseURL)+'" target="_blank" rel="noopener noreferrer">'+esc(q.license)+'</a>':'')+'</p>';
 const answer=visibleLabel=>'<div class="cinema-feedback '+(open?'cinema-open-answer':'')+'" role="status"><strong>'+t(visibleLabel)+'</strong><span>'+esc(q.title)+(q.year?' · '+esc(q.year):'')+'</span></div>';
 let controls;
 if(answered)controls=answer(state.selected===q.id?'cinemaCorrect':'cinemaWrong')+'<button id="next" class="action wide">'+t(team&&roundRemaining<=0?'cinemaTeamEndTurn':'cinemaNext')+'</button>'+credits;
 else if(open&&revealed)controls=answer('cinemaWrong')+'<div class="cinema-options"><button id="mark-correct" class="action">'+t('cinemaMarkCorrect')+'</button><button id="mark-wrong" class="action secondary">'+t('cinemaMarkWrong')+'</button></div>'+credits;
 else if(open)controls='<p class="muted cinema-open-prompt" role="status">'+t(state.expired?(team?'cinemaTeamTimeUp':'cinemaTimeUpOpen'):'cinemaSpeak')+'</p><button id="reveal" class="action wide" disabled>'+t('cinemaReveal')+'</button>';
 else controls='<button id="skip" class="action secondary wide end-round" disabled>'+t('skip')+'</button>';
 if(!revealed&&!answered)controls+='<button id="skip-broken" class="action secondary wide" hidden>'+t('cinemaSkipBroken')+'</button>';
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<h2 class="game-title">'+t('cinema')+'</h2><div class="play-panel cinema-panel"><div class="round-header"><span>'+(team?esc(team.teams[team.turn].name)+' · '+t('roundNumber')+' '+(team.history.length+1):t('cinemaQuestion')+' '+(state.index+1)+' / '+state.questions.length)+'</span><span>'+t('score')+' <strong>'+(team?team.teams[team.turn].score:state.correct)+'</strong></span>'+((team||settings.time)&&!(open&&revealed&&!team)?'<span class="clock" id="cinema-clock">'+elapsed+'s</span>':'')+'</div><div class="cinema-frame"><img id="frame" referrerpolicy="no-referrer" alt="'+t('cinemaFrame')+'"><div id="frame-status" class="frame-status" role="status">'+t('cinemaLoading')+'</div></div>'+choices+controls+'</div>'+(team?'<div class="play-panel cinema-team-ranking">'+teamRanking()+'</div><button id="team-end-turn" class="action secondary wide end-round">'+t('cinemaTeamEndTurn')+'</button>':'')+(!q.license?tmdbCredits():'')+(storageError?'<p class="cinema-error" role="status">'+t('cinemaStorageError')+'</p>':'')+'</section>';
 const image=find('frame'),status=find('frame-status');let didLoad=false;
 const loaded=()=>{
  if(didLoad||!active||find('frame')!==image)return;didLoad=true;imageReady=true;imageError=false;status.hidden=true;
  if(answered||revealed)return;
  root.querySelectorAll('.cinema-option').forEach(b=>b.disabled=false);
  const control=find(open?'reveal':'skip');if(control)control.disabled=false;
  if((team||settings.time)&&!state.expired){deadline ||= Date.now()+(team?roundRemaining:settings.time*1000);tick();if(find('frame')===image&&!state.answered&&!state.expired&&!state.revealed)timer=setInterval(tick,200)}
 };
 const failed=()=>{
  if(!active||find('frame')!==image)return;if(team)pauseTeamClock();else stop();imageReady=false;imageError=true;deadline=0;status.hidden=false;status.textContent=t('cinemaImageError');
  if(!answered&&!revealed){root.querySelectorAll('.cinema-option').forEach(b=>b.disabled=true);const btn=find(open?'reveal':'skip');if(btn)btn.hidden=true;find('skip-broken').hidden=false}
 };
 image.onload=loaded;image.onerror=failed;
 if(team)find('team-end-turn').onclick=()=>{if(confirm(t('cinemaTeamEndTurn')+'?'))finishTeamRound()};
 if(!answered&&!revealed)find('skip-broken').onclick=()=>{if(team){takeTeamQuestion()}else{state=skipUnavailable(state);resetQuestion();render()}};
 root.querySelectorAll('.cinema-option').forEach(b=>b.onclick=()=>{if(imageReady)choose(q.options[Number(b.dataset.index)].id)});
 if(answered)find('next').onclick=nextQuestion;
 else if(open&&revealed){
  find('mark-correct').onclick=()=>judge(true);
  find('mark-wrong').onclick=()=>judge(false);
 }else if(open)find('reveal').onclick=()=>{if(!imageReady)return;if(team){pauseTeamClock();if(!roundRemaining)state=expireQuiz(state)}state=revealQuiz(state);stop();render()};
 else find('skip').onclick=()=>{if(imageReady)choose(null)};
 image.src=q.image;
 if(image.complete&&image.naturalWidth)loaded();
}
function tick(){
 if(!deadline||state.answered||state.revealed||state.expired)return;
 const left=Math.max(0,Math.ceil((deadline-Date.now())/1000)),clock=find('cinema-clock');if(clock)clock.textContent=left+'s';
 if(left===0){if(team)pauseTeamClock();applyAnswer(expireQuiz(state));stop();render()}
}
function choose(id){
 if(state.answered||!imageReady)return;
 if(deadline&&Date.now()>=deadline)id=null;if(team)pauseTeamClock();applyAnswer(answerQuiz(state,id));stop();render()
}
function judge(correct){const next=judgeQuiz(state,correct);if(next===state)return;applyAnswer(next);stop();render()}
function result(){
 const total=state.results.length;
 root.innerHTML='<section class="play-area cinema-area">'+back()+'<div class="play-panel victory"><div class="trophy" aria-hidden="true">🎬</div><h1>'+t('finishMatch')+'</h1><div class="score">'+state.correct+' / '+total+'</div><p>'+t(total?'cinemaResult':'cinemaNoResult')+'</p><button id="again" class="action wide">'+t('newMatch')+'</button></div>'+(settings.source==='tmdb'?tmdbCredits():'')+'</section>';
 find('again').onclick=()=>{state=null;phase='setup';resetQuestion();render()};
}
