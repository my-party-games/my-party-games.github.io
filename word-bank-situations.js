// Original, family-friendly situations built from curated, inflected multilingual
// vocabulary. A template's {x} is replaced with the matching grammatical form.
// The generated cards are deterministic, not randomly invented during gameplay.
const rows=text=>text.trim().split('\n').map(line=>line.split('|').map(s=>s.trim()));
const groups=[];
function group(objects,templates){
 const a=rows(objects),b=rows(templates);
 if([...a,...b].some(r=>r.length!==4||r.some(w=>!w)))throw Error('Invalid situation translation');
 groups.push(a.flatMap(object=>b.map(template=>template.map((t,i)=>t.replace('{x}',object[i])))));
}
// Funny animal and human characters. German and English articles are supplied here.
group(`
Пингвин|Пінгвін|Ein Pinguin|A penguin
Крокодил|Крокодил|Ein Krokodil|A crocodile
Слон|Слон|Ein Elefant|An elephant
Жираф|Жирафа|Eine Giraffe|A giraffe
Кенгуру|Кенгуру|Ein Känguru|A kangaroo
Лев|Лев|Ein Löwe|A lion
Тигр|Тигр|Ein Tiger|A tiger
Медведь|Ведмідь|Ein Bär|A bear
Лиса|Лисиця|Ein Fuchs|A fox
Заяц|Заєць|Ein Hase|A hare
Белка|Білка|Ein Eichhörnchen|A squirrel
Ёж|Їжак|Ein Igel|A hedgehog
Енот|Єнот|Ein Waschbär|A raccoon
Бегемот|Бегемот|Ein Nilpferd|A hippo
Носорог|Носоріг|Ein Nashorn|A rhinoceros
Зебра|Зебра|Ein Zebra|A zebra
Верблюд|Верблюд|Ein Kamel|A camel
Обезьяна|Мавпа|Ein Affe|A monkey
Горилла|Горила|Ein Gorilla|A gorilla
Ленивец|Лінивець|Ein Faultier|A sloth
Коала|Коала|Ein Koala|A koala
Панда|Панда|Ein Panda|A panda
Попугай|Папуга|Ein Papagei|A parrot
Сова|Сова|Eine Eule|An owl
Фламинго|Фламінго|Ein Flamingo|A flamingo
Страус|Страус|Ein Strauß|An ostrich
Павлин|Павич|Ein Pfau|A peacock
Лебедь|Лебідь|Ein Schwan|A swan
Утка|Качка|Eine Ente|A duck
Петух|Півень|Ein Hahn|A rooster
Черепаха|Черепаха|Eine Schildkröte|A turtle
Хамелеон|Хамелеон|Ein Chamäleon|A chameleon
Лягушка|Жаба|Ein Frosch|A frog
Осьминог|Восьминіг|Ein Oktopus|An octopus
Кот|Кіт|Eine Katze|A cat
Собака|Собака|Ein Hund|A dog
Хомяк|Хом'як|Ein Hamster|A hamster
Овца|Вівця|Ein Schaf|A sheep
Коза|Коза|Eine Ziege|A goat
Лошадь|Кінь|Ein Pferd|A horse
Осёл|Віслюк|Ein Esel|A donkey
Кролик|Кролик|Ein Kaninchen|A rabbit
Сурикат|Сурикат|Ein Erdmännchen|A meerkat
Лама|Лама|Ein Lama|A llama
Тюлень|Тюлень|Eine Robbe|A seal
Морж|Морж|Ein Walross|A walrus
Краб|Краб|Eine Krabbe|A crab
Динозавр|Динозавр|Ein Dinosaurier|A dinosaur
Мамонт|Мамонт|Ein Mammut|A mammoth
Дракон|Дракон|Ein Drache|A dragon
Единорог|Єдиноріг|Ein Einhorn|A unicorn
`,`
{x} танцует диско|{x} танцює диско|{x} tanzt Disco|{x} dances disco
{x} готовит завтрак|{x} готує сніданок|{x} macht Frühstück|{x} makes breakfast
{x} играет на гитаре|{x} грає на гітарі|{x} spielt Gitarre|{x} plays guitar
{x} катается на велосипеде|{x} їздить на велосипеді|{x} fährt Fahrrad|{x} rides a bicycle
{x} делает селфи|{x} робить селфі|{x} macht ein Selfie|{x} takes a selfie
{x} читает газету|{x} читає газету|{x} liest Zeitung|{x} reads a newspaper
{x} чистит зубы|{x} чистить зуби|{x} putzt sich die Zähne|{x} brushes its teeth
{x} играет в шахматы|{x} грає в шахи|{x} spielt Schach|{x} plays chess
{x} поёт в караоке|{x} співає в караоке|{x} singt Karaoke|{x} sings karaoke
{x} ловит бабочку|{x} ловить метелика|{x} fängt einen Schmetterling|{x} catches a butterfly
{x} ведёт урок|{x} проводить урок|{x} unterrichtet eine Klasse|{x} teaches a class
{x} печёт торт|{x} пече торт|{x} backt eine Torte|{x} bakes a cake
{x} дирижирует оркестром|{x} диригує оркестром|{x} dirigiert ein Orchester|{x} conducts an orchestra
{x} поднимает гантели|{x} піднімає гантелі|{x} hebt Hanteln|{x} lifts dumbbells
{x} вяжет шарф|{x} в'яже шарф|{x} strickt einen Schal|{x} knits a scarf
{x} собирает чемодан|{x} збирає валізу|{x} packt einen Koffer|{x} packs a suitcase
{x} водит такси|{x} водить таксі|{x} fährt Taxi|{x} drives a taxi
{x} строит снеговика|{x} ліпить сніговика|{x} baut einen Schneemann|{x} builds a snowman
{x} играет на барабанах|{x} грає на барабанах|{x} spielt Schlagzeug|{x} plays the drums
{x} делает зарядку|{x} робить зарядку|{x} macht Morgengymnastik|{x} does morning exercises
{x} раздаёт автографы|{x} роздає автографи|{x} gibt Autogramme|{x} signs autographs
{x} открывает зонтик|{x} розкриває парасольку|{x} öffnet einen Regenschirm|{x} opens an umbrella
{x} выращивает цветы|{x} вирощує квіти|{x} züchtet Blumen|{x} grows flowers
{x} играет в боулинг|{x} грає в боулінг|{x} geht bowlen|{x} goes bowling
{x} запускает воздушного змея|{x} запускає повітряного змія|{x} lässt einen Drachen steigen|{x} flies a kite
{x} ест мороженое|{x} їсть морозиво|{x} isst Eis|{x} eats ice cream
{x} крутит обруч|{x} крутить обруч|{x} macht Hula-Hoop|{x} spins a hula hoop
{x} рисует портрет|{x} малює портрет|{x} malt ein Porträt|{x} paints a portrait
{x} играет в футбол|{x} грає у футбол|{x} spielt Fußball|{x} plays football
{x} танцует балет|{x} танцює балет|{x} tanzt Ballett|{x} dances ballet
{x} чинит часы|{x} лагодить годинник|{x} repariert eine Uhr|{x} repairs a watch
{x} собирает пазл|{x} складає пазл|{x} legt ein Puzzle|{x} does a puzzle
{x} жонглирует яблоками|{x} жонглює яблуками|{x} jongliert mit Äpfeln|{x} juggles apples
{x} работает за компьютером|{x} працює за комп'ютером|{x} arbeitet am Computer|{x} works at a computer
{x} выступает на сцене|{x} виступає на сцені|{x} tritt auf der Bühne auf|{x} performs on stage
{x} играет на скрипке|{x} грає на скрипці|{x} spielt Geige|{x} plays the violin
{x} катается на санках|{x} катається на санчатах|{x} fährt Schlitten|{x} goes sledding
{x} готовит пиццу|{x} готує піцу|{x} macht Pizza|{x} makes pizza
{x} красит забор|{x} фарбує паркан|{x} streicht einen Zaun|{x} paints a fence
{x} ловит рыбу|{x} ловить рибу|{x} angelt|{x} goes fishing
`);
// Surprising situations involving people.
group(`
Повар|Кухар|Ein Koch|A cook
Пират|Пірат|Ein Pirat|A pirate
Рыцарь|Лицар|Ein Ritter|A knight
Робот|Робот|Ein Roboter|A robot
Клоун|Клоун|Ein Clown|A clown
Космонавт|Космонавт|Ein Astronaut|An astronaut
Балерина|Балерина|Eine Ballerina|A ballerina
Волшебник|Чарівник|Ein Zauberer|A wizard
Почтальон|Листоноша|Ein Briefträger|A mail carrier
Детектив|Детектив|Ein Detektiv|A detective
Учитель|Учитель|Ein Lehrer|A teacher
Сантехник|Сантехнік|Ein Klempner|A plumber
Пожарный|Пожежник|Ein Feuerwehrmann|A firefighter
Фотограф|Фотограф|Ein Fotograf|A photographer
Ветеринар|Ветеринар|Ein Tierarzt|A vet
Дворник|Двірник|Ein Straßenkehrer|A street sweeper
Скрипач|Скрипаль|Ein Geiger|A violinist
Бабушка|Бабуся|Eine Großmutter|A grandmother
Дедушка|Дідусь|Ein Großvater|A grandfather
Король|Король|Ein König|A king
Королева|Королева|Eine Königin|A queen
Викинг|Вікінг|Ein Wikinger|A Viking
Ниндзя|Ніндзя|Ein Ninja|A ninja
Призрак|Привид|Ein Gespenst|A ghost
Строитель|Будівельник|Ein Bauarbeiter|A construction worker
Директор|Директор|Ein Direktor|A director
Моряк|Моряк|Ein Matrose|A sailor
Фермер|Фермер|Ein Bauer|A farmer
Археолог|Археолог|Ein Archäologe|An archaeologist
Тренер|Тренер|Ein Trainer|A coach
`,`
{x} застревает в лифте|{x} застрягає у ліфті|{x} steckt im Aufzug fest|{x} is stuck in an elevator
{x} забывает пароль|{x} забуває пароль|{x} hat das Passwort vergessen|{x} forgot the password
{x} теряет очки|{x} губить окуляри|{x} hat die Brille verloren|{x} lost their glasses
{x} поскальзывается на льду|{x} послизається на льоду|{x} rutscht auf Eis aus|{x} slips on ice
{x} боится мышей|{x} боїться мишей|{x} hat Angst vor Mäusen|{x} is afraid of mice
{x} пытается открыть банку|{x} намагається відкрити банку|{x} versucht ein Glas zu öffnen|{x} tries to open a jar
{x} опаздывает на поезд|{x} запізнюється на потяг|{x} verpasst den Zug|{x} is missing the train
{x} спит в гамаке|{x} спить у гамаку|{x} schläft in einer Hängematte|{x} sleeps in a hammock
{x} ищет сокровища|{x} шукає скарби|{x} sucht einen Schatz|{x} searches for treasure
{x} учится кататься на коньках|{x} вчиться кататися на ковзанах|{x} lernt Schlittschuhlaufen|{x} learns to ice-skate
{x} пугается паука|{x} лякається павука|{x} erschrickt vor einer Spinne|{x} is startled by a spider
{x} блуждает по лесу|{x} блукає лісом|{x} irrt durch den Wald|{x} wanders through the forest
{x} ищет телефон|{x} шукає телефон|{x} sucht das Handy|{x} is looking for a phone
{x} пытается поймать комара|{x} намагається спіймати комара|{x} versucht eine Mücke zu fangen|{x} tries to catch a mosquito
{x} волнуется перед выступлением|{x} хвилюється перед виступом|{x} ist vor dem Auftritt nervös|{x} is nervous before a performance
{x} распутывает наушники|{x} розплутує навушники|{x} entwirrt Kopfhörer|{x} untangles headphones
{x} несёт огромный букет|{x} несе величезний букет|{x} trägt einen riesigen Blumenstrauß|{x} carries a huge bouquet
{x} бежит под дождём|{x} біжить під дощем|{x} läuft durch den Regen|{x} runs in the rain
{x} надувает шарики|{x} надуває кульки|{x} bläst Luftballons auf|{x} blows up balloons
{x} ищет выход из лабиринта|{x} шукає вихід із лабіринту|{x} sucht den Ausgang aus einem Labyrinth|{x} tries to escape a maze
{x} боится высоты|{x} боїться висоти|{x} hat Höhenangst|{x} is afraid of heights
{x} пытается не заснуть|{x} намагається не заснути|{x} versucht wach zu bleiben|{x} tries to stay awake
{x} роняет мороженое|{x} роняє морозиво|{x} lässt das Eis fallen|{x} drops an ice cream
{x} смеётся над шуткой|{x} сміється з жарту|{x} lacht über einen Witz|{x} laughs at a joke
{x} ищет подарок|{x} шукає подарунок|{x} sucht ein Geschenk|{x} looks for a present
{x} учится играть на пианино|{x} вчиться грати на піаніно|{x} lernt Klavier spielen|{x} learns to play piano
{x} опрокидывает стакан воды|{x} перекидає склянку води|{x} kippt ein Glas Wasser um|{x} knocks over a glass of water
{x} пытается сложить палатку|{x} намагається скласти намет|{x} versucht ein Zelt abzubauen|{x} tries to take down a tent
{x} пишет письмо|{x} пише листа|{x} schreibt einen Brief|{x} writes a letter
{x} проверяет время|{x} перевіряє час|{x} schaut auf die Uhr|{x} checks the time
`);
// The following pools use inflected objects, not raw dictionary words.
group(`
яблоко|яблуко|einen Apfel|an apple
грушу|грушу|eine Birne|a pear
персик|персик|einen Pfirsich|a peach
банан|банан|eine Banane|a banana
апельсин|апельсин|eine Orange|an orange
лимон|лимон|eine Zitrone|a lemon
манго|манго|eine Mango|a mango
ананас|ананас|eine Ananas|a pineapple
арбуз|кавун|eine Wassermelone|a watermelon
дыню|диню|eine Melone|a melon
авокадо|авокадо|eine Avocado|an avocado
морковь|моркву|eine Karotte|a carrot
огурец|огірок|eine Gurke|a cucumber
помидор|помідор|eine Tomate|a tomato
кабачок|кабачок|eine Zucchini|a zucchini
тыкву|гарбуз|einen Kürbis|a pumpkin
свёклу|буряк|eine Rote Bete|a beetroot
картофелину|картоплину|eine Kartoffel|a potato
редиску|редиску|ein Radieschen|a radish
баклажан|баклажан|eine Aubergine|an eggplant
`,`
Нарезать {x}|Нарізати {x}|{x} schneiden|Slicing {x}
Мыть {x}|Мити {x}|{x} waschen|Washing {x}
Выбирать {x}|Вибирати {x}|{x} aussuchen|Choosing {x}
Взвешивать {x}|Зважувати {x}|{x} wiegen|Weighing {x}
Покупать {x}|Купувати {x}|{x} kaufen|Buying {x}
Нюхать {x}|Нюхати {x}|{x} beschnuppern|Smelling {x}
Пробовать {x}|Куштувати {x}|{x} probieren|Tasting {x}
Разрезать пополам {x}|Розрізати навпіл {x}|{x} halbieren|Cutting {x} in half
Ронять {x}|Роняти {x}|{x} fallen lassen|Dropping {x}
Рисовать {x}|Малювати {x}|{x} zeichnen|Drawing {x}
`);
group(`
пиццу|піцу|eine Pizza|a pizza
торт|торт|eine Torte|a cake
пирог|пиріг|einen Kuchen|a pie
омлет|омлет|ein Omelett|an omelette
салат|салат|einen Salat|a salad
суп|суп|eine Suppe|a soup
бургер|бургер|einen Burger|a burger
шницель|шніцель|ein Schnitzel|a schnitzel
блинчики|млинці|Pfannkuchen|pancakes
печенье|печиво|Kekse|cookies
вафли|вафлі|Waffeln|waffles
спагетти|спагеті|Spaghetti|spaghetti
пельмени|пельмені|Pelmeni|pelmeni
вареники|вареники|Wareniki|varenyky
суши|суші|Sushi|sushi
тако|тако|Tacos|tacos
лазанью|лазанью|eine Lasagne|lasagna
рагу|рагу|ein Ragout|a stew
плов|плов|Pilaw|pilaf
ризотто|ризото|Risotto|risotto
сэндвич|сендвіч|ein Sandwich|a sandwich
шаурму|шаурму|einen Döner|a shawarma
`,`
Готовить {x}|Готувати {x}|{x} zubereiten|Preparing {x}
Заказывать {x}|Замовляти {x}|{x} bestellen|Ordering {x}
Фотографировать {x}|Фотографувати {x}|{x} fotografieren|Photographing {x}
Подавать {x}|Подавати {x}|{x} servieren|Serving {x}
Готовить для друга {x}|Готувати для друга {x}|{x} für einen Freund zubereiten|Preparing {x} for a friend
Пробовать впервые {x}|Куштувати вперше {x}|{x} zum ersten Mal probieren|Trying {x} for the first time
Покупать на вынос {x}|Купувати з собою {x}|{x} zum Mitnehmen kaufen|Buying takeaway {x}
Есть палочками {x}|Їсти паличками {x}|{x} mit Stäbchen essen|Eating {x} with chopsticks
`);
// Everyday possessions: common actions with distinct objects.
group(`
ключ|ключ|einen Schlüssel|a key
кошелёк|гаманець|einen Geldbeutel|a wallet
рюкзак|рюкзак|einen Rucksack|a backpack
чемодан|валізу|einen Koffer|a suitcase
зонт|парасольку|einen Regenschirm|an umbrella
телефон|телефон|ein Handy|a phone
планшет|планшет|ein Tablet|a tablet
ноутбук|ноутбук|einen Laptop|a laptop
паспорт|паспорт|einen Reisepass|a passport
билет|квиток|eine Fahrkarte|a ticket
блокнот|блокнот|ein Notizbuch|a notebook
карандаш|олівець|einen Bleistift|a pencil
ручку|ручку|einen Kugelschreiber|a pen
расчёску|гребінець|einen Kamm|a comb
фонарик|ліхтарик|eine Taschenlampe|a flashlight
компас|компас|einen Kompass|a compass
бинокль|бінокль|ein Fernglas|binoculars
фотоаппарат|фотоапарат|einen Fotoapparat|a camera
наушники|навушники|Kopfhörer|headphones
перчатки|рукавички|Handschuhe|gloves
шарф|шарф|einen Schal|a scarf
кепку|кепку|eine Kappe|a cap
очки|окуляри|eine Brille|glasses
часы|годинник|eine Armbanduhr|a watch
бутылку воды|пляшку води|eine Wasserflasche|a water bottle
игрушку|іграшку|ein Spielzeug|a toy
книгу|книжку|ein Buch|a book
карту|карту|eine Landkarte|a map
`,`
Потерять {x}|Загубити {x}|{x} verlieren|Losing {x}
Найти {x} на улице|Знайти {x} на вулиці|{x} auf der Straße finden|Finding {x} in the street
Забыть дома {x}|Забути вдома {x}|{x} zu Hause vergessen|Leaving {x} at home
Искать в сумке {x}|Шукати в сумці {x}|{x} in der Tasche suchen|Searching a bag for {x}
Доставать из-под кровати {x}|Діставати з-під ліжка {x}|{x} unter dem Bett hervorholen|Retrieving {x} from under the bed
Одолжить другу {x}|Позичити другові {x}|{x} einem Freund leihen|Lending a friend {x}
Снова купить {x}|Знову купити {x}|{x} erneut kaufen|Buying {x} again
Заворачивать в подарок {x}|Загортати як подарунок {x}|{x} als Geschenk einpacken|Gift-wrapping {x}
`);
// Clothing.
group(`
шляпу|капелюх|einen Hut|a hat
кепку|кепку|eine Kappe|a cap
шапку|шапку|eine Mütze|a beanie
куртку|куртку|eine Jacke|a jacket
пальто|пальто|einen Mantel|a coat
свитер|светр|einen Pullover|a sweater
пиджак|піджак|ein Sakko|a blazer
рубашку|сорочку|ein Hemd|a shirt
футболку|футболку|ein T-Shirt|a T-shirt
платье|сукню|ein Kleid|a dress
юбку|спідницю|einen Rock|a skirt
джинсы|джинси|eine Jeans|jeans
шорты|шорти|eine Shorts|shorts
пижаму|піжаму|einen Schlafanzug|pajamas
халат|халат|einen Bademantel|a bathrobe
сапоги|чоботи|Stiefel|boots
тапочки|капці|Hausschuhe|slippers
кроссовки|кросівки|Turnschuhe|sneakers
носки|шкарпетки|Socken|socks
шарф|шарф|einen Schal|a scarf
перчатки|рукавички|Handschuhe|gloves
галстук|краватку|eine Krawatte|a tie
ремень|ремінь|einen Gürtel|a belt
фартук|фартух|eine Schürze|an apron
`,`
Примерять {x}|Приміряти {x}|{x} anprobieren|Trying on {x}
Надевать {x} с закрытыми глазами|Одягати {x} із заплющеними очима|{x} mit geschlossenen Augen anziehen|Putting on {x} with eyes closed
Снимать {x} в спешке|Знімати {x} поспіхом|{x} hastig ausziehen|Taking off {x} in a hurry
Выбирать в магазине {x}|Вибирати в магазині {x}|{x} im Laden auswählen|Choosing {x} in a shop
Промочить {x} под дождём|Промочити {x} під дощем|{x} im Regen durchnässen|Getting {x} soaked in the rain
Забыть на скамейке {x}|Забути на лавці {x}|{x} auf einer Bank liegen lassen|Leaving {x} on a bench
Разглядывать в зеркале {x}|Розглядати в дзеркалі {x}|{x} im Spiegel betrachten|Looking at {x} in the mirror
`);
// Locations paired with social activities: forms are prepositions, German word order
// is independently specified.
group(`
в парке|у парку|im Park|in a park
на пляже|на пляжі|am Strand|on the beach
в лесу|у лісі|im Wald|in a forest
в горах|у горах|in den Bergen|in the mountains
в саду|у саду|im Garten|in a garden
во дворе|у дворі|im Hof|in a courtyard
на лужайке|на галявині|auf einer Wiese|on a lawn
на балконе|на балконі|auf dem Balkon|on a balcony
на площади|на площі|auf einem Platz|in a public square
на острове|на острові|auf einer Insel|on an island
у реки|біля річки|am Fluss|by a river
у озера|біля озера|am See|by a lake
в палатке|у наметі|im Zelt|in a tent
на корабле|на кораблі|auf einem Schiff|on a ship
на крыше|на даху|auf einem Dach|on a rooftop
`,`
Читать книгу {x}|Читати книжку {x}|{x} ein Buch lesen|Reading a book {x}
Устраивать пикник {x}|Влаштовувати пікнік {x}|{x} ein Picknick machen|Having a picnic {x}
Фотографировать закат {x}|Фотографувати захід сонця {x}|{x} den Sonnenuntergang fotografieren|Photographing the sunset {x}
Рисовать пейзаж {x}|Малювати пейзаж {x}|{x} eine Landschaft malen|Painting a landscape {x}
Смотреть на звёзды {x}|Дивитися на зорі {x}|{x} Sterne beobachten|Stargazing {x}
Пить чай {x}|Пити чай {x}|{x} Tee trinken|Drinking tea {x}
Играть на гитаре {x}|Грати на гітарі {x}|{x} Gitarre spielen|Playing guitar {x}
Рассказывать страшную историю {x}|Розповідати страшну історію {x}|{x} eine Gruselgeschichte erzählen|Telling a scary story {x}
Спать {x}|Спати {x}|{x} schlafen|Sleeping {x}
Встречать рассвет {x}|Зустрічати світанок {x}|{x} den Sonnenaufgang erleben|Watching the sunrise {x}
Считать облака {x}|Рахувати хмари {x}|{x} Wolken zählen|Counting clouds {x}
Искать потерянный телефон {x}|Шукати загублений телефон {x}|{x} ein verlorenes Handy suchen|Looking for a lost phone {x}
`);
// Locations and small awkward incidents.
group(`
в библиотеке|у бібліотеці|in der Bibliothek|at the library
в театре|у театрі|im Theater|at the theatre
на концерте|на концерті|im Konzert|at a concert
в кинотеатре|у кінотеатрі|im Kino|at the cinema
в музее|у музеї|im Museum|at the museum
в ресторане|у ресторані|im Restaurant|at a restaurant
в кафе|у кафе|im Café|at a cafe
в супермаркете|у супермаркеті|im Supermarkt|at the supermarket
в школе|у школі|in der Schule|at school
на вокзале|на вокзалі|am Bahnhof|at the train station
в аэропорту|в аеропорту|am Flughafen|at the airport
в автобусе|в автобусі|im Bus|on a bus
в поезде|у потязі|im Zug|on a train
в гостинице|у готелі|im Hotel|at a hotel
в лифте|у ліфті|im Aufzug|in an elevator
на выставке|на виставці|auf einer Ausstellung|at an exhibition
в очереди|у черзі|in der Warteschlange|in a queue
`,`
Громко чихнуть {x}|Голосно чхнути {x}|{x} laut niesen|Sneezing loudly {x}
Потерять кошелёк {x}|Загубити гаманець {x}|{x} den Geldbeutel verlieren|Losing a wallet {x}
Неловко споткнуться {x}|Незграбно спіткнутися {x}|{x} ungeschickt stolpern|Tripping awkwardly {x}
Засмеяться в неподходящий момент {x}|Засміятися в невідповідний момент {x}|{x} im falschen Moment lachen|Laughing at the wrong moment {x}
Уронить телефон {x}|Упустити телефон {x}|{x} das Handy fallen lassen|Dropping a phone {x}
Пытаться не уснуть {x}|Намагатися не заснути {x}|{x} versuchen wach zu bleiben|Trying to stay awake {x}
Удивиться внезапной встрече {x}|Здивуватися раптовій зустрічі {x}|{x} jemanden unerwartet treffen|Unexpectedly meeting someone {x}
Получить неожиданное сообщение {x}|Отримати несподіване повідомлення {x}|{x} eine unerwartete Nachricht bekommen|Getting an unexpected message {x}
Искать выход {x}|Шукати вихід {x}|{x} den Ausgang suchen|Looking for the exit {x}
Спрятаться от знакомого {x}|Сховатися від знайомого {x}|{x} sich vor einem Bekannten verstecken|Hiding from an acquaintance {x}
`);
// Travel and outdoor equipment.
group(`
палатку|намет|ein Zelt|a tent
спальный мешок|спальний мішок|einen Schlafsack|a sleeping bag
гамак|гамак|eine Hängematte|a hammock
туристический рюкзак|туристичний рюкзак|einen Wanderrucksack|a hiking backpack
плед|плед|eine Picknickdecke|a picnic blanket
надувной матрас|надувний матрац|eine Luftmatratze|an air mattress
пляжный зонт|пляжну парасолю|einen Sonnenschirm|a beach umbrella
складной стул|складаний стілець|einen Klappstuhl|a folding chair
термос|термос|eine Thermoskanne|a thermos
компас|компас|einen Kompass|a compass
карту местности|карту місцевості|eine Wanderkarte|a trail map
фонарь|ліхтар|eine Laterne|a lantern
котелок|казанок|einen Campingtopf|a camping pot
корзину для пикника|кошик для пікніка|einen Picknickkorb|a picnic basket
бинокль|бінокль|ein Fernglas|binoculars
дорожную подушку|дорожню подушку|ein Reisekissen|a travel pillow
солнцезащитные очки|сонцезахисні окуляри|eine Sonnenbrille|sunglasses
`,`
Упаковывать в поход {x}|Пакувати в похід {x}|{x} für eine Wanderung einpacken|Packing {x} for a hike
Нести через лес {x}|Нести через ліс {x}|{x} durch den Wald tragen|Carrying {x} through the woods
Взять на пляж {x}|Взяти на пляж {x}|{x} mit zum Strand nehmen|Taking {x} to the beach
Проверять перед поездкой {x}|Перевіряти перед поїздкою {x}|{x} vor einer Reise überprüfen|Checking {x} before a trip
Забыть на привале {x}|Забути на привалі {x}|{x} bei einer Rast vergessen|Forgetting {x} at a rest stop
Искать в багажнике {x}|Шукати в багажнику {x}|{x} im Kofferraum suchen|Searching the trunk for {x}
Просить у друга {x}|Просити у друга {x}|einen Freund um {x} bitten|Asking a friend for {x}
`);
// Musical instruments: intentional, diverse variations.
group(`
гитару|гітару|eine Gitarre|a guitar
скрипку|скрипку|eine Geige|a violin
флейту|флейту|eine Flöte|a flute
трубу|трубу|eine Trompete|a trumpet
саксофон|саксофон|ein Saxofon|a saxophone
кларнет|кларнет|eine Klarinette|a clarinet
аккордеон|акордеон|ein Akkordeon|an accordion
барабан|барабан|eine Trommel|a drum
бубен|бубон|ein Tamburin|a tambourine
арфу|арфу|eine Harfe|a harp
виолончель|віолончель|ein Cello|a cello
контрабас|контрабас|einen Kontrabass|a double bass
укулеле|укулеле|eine Ukulele|a ukulele
мандолину|мандоліну|eine Mandoline|a mandolin
ксилофон|ксилофон|ein Xylofon|a xylophone
тромбон|тромбон|eine Posaune|a trombone
`,`
Осваивать музыкальный инструмент — {x}|Опанувати музичний інструмент — {x}|{x} spielen lernen|Learning to play {x}
Покупать в музыкальном магазине {x}|Купувати в музичному магазині {x}|{x} im Musikgeschäft kaufen|Buying {x} in a music shop
Ронять на сцене {x}|Роняти на сцені {x}|{x} auf der Bühne fallen lassen|Dropping {x} on stage
Нести на репетицию {x}|Нести на репетицію {x}|{x} zur Probe tragen|Carrying {x} to a rehearsal
Упаковывать после концерта {x}|Пакувати після концерту {x}|{x} nach dem Konzert einpacken|Packing {x} after a concert
Рисовать на афише {x}|Малювати на афіші {x}|{x} auf ein Plakat zeichnen|Drawing {x} on a poster
Показывать ребёнку {x}|Показувати дитині {x}|{x} einem Kind zeigen|Showing a child {x}
`);
// Creative craft and illustration objects.
group(`
пингвина|пінгвіна|einen Pinguin|a penguin
дракона|дракона|einen Drachen|a dragon
единорога|єдинорога|ein Einhorn|a unicorn
замок|замок|eine Burg|a castle
ракету|ракету|eine Rakete|a rocket
корабль|корабель|ein Schiff|a ship
домик|будиночок|ein Häuschen|a little house
робота|робота|einen Roboter|a robot
снеговика|сніговика|einen Schneemann|a snowman
бабочку|метелика|einen Schmetterling|a butterfly
цветок|квітку|eine Blume|a flower
дерево|дерево|einen Baum|a tree
солнце|сонце|eine Sonne|a sun
звезду|зірку|einen Stern|a star
кошку|кішку|eine Katze|a cat
собаку|собаку|einen Hund|a dog
черепаху|черепаху|eine Schildkröte|a turtle
паровоз|паровоз|eine Dampflok|a steam engine
самолёт|літак|ein Flugzeug|an airplane
велосипед|велосипед|ein Fahrrad|a bicycle
автомобиль|автомобіль|ein Auto|a car
динозавра|динозавра|einen Dinosaurier|a dinosaur
`,`
Рисовать мелом {x}|Малювати крейдою {x}|{x} mit Kreide zeichnen|Drawing {x} with chalk
Лепить из пластилина {x}|Ліпити з пластиліну {x}|{x} aus Knete formen|Making {x} from playdough
Раскрашивать {x}|Розфарбовувати {x}|{x} ausmalen|Coloring in {x}
Вырезать из бумаги {x}|Вирізати з паперу {x}|{x} aus Papier ausschneiden|Cutting {x} out of paper
Вышивать на ткани {x}|Вишивати на тканині {x}|{x} auf Stoff sticken|Embroidering {x} on fabric
Складывать из кубиков {x}|Складати з кубиків {x}|{x} aus Bauklötzen bauen|Building {x} from blocks
Рисовать с закрытыми глазами {x}|Малювати із заплющеними очима {x}|{x} mit geschlossenen Augen zeichnen|Drawing {x} with eyes closed
Изображать тенью {x}|Зображати тінню {x}|{x} als Schattenfigur darstellen|Making a shadow puppet of {x}
`);
// Furnishings and household maintenance.
group(`
стол|стіл|einen Tisch|a table
стул|стілець|einen Stuhl|a chair
кресло|крісло|einen Sessel|an armchair
диван|диван|ein Sofa|a sofa
шкаф|шафу|einen Schrank|a wardrobe
комод|комод|eine Kommode|a dresser
полку|полицю|ein Regal|a shelf
кровать|ліжко|ein Bett|a bed
зеркало|дзеркало|einen Spiegel|a mirror
лампу|лампу|eine Lampe|a lamp
ковёр|килим|einen Teppich|a carpet
табурет|табурет|einen Hocker|a stool
картину|картину|ein Bild|a painting
торшер|торшер|eine Stehlampe|a floor lamp
корзину|кошик|einen Korb|a basket
`,`
Протирать {x}|Протирати {x}|{x} abstauben|Dusting {x}
Переставлять {x} в другую комнату|Переставляти {x} в іншу кімнату|{x} in ein anderes Zimmer stellen|Moving {x} into another room
Выбирать для новой квартиры {x}|Вибирати для нової квартири {x}|{x} für die neue Wohnung aussuchen|Choosing {x} for a new apartment
Измерять рулеткой {x}|Вимірювати рулеткою {x}|{x} mit einem Maßband messen|Measuring {x} with a tape measure
Фотографировать для объявления {x}|Фотографувати для оголошення {x}|{x} für eine Anzeige fotografieren|Photographing {x} for a listing
Упаковывать при переезде {x}|Пакувати при переїзді {x}|{x} für den Umzug einpacken|Packing {x} for a move
Заносить в квартиру {x}|Заносити у квартиру {x}|{x} in die Wohnung tragen|Carrying {x} into an apartment
`);
// Sports and hobbies in different situations.
group(`
в футбол|у футбол|Fußball|football
в баскетбол|у баскетбол|Basketball|basketball
в волейбол|у волейбол|Volleyball|volleyball
в теннис|у теніс|Tennis|tennis
в бадминтон|у бадмінтон|Badminton|badminton
в хоккей|у хокей|Hockey|hockey
в настольный теннис|у настільний теніс|Tischtennis|table tennis
в гольф|у гольф|Golf|golf
в шахматы|у шахи|Schach|chess
в шашки|у шашки|Dame|checkers
в домино|у доміно|Domino|dominoes
в карты|у карти|Karten|cards
в дартс|у дартс|Darts|darts
в бильярд|у більярд|Billard|billiards
в кегли|у кеглі|Kegeln|ninepin bowling
`,`
Играть {x} впервые|Грати {x} вперше|Zum ersten Mal {x} spielen|Playing {x} for the first time
Учить ребёнка играть {x}|Вчити дитину грати {x}|Einem Kind {x} beibringen|Teaching a child to play {x}
Играть {x} с дедушкой|Грати {x} з дідусем|Mit dem Großvater {x} spielen|Playing {x} with Grandpa
Играть {x} одной рукой|Грати {x} однією рукою|Mit einer Hand {x} spielen|Playing {x} one-handed
Играть {x} с завязанными глазами|Грати {x} із зав'язаними очима|Mit verbundenen Augen {x} spielen|Playing {x} blindfolded
Спорить о правилах игры {x}|Сперечатися про правила гри {x}|Über die Regeln streiten: {x}|Arguing about the rules of {x}
Тренироваться играть {x}|Тренуватися грати {x}|{x} trainieren|Practicing {x}
`);
// Travel modes and situations.
group(`
автобуса|автобуса|den Bus|the bus
поезда|потяга|den Zug|the train
трамвая|трамвая|die Straßenbahn|the tram
такси|таксі|das Taxi|the taxi
парома|порома|die Fähre|the ferry
самолёта|літака|das Flugzeug|the plane
`,`
Ждать отправления {x}|Чекати на відправлення {x}|Auf {x} warten|Waiting for {x}
Фотографировать прибытие {x}|Фотографувати прибуття {x}|{x} bei der Ankunft fotografieren|Photographing {x} on arrival
Проверять расписание {x}|Перевіряти розклад {x}|Den Fahrplan für {x} prüfen|Checking the schedule for {x}
Опоздать к отправлению {x}|Запізнитися до відправлення {x}|Zu spät für {x} kommen|Being late for {x}
Искать остановку или место отправления {x}|Шукати зупинку або місце відправлення {x}|Den Abfahrtsort für {x} suchen|Looking for the departure point for {x}
`);
// Dramatic weather and actions. Grammatically complete contexts.
group(`
под дождём|під дощем|im Regen|in the rain
на сильном ветру|на сильному вітрі|bei starkem Wind|in strong wind
в мороз|на морозі|bei Frost|in freezing weather
в жару|у спеку|bei großer Hitze|in extreme heat
во время снегопада|під час снігопаду|bei Schneefall|during snowfall
в густом тумане|у густому тумані|in dichtem Nebel|in thick fog
при свете луны|при світлі місяця|im Mondlicht|in moonlight
на рассвете|на світанку|bei Sonnenaufgang|at sunrise
на закате|на заході сонця|bei Sonnenuntergang|at sunset
в темноте|у темряві|im Dunkeln|in the dark
`,`
Выгуливать собаку {x}|Вигулювати собаку {x}|{x} Gassi gehen|Walking the dog {x}
Ждать автобус {x}|Чекати на автобус {x}|{x} auf den Bus warten|Waiting for a bus {x}
Искать дорогу {x}|Шукати дорогу {x}|{x} den Weg suchen|Finding the way {x}
Фотографировать природу {x}|Фотографувати природу {x}|{x} die Natur fotografieren|Photographing nature {x}
Бегать {x}|Бігати {x}|{x} joggen|Jogging {x}
Кататься на велосипеде {x}|Кататися на велосипеді {x}|{x} Fahrrad fahren|Cycling {x}
Нести пакеты из магазина {x}|Нести пакети з магазину {x}|{x} Einkaufstaschen tragen|Carrying shopping bags {x}
Собирать палатку {x}|Складати намет {x}|{x} ein Zelt abbauen|Taking down a tent {x}
Пытаться прочитать карту {x}|Намагатися прочитати карту {x}|{x} eine Karte lesen wollen|Trying to read a map {x}
Открывать ворота {x}|Відчиняти ворота {x}|{x} ein Tor öffnen|Opening a gate {x}
`);
// Gifts and celebrations.
group(`
день рождения|день народження|einen Geburtstag|a birthday
свадьбу|весілля|eine Hochzeit|a wedding
Новый год|Новий рік|Silvester|New Year's Eve
выпускной|випускний|einen Schulabschluss|a graduation
семейный праздник|сімейне свято|ein Familienfest|a family celebration
новоселье|новосілля|eine Einweihungsfeier|a housewarming
юбилей|ювілей|ein Jubiläum|an anniversary
костюмированную вечеринку|костюмовану вечірку|eine Kostümparty|a costume party
пикник с друзьями|пікнік із друзями|ein Picknick mit Freunden|a picnic with friends
школьный праздник|шкільне свято|ein Schulfest|a school festival
`,`
Готовить сюрприз на {x}|Готувати сюрприз на {x}|Eine Überraschung für {x} vorbereiten|Preparing a surprise for {x}
Выбирать костюм на {x}|Вибирати костюм на {x}|Ein Outfit für {x} aussuchen|Choosing an outfit for {x}
Приглашать друзей на {x}|Запрошувати друзів на {x}|Einladungen schreiben für {x}|Inviting friends to {x}
Печь торт на {x}|Пекти торт на {x}|Eine Torte für {x} backen|Baking a cake for {x}
Забыть про {x}|Забути про {x}|{x} vergessen|Forgetting about {x}
Придумывать игры на {x}|Вигадувати ігри на {x}|Spiele für {x} ausdenken|Planning games for {x}
Украшать комнату на {x}|Прикрашати кімнату на {x}|Ein Zimmer für {x} schmücken|Decorating a room for {x}
`);
// Everyday animal care and observation.
group(`
кошку|кішку|eine Katze|a cat
собаку|собаку|einen Hund|a dog
хомяка|хом'яка|einen Hamster|a hamster
кролика|кролика|ein Kaninchen|a rabbit
попугая|папугу|einen Papagei|a parrot
черепаху|черепаху|eine Schildkröte|a turtle
козу|козу|eine Ziege|a goat
овцу|вівцю|ein Schaf|a sheep
лошадь|коня|ein Pferd|a horse
пони|поні|ein Pony|a pony
морскую свинку|морську свинку|ein Meerschweinchen|a guinea pig
ёжика|їжачка|einen Igel|a hedgehog
утку|качку|eine Ente|a duck
гуся|гуску|eine Gans|a goose
осла|віслюка|einen Esel|a donkey
`,`
Кормить {x}|Годувати {x}|{x} füttern|Feeding {x}
Фотографировать {x}|Фотографувати {x}|{x} fotografieren|Photographing {x}
Пытаться подозвать {x}|Намагатися підкликати {x}|{x} herbeirufen wollen|Trying to call over {x}
Рисовать с натуры {x}|Малювати з натури {x}|{x} nach der Natur zeichnen|Drawing {x} from life
Искать во дворе {x}|Шукати на подвір’ї {x}|{x} im Hof suchen|Looking for {x} in the yard
Снимать видео про {x}|Знімати відео про {x}|Ein Video über {x} drehen|Filming a video about {x}
Показывать ребёнку {x}|Показувати дитині {x}|{x} einem Kind zeigen|Showing a child {x}
`);

