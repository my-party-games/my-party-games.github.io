// Original vocabulary, not copied from commercial decks.
import {extraWordRows} from './word-bank.js?v=0.3.2';
const entries = [
['Пингвин','Пінгвін','Pinguin','Penguin'],['Зонт','Парасолька','Regenschirm','Umbrella'],['Пылесос','Пилосос','Staubsauger','Vacuum cleaner'],['Робот','Робот','Roboter','Robot'],['Гитарист','Гітарист','Gitarrist','Guitarist'],['Аквариум','Акваріум','Aquarium','Aquarium'],['Кенгуру','Кенгуру','Känguru','Kangaroo'],['Воздушный шар','Повітряна кулька','Luftballon','Balloon'],['Снеговик','Сніговик','Schneemann','Snowman'],['Фокусник','Фокусник','Zauberer','Magician'],['Корабль','Корабель','Schiff','Ship'],['Пожарный','Пожежник','Feuerwehrmann','Firefighter'],['Бутерброд','Бутерброд','Sandwich','Sandwich'],['Велосипед','Велосипед','Fahrrad','Bicycle'],['Слон','Слон','Elefant','Elephant'],['Парашют','Парашут','Fallschirm','Parachute'],['Бинокль','Бінокль','Fernglas','Binoculars'],['Балерина','Балерина','Ballerina','Ballerina'],['Дирижёр','Диригент','Dirigent','Conductor'],['Калькулятор','Калькулятор','Taschenrechner','Calculator'],['Пицца','Піца','Pizza','Pizza'],['Улитка','Равлик','Schnecke','Snail'],['Барабан','Барабан','Trommel','Drum'],['Телескоп','Телескоп','Teleskop','Telescope'],['Паук','Павук','Spinne','Spider'],['Холодильник','Холодильник','Kühlschrank','Refrigerator'],['Лыжник','Лижник','Skifahrer','Skier'],['Чемодан','Валіза','Koffer','Suitcase'],['Мороженое','Морозиво','Eiscreme','Ice cream'],['Вертолёт','Гелікоптер','Hubschrauber','Helicopter'],['Рыбалка','Риболовля','Angeln','Fishing'],['Боулинг','Боулінг','Bowling','Bowling'],['Будильник','Будильник','Wecker','Alarm clock'],['Маяк','Маяк','Leuchtturm','Lighthouse'],['Кисточка','Пензлик','Pinsel','Paintbrush'],['Осьминог','Восьминіг','Oktopus','Octopus'],['Карусель','Карусель','Karussell','Carousel'],['Мост','Міст','Brücke','Bridge'],['Шахматы','Шахи','Schach','Chess'],['Жираф','Жирафа','Giraffe','Giraffe'],['Вулкан','Вулкан','Vulkan','Volcano'],['Библиотекарь','Бібліотекар','Bibliothekar','Librarian'],['Повар','Кухар','Koch','Cook'],['Гамак','Гамак','Hängematte','Hammock'],['Цирк','Цирк','Zirkus','Circus'],['Скейтборд','Скейтборд','Skateboard','Skateboard'],['Муравей','Мураха','Ameise','Ant'],['Скрипка','Скрипка','Geige','Violin']
];
export const promptTypes=['mixed','single'];
// Filter the actual text in the selected language. A hyphenated word is one word.
export function isSingleWord(text){return !/\s/u.test(text.trim())}
export function wordList(lang,promptType='mixed'){
 const index=Math.max(0,['ru','uk','de','en'].indexOf(lang));
 const words=[...entries,...extraWordRows].map(row=>row[index]);
 return promptType==='single'?words.filter(isSingleWord):words;
}
export function wordDeck(lang,random=Math.random,promptType='mixed'){
 const deck=wordList(lang,promptType);
 for(let i=deck.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 return deck;
}
