import {localizeNostalgia as local} from './nostalgia-bank.js?v=0.11.0';
import {filterNostalgia,createNostalgia,startNostalgia,resolveNostalgia,judgeNostalgia,nextNostalgia,nostalgiaWinners} from './nostalgia-engine.js?v=0.11.0';
const labels={
ru:['Назад в прошлое','Все игры','Эпоха','Тема','Всё вперемешку','90-е','2000-е','Техника','Видеоигры','Кино и мультфильмы','Музыка','Игрушки и ТВ','Украина','Режим игры','Один игрок','Команды','Количество команд','Команда','Режим ответа','С вариантами','Без вариантов','Вопросов на игрока / команду','Время на вопрос','Без таймера','сек.','Доступно вопросов','Начать игру','Вопрос','Очки','Ход','Готовы?','Показать вопрос','Показать ответ','Пропустить','Правильный ответ','Верно! +1','Не угадали','Время вышло','Засчитать','Не засчитать','Далее','Результат','Победители','Новая игра','Произнесите ответ вслух. После показа ответа оцените его.','Недостаточно вопросов: расширьте фильтры.','Каждая команда получает одинаковое число вопросов.','Игрок','Вопросов всего','Завершить игру?','Вопрос пропущен'],
uk:['Назад у минуле','Усі ігри','Епоха','Тема','Усе впереміш','90-ті','2000-ні','Техніка','Відеоігри','Кіно й мультфільми','Музика','Іграшки й ТБ','Україна','Режим гри','Один гравець','Команди','Кількість команд','Команда','Режим відповіді','З варіантами','Без варіантів','Запитань на гравця / команду','Час на запитання','Без таймера','с','Доступно запитань','Почати гру','Запитання','Бали','Хід','Готові?','Показати запитання','Показати відповідь','Пропустити','Правильна відповідь','Правильно! +1','Не вгадали','Час вичерпано','Зарахувати','Не зарахувати','Далі','Результат','Переможці','Нова гра','Назвіть відповідь уголос. Після показу відповіді оцініть її.','Замало запитань: розширте фільтри.','Кожна команда отримує однакову кількість запитань.','Гравець','Запитань усього','Завершити гру?','Запитання пропущено'],
de:['Zurück in die Vergangenheit','Alle Spiele','Zeitraum','Thema','Alles gemischt','90er','2000er','Technik','Videospiele','Film & Animation','Musik','Spielzeug & TV','Ukraine','Spielmodus','Einzelspiel','Teams','Anzahl der Teams','Team','Antwortmodus','Mit Antworten','Ohne Vorgaben','Fragen pro Spieler / Team','Zeit pro Frage','Ohne Timer','Sek.','Verfügbare Fragen','Spiel starten','Frage','Punkte','Am Zug','Bereit?','Frage anzeigen','Antwort anzeigen','Überspringen','Richtige Antwort','Richtig! +1','Nicht erraten','Zeit abgelaufen','Richtig werten','Falsch werten','Weiter','Ergebnis','Gewinner','Neues Spiel','Antwort laut nennen. Nach dem Aufdecken bewerten.','Zu wenige Fragen: Filter erweitern.','Jedes Team erhält gleich viele Fragen.','Spieler','Fragen insgesamt','Spiel beenden?','Frage übersprungen'],
en:['Back in time','All games','Era','Topic','All mixed','90s','2000s','Technology','Video games','Film & animation','Music','Toys & TV','Ukraine','Game mode','Solo','Teams','Number of teams','Team','Answer mode','Multiple choice','Open answer','Questions per player / team','Time per question','No timer','sec','Questions available','Start game','Question','Points','Turn','Ready?','Show question','Reveal answer','Skip','Correct answer','Correct! +1','Not guessed','Time is up','Count as correct','Count as incorrect','Next','Results','Winners','New game','Say your answer aloud, then reveal it and mark it.','Not enough questions: broaden your filters.','Each team gets the same number of questions.','Player','Total questions','End the game?','Question skipped']
};
const categories=['all','tech','games','film','music','culture','ukraine'];
let root=null,lang='ru',s=null,timer=null,deadline=0,draft=null;
const l=i=>(labels[lang]??labels.ru)[i];
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const stop=()=>{clearInterval(timer);timer=null};
const id=x=>root.querySelector('#nost-'+x);
const cat=c=>l(categories.indexOf(c)===0?4:6+categories.indexOf(c));
const button=(id,text,secondary=false)=>'<button type="button" class="action '+(secondary?'secondary ':'')+'wide" id="nost-'+id+'">'+esc(text)+'</button>';
const shell=html=>{root.innerHTML='<section class="play-area nostalgia-area"><a class="back" href="#home">← '+l(1)+'</a><h1>'+l(0)+'</h1>'+html+'</section>';};
function selectField(key,label,values,selected){return '<label class="field">'+esc(label)+'<select id="nost-'+key+'">'+values.map(([v,name])=>'<option value="'+esc(v)+'"'+(String(selected)===String(v)?' selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>'}
function setupNostalgia(){
 stop();s=null;draft??={decade:'all',category:'all',teams:1,names:[],mode:'choice',count:5,seconds:0};
 const d=draft;
 const fields=selectField('decade',l(2),[['all',l(4)],['1990',l(5)],['2000',l(6)]],d.decade)+selectField('category',l(3),categories.map(c=>[c,cat(c)]),d.category)+selectField('play',l(13),[[1,l(14)],[2,l(15)]],d.teams===1?1:2)+(d.teams>1?selectField('teams',l(16),[2,3,4,5,6].map(n=>[n,n]),d.teams)+'<div class="name-grid">'+Array.from({length:d.teams},(_,i)=>'<label class="name-field">'+l(17)+' '+(i+1)+'<input maxlength="40" id="nost-name-'+i+'" value="'+esc(d.names[i]??'')+'" placeholder="'+l(17)+' '+(i+1)+'"></label>').join('')+'</div><p class="muted">'+l(46)+'</p>':'')+selectField('mode',l(18),[['choice',l(19)],['open',l(20)]],d.mode)+'<div class="settings-grid"><label class="field">'+l(21)+'<select id="nost-count">'+[1,2,3,4,5,8,10,15,20,30,50,75,100,150,200,300,500,1000].map(n=>'<option value="'+n+'"'+(n===d.count?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'+selectField('seconds',l(22),[0,15,30,60].map(n=>[n,n?n+' '+l(24):l(23)]),d.seconds)+'</div>';
 shell('<form class="play-panel" id="nost-form">'+fields+'<p class="muted" id="nost-pool" aria-live="polite"></p><button class="action wide" id="nost-start" type="submit">'+l(26)+'</button></form>');
 function capture(){d.decade=id('decade').value;d.category=id('category').value;d.mode=id('mode').value;d.count=+id('count').value;d.seconds=+id('seconds').value;if(d.teams>1)d.names=Array.from({length:d.teams},(_,i)=>id('name-'+i).value)}
 function pool(){capture();const size=filterNostalgia(d.decade,d.category).length,max=Math.floor(size/d.teams);id('pool').textContent=max?l(25)+': '+size+' · '+l(48)+': '+Math.min(d.count,max)*d.teams:l(45);id('start').disabled=!max}
 ['decade','category','count','seconds','mode'].forEach(k=>id(k).onchange=pool);
 id('play').onchange=()=>{capture();d.teams=+id('play').value;setupNostalgia()};
 if(id('teams'))id('teams').onchange=()=>{capture();d.teams=+id('teams').value;setupNostalgia()};
 id('form').onsubmit=e=>{e.preventDefault();capture();const names=d.teams===1?[l(47)]:Array.from({length:d.teams},(_,i)=>d.names[i]?.trim()||l(17)+' '+(i+1));s=createNostalgia({...d,names});renderNostalgia()};pool();
}
function score(){return '<div class="nost-scores">'+s.names.map((name,i)=>'<div class="nost-score '+(s.phase!=='finished'&&i===s.index%s.names.length?'nost-active':'')+'"><span>'+esc(name)+'</span><strong>'+s.scores[i]+'</strong></div>').join('')+'</div>'}
function renderNostalgia(){
 stop();if(!s)return setupNostalgia();
 if(s.phase==='finished'){shell('<div class="play-panel nostalgia-panel"><h2>'+l(41)+'</h2>'+score()+'<p class="nost-winner">'+(s.names.length>1?'🏆 '+l(42)+': '+esc(nostalgiaWinners(s).join(' · ')):esc(s.scores[0]+' / '+s.questions.length))+'</p>'+button('new',l(43))+'</div>');id('new').onclick=setupNostalgia;return}
 const q=s.questions[s.index],team=s.names[s.index%s.names.length],header='<div class="round-header"><span>'+l(27)+' '+(s.index+1)+' / '+s.questions.length+'</span><span id="nost-clock" class="clock"></span></div><div class="nost-progress"><span style="width:'+100*s.index/s.questions.length+'%"></span></div>'+score();
 if(s.phase==='ready'){shell('<div class="play-panel nostalgia-panel">'+header+'<p class="muted">'+l(29)+': '+esc(team)+'</p><h2>'+l(30)+'</h2>'+button('go',l(31))+'</div>');id('go').onclick=()=>{startNostalgia(s);deadline=s.seconds?Date.now()+s.seconds*1000:0;renderNostalgia()};return}
 let content='<p class="nost-topic">'+(q.decade==='1990'?l(5):l(6))+' · '+cat(q.category)+'</p><h2 class="nost-question">'+esc(local(q.question,lang))+'</h2>';
 if(s.mode==='choice'){
 content+='<div class="nost-options">'+q.order.map(i=>'<button type="button" class="action secondary nost-option '+(s.phase==='feedback'&&i===0?'right':s.phase==='feedback'&&s.selected===i?'wrong':'')+'" id="nost-opt-'+i+'" '+(s.phase==='feedback'?'disabled':'')+'>'+esc(local(q.options[i],lang))+'</button>').join('')+'</div>';
 }else if(s.phase==='asking'){content+='<p class="muted">'+l(44)+'</p>'+button('reveal',l(32))}
 if(s.phase==='asking')content+=button('skip',l(33),true);
 else{content+='<div class="nost-answer" aria-live="polite"><span>'+l(34)+'</span><strong>'+esc(local(q.options[0],lang))+'</strong></div>';if(s.phase==='judge')content+='<div class="nost-options">'+button('yes',l(38))+button('no',l(39),true)+'</div>';else content+='<p class="nost-feedback" role="status">'+l(s.correct?35:s.reason==='timeout'?37:s.reason==='skip'?50:36)+'</p>'+button('next',l(40))}
 shell('<div class="play-panel nostalgia-panel">'+header+content+'</div>');
 function choose(x){if(deadline&&Date.now()>=deadline)x='timeout';resolveNostalgia(s,x);deadline=0;renderNostalgia()}
 if(s.phase==='asking'){
  if(s.mode==='choice')q.order.forEach(i=>id('opt-'+i).onclick=()=>choose(i));else id('reveal').onclick=()=>choose('reveal');
  id('skip').onclick=()=>choose('skip');
  if(deadline){const tick=()=>{const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));id('clock').textContent=left+'s';if(!left)choose('timeout')};timer=setInterval(tick,200);tick()}
 }else if(s.phase==='judge'){id('yes').onclick=()=>{judgeNostalgia(s,true);renderNostalgia()};id('no').onclick=()=>{judgeNostalgia(s,false);renderNostalgia()}}
 else id('next').onclick=()=>{nextNostalgia(s);if(s.names.length===1&&s.phase==='ready'){startNostalgia(s);deadline=s.seconds?Date.now()+s.seconds*1000:0}renderNostalgia()};
}
export function openNostalgia(container,language){root=container;lang=language;if(s)renderNostalgia();else setupNostalgia()}
export function closeNostalgia(){stop();s=null;draft=null;deadline=0;root=null}
