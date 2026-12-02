import {test} from 'node:test';
import assert from 'node:assert/strict';
import {memories,glyphs,has,kept,stage,remaining,formatTime,normalize} from '../src/presentation.js';
test('six distinct memory types and four glyphs',()=>{assert.equal(memories.length,6);assert.equal(new Set(memories.map(m=>m.name)).size,6);assert.equal(glyphs.length,4);});
test('mask decodes the correct archive traits',()=>{assert.equal(has(0b100101,0),true);assert.equal(has(0b100101,1),false);assert.equal(kept(0b100101).length,3);});
test('evolution depends on permanent memories',()=>{assert.equal(stage(0),'Eco');assert.equal(stage(1),'Chispa');assert.equal(stage(3),'Compañero');assert.equal(stage(7),'Guardián');});
test('deadline is clamped and works with ledger u64 bigint',()=>{assert.equal(remaining(120n,100),20);assert.equal(remaining(120n,121),0);});
test('countdown formatting',()=>{assert.equal(formatTime(900),'15:00');assert.equal(formatTime(65),'1:05');assert.equal(formatTime(-1),'0:00');});
test('normalize absent option values without inventing a pet',()=>{assert.deepEqual(normalize({now:10n}),{pet:null,memories:[],challenge:null,now:10});});
