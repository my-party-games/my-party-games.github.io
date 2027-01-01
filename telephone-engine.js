export const MIN_PLAYERS=3,MAX_PLAYERS=12,MAX_TEXT=160,MAX_POINTS=5000,MAX_HISTORY=8;
export function createTelephone(names,id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)){
 if(!Array.isArray(names)||names.length<MIN_PLAYERS||names.length>MAX_PLAYERS||names.some(n=>typeof n!=='string'||!n.trim()))throw new Error('Invalid participants');
 return {id,names:names.map(n=>n.trim().slice(0,40)),entries:[],phase:'handoff',draftText:'',draftDrawing:[],endedAt:null};
}
export function telephoneTurn(s){
 if(!s||s.entries.length>=s.names.length)return null;
 const index=s.entries.length;
 return {index,player:s.names[index],kind:index%2===0?'text':'drawing',prompt:index?s.entries[index-1]:null};
}
export function openTurn(s){return telephoneTurn(s)&&s.phase==='handoff'?{...s,phase:'active'}:s}
export function hideTurn(s){return s&&s.phase==='active'?{...s,phase:'handoff'}:s}
export function cleanText(text){return typeof text==='string'?text.trim().slice(0,MAX_TEXT):''}
export const pointCount=strokes=>Array.isArray(strokes)?strokes.reduce((n,stroke)=>n+(Array.isArray(stroke)?stroke.length:0),0):0;
export function validDrawing(strokes){
 if(!Array.isArray(strokes)||!strokes.length||strokes.length>MAX_POINTS||pointCount(strokes)>MAX_POINTS)return false;
 return strokes.every(stroke=>Array.isArray(stroke)&&stroke.length>0&&stroke.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isInteger(v)&&v>=0&&v<=1000)));
}
export function inputPoint(x,y,width,height){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0||!Number.isFinite(x)||!Number.isFinite(y))return null;
 return [Math.round(Math.max(0,Math.min(1,x/width))*1000),Math.round(Math.max(0,Math.min(1,y/height))*1000)];
}
export function commitTurn(s,value,now=Date.now()){
 const turn=telephoneTurn(s);
 if(!turn||s.phase!=='active')return s;
 const content=turn.kind==='text'?cleanText(value):value;
 if(turn.kind==='text'?!content:!validDrawing(content))return s;
 const entry={kind:turn.kind,player:turn.player,content:turn.kind==='text'?content:content.map(stroke=>stroke.map(p=>[...p]))};
 const entries=[...s.entries,entry],done=entries.length===s.names.length;
 return {...s,entries,phase:done?'done':'handoff',draftText:'',draftDrawing:[],endedAt:done?now:null};
}
export function archiveTelephone(history,s){
 if(!s||s.phase!=='done'||s.entries.length!==s.names.length)return history;
 return [...history.filter(item=>item.id!==s.id),s].slice(-MAX_HISTORY);
}
export function validSession(s){
 if(!s||typeof s.id!=='string'||!Array.isArray(s.names)||s.names.length<MIN_PLAYERS||s.names.length>MAX_PLAYERS||!s.names.every(n=>typeof n==='string'&&n.trim().length>0&&n.length<=40)||!Array.isArray(s.entries)||s.entries.length>s.names.length)return false;
 if(!['active','handoff','done'].includes(s.phase)||(s.phase==='done')!==(s.entries.length===s.names.length))return false;
 if(s.phase==='done'&&(!Number.isFinite(s.endedAt)||s.endedAt<0))return false;
 if(typeof s.draftText!=='string'||s.draftText.length>MAX_TEXT||!Array.isArray(s.draftDrawing)||(s.draftDrawing.length&&!validDrawing(s.draftDrawing)))return false;
 return s.entries.every((e,i)=>e&&e.player===s.names[i]&&e.kind===(i%2===0?'text':'drawing')&&(e.kind==='text'?typeof e.content==='string'&&e.content.trim().length>0&&e.content.length<=MAX_TEXT:validDrawing(e.content)));
}
