const API='https://api.themoviedb.org/3';
const locale={ru:'ru-RU',uk:'uk-UA',de:'de-DE',en:'en-US'};
export async function fetchFilmPool({credential,lang,genre,decade,count,signal,fetcher=fetch}){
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
 const params={language:locale[lang]??'en-US',sort_by:'popularity.desc',include_adult:'false','vote_count.gte':'100'};
 if(genre==='animation')params.with_genres=16;
 if(genre==='film')params.without_genres=16;
 if(decade!=='any'){params['primary_release_date.gte']=decade+'-01-01';params['primary_release_date.lte']=(Number(decade)+9)+'-12-31'}
 const candidates=[],titles=new Set(),ids=new Set();
 for(let page=1;page<=4;page++){
  const data=await request('/discover/movie',{...params,page});
  for(const item of data.results??[]){
   const title=item.title?.trim();if(!title||!item.id||titles.has(title.toLocaleLowerCase())||ids.has(item.id)||!item.backdrop_path)continue;
   titles.add(title.toLocaleLowerCase());ids.add(item.id);candidates.push(item);
  }
  if(page>=data.total_pages||candidates.length>=Math.max(count*3,40))break;
 }
 // Only use backdrops with no specified language; never fall back to posters.
 const pool=[];
 for(let i=0;i<candidates.length&&pool.length<Math.max(count+8,20);i+=5){
  const batch=await Promise.all(candidates.slice(i,i+5).map(async item=>{
   const images=await request('/movie/'+item.id+'/images',{include_image_language:'null'});
   const suitable=(images.backdrops??[]).filter(im=>im.iso_639_1==null&&im.width>=500&&/^\/[\w.-]+$/.test(im.file_path));
   if(!suitable.length)return null;
   const top=suitable.slice(0,Math.min(4,suitable.length));const image=top[Math.floor(Math.random()*top.length)];
   return {id:item.id,title:item.title,year:item.release_date?.slice(0,4)||'',image:'https://image.tmdb.org/t/p/w780'+image.file_path,source:'https://www.themoviedb.org/movie/'+item.id,author:'TMDB'};
  }));
  pool.push(...batch.filter(Boolean));
 }
 if(pool.length<Math.max(4,count))throw new Error('notEnough');
 return pool;
}
