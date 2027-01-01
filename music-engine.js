import {shuffle} from './cinema-engine.js';
export function parseTrackName(filename){
 let clean=String(filename).replace(/\.[a-z0-9]{2,5}$/i,'').replace(/^\d{1,3}\s*[-_.]\s*/,'').trim();
 const parts=clean.split(/\s+[-–—]\s+/);
 return parts.length>1?{artist:parts.shift().trim(),title:parts.join(' - ').trim()||clean}:{artist:'',title:clean};
}
const normalize=s=>String(s??'').trim().normalize('NFC').toLocaleLowerCase();
export function musicPool(tracks,type='title',rng=Math.random){
 const seen=new Set(),pool=[];
 for(const track of shuffle(tracks,rng)){
  const label=String(type==='artist'?track.artist:track.title).trim(),key=normalize(label);
  if(!key||seen.has(key))continue;seen.add(key);pool.push({...track,label});
 }
 return pool;
}
export function makeMusicQuestions(tracks,{count=Infinity,type='title',mode='choice',rng=Math.random}={}){
 const pool=musicPool(tracks,type,rng);
 if(pool.length<(mode==='choice'?4:1))throw new Error('musicNotEnough');
 return pool.slice(0,count).map(track=>({...track,options:mode==='open'?[]:shuffle([track,...shuffle(pool.filter(x=>x.id!==track.id),rng).slice(0,3)],rng).map(({id,label})=>({id,title:label}))}));
}
export function clipWindow(duration,length,position='random',rng=Math.random){
 if(!Number.isFinite(duration)||duration<=0)throw new Error('musicAudioError');
 const size=Math.min(duration,length),available=Math.max(0,duration-size);
 const start=position==='start'?0:available*(0.15+Math.max(0,Math.min(1,rng()))*0.7);
 return {start,end:start+size,length:size};
}
