import {makeMusicQuestions,parseTrackName,clipWindow,musicPool} from './music-engine.js';
import {createQuiz,answerQuiz,nextQuiz,skipUnavailable,expireQuiz,revealQuiz,judgeQuiz} from './cinema-engine.js?v=0.6.0';
import {createCinemaMatch,beginCinemaTurn,scoreCinemaTurn,finishCinemaTurn,cinemaStandings} from './cinema-team.js';
import {translate} from './i18n.js?v=0.7.0';
let root,lang,active=false,tracks=[],bad=new Set(),seq=0,phase='setup',quiz=null,team=null,bank=[],lastId=null,teamStopped=false;
let audio=null,url='',clip=null,heard=false,playing=false,deadline=0,remaining=0,timer=null,poll=null,err='';
const settings={playMode:'solo',answerMode:'choice',questionType:'title',count:'10',length:10,position:'random',time:0,teamCount:2,teamNames:[],target:10,duration:60};
const t=k=>translate(lang,k),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const find=id=>root.querySelector('#'+id);
const back=()=>'<a class="back" href="#home">← '+t('back')+'</a>';
const field=(key,id,values,selected)=>'<label class="field">'+t(key)+'<select id="'+id+'">'+values.map(([v,label])=>'<option value="'+esc(v)+'"'+(String(v)===String(selected)?' selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>';
const num=(id,label,value,min=1,max=999)=>'<label class="field">'+t(label)+'<input type="number" id="'+id+'" min="'+min+'" max="'+max+'" step="1" required value="'+esc(value)+'"></label>';
const usable=()=>tracks.filter(x=>!bad.has(x.id));
const stopClock=()=>{clearInterval(timer);timer=null;if(deadline){remaining=Math.max(0,deadline-Date.now());deadline=0}};
function stopAudio(){clearInterval(poll);poll=null;playing=false;if(audio)audio.pause()}
function disposeAudio(){stopAudio();if(audio){audio.onloadedmetadata=audio.onerror=audio.onended=audio.ontimeupdate=null;audio.removeAttribute('src');audio.load();audio=null}if(url){URL.revokeObjectURL(url);url=''}}
export function closeMusic(){active=false;stopClock();disposeAudio();tracks=[];bad.clear();seq=0;quiz=null;team=null;bank=[];phase='setup';clip=null;heard=false;err='';remaining=0}
export function openMusic(container,language){root=container;lang=language;active=true;render()}
function render(){
 stopClock();disposeAudio();
 if(phase==='setup')return setup();
 if(phase==='lobby'||phase==='team-result')return lobby();
 if(phase==='result')return result();
 return question();
}
function setup(){
 const isTeam=settings.playMode==='teams';
 const teamFields=isTeam?'<fieldset class="cinema-filters"><legend>'+t('teamMode')+'</legend>'+field('teamCount','music-team-count',[2,3,4,5,6].map(n=>[n,n]),settings.teamCount)+'<div class="name-grid">'+Array.from({length:settings.teamCount},(_,i)=>'<label class="name-field"><span>'+t('team')+' '+(i+1)+'</span><input id="music-name-'+i+'" maxlength="40" type="text" placeholder="'+t('team')+' '+(i+1)+'" value="'+esc(settings.teamNames[i]??'')+'"></label>').join('')+'</div><div class="settings-grid">'+num('music-target','target',settings.target)+field('duration','music-duration',[30,60,90,120,180].map(n=>[n,n+' '+t('seconds')]),settings.duration)+'</div><p class="muted rule-note">'+t('musicTeamRules')+'</p></fieldset>':'';
 const edit=tracks.length?'<details class="music-tracks"><summary>'+t('musicEdit')+' · '+tracks.length+'</summary><div class="music-track-list">'+tracks.map((tr,i)=>'<div class="music-track"><span class="muted">'+(i+1)+'.</span><label class="name-field"><span>'+t('musicTitle')+'</span><input data-track="'+tr.id+'" data-part="title" value="'+esc(tr.title)+'" maxlength="160"></label><label class="name-field"><span>'+t('musicArtist')+'</span><input data-track="'+tr.id+'" data-part="artist" value="'+esc(tr.artist)+'" maxlength="160"></label><button type="button" class="action secondary music-remove" data-remove="'+tr.id+'" aria-label="'+t('musicRemove')+'">×</button></div>').join('')+'</div></details><button type="button" id="music-clear" class="action secondary wide end-round">'+t('musicClear')+'</button>':'';
 root.innerHTML='<section class="play-area cinema-area music-area">'+back()+'<h1>'+t('music')+'</h1><p class="description">'+t('musicRule')+'</p><form class="play-panel" id="music-form"><label class="field">'+t('musicFiles')+'<input id="music-files" type="file" accept="audio/*,.mp3,.ogg,.wav,.m4a,.flac,.aac,.opus" multiple></label><p class="muted rule-note">'+t('musicPrivacy')+'</p><p id="music-available" class="muted" aria-live="polite"></p>'+edit+field('matchMode','music-play-mode',[['solo',t('cinemaSolo')],['teams',t('teamMode')]],settings.playMode)+teamFields+field('cinemaAnswerMode','music-answer-mode',[['choice',t('cinemaChoiceMode')],['open',t('cinemaOpenMode')]],settings.answerMode)+field('musicQuestionType','music-type',[['title',t('musicTitle')],['artist',t('musicArtist')]],settings.questionType)+field('musicClip','music-length',[3,5,10,15,20,30].map(n=>[n,n+' '+t('seconds')]),settings.length)+field('musicPosition','music-position',[['random',t('musicRandom')],['start',t('musicStart')]],settings.position)+(isTeam?'':field('cinemaCount','music-count',[[5,'5'],[10,'10'],[15,'15'],[20,'20'],['all',t('cinemaAny')]],settings.count)+field('cinemaTime','music-time',[[0,t('cinemaNoTime')],[15,'15 '+t('seconds')],[30,'30 '+t('seconds')],[60,'60 '+t('seconds')]],settings.time))+(err?'<p class="cinema-error" role="alert">'+t(err)+'</p>':'')+'<button id="music-begin" class="action wide" type="submit">'+t('createMatch')+'</button></form></section>';
 const capture=()=>{
  settings.playMode=find('music-play-mode').value;settings.answerMode=find('music-answer-mode').value;settings.questionType=find('music-type').value;settings.length=Number(find('music-length').value);settings.position=find('music-position').value;
  if(isTeam){settings.teamNames=Array.from({length:settings.teamCount},(_,i)=>find('music-name-'+i)?.value??'');settings.target=Number(find('music-target').value)||10;settings.duration=Number(find('music-duration').value)}
  else{settings.count=find('music-count').value;settings.time=Number(find('music-time').value)}
 };
 const updateAvailable=()=>{
  const count=musicPool(usable(),settings.questionType).length,min=settings.answerMode==='choice'?4:1;
  find('music-available').textContent=tracks.length+' '+t('musicSelected')+' · '+count+' '+t('musicEligible')+(count<min?' · '+t(settings.answerMode==='choice'?'musicNeedFour':'musicNeedOne'):'');
  find('music-begin').disabled=count<min;
 };
 find('music-form').oninput=e=>{
  if(e.target.dataset.track){const track=tracks.find(x=>x.id===Number(e.target.dataset.track));if(track)track[e.target.dataset.part]=e.target.value}
  capture();updateAvailable();
 };
 find('music-files').onchange=e=>{
  capture();const seen=new Set(tracks.map(x=>x.file.name+'|'+x.file.size+'|'+x.file.lastModified));
  for(const file of e.target.files??[]){const key=file.name+'|'+file.size+'|'+file.lastModified;if(seen.has(key)||!(file.type.startsWith('audio/')||/\.(mp3|ogg|wav|m4a|flac|aac|opus|webm|aif|aiff)$/i.test(file.name)))continue;seen.add(key);tracks.push({id:++seq,file,...parseTrackName(file.name)})}
  err='';setup();
 };
 root.querySelectorAll('[data-remove]').forEach(btn=>btn.onclick=()=>{capture();tracks=tracks.filter(x=>x.id!==Number(btn.dataset.remove));err='';setup()});
 if(find('music-clear'))find('music-clear').onclick=()=>{capture();tracks=[];bad.clear();err='';setup()};
 find('music-play-mode').onchange=()=>{capture();setup()};
 if(isTeam)find('music-team-count').onchange=()=>{capture();settings.teamCount=Number(find('music-team-count').value);setup()};
 find('music-form').onsubmit=e=>{e.preventDefault();capture();start()};
 updateAvailable();
}
const options=()=>({type:settings.questionType,mode:settings.answerMode});
function start(){
 err='';bad.clear();lastId=null;teamStopped=false;
 try{
  if(settings.playMode==='teams'){
   team=createCinemaMatch({names:Array.from({length:settings.teamCount},(_,i)=>settings.teamNames[i]?.trim()||t('team')+' '+(i+1)),target:settings.target,duration:settings.duration});
   bank=makeMusicQuestions(usable(),options());phase='lobby';render();
  }else{
   team=null;quiz=createQuiz(makeMusicQuestions(usable(),{...options(),count:settings.count==='all'?Infinity:Number(settings.count)}),settings.answerMode);
   newQuestion();phase='question';render();
  }
 }catch{err='musicNotEnough';phase='setup';render()}
}
function ranking(){
 const rows=cinemaStandings(team).map(p=>'<tr class="'+(team.winners.includes(p.id)?'winner-row':p.id===team.turn&&!teamStopped?'active-row':'')+'"><td>'+esc(p.name)+'</td><td class="number">'+p.score+'</td></tr>').join('');
 return '<section class="ranking cinema-team-table"><div class="ranking-heading"><h2>'+t('leaderboard')+'</h2><span class="target-pill">'+t('goal')+': '+team.target+'</span></div><table><thead><tr><th>'+t('team')+'</th><th class="number">'+t('score')+'</th></tr></thead><tbody>'+rows+'</tbody></table></section>';
}
function lobby(){
 const finished=phase==='team-result',winners=team.winners;
 root.innerHTML='<section class="play-area cinema-area music-area">'+back()+'<h2 class="game-title">'+t('music')+'</h2><div class="play-panel"><p class="eyebrow">'+t(finished?(winners.length?'finishMatch':'musicStopped'):'roundNumber')+(!finished?' '+(team.history.length+1):'')+'</p><h1>'+ (finished?(winners.length?t(winners.length===1?'winner':'winners')+': '+winners.map(i=>esc(team.teams[i].name)).join(' · '):t('finishMatch')):t('currentTurn')+': '+esc(team.teams[team.turn].name))+'</h1>'+(!finished?'<button id="music-turn" class="action wide">'+t('startTurn')+'</button>':'')+'</div><div class="play-panel">'+ranking()+(!finished&&team.teams.some(p=>p.score>=team.target)?'<p class="muted final-cycle">'+t('finalCycle')+'</p>':'')+'</div><button id="music-reset" class="action secondary wide end-round">'+t(finished?'newMatch':'finishMatch')+'</button></section>';
 if(!finished)find('music-turn').onclick=()=>{team=beginCinemaTurn(team);remaining=team.duration*1000;nextTeam()};
 find('music-reset').onclick=()=>{if(finished){team=null;phase='setup';render()}else if(confirm(t('cinemaTeamEndConfirm'))){teamStopped=true;phase='team-result';render()}};
}
function newQuestion(){clip=null;heard=false;stopClock();disposeAudio();if(!team)remaining=settings.time*1000}
function nextTeam(){
 if(remaining<=0){finishTurn();return}
 try{
  if(!bank.length){bank=makeMusicQuestions(usable(),options());if(bank.length>1&&bank[0].id===lastId)[bank[0],bank[1]]=[bank[1],bank[0]]}
  while(bank.length&&bad.has(bank[0].id))bank.shift();
  if(!bank.length){bank=makeMusicQuestions(usable(),options())}
  const q=bank.shift();lastId=q.id;quiz=createQuiz([q],settings.answerMode);newQuestion();phase='question';render();
 }catch{teamStopped=true;phase='team-result';render()}
}
function finishTurn(){stopClock();disposeAudio();team=finishCinemaTurn(team);quiz=null;remaining=0;phase=team.winners.length?'team-result':'lobby';render()}
function next(){if(team){nextTeam();return}quiz=nextQuiz(quiz);newQuestion();render()}
function apply(next){
 if(next!==quiz&&next.answered&&!quiz.answered&&team)team=scoreCinemaTurn(team,next.selected===quiz.questions[quiz.index].id);
 quiz=next;render();
}
function canGuess(){return heard&&!quiz.answered&&!quiz.revealed&&!quiz.expired}
function clockStart(){
 if(!canGuess()||deadline||(!team&&!settings.time))return;
 deadline=Date.now()+remaining;tick();if(deadline)timer=setInterval(tick,100);
}
function tick(){
 if(!deadline)return;const ms=Math.max(0,deadline-Date.now()),el=find('music-clock');if(el)el.textContent=Math.ceil(ms/1000)+'s';
 if(ms<=0){stopClock();apply(expireQuiz(quiz))}
}
function choose(id){if(!canGuess())return;if(deadline&&Date.now()>=deadline)id=null;stopClock();apply(answerQuiz(quiz,id))}
function reveal(){if(!heard||quiz.answered||quiz.revealed)return;stopClock();apply(revealQuiz(quiz))}
function judge(correct){const n=judgeQuiz(quiz,correct);if(n!==quiz)apply(n)}
function question(){
 if(!quiz||quiz.index>=quiz.questions.length){phase='result';return result()}
 const q=quiz.questions[quiz.index],open=quiz.mode==='open',revealed=quiz.revealed,answered=quiz.answered,expired=quiz.expired;
 const choices=open?'':'<div class="cinema-options">'+q.options.map((o,i)=>'<button class="action secondary cinema-option '+(answered?(o.id===q.id?'right':o.id===quiz.selected?'wrong':''):'')+'" data-index="'+i+'" '+(!heard||answered?'disabled':'')+'>'+esc(o.title)+'</button>').join('')+'</div>';
 const answer=label=>'<div class="cinema-feedback cinema-open-answer" role="status"><strong>'+t(label)+'</strong><span>'+esc(q.title)+'</span>'+(q.artist?'<p class="music-artist">'+esc(q.artist)+'</p>':'')+'</div>';
 const control=answered?answer(quiz.selected===q.id?'cinemaCorrect':'cinemaWrong')+'<button id="music-next" class="action wide">'+t(team&&remaining<=0?'cinemaTeamEndTurn':'cinemaNext')+'</button>':revealed?answer('cinemaWrong')+'<div class="cinema-options"><button id="music-correct" class="action">'+t('cinemaMarkCorrect')+'</button><button id="music-wrong" class="action secondary">'+t('cinemaMarkWrong')+'</button></div>':open?'<p class="muted cinema-open-prompt">'+t(expired?'cinemaTimeUpOpen':'musicSpeak')+'</p><button id="music-reveal" class="action wide" '+(!heard?'disabled':'')+'>'+t('cinemaReveal')+'</button>':'<button id="music-skip" class="action secondary wide" '+(!heard?'disabled':'')+'>'+t('skip')+'</button>';
 const bars=Array.from({length:40},(_,i)=>'<i style="--h:'+Math.round(20+70*Math.abs(Math.sin(i*1.63)*Math.cos(i*.29)))+'%"></i>').join('');
 const player=!revealed&&!answered&&!expired?'<div class="music-player"><div id="music-wave" class="music-wave" aria-hidden="true">'+bars+'</div><div class="progress music-progress"><span id="music-progress" style="width:0%"></span></div><p id="music-status" class="muted" role="status">'+t('musicLoading')+'</p><div class="controls"><button id="music-play" class="action" disabled>'+t('musicPlay')+'</button><button id="music-pause" class="action secondary" disabled>'+t('musicStop')+'</button></div></div>':'';
 root.innerHTML='<section class="play-area cinema-area music-area">'+back()+'<h2 class="game-title">'+t('music')+'</h2><div class="play-panel cinema-panel"><div class="round-header"><span>'+(team?esc(team.teams[team.turn].name)+' · '+t('roundNumber')+' '+(team.history.length+1):t('cinemaQuestion')+' '+(quiz.index+1)+' / '+quiz.questions.length)+'</span><span>'+t('score')+' <strong>'+(team?team.teams[team.turn].score:quiz.correct)+'</strong></span>'+((team||settings.time)?'<span class="clock" id="music-clock">'+Math.ceil(remaining/1000)+'s</span>':'')+'</div>'+player+choices+control+(!revealed&&!answered?'<button id="music-broken" class="action secondary wide" hidden>'+t('musicSkipBroken')+'</button>':'')+'</div>'+(team?'<div class="play-panel">'+ranking()+'</div><button id="music-end-turn" class="action secondary wide end-round">'+t('cinemaTeamEndTurn')+'</button>':'')+'</section>';
 root.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>choose(q.options[Number(b.dataset.index)].id));
 if(answered)find('music-next').onclick=next;
 else if(revealed){find('music-correct').onclick=()=>judge(true);find('music-wrong').onclick=()=>judge(false)}
 else if(open)find('music-reveal').onclick=reveal;else find('music-skip').onclick=()=>choose(null);
 if(team)find('music-end-turn').onclick=()=>{if(confirm(t('cinemaTeamEndTurn')+'?'))finishTurn()};
 if(find('music-broken'))find('music-broken').onclick=()=>{bad.add(q.id);if(team)nextTeam();else{quiz=skipUnavailable(quiz);newQuestion();render()}};
 if(!revealed&&!answered&&!expired)attachAudio(q);
}
function attachAudio(q){
 const a=new Audio();audio=a;url=URL.createObjectURL(q.file);a.preload='metadata';
 const valid=()=>active&&audio===a&&phase==='question';
 const status=find('music-status'),play=find('music-play'),pause=find('music-pause'),wave=find('music-wave'),progress=find('music-progress');
 const update=()=>{if(!valid()||!clip)return;progress.style.width=Math.max(0,Math.min(100,(a.currentTime-clip.start)/clip.length*100))+'%';if(a.currentTime>=clip.end-.03||a.ended){stopAudio();wave.classList.remove('playing');pause.disabled=true;play.textContent=t('musicReplay');status.textContent=t('musicGuess')}};
 const fail=()=>{if(!valid())return;stopAudio();stopClock();status.textContent=t('musicAudioError');play.disabled=true;pause.disabled=true;root.querySelectorAll('[data-index],#music-skip,#music-reveal').forEach(b=>b.disabled=true);find('music-broken').hidden=false};
 a.onerror=fail;a.onended=update;a.ontimeupdate=update;
 a.onloadedmetadata=()=>{if(!valid())return;try{clip??=clipWindow(a.duration,settings.length,settings.position);play.disabled=false;status.textContent=t('musicReady');if(heard){clockStart();play.textContent=t('musicReplay')}}catch{fail()}};
 play.onclick=()=>{
  if(!valid()||!clip||quiz.expired)return;
  stopAudio();try{a.currentTime=clip.start;const p=a.play();Promise.resolve(p).then(()=>{
   if(!valid())return;heard=true;playing=true;wave.classList.add('playing');pause.disabled=false;play.textContent=t('musicReplay');status.textContent=t('musicPlaying');root.querySelectorAll('[data-index],#music-skip,#music-reveal').forEach(b=>b.disabled=false);clockStart();if(valid())poll=setInterval(update,60);
  }).catch(()=>{if(valid()){status.textContent=t('musicPlayError');play.disabled=false}})}catch{fail()}
 };
 pause.onclick=()=>{stopAudio();wave.classList.remove('playing');pause.disabled=true;status.textContent=t('musicGuess')};
 a.src=url;a.load();
}
function result(){
 const total=quiz?.results.length??0;
 root.innerHTML='<section class="play-area cinema-area music-area">'+back()+'<div class="play-panel victory"><div class="trophy" aria-hidden="true">🎵</div><h1>'+t('finishMatch')+'</h1><div class="score">'+(quiz?.correct??0)+' / '+total+'</div><p>'+t(total?'cinemaResult':'musicNoPlayable')+'</p><button id="music-again" class="action wide">'+t('newMatch')+'</button></div></section>';
 find('music-again').onclick=()=>{quiz=null;phase='setup';render()};
}
