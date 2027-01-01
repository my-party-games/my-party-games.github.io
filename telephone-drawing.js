import {inputPoint,pointCount,MAX_POINTS} from './telephone-engine.js';
// A single monochrome pen; the normalized vector coordinates survive resizing and export.
export function paintSketch(ctx,strokes,width,height,x=0,y=0){
 ctx.save();ctx.translate(x,y);ctx.fillStyle='#fff';ctx.fillRect(0,0,width,height);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#171923';ctx.fillStyle='#171923';ctx.lineWidth=Math.max(2,width*.006);
 for(const stroke of strokes){if(!stroke.length)continue;const [px,py]=stroke[0];ctx.beginPath();ctx.moveTo(px/1000*width,py/1000*height);
 if(stroke.length===1){ctx.arc(px/1000*width,py/1000*height,ctx.lineWidth/2,0,Math.PI*2);ctx.fill()}
 else{for(const [sx,sy] of stroke.slice(1))ctx.lineTo(sx/1000*width,sy/1000*height);ctx.stroke()}}
 ctx.restore();
}
export function attachSketch(canvas,strokes,onChange,onSave){
 let pointer=null,count=pointCount(strokes),active=null;const ctx=canvas.getContext('2d');
 function draw(){paintSketch(ctx,strokes,canvas.width,canvas.height)}
 function point(e){const r=canvas.getBoundingClientRect();return inputPoint(e.clientX-r.left,e.clientY-r.top,r.width,r.height)}
 function append(e){
  if(count>=MAX_POINTS||!active)return;
  const p=point(e);if(!p)return;const last=active.at(-1);if(last&&last[0]===p[0]&&last[1]===p[1])return;
  active.push(p);count++;
 }
 function end(e){if(pointer===null||e.pointerId!==pointer)return;const saved=pointer;pointer=null;active=null;try{if(canvas.hasPointerCapture(saved))canvas.releasePointerCapture(saved)}catch{}onSave?.();onChange?.(strokes.length>0,count>=MAX_POINTS)}
 canvas.onpointerdown=e=>{
  if(pointer!==null||count>=MAX_POINTS||(e.pointerType==='mouse'&&e.button!==0))return;
  e.preventDefault();const p=point(e);if(!p)return;pointer=e.pointerId;active=[p];strokes.push(active);count++;try{canvas.setPointerCapture(pointer)}catch{}draw();onChange?.(true,count>=MAX_POINTS);
 };
 canvas.onpointermove=e=>{if(pointer!==e.pointerId)return;e.preventDefault();const events=e.getCoalescedEvents?.()??[];for(const sample of events.length?events:[e])append(sample);draw();onChange?.(strokes.length>0,count>=MAX_POINTS)};
 canvas.onpointerup=e=>{if(pointer===e.pointerId){append(e);draw();end(e)}};
 canvas.onpointercancel=end;canvas.onlostpointercapture=end;
 draw();onChange?.(strokes.length>0,count>=MAX_POINTS);
 return {undo(){if(pointer!==null)return;const removed=strokes.pop();count-=removed?.length??0;draw();onChange?.(strokes.length>0,count>=MAX_POINTS);onSave?.()},clear(){if(pointer!==null)return;strokes.length=0;count=0;draw();onChange?.(false,false);onSave?.()}};
}
function lines(ctx,text,width){
 const out=[];let line='';for(const word of String(text).split(/\s+/)){let part=word;
 if(line&&ctx.measureText(line+' '+part).width>width){out.push(line);line=''}
 if(ctx.measureText(part).width>width){for(const char of part){if(line&&ctx.measureText(line+char).width>width){out.push(line);line=''}line+=char}}
 else line+=(line?' ':'')+part;
 }if(line)out.push(line);return out.length?out:[''];
}
export function storyCanvas(story,labels){
 const canvas=document.createElement('canvas'),width=860,pad=40,inner=width-2*pad;const pre=canvas.getContext('2d');
 pre.font='26px system-ui, sans-serif';
 const rows=story.entries.map((entry,i)=>{const head=lines(pre,(i+1)+'. '+entry.player+' · '+labels[entry.kind],inner-44);const body=entry.kind==='text'?lines(pre,entry.content,inner-44):[];const height=22+head.length*36+14+(entry.kind==='text'?body.length*36:inner-44)+24;return {entry,head,body,height}});
 canvas.width=width;canvas.height=130+rows.reduce((n,r)=>n+r.height+16,0)+40;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#141622';ctx.fillRect(0,0,width,canvas.height);ctx.fillStyle='#d8f676';ctx.font='bold 34px system-ui, sans-serif';ctx.fillText('PartyGames',pad,55);ctx.fillStyle='#faf7ee';ctx.font='bold 26px system-ui, sans-serif';ctx.fillText(labels.title,pad,95,inner);
 let y=130;
 for(const {entry,head,body,height} of rows){ctx.fillStyle='#202234';ctx.fillRect(pad,y,inner,height);ctx.fillStyle='#d8f676';ctx.font='26px system-ui, sans-serif';let pos=y+40;for(const ln of head){ctx.fillText(ln,pad+22,pos,inner-44);pos+=36}pos+=3;
  if(entry.kind==='text'){ctx.fillStyle='#faf7ee';for(const ln of body){ctx.fillText(ln,pad+22,pos,inner-44);pos+=36}}
  else paintSketch(ctx,entry.content,inner-44,inner-44,pad+22,pos-20);
  y+=height+16;
 }
 return canvas;
}
