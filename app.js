import {games} from './game-registry.js';
import {translate,getLanguage,saveLanguage,languages} from './i18n.js';
import {wordDeck} from './words.js';
import {createRound,remaining,isFinished,advance} from './round-engine.js';
const app=document.querySelector('#app'),select=document.querySelector('#language');
let lang=getLanguage(),timer=null,round=null,current=null,stage='setup',duration=60;
const t=key=>translate(lang,key);
const stopTimer=()=>{clearInterval(timer);timer=null};
function chrome(){document.documentElement.lang=lang;select.value=lang;document.querySelector('#language-label').textContent=t('language');document.querySelector('#footer-text').textContent=t('footer')}
function escapeText(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const back=()=>'<a class="back" href="#home">← '+t('back')+'</a>';
function menu(){
 app.innerHTML='<section class="hero"><p class="eyebrow">PartyGames</p><h1>'+t('hero')+'</h1><p>'+t('intro')+'</p></section><h2>'+t('games')+'</h2><section class="game-grid">'+games.map(g=>{
 const content='<div class="art" aria-hidden="true">'+g.icon+'</div><h2>'+t(g.title)+'</h2><p>'+t(g.description)+'</p><div class="card-meta">'+t(g.players)+'</div><div class="card-action">'+t(g.mode==='planned'?'soon':'play')+'<span aria-hidden="true">'+(g.mode==='planned'?'⋯':'→')+'</span></div>';
 return '<a class="game-card '+g.style+(g.mode==='planned'?' planned':'')+'" href="#'+g.id+'">'+content+'</a>';
 }).join('')+'</section>';
}
function setup(){
 app.innerHTML='<section class="play-area">'+back()+'<h1>'+t(current.title)+'</h1><p class="description">'+t(current.rules)+'</p><div class="play-panel">'+(current.mode==='planned'?'<p>'+t('planned')+'</p>':'<label class="field">'+t('duration')+'<select id="duration">'+[30,60,90,120].map(s=>'<option value="'+s+'"'+(s===duration?' selected':'')+'>'+s+' '+t('seconds')+'</option>').join('')+'</select></label><button class="action wide" id="start">'+t('start')+'</button>')+'</div></section>';
 if(current.mode==='timed'){app.querySelector('#duration').onchange=e=>duration=Number(e.target.value);app.querySelector('#start').onclick=start}
}
function start(){round=createRound(wordDeck(lang),duration);stage='active';active();timer=setInterval(tick,200)}
function tick(){
 if(stage!=='active')return;
 if(isFinished(round)){finish();return}
 const left=remaining(round),clock=app.querySelector('#clock'),bar=app.querySelector('#bar');
 if(clock)clock.textContent=left+'s';if(bar)bar.style.width=(left/round.duration*100)+'%';
}
function answer(correct){if(stage!=='active')return;if(isFinished(round)){finish();return}round=advance(round,correct);if(isFinished(round)){finish();return}app.querySelector('#word').textContent=round.deck[round.index];app.querySelector('#score').textContent=round.correct}
function active(){
 app.innerHTML='<section class="play-area">'+back()+'<h2>'+t(current.title)+'</h2><div class="play-panel"><div class="round-header"><span>'+t('score')+' <strong id="score">'+round.correct+'</strong></span><span class="clock" id="clock" aria-label="'+t('remaining')+'">'+remaining(round)+'s</span></div><div class="progress" aria-hidden="true"><span id="bar"></span></div><div class="word" id="word" aria-live="polite">'+escapeText(round.deck[round.index]??'')+'</div><div class="controls"><button id="skip" class="action secondary">'+t('skip')+'</button><button id="correct" class="action">'+t('correct')+'</button></div><button id="finish" class="action secondary wide end-round">'+t('finish')+'</button></div></section>';
 app.querySelector('#skip').onclick=()=>answer(false);app.querySelector('#correct').onclick=()=>answer(true);app.querySelector('#finish').onclick=finish;tick()
}
function finish(){stopTimer();stage='result';result()}
function result(){app.innerHTML='<section class="play-area">'+back()+'<div class="play-panel"><h1>'+t('result')+'</h1><p class="description">'+t('score')+'</p><div class="score">'+round.correct+'</div><p>'+t('skipped')+': '+round.skipped+'</p>'+(round.index>=round.deck.length?'<p>'+t('deckEmpty')+'</p>':'')+'<p class="description">'+t('pass')+'</p><button class="action wide end-round" id="again">'+t('again')+'</button></div></section>';app.querySelector('#again').onclick=()=>{round=null;stage='setup';setup()}}
function route(){stopTimer();round=null;stage='setup';current=games.find(g=>g.id===location.hash.slice(1));chrome();if(current)setup();else menu();window.scrollTo(0,0)}
select.addEventListener('change',()=>{if(!languages.includes(select.value))return;lang=select.value;saveLanguage(lang);route()});
window.addEventListener('hashchange',route);route();