group(`
рисовать цветок|малювати квітку|eine Blume zeichnen|drawing a flower
завязывать шнурки|зав'язувати шнурки|die Schuhe binden|tying shoelaces
складывать бумагу|складати папір|Papier falten|folding paper
подписывать открытку|підписувати листівку|eine Karte beschriften|signing a card
заворачивать подарок|загортати подарунок|ein Geschenk einpacken|wrapping a present
чистить зубы|чистити зуби|Zähne putzen|brushing teeth
учиться танцевать|вчитися танцювати|tanzen lernen|learning to dance
наливать воду|наливати воду|Wasser einschenken|pouring water
открывать бутылку|відкривати пляшку|eine Flasche öffnen|opening a bottle
застёгивать куртку|застібати куртку|eine Jacke zuknöpfen|buttoning a jacket
надевать шапку|надягати шапку|eine Mütze aufsetzen|putting on a hat
листать журнал|гортати журнал|eine Zeitschrift durchblättern|flipping through a magazine
выкладывать пазл|складати пазл|ein Puzzle legen|doing a puzzle
переставлять шахматные фигуры|переставляти шахові фігури|Schachfiguren versetzen|moving chess pieces
строить башню из кубиков|будувати вежу з кубиків|einen Turm aus Bauklötzen bauen|building a block tower
развязывать узел|розв'язувати вузол|einen Knoten lösen|untying a knot
сортировать карандаши|сортувати олівці|Bleistifte sortieren|sorting pencils
мешать тесто|мішати тісто|Teig rühren|stirring batter
есть суп|їсти суп|Suppe essen|eating soup
печатать на клавиатуре|друкувати на клавіатурі|auf einer Tastatur tippen|typing on a keyboard
листать книжку|гортати книжку|in einem Buch blättern|leafing through a book
расчёсывать волосы|розчісувати волосся|Haare kämmen|combing hair
нарезать банан|нарізати банан|eine Banane schneiden|slicing a banana
держать зонтик|тримати парасольку|einen Regenschirm halten|holding an umbrella
складывать одежду|складати одяг|Kleidung zusammenlegen|folding clothes
`,`
Одной рукой {x}|Однією рукою {x}|Mit einer Hand {x}|One-handed: {x}
С закрытыми глазами {x}|Із заплющеними очима {x}|Mit geschlossenen Augen {x}|With closed eyes: {x}
В толстых варежках {x}|У товстих рукавицях {x}|Mit dicken Fäustlingen {x}|Wearing thick mittens: {x}
В темноте {x}|У темряві {x}|Im Dunkeln {x}|In the dark: {x}
В большой спешке {x}|У великому поспіху {x}|In großer Eile {x}|In a hurry: {x}
Стоя на одной ноге {x}|Стоячи на одній нозі {x}|Auf einem Bein stehend {x}|Standing on one leg: {x}
Очень медленно {x}|Дуже повільно {x}|Ganz langsam {x}|Very slowly: {x}
Как робот {x}|Як робот {x}|Wie ein Roboter {x}|Like a robot: {x}
`);
// Stories and themes — these are independent short concepts.
group(`
о потерянном сокровище|про загублений скарб|über einen verlorenen Schatz|about a lost treasure
о путешествии на Марс|про подорож на Марс|über eine Reise zum Mars|about a trip to Mars
о загадочном замке|про загадковий замок|über eine geheimnisvolle Burg|about a mysterious castle
о говорящем коте|про кота, що говорить|über eine sprechende Katze|about a talking cat
о подводном городе|про підводне місто|über eine Unterwasserstadt|about an underwater city
о волшебном лесу|про чарівний ліс|über einen Zauberwald|about an enchanted forest
о дружелюбном драконе|про дружнього дракона|über einen freundlichen Drachen|about a friendly dragon
о роботе-поваре|про робота-кухаря|über einen Roboterkoch|about a robot chef
о летающем велосипеде|про летючий велосипед|über ein fliegendes Fahrrad|about a flying bicycle
о невидимом друге|про невидимого друга|über einen unsichtbaren Freund|about an invisible friend
о секретном острове|про таємний острів|über eine geheime Insel|about a secret island
о волшебной палочке|про чарівну паличку|über einen Zauberstab|about a magic wand
о машине времени|про машину часу|über eine Zeitmaschine|about a time machine
о сбежавшем снеговике|про сніговика-втікача|über einen entlaufenen Schneemann|about a runaway snowman
о космическом путешествии|про космічну подорож|über eine Weltraumreise|about a space journey
`,`
Сказка {x}|Казка {x}|Ein Märchen {x}|A fairy tale {x}
Комикс {x}|Комікс {x}|Ein Comic {x}|A comic {x}
Мультфильм {x}|Мультфільм {x}|Ein Zeichentrickfilm {x}|A cartoon {x}
Песня {x}|Пісня {x}|Ein Lied {x}|A song {x}
Сон {x}|Сон {x}|Ein Traum {x}|A dream {x}
Книга {x}|Книжка {x}|Ein Buch {x}|A book {x}
`);

