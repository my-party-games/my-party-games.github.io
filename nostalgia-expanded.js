import {filmData,gameData,musicData,televisionData,technologyData,toyData,ukraineAlbums,ukraineFilms,ukraineOlympics} from './nostalgia-data.js?v=0.11.0';
import {titleNames} from './nostalgia-title-names.js?v=0.11.0';
const languages=['ru','uk','de','en'];
const localization=new Map(titleNames.trim().split('\n').map(line=>{const [en,ru,uk,de]=line.split(';');return [en,[ru,uk,de,en]]}));
const types={
os:'операционная система|операційна система|Betriebssystem|Operating system',
image:'графический редактор|графічний редактор|Bildbearbeitungsprogramm|Image editor',
browser:'веб-браузер|веббраузер|Webbrowser|Web browser',
console:'игровая консоль|ігрова консоль|Spielkonsole|Game console',
programming:'язык программирования|мова програмування|Programmiersprache|Programming language',
media:'медиаплеер / мультимедиа|медіаплеєр / мультимедіа|Multimedia-Software|Multimedia software',
laptop:'ноутбук|ноутбук|Laptop|Laptop',
pda:'карманный компьютер (КПК)|кишеньковий комп’ютер (КПК)|PDA|Personal digital assistant',
cpu:'процессор|процесор|Prozessor|Processor',
desktop:'настольный компьютер|настільний комп’ютер|Desktop-Computer|Desktop computer',
web:'веб-каталог|вебкаталог|Webverzeichnis|Web directory',
market:'интернет-аукцион|інтернет-аукціон|Online-Auktion|Online auction',
disc:'оптический диск|оптичний диск|Optischer Datenträger|Optical disc',
messenger:'сервис сообщений и общения|сервіс повідомлень і спілкування|Messaging-Dienst|Messaging service',
connector:'стандарт подключения устройств|стандарт підключення пристроїв|Anschlussstandard|Peripheral connection standard',
search:'поисковая система|пошукова система|Suchmaschine|Search engine',
player:'портативный музыкальный плеер|портативний музичний плеєр|Tragbarer Musikplayer|Portable music player',
files:'обмен файлами|обмін файлами|Dateitauschdienst|File-sharing service',
wireless:'беспроводная связь малого радиуса|бездротовий зв’язок малого радіуса|Kurzstreckenfunk|Short-range wireless communication',
pager:'пейджер|пейджер|Pager|Pager',
phone:'мобильный телефон|мобільний телефон|Mobiltelefon|Mobile phone',
camera:'цифровая фотокамера|цифрова фотокамера|Digitalkamera|Digital camera',
encyclopedia:'онлайн-энциклопедия|онлайн-енциклопедія|Online-Enzyklopädie|Online encyclopedia',
email:'электронная почта|електронна пошта|E-Mail-Dienst|Email service',
social:'социальная сеть|соціальна мережа|Soziales Netzwerk|Social network',
video:'видеохостинг|відеохостинг|Videoplattform|Video-sharing platform',
maps:'онлайн-карты|онлайн-карти|Online-Kartendienst|Online mapping service',
reader:'электронная книга|електронна книжка|E-Book-Reader|E-reader',
stream:'музыкальный стриминг|музичний стримінг|Musikstreaming|Music streaming',
playset:'миниатюрные игровые наборы|мініатюрні ігрові набори|Miniatur-Spielsets|Miniature playsets',
plush:'мягкие коллекционные игрушки|м’які колекційні іграшки|Sammelplüschtiere|Collectible plush toys',
cards:'коллекционная карточная игра|колекційна карткова гра|Sammelkartenspiel|Trading card game',
virtual:'электронный виртуальный питомец / персонаж|електронний віртуальний улюбленець / персонаж|Virtuelle elektronische Figur|Electronic virtual character',
reaction:'электронная игра на реакцию|електронна гра на реакцію|Elektronisches Reaktionsspiel|Electronic reaction game',
robotics:'игрушечные роботы|іграшкові роботи|Spielzeugroboter|Toy robots',
construction:'сборные фигурки-конструкторы|збірні фігурки-конструктори|Baufiguren|Buildable action figures',
battle:'сражения трансформирующихся сфер|битви сфер, що трансформуються|Kämpfe mit verwandelbaren Kugeln|Transforming sphere battles',
robotpet:'электронные игрушечные хомяки|електронні іграшкові хом’яки|Elektronische Spielzeughamster|Electronic toy hamsters',
skating:'фигурное катание|фігурне катання|Eiskunstlauf|Figure skating',
gymnastics:'спортивная гимнастика|спортивна гімнастика|Gerätturnen|Artistic gymnastics',
boxing:'бокс|бокс|Boxen|Boxing',
rhythmic:'художественная гимнастика|художня гімнастика|Rhythmische Sportgymnastik|Rhythmic gymnastics',
athletics:'лёгкая атлетика|легка атлетика|Leichtathletik|Athletics',
swimming:'плавание|плавання|Schwimmen|Swimming',
shooting:'стрельба|стрільба|Sportschießen|Shooting',
wrestling:'борьба|боротьба|Ringen|Wrestling'
};
const namesFor=s=>localization.get(s)??languages.map(()=>s);
const textFor=(templates,value)=>templates.map((t,i)=>t.replace('@',namesFor(value)[i])).join('|');
const nameOption=s=>namesFor(s).join('|');
const template={
 filmYear:['В каком году впервые вышел фильм «@»?','У якому році вперше вийшов фільм «@»?','In welchem Jahr erschien der Film „@“ erstmals?','In which year was the film “@” first released?'],
 uaFilmYear:['Каким годом датируется фильм «@»?','Яким роком датовано фільм «@»?','Aus welchem Produktionsjahr stammt der Film „@“?','What is the production year of the film “@”?'],
 director:['Кто снял фильм «@»?','Хто зняв фільм «@»?','Wer führte bei „@“ Regie?','Who directed “@”?'],
 gameYear:['В каком году впервые вышла игра «@»?','У якому році вперше вийшла гра «@»?','In welchem Jahr erschien das Spiel „@“ erstmals?','In which year was “@” first released?'],
 developer:['Кто разработал оригинальную игру «@»?','Хто розробив оригінальну гру «@»?','Wer entwickelte das Originalspiel „@“?','Who developed the original game “@”?'],
 musicYear:['В каком году впервые вышел альбом «@»?','У якому році вперше вийшов альбом «@»?','In welchem Jahr erschien das Album „@“ erstmals?','In which year was the album “@” first released?'],
 musician:['Кто выпустил альбом «@»?','Хто випустив альбом «@»?','Wer veröffentlichte das Album „@“?','Who released the album “@”?'],
 tvYear:['В каком году начался показ сериала «@»?','У якому році почався показ серіалу «@»?','In welchem Jahr startete die Serie „@“?','In which year did the series “@” premiere?'],
 tvCharacter:['Из какого сериала персонаж @?','З якого серіалу персонаж @?','Aus welcher Serie stammt die Figur @?','Which TV series features the character @?'],
 techYear:['В каком году состоялся дебют @?','У якому році відбувся дебют @?','In welchem Jahr erschien @?','In which year did @ appear?'],
 techType:['Что из себя представлял @?','Що собою являв @?','Was für ein Produkt bzw. Dienst war @?','What type of product or service was @?'],
 toyYear:['В каком году появилась игрушка / серия @?','У якому році з’явилася іграшка / серія @?','In welchem Jahr erschien die Spielzeugreihe @?','In which year did the toy or toy series @ appear?'],
 toyType:['Какие игрушки выпускались под названием @?','Які іграшки випускалися під назвою @?','Welche Art Spielzeug war @?','What kind of toy was @?'],
 olympicYear:['В каком году @ впервые завоевал(а) личное олимпийское золото за независимую Украину?','У якому році @ вперше здобув(ла) особисте олімпійське золото за незалежну Україну?','Wann gewann @ erstmals olympisches Einzelgold für die unabhängige Ukraine?','In which year did @ first win individual Olympic gold for independent Ukraine?'],
 olympicSport:['В каком виде спорта @ завоевал(а) олимпийское золото за Украину?','У якому виді спорту @ здобув(ла) олімпійське золото для України?','In welcher Sportart gewann @ Olympia-Gold für die Ukraine?','In which sport did @ win Olympic gold for Ukraine?']
};
// Stable, reproducible distractors: each wrong option comes from another record of the same kind.
// Years stay close to the right year, without crossing outside the 1990–2009 range.
function distractors(correct,pool,seed){const distinct=[...new Set(pool)].filter(x=>x!==correct);const result=[];for(let i=0;i<3;i++){const j=(seed*7919+(i+1)*3571)%distinct.length;result.push(distinct.splice(j,1)[0])}return [correct,...result]}
function yearOptions(year,seed,olympic=false){const pool=olympic?[1992,1994,1996,1998,2000,2002,2004,2006,2008].filter(n=>n!==year):Array.from({length:20},(_,i)=>1990+i).filter(n=>n!==year&&Math.abs(n-year)<=5);return distractors(String(year),pool.map(String),seed)}
function parse(data){return data.trim().split('\n').map(line=>{const [title,year,fact]=line.split(';');return {title,year:Number(year),fact}})}
export function expandedNostalgia(){
 const result=[];
 const groups=[
  [filmData,'film','filmYear','director','fact'],
  [gameData,'games','gameYear','developer','fact'],
  [musicData,'music','musicYear','musician','fact'],
  [televisionData,'culture','tvYear','tvCharacter','reverse'],
  [toyData,'culture','toyYear','toyType','type'],
  [technologyData,'tech','techYear','techType','type'],
  [ukraineFilms,'ukraine','uaFilmYear','director','fact'],
  [ukraineAlbums,'ukraine','musicYear','musician','fact'],
  [ukraineOlympics,'ukraine','olympicYear','olympicSport','type']
 ];
 for(const [data,category,yearKey,factKey,kind] of groups){
  const records=parse(data);
  const values=records.map(r=>kind==='reverse'?nameOption(r.title):kind==='type'?types[r.fact]:r.fact);
  for(const [i,r] of records.entries()){
   const decade=r.year<2000?'1990':'2000',subject=category+':'+r.title;
   const question=textFor(template[yearKey],r.title);
   result.push({decade,category,subject,question,options:yearOptions(r.year,i,yearKey==='olympicYear')});
   // Exclude the home console category for phone/console hybrids, to avoid ambiguous distractors.
   let wrongPool=values;
   if(r.title==='Nokia N-Gage')wrongPool=values.filter(x=>x!==types.console);
   const answer=values[i];
   result.push({decade,category,subject,question:textFor(template[factKey],kind==='reverse'?r.fact:r.title),options:distractors(answer,wrongPool,i)});
  }
 }
 return result;
}
