import test from 'node:test';
import assert from 'node:assert/strict';
import {MAX_TEXT,MAX_POINTS,MAX_HISTORY,createTelephone,telephoneTurn,openTurn,hideTurn,commitTurn,archiveTelephone,validSession,inputPoint,validDrawing,pointCount} from './telephone-engine.js';
import {attachSketch,paintSketch,storyCanvas} from './telephone-drawing.js';
const sketch=[[[100,200],[500,700]],[[800,100]]];
test('alternates sentence and drawing with a hidden handoff and only predecessor exposed',()=>{
 let s=createTelephone(['Аня','Богдан','Вика','Галя','Дима'],'one');
 assert.equal(s.phase,'handoff');assert.equal(telephoneTurn(s).prompt,null);
 assert.equal(commitTurn(s,'hidden'),s);
 s=commitTurn(openTurn(s),'Кошка на Луне');
 assert.equal(s.phase,'handoff');assert.equal(telephoneTurn(s).kind,'drawing');assert.equal(telephoneTurn(s).prompt.content,'Кошка на Луне');
 s=commitTurn(openTurn(s),sketch);assert.equal(telephoneTurn(s).kind,'text');assert.deepEqual(telephoneTurn(s).prompt.content,sketch);
 s=commitTurn(openTurn(s),'Кот в космосе');assert.equal(telephoneTurn(s).prompt.content,'Кот в космосе');
 s=commitTurn(openTurn(s),sketch);s=commitTurn(openTurn(s),'Кот летит',123);
 assert.equal(s.phase,'done');assert.equal(s.endedAt,123);assert.equal(s.entries.length,5);assert.equal(telephoneTurn(s),null);assert.ok(validSession(s));
});
test('even player count ends on drawing; previous entry is copied immutably',()=>{
 let s=createTelephone(['A','B','C','D'],'two');s=commitTurn(openTurn(s),'test');let d=structuredClone(sketch);s=commitTurn(openTurn(s),d);d[0][0][0]=999;assert.equal(s.entries[1].content[0][0][0],100);
 s=commitTurn(openTurn(s),'different');s=commitTurn(openTurn(s),sketch);assert.equal(s.phase,'done');assert.equal(s.entries.at(-1).kind,'drawing');
});
test('empty answer, malformed points, out-of-bounds, too many points rejected',()=>{
 let s=openTurn(createTelephone(['A','B','C']));assert.equal(commitTurn(s,'   '),s);s=commitTurn(s,'A'.repeat(MAX_TEXT+30));assert.equal(s.entries[0].content.length,MAX_TEXT);s=openTurn(s);
 for(const d of [[],[[]],[[[1001,0]]],[[[0,-1]]],[[[1.5,0]]],[[[NaN,0]]],[[[1,2,3]]],[[...Array.from({length:MAX_POINTS+1},()=>[1,1])]]])assert.equal(commitTurn(s,d),s);
 assert.ok(validDrawing(sketch));assert.equal(pointCount(sketch),3);
});
test('coordinate mapping clamps and works at mobile and desktop canvas sizes',()=>{assert.deepEqual(inputPoint(160,100,320,200),[500,500]);assert.deepEqual(inputPoint(400,250,800,500),[500,500]);assert.deepEqual(inputPoint(-10,999,320,200),[0,1000]);assert.equal(inputPoint(1,1,0,200),null)});
test('save and resume hides current prompt, preserves draft and validates snapshots',()=>{let s=openTurn(createTelephone(['A','B','C']));s.draftText='draft';s=hideTurn(s);assert.equal(s.phase,'handoff');assert.equal(s.draftText,'draft');assert.ok(validSession(JSON.parse(JSON.stringify(s))));assert.equal(validSession({...s,phase:'done'}),false);assert.equal(validSession({...s,draftDrawing:[[[9999,0]]]}),false);assert.equal(validSession({...s,names:['A']}),false)});
test('archive stores unique completed stories only and retains latest eight',()=>{let past=[];for(let i=0;i<MAX_HISTORY+3;i++){let s=createTelephone(['A','B','C'],String(i));assert.equal(archiveTelephone(past,s),past);s=commitTurn(openTurn(s),'One');s=commitTurn(openTurn(s),sketch);s=commitTurn(openTurn(s),'Two',i);past=archiveTelephone(past,s);past=archiveTelephone(past,s)}assert.equal(past.length,MAX_HISTORY);assert.equal(past[0].id,'3')});
function fakeCtx(){const calls=[];return new Proxy({calls,measureText(s){return {width:s.length*14}}},{get(target,key){if(key in target)return target[key];return (...args)=>calls.push([key,...args])}})}
test('single touch, mouse and pen draw; second pointer ignored, undo and clear work',()=>{
 const ctx=fakeCtx(),strokes=[];let changes=0,saves=0;const canvas={width:800,height:500,getContext:()=>ctx,getBoundingClientRect:()=>({left:10,top:20,width:320,height:200}),setPointerCapture(){},hasPointerCapture(){return false}};
 const tools=attachSketch(canvas,strokes,()=>changes++,()=>saves++),e=(pointerId,x,y,pointerType='touch')=>({pointerId,clientX:x,clientY:y,pointerType,button:0,preventDefault(){}});
 canvas.onpointerdown(e(1,10,20));canvas.onpointerdown(e(2,30,30));canvas.onpointermove(e(2,90,90));canvas.onpointermove(e(1,170,120));canvas.onpointerup(e(1,330,220));
 assert.deepEqual(strokes,[[[0,0],[500,500],[1000,1000]]]);assert.equal(saves,1);
 canvas.onpointerdown(e(3,170,120,'pen'));canvas.onpointerup(e(3,170,120,'pen'));assert.equal(strokes.length,2);assert.ok(ctx.calls.some(c=>c[0]==='arc'));tools.undo();assert.equal(strokes.length,1);tools.clear();assert.deepEqual(strokes,[]);assert.ok(changes>3);assert.equal(saves,4);
});
test('drawing point budget stops extra points and undo restores capacity',()=>{
 const ctx=fakeCtx(),strokes=[Array.from({length:MAX_POINTS},()=>[1,1])];const canvas={width:800,height:500,getContext:()=>ctx,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),setPointerCapture(){},hasPointerCapture(){return false}};
 let full;const tools=attachSketch(canvas,strokes,(_,f)=>full=f,()=>{});assert.equal(full,true);const e={pointerId:1,clientX:40,clientY:50,pointerType:'touch',preventDefault(){}};canvas.onpointerdown(e);assert.equal(pointCount(strokes),MAX_POINTS);tools.undo();assert.equal(full,false);canvas.onpointerdown(e);canvas.onpointerup(e);assert.equal(pointCount(strokes),1);
});
test('paintSketch fills a white sheet and renders lines and dots',()=>{const ctx=fakeCtx();paintSketch(ctx,sketch,800,500);assert.ok(ctx.calls.some(c=>c[0]==='fillRect'&&c[3]===800));assert.ok(ctx.calls.some(c=>c[0]==='lineTo'));assert.ok(ctx.calls.some(c=>c[0]==='arc'))});
test('story PNG layout supports long text and drawing in a tall canvas',()=>{const ctx=fakeCtx();const prev=globalThis.document;globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};try{let s=createTelephone(['A','B','C']);s=commitTurn(openTurn(s),'Long '.repeat(30));s=commitTurn(openTurn(s),sketch);s=commitTurn(openTurn(s),'xyz'.repeat(50));const canvas=storyCanvas(s,{title:'Drawing Telephone',text:'Sentence',drawing:'Drawing'});assert.equal(canvas.width,860);assert.ok(canvas.height>800);assert.ok(ctx.calls.some(c=>c[0]==='fillText'&&c[1]==='PartyGames'));assert.ok(ctx.calls.some(c=>c[0]==='lineTo'))}finally{globalThis.document=prev}});
