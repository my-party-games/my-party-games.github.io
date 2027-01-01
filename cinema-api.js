const API='https://api.themoviedb.org/3';
const locale={ru:'ru-RU',uk:'uk-UA',de:'de-DE',en:'en-US'};
export const filmGenres=[28,12,35,80,99,18,10751,14,36,27,10402,9648,10749,878,10770,53,10752,37];
export const cinemaCategories=['mixed','popular','hits','rating'];
const pad=n=>String(n).padStart(2,'0');
const dateString=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const validYear=v=>/^\d{4}$/.test(String(v))&&Number(v)>=1800&&Number(v)<=2100;
const sorted=(a,b)=>a.localeCompare(b);
const shuffled=(items,rng)=>{const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy};
export function buildCinemaParams({lang,media='any',genre='any',period='any',yearFrom,yearTo,release='released',category='mixed',now=new Date()}={}){
 if(!['any','film','animation'].includes(media)||!['released','upcoming','all'].includes(release)||!cinemaCategories.includes(category))throw new Error('filterConflict');
 const params={language:locale[lang]??'en-US',sort_by:category==='hits'?'vote_count.desc':category==='rating'?'vote_average.desc':'popularity.desc',include_adult:'false'};
 // Upcoming movies often have no votes yet. Do not silently eliminate them.
 if(release==='released')params['vote_count.gte']=category==='rating'?'100':category==='hits'?'100':'20';
 const ids=[];
 if(media==='animation')ids.push(16);
 if(media==='film')params.without_genres=16;
 if(genre!=='any'){
  const id=Number(genre);
  if(!filmGenres.includes(id))throw new Error('filterConflict');
  ids.push(id);
 }
 if(ids.length)params.with_genres=ids.join(',');
 let lower='',upper='';
 if(period==='year'){
  if(!validYear(yearFrom))throw new Error('filterConflict');
  lower=yearFrom+'-01-01';upper=yearFrom+'-12-31';
 }else if(period==='range'){
  if(!validYear(yearFrom)||!validYear(yearTo)||Number(yearFrom)>Number(yearTo))throw new Error('filterConflict');
  lower=yearFrom+'-01-01';upper=yearTo+'-12-31';
 }else if(/^\d{4}$/.test(period)){
  if(!validYear(period)||Number(period)%10!==0||Number(period)>2090)throw new Error('filterConflict');
  lower=period+'-01-01';upper=(Number(period)+9)+'-12-31';
 }else if(period!=='any')throw new Error('filterConflict');
 const today=dateString(now),tomorrow=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
 if(release==='released')upper=[upper,today].filter(Boolean).sort(sorted)[0];
 if(release==='upcoming')lower=[lower,dateString(tomorrow)].filter(Boolean).sort(sorted).at(-1);
 if(lower&&upper&&lower>upper)throw new Error('filterConflict');
 if(lower)params['primary_release_date.gte']=lower;
 if(upper)params['primary_release_date.lte']=upper;
 return params;
}
export async function fetchFilmPool({credential,lang,media='any',genre='any',period='any',yearFrom,yearTo,release='released',category='mixed',count,signal,fetcher=fetch,now=new Date(),rng=Math.random,excludeIds=[],allowPartial=false,maxPages=4}){
 const params=buildCinemaParams({lang,media,genre,period,yearFrom,yearTo,release,category,now});
 const key=credential.trim();
 const request=async(path,params={})=>{
  const url=new URL(API+path);for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
  const headers={Accept:'application/json'};
  if(/^[a-f0-9]{32}$/i.test(key))url.searchParams.set('api_key',key);
  else headers.Authorization='Bearer '+key;
  const response=await fetcher(url,{headers,signal,cache:'no-store'});
  if(!response.ok){const error=new Error(response.status===401||response.status===403?'authError':response.status===429?'rateError':'apiError');error.status=response.status;throw error}
  return response.json();
 };
 const candidates=[],titles=new Set(),ids=new Set(excludeIds);
 const lower=params['primary_release_date.gte'],upper=params['primary_release_date.lte'];
 for(let page=1;page<=Math.min(20,maxPages);page++){
  const data=await request('/discover/movie',{...params,page});
  for(const item of data.results??[]){
   const title=item.title?.trim(),date=item.release_date;
   if(!title||!item.id||titles.has(title.toLocaleLowerCase())||ids.has(item.id)||!item.backdrop_path)continue;
   // Defensively verify the filter locally as well as sending it to TMDB.
   if((lower||upper)&&!/^\d{4}-\d{2}-\d{2}$/.test(date??''))continue;
   if((lower&&date<lower)||(upper&&date>upper))continue;
   if(Array.isArray(item.genre_ids)){
    if(media==='animation'&&!item.genre_ids.includes(16))continue;
    if(media==='film'&&item.genre_ids.includes(16))continue;
    if(genre!=='any'&&!item.genre_ids.includes(Number(genre)))continue;
   }
   titles.add(title.toLocaleLowerCase());ids.add(item.id);candidates.push(item);
  }
  if(page>=data.total_pages||candidates.length>=Math.max(count*3,40))break;
 }
 // Mixed mode draws from the entire candidate pool; category modes prioritize the requested sort order.
 const ordered=category==='mixed'?shuffled(candidates,rng):candidates;
 const pool=[];
 for(let i=0;i<ordered.length&&pool.length<Math.max(count+8,20);i+=5){
  const batch=await Promise.all(ordered.slice(i,i+5).map(async item=>{
   const images=await request('/movie/'+item.id+'/images',{include_image_language:'null'});
   const suitable=(images.backdrops??[]).filter(im=>im.iso_639_1==null&&im.width>=500&&/^\/[\w.-]+$/.test(im.file_path));
   if(!suitable.length)return null;
   const top=suitable.slice(0,Math.min(4,suitable.length));const image=top[Math.floor(rng()*top.length)];
   return {id:item.id,title:item.title,year:item.release_date?.slice(0,4)||'',image:'https://image.tmdb.org/t/p/w780'+image.file_path,source:'https://www.themoviedb.org/movie/'+item.id,author:'TMDB'};
  }));
  pool.push(...batch.filter(Boolean));
 }
 if(pool.length<(allowPartial?4:Math.max(4,count)))throw new Error('notEnough');
 return pool;
}
