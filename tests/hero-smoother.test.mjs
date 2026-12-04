import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('src/hero-scroll.js','utf8'),context);
const {sample,smooth}=context.FieldHeroScroll;
for(const hz of [60,90,120,144]){let x=0;for(let i=0;i<hz;i++)x=smooth(x,1,1000/hz);assert(Math.abs(x-(1-Math.exp(-1000/85)))<.01)}
assert.equal(sample(0).beat,'idle');assert.equal(sample(.15).beat,'ideas');assert.equal(sample(.45).project,1);assert.equal(sample(.61).project,2);assert.equal(sample(.8).beat,'systems');assert.equal(sample(.97).beat,'handoff');
for(let i=0;i<=100;i++){const s=sample(i/100);assert(s.weights.every(n=>n>=0&&n<=1));assert(Math.abs(s.weights.reduce((a,b)=>a+b,0)-1)<1e-9)}
console.log('Hero timeline and dt-based smoothing unit checks passed');

const {camera,lensMap}=context.FieldHeroScroll;
const poses=Array.from({length:101},(_,i)=>camera(i/100,0));
assert(Math.max(...poses.map(x=>x.zoom))>=1.37,'insufficient push-in');
assert(Math.min(...poses.map(x=>x.zoom))<=.73,'insufficient camera pullback');
assert(Math.max(...poses.map(x=>x.cardScale))>=1.85,'insufficient project enlargement');
assert.equal(camera(0,1).lens,0);assert.equal(camera(1,-1).lens,0);
assert(camera(.29,1).lens>camera(.29,0).lens,'velocity must drive optics');
assert(camera(.29,1).lens<=.38);
assert.equal(camera(0,0).zoom,1);assert.equal(camera(1,0).zoom,1);
const size=97,map=lensMap(size),at=(x,y,c)=>map[(y*size+x)*4+c];
for(const [x,y] of [[0,0],[96,48],[48,96],[48,48]]){assert(Math.abs(at(x,y,0)-128)<=1);assert(Math.abs(at(x,y,1)-128)<=1)}
assert(at(24,48,0)>128&&at(72,48,0)<128,'inverse radial displacement sign');
assert(at(48,24,1)>128&&at(48,72,1)<128,'vertical displacement sign');
console.log('Optical camera range, velocity response, neutral endpoints and inverse radial field passed');
