import test from 'node:test';
import assert from 'node:assert/strict';
import {parseTrackName,clipWindow,musicPool,makeMusicQuestions} from './music-engine.js';
import {translate,languages} from './i18n.js';
const tracks=[{id:1,title:'One',artist:'A'},{id:2,title:'Two',artist:'B'},{id:3,title:'Three',artist:'C'},{id:4,title:'Four',artist:'D'},{id:5,title:'Five',artist:'A'}];
test('local filename parsing, numbered folders and missing artist',()=>{
 assert.deepEqual(parseTrackName('01 - Artist - Song.mp3'),{artist:'Artist',title:'Song'});
 assert.deepEqual(parseTrackName('Artist — Song.flac'),{artist:'Artist',title:'Song'});
 assert.deepEqual(parseTrackName('Song.ogg'),{artist:'',title:'Song'});
});
test('four unique answer labels and correct choice for each song',()=>{
 let qs=makeMusicQuestions(tracks,{count:5});
 assert.equal(qs.length,5);assert.equal(new Set(qs.map(q=>q.id)).size,5);
 for(const q of qs){assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o.title)).size,4);assert.ok(q.options.some(o=>o.id===q.id))}
 const artists=makeMusicQuestions(tracks,{type:'artist'});
 assert.equal(artists.length,4);assert.equal(musicPool(tracks,'artist').length,4);
});
test('open mode accepts one song and never supplies options',()=>{
 assert.throws(()=>makeMusicQuestions(tracks.slice(0,3)),/musicNotEnough/);
 const [q]=makeMusicQuestions(tracks.slice(0,1),{mode:'open'});assert.deepEqual(q.options,[]);assert.equal(q.id,1);
});
test('random clip stays inside track and repeatable read window; beginning and short songs',()=>{
 assert.deepEqual(clipWindow(3,10,'random',()=>.5),{start:0,end:3,length:3});
 assert.deepEqual(clipWindow(100,10,'start'),{start:0,end:10,length:10});
 for(const r of [0,.5,1]){const c=clipWindow(100,10,'random',()=>r);assert.ok(c.start>=0&&c.end<=100);assert.equal(c.length,10)}
 assert.throws(()=>clipWindow(Infinity,10),/musicAudioError/);
});
test('music UI translations exist in all languages',()=>{
 for(const lang of languages)for(const key of ['music','musicDesc','musicRule','musicFiles','musicPrivacy','musicTitle','musicArtist','musicTeamRules','musicClip','musicReplay','musicAudioError'])assert.notEqual(translate(lang,key),key);
});
