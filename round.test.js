import test from 'node:test';
import assert from 'node:assert/strict';
import {wordDeck} from './words.js';
import {createRound,remaining,isFinished,advance} from './round-engine.js';
import {games} from './game-registry.js';
import {translate,languages} from './i18n.js';
test('each language has unique original words and all game translations',()=>{for(const lang of languages){const d=wordDeck(lang);assert.equal(d.length,5000);assert.equal(new Set(d.map(w=>w.trim().normalize("NFC").toLocaleLowerCase(lang))).size,d.length);for(const g of games)for(const k of [g.title,g.description,g.rules,g.players])assert.notEqual(translate(lang,k),k)}});
test('round scores, skips, stops on exhaustion',()=>{let r=createRound(['one','two'],30,0);assert.equal(remaining(r,1500),29);r=advance(r,true,1500);r=advance(r,false,2500);assert.equal(r.correct,1);assert.equal(r.skipped,1);assert.ok(isFinished(r,2500));assert.equal(advance(r,true,3000),r)});
test('timer stops at deadline',()=>{const r=createRound(['one'],30,0);assert.equal(remaining(r,30000),0);assert.ok(isFinished(r,30000));assert.equal(advance(r,true,30000),r)});
