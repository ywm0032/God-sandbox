import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,SIZE} from '../src/world.js';
import {prepare,powers,applyPower,snapshot,restore} from '../src/powers.js';
import {initLife,spawn,tickLife} from '../src/life.js';
import {initHumans,human,tickHumans} from '../src/humans.js';
import {initClimate,tickClimate} from '../src/climate.js';
import {initCivilisation,tickCivilisation} from '../src/civilisation.js';
import {initDivine,divine,divinePowers} from '../src/divine.js';
import {encode,decode} from '../src/storage.js';
const make=()=>initDivine(initCivilisation(initClimate(initHumans(initLife(prepare(generate(12345)))))));
test('deterministic terrain and brush undo',()=>{const w=make();assert.deepEqual(w.grid,generate(12345).grid);const s=snapshot(w);applyPower(w,powers.find(p=>p.tile===3),80,80,2);assert.equal(w.grid[80*SIZE+80],3);restore(w,s);assert.deepEqual(w.grid,s[0])});
test('simulation and save roundtrip',()=>{const w=make();w.grid.fill(3);w.trees.fill(1);w.moisture.fill(150);assert.ok(spawn(w,0,80,80));assert.ok(human(w,82,82));for(let i=0;i<300;i++){tickLife(w,.1);tickHumans(w,.1);tickClimate(w,.1);tickCivilisation(w,.1)}const a=decode(encode(w));assert.deepEqual(a.grid,w.grid);assert.deepEqual(a.humans,w.humans);assert.equal(a.villages.length,1);assert.ok(a.villages[0].kingdom)});
test('invalid imports rejected',()=>assert.throws(()=>decode('{}')));

test('old age removes human and records history',()=>{const w=make();w.grid.fill(3);const h=human(w,80,80);h.age=h.lifespan;tickHumans(w,.1);assert.equal(w.humans.length,0);assert.ok(w.history.some(e=>e.message.includes('old age')))});
test('child does not gather resources',()=>{const w=make();w.grid.fill(3);const h=human(w,80,80);h.age=5;tickHumans(w,.1);assert.equal(h.task,'Child')});

import {route} from '../src/pathfinding.js';
test('navigation avoids water',()=>{const w=make();w.grid.fill(3);w.grid[80*SIZE+81]=0;const p=route(w,80,80,82,80);assert.ok(p.length>=4);assert.ok(p.every(a=>w.grid[Math.floor(a.y)*SIZE+Math.floor(a.x)]===3))});