// A deterministic per-group shuffle spreads the chosen cards across all themes.
function shuffledGroup(items,seed){
 const a=[...items];let state=seed>>>0;
 for(let i=a.length-1;i>0;i--){
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  const j=state%(i+1);[a[i],a[j]]=[a[j],a[i]];
 }
 return a;
}
export function buildSituationRows(existing,limit){
 const langs=['ru','uk','de','en'];
 const normalize=(s,i)=>s.normalize('NFC').trim().toLocaleLowerCase(langs[i]);
 const seen=langs.map((_,i)=>new Set(existing.map(r=>normalize(r[i],i))));
 const pools=groups.map((g,i)=>shuffledGroup(g,20270101+i*2197)),indices=pools.map(()=>0),out=[];
 while(out.length<limit){
  let progressed=false;
  for(let i=0;i<pools.length&&out.length<limit;i++){
   const pool=pools[i];
   while(indices[i]<pool.length){
    const row=pool[indices[i]++],keys=row.map(normalize);
    if(keys.some((key,j)=>seen[j].has(key)))continue;
    keys.forEach((key,j)=>seen[j].add(key));
    out.push(row.map((w,j)=>w.charAt(0).toLocaleUpperCase(langs[j])+w.slice(1)));progressed=true;break;
   }
  }
  if(!progressed)throw Error('Not enough unique multilingual situations');
 }
 return out;
}
