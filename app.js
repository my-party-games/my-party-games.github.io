import {openNostalgia,closeNostalgia} from './nostalgia-view.js?v=0.10.0';
import {games} from './game-registry.js?v=0.10.0';
import {openCinema,closeCinema} from './cinema-view.js?v=0.10.0';
import {openTelephone,closeTelephone} from './telephone-view.js?v=0.10.0';
import {openMusic,closeMusic} from './music-view.js?v=0.10.0';
import {translate,getLanguage,saveLanguage,languages} from './i18n.js?v=0.10.0';
import {wordList,promptTypes} from './words.js?v=0.4.0';
import {createWordCycle} from './word-cycle.js?v=0.4.0';
import {remaining} from './round-engine.js';
import {createMatch,startTurn,standings,targetReached,answerMatch,turnFinished,finishTurn,saveMatch,loadMatch} from './match-engine.js?v=0.4.0';
const app=document.querySelector('#app'),select=document.querySelector('#language');
let lang=getLanguage(),timer=null,current=null,match=null,storageOK=true,draft=null;
const memory=new Map(),wordCycle=createWordCycle();
const t=key=>translate(lang,key);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stopTimer=()=>{clearInterval(timer);timer=null};
function chrome(){document.documentElement.lang=lang;select.value=lang;document.querySelector('#language-label').textContent=t('language');document.querySelector('#footer-text').textContent=t('footer')}
const back=()=>'<a class="back" href="#home">← '+t('back')+'</a>';
function persist(){if(current){memory.set(current.id,match);storageOK=saveMatch(current.id,match)}}
function wordBankSize(promptType){return wordList(lang,promptType).length+' '+t('promptCount')+' · '+t('noRepeats')}
function markVisibleWord(){
 const round=match?.round;if(!round||round.shownIndex===round.index)return;
 // Older saved rounds have no language marker; their first visible card is preserved.
 const wordLang=round.wordLang??lang;
 wordCycle.markShown(wordLang,round.deck[round.index],match.promptType);
 match={...match,round:{...round,wordLang,shownIndex:round.index}};
}
function startWordRound(){
 match=startTurn(match,wordCycle.deck(lang,match.promptType));
 if(match.round){match={...match,round:{...match.round,wordLang:lang,shownIndex:-1}};markVisibleWord()}
 persist();active();
}
function menu(){
 app.innerHTML='<section class="hero"><p class="eyebrow">PartyGames</p><h1>'+t('hero')+'</h1><p>'+t('intro')+'</p></section><h2>'+t('games')+'</h2><section class="game-grid">'+games.map(g=>{
 const content='<div class="art" aria-hidden="true">'+g.icon+'</div><h2>'+t(g.title)+'</h2><p>'+t(g.description)+'</p><div class="card-meta">'+t(g.players)+'</div><div class="card-action">'+t(g.mode==='planned'?'soon':'play')+'<span aria-hidden="true">'+(g.mode==='planned'?'⋯':'→')+'</span></div>';
 return '<a class="game-card '+g.style+(g.mode==='planned'?' planned':'')+'" href="#'+g.id+'">'+content+'</a>';
 }).join('')+'</section>';
}
const defaultName=(mode,index)=>t(mode==='teams'?'team':'player')+' '+(index+1);
const defaultDraft=()=>({mode:'teams',count:2,names:[],target:60,duration:60,preset:'chill',promptType:'mixed'});
function setup(){
 if(current.mode==='planned'){app.innerHTML='<section class="play-area">'+back()+'<h1>'+t(current.title)+'</h1><p class="description">'+t(current.rules)+'</p><div class="play-panel"><p>'+t('planned')+'</p></div></section>';return}
 draft??=defaultDraft();
 const {mode,count,names,duration,target,preset,promptType}=draft,min=mode==='teams'?2:3,max=mode==='teams'?6:20;
 const presetFields=['chill','competitive'].map(value=>'<label class="preset-option"><input type="radio" name="preset" value="'+value+'"'+(preset===value?' checked':'')+'><span><strong>'+t(value)+'</strong><span class="preset-details">'+t(value+'Desc')+'</span></span></label>').join('');
 const nameFields=Array.from({length:count},(_,i)=>'<label class="name-field"><span>'+esc(defaultName(mode,i))+'</span><input id="name-'+i+'" maxlength="40" type="text" placeholder="'+esc(defaultName(mode,i))+'" value="'+esc(names[i]??'')+'"></label>').join('');
 app.innerHTML='<section class="play-area">'+back()+'<h1>'+t(current.title)+'</h1><p class="description">'+t(current.rules)+'</p><form class="play-panel" id="settings"><label class="field">'+t('matchMode')+'<select id="mode"><option value="teams"'+(mode==='teams'?' selected':'')+'>'+t('teamMode')+'</option><option value="individual"'+(mode==='individual'?' selected':'')+'>'+t('individualMode')+'</option></select></label><p class="muted rule-note">'+t(mode==='teams'?'teamRule':'individualRule')+' '+t('matchRule')+'</p><fieldset class="preset-group"><legend>'+t('preset')+'</legend>'+presetFields+'</fieldset><label class="field">'+t('promptType')+'<select id="prompt-type">'+promptTypes.map(value=>'<option value="'+value+'"'+(promptType===value?' selected':'')+'>'+t('prompt_'+value)+'</option>').join('')+'</select></label><p class="muted rule-note word-bank-size" id="word-bank-size" aria-live="polite">'+wordBankSize(promptType)+'</p><label class="field">'+t(mode==='teams'?'teamCount':'playerCount')+'<select id="count">'+Array.from({length:max-min+1},(_,i)=>min+i).map(n=>'<option value="'+n+'"'+(n===count?' selected':'')+'>'+n+'</option>').join('')+'</select></label><div class="name-grid">'+nameFields+'</div><div class="settings-grid"><label class="field">'+t('target')+'<input type="number" id="target" min="1" max="999" step="1" required value="'+target+'"></label><label class="field">'+t('duration')+'<select id="duration">'+[30,60,90,120].map(s=>'<option value="'+s+'"'+(s===duration?' selected':'')+'>'+s+' '+t('seconds')+'</option>').join('')+'</select></label></div><button class="action wide" type="submit">'+t('createMatch')+'</button></form></section>';
 const el=id=>app.querySelector('#'+id);
 function capture(){draft.names=Array.from({length:count},(_,i)=>el('name-'+i).value);draft.duration=Number(el('duration').value);draft.target=Number(el('target').value)||60;draft.preset=app.querySelector('input[name="preset"]:checked').value;draft.promptType=el('prompt-type').value}
 el('prompt-type').onchange=()=>{draft.promptType=el('prompt-type').value;el('word-bank-size').textContent=wordBankSize(draft.promptType)};
 el('mode').onchange=()=>{capture();draft.mode=el('mode').value;draft.count=draft.mode==='teams'?2:3;draft.names=[];setup()};
 el('count').onchange=()=>{capture();draft.count=Number(el('count').value);setup()};
 el('settings').onsubmit=e=>{e.preventDefault();capture();match=createMatch({mode:draft.mode,names:draft.names.map((name,i)=>name.trim()||defaultName(draft.mode,i)),target:draft.target,duration:draft.duration,preset:draft.preset,promptType:draft.promptType});draft=null;persist();lobby()};
}
const signed=n=>n>0?'+'+n:n<0?'−'+Math.abs(n):'0';
function leaderboard(){
 const rows=standings(match),markup=rows.map((p,i)=>{
 const rank=rows.findIndex(x=>x.score===p.score)+1;
 const isWinner=match.winners.includes(p.id),active=p.id===match.turn&&!match.winners.length;
 return '<tr class="'+(isWinner?'winner-row':active?'active-row':'')+'"><td class="rank">'+rank+'</td><td><span class="participant"><span class="team-dot" style="--team-color:var(--team-'+(p.id%6)+')"></span><span>'+esc(p.name)+'</span>'+(isWinner?'<span aria-label="'+t('winner')+'"> 🏆</span>':'')+'</span><span class="score-track"><i style="width:'+Math.max(0,Math.min(100,p.score/match.target*100))+'%"></i></span></td><td class="number">'+p.score+'</td></tr>';
 }).join('');
 return '<section class="ranking"><div class="ranking-heading"><h2>'+t('leaderboard')+'</h2><span class="target-pill">'+t(match.preset??'chill')+' · '+t('prompt_'+(match.promptType??'mixed'))+' · '+t('goal')+': '+match.target+'</span></div><table><thead><tr><th scope="col">'+t('place')+'</th><th scope="col">'+t(match.mode==='teams'?'team':'player')+'</th><th scope="col" class="number">'+t('score')+'</th></tr></thead><tbody>'+markup+'</tbody></table>'+(!match.winners.length&&targetReached(match)?'<p class="muted final-cycle" role="status">'+t('finalCycle')+'</p>':'')+'<p class="muted storage-notice">'+t(storageOK?'saved':'notSaved')+'</p></section>';
}
function history(){
 if(!match.history.length)return '';
 return '<details class="history"><summary>'+t('roundHistory')+' · '+match.history.length+'</summary><div class="history-list">'+match.history.slice().reverse().map((r,i)=>{
 const earned=r.points.map((p,j)=>p?esc(match.participants[j].name)+' '+signed(p):'').filter(Boolean).join(' · ');
 return '<div class="history-item"><strong>'+t('roundNumber')+' '+(match.history.length-i)+' · '+esc(match.participants[r.turn].name)+'</strong><span>'+t('turnScore')+': '+r.correct+' · '+t('skipped')+': '+r.skipped+'</span>'+(earned?'<span>'+earned+'</span>':'')+'</div>';
 }).join('')+'</div></details>';
}
function lobby(){
 stopTimer();const last=match.history.at(-1),winner=match.winners.length>0,actor=match.participants[match.turn];
 const result=last?'<div class="last-round"><span>'+t('result')+' · '+esc(match.participants[last.turn].name)+'</span><strong>'+signed(last.points[last.turn])+'</strong><span>'+t('skipped')+': '+last.skipped+'</span></div>':'';
 const headline=winner?'<div class="victory"><div class="trophy" aria-hidden="true">🏆</div><p>'+t(match.winners.length===1?'winHint':'tieHint')+'</p><h1>'+t(match.winners.length===1?'winner':'winners')+': '+match.winners.map(i=>esc(match.participants[i].name)).join(' · ')+'</h1></div>':'<div class="turn-ready"><p class="eyebrow">'+t('roundNumber')+' '+(match.history.length+1)+'</p><h1>'+t(last?'nextTurn':'currentTurn')+': '+esc(actor.name)+'</h1><p class="description">'+t('turnReady')+'</p></div>';
 app.innerHTML='<section class="play-area">'+back()+'<h2 class="game-title">'+t(current.title)+'</h2><div class="play-panel">'+result+headline+(winner?'':'<button class="action wide end-round" id="start">'+t('startTurn')+'</button>')+'</div><div class="play-panel">'+leaderboard()+history()+'</div><button class="action secondary wide end-round" id="reset">'+t('newMatch')+'</button></section>';
 app.querySelector('#reset').onclick=()=>{if(confirm(t('resetConfirm'))){match=null;draft=defaultDraft();persist();setup()}};
 if(!winner)app.querySelector('#start').onclick=startWordRound;
}
function finish(){if(!match?.round)return;stopTimer();match=finishTurn(match);persist();lobby()}
function tick(){
 if(!match?.round)return;
 if(turnFinished(match)){finish();return}
 const left=remaining(match.round),clock=app.querySelector('#clock'),bar=app.querySelector('#bar');
 if(clock)clock.textContent=left+'s';if(bar)bar.style.width=(left/match.round.duration*100)+'%';
}
function answer(correct){
 if(!match?.round)return;
 if(turnFinished(match)){finish();return}
 const next=answerMatch(match,correct);
 if(next===match)return;
 match=next;if(turnFinished(match)){finish();return}markVisibleWord();persist();
 app.querySelector('#word').textContent=match.round.deck[match.round.index];app.querySelector('#score').textContent=signed(match.round.points[match.turn]);app.querySelector('#round-counts').textContent=t('turnScore')+': '+match.round.correct+' · '+t('skipped')+': '+match.round.skipped;
 app.querySelector('#live-ranking').innerHTML=leaderboard();
}
function active(){
 stopTimer();if(turnFinished(match)){finish();return}
 markVisibleWord();persist();
 const actor=match.participants[match.turn],round=match.round;
 app.innerHTML='<section class="play-area">'+back()+'<h2 class="game-title">'+t(current.title)+'</h2><div class="play-panel"><p class="eyebrow">'+t('roundNumber')+' '+(match.history.length+1)+' · '+esc(actor.name)+'</p><div class="round-header"><span>'+t('pointsEarned')+' <strong id="score">'+signed(round.points[match.turn])+'</strong></span><span class="clock" id="clock" aria-label="'+t('remaining')+'">'+remaining(round)+'s</span></div><p class="muted round-counts" id="round-counts">'+t('turnScore')+': '+round.correct+' · '+t('skipped')+': '+round.skipped+'</p><div class="progress" aria-hidden="true"><span id="bar"></span></div><div class="word" id="word" aria-live="polite">'+esc(round.deck[round.index])+'</div><div class="controls"><button id="skip" class="action secondary">'+t('skip')+(match.preset==='competitive'?' −1':' (0)')+'</button><button id="correct" class="action">'+t('correct')+'</button></div><button id="finish" class="action secondary wide end-round">'+t('finish')+'</button></div><div class="play-panel" id="live-ranking">'+leaderboard()+'</div></section>';
 app.querySelector('#skip').onclick=()=>answer(false);app.querySelector('#correct').onclick=()=>answer(true);app.querySelector('#finish').onclick=finish;tick();if(match?.round)timer=setInterval(tick,200);
}
function route(){
 stopTimer();const next=games.find(g=>g.id===location.hash.slice(1));
 if(current?.id!==next?.id){
  if(current?.mode==='cinema')closeCinema();
  if(current?.mode==='music')closeMusic();
  if(current?.mode==='telephone')closeTelephone();
  if(current?.mode==='nostalgia')closeNostalgia();
  if(match?.round){match=finishTurn(match);persist()}
  current=next;draft=null;match=current?(memory.has(current.id)?memory.get(current.id):loadMatch(current.id)):null;
 }
 chrome();if(!current)menu();else if(current.mode==='cinema')openCinema(app,lang);else if(current.mode==='music')openMusic(app,lang);else if(current.mode==='telephone')openTelephone(app,lang);else if(current.mode==='nostalgia')openNostalgia(app,lang);else if(!match||current.mode==='planned')setup();else if(match.round)active();else lobby();window.scrollTo(0,0);
}
select.addEventListener('change',()=>{if(!languages.includes(select.value))return;lang=select.value;saveLanguage(lang);route()});
window.addEventListener('hashchange',route);route();
