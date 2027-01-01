export const categories=['mixed','70s','80s','90s','2000s','2010s','rock','cinema','cartoons','ukrainian'];
export const catalogue=[
 ['Sv1wUGAiTtU','80s • 90s • 2000s','The Quiz Place',30,['mixed','80s','90s','2000s'],'en'],
 ['zwOxwgy0ji0','70s & 80s Guess the Song','The Quiz Channel',50,['70s','80s'],'en'],
 ['9fbNqXty1Tg','Guess the 80s Song','The Quiz Channel',50,['80s'],'en'],
 ['ygtRLmbLd5s','90s Guess the Song (Part 1)','The Quiz Channel',30,['90s'],'en'],
 ['7vTJvCU4Yl8','Guess the 2000s Song (2020)','The Quiz Channel',50,['2000s'],'en'],
 ['thHkCd-UIWE','Guess the 2000s Songs (2024)','The Quiz Channel',50,['2000s'],'en'],
 ['hvpZlpsU564','2010–2020 Music Quiz','The Quiz Channel',100,['2010s'],'en'],
 ['dnB8XLDpOmE','50 Most Popular Songs Ever','The Quiz Channel',50,['mixed'],'en'],
 ['hhb7FIFInvE','Guess the Rock Song','Guess the Rock Song!',50,['rock'],'en'],
 ['7aMGeW1yyps','Guess the Song by the Riff','The Quiz Channel',50,['rock'],'en'],
 ['fTlAVkHwiUs','Guess the Movie by the Soundtrack','The Quiz Show',30,['cinema'],'en'],
 ['f4aFaAC_7cE','Can You Guess the Disney Movie by the Song?','The Quiz Channel',30,['cartoons'],'en'],
 ['JM9Ky3mVi20','Вгадай українську пісню','',null,['ukrainian'],'uk']
].map(([id,title,author,count,tags,language])=>({id,title,author,count,tags,language,custom:false}));
export function youtubeId(input){
 try{
  const u=new URL(String(input).trim());if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
  let id;
  if(u.hostname==='youtu.be')id=u.pathname.slice(1);
  else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)&&u.pathname==='/watch')id=u.searchParams.get('v');
  else return null;
  return /^[\w-]{11}$/.test(id??'')?id:null;
 }catch{return null}
}
export const youtubeUrl=id=>/^[\w-]{11}$/.test(id)?'https://www.youtube.com/watch?v='+id:'';
export function filterVideos(items,{category='all',language='all',favoritesOnly=false,favorites=[],query=''}={}){
 const q=query.trim().toLocaleLowerCase();
 return items.filter(v=>(category==='all'||v.tags.includes(category))&&(language==='all'||v.language===language)&&(!favoritesOnly||favorites.includes(v.id))&&(!q||[v.title,v.author].join(' ').toLocaleLowerCase().includes(q)));
}
export function createVideoMatch(video,names,goal=0){
 if(!youtubeUrl(video?.id)||!Array.isArray(names)||names.length<1||names.length>6)throw Error('Invalid settings');
 return {video:{...video},teams:names.map(name=>({name:String(name).trim().slice(0,40),score:0})),goal:Number.isInteger(goal)&&goal>=1&&goal<=999?goal:0,done:false,endedAt:null};
}
export function scoreVideoMatch(match,index,delta){
 if(!match||match.done||!match.teams[index]||![1,-1].includes(delta))return match;
 return {...match,teams:match.teams.map((team,i)=>i===index?{...team,score:Math.max(0,Math.min(999,team.score+delta))}:team)};
}
export function finishVideoMatch(match,now=Date.now()){return !match||match.done?match:{...match,done:true,endedAt:now}}
export const reachedGoal=match=>!!match?.goal&&match.teams.some(t=>t.score>=match.goal);
export const winners=match=>match?.teams.filter(t=>t.score===Math.max(...match.teams.map(t=>t.score)))??[];
