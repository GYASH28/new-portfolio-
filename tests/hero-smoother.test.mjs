import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('src/hero-scroll.js','utf8'),context);
const {sample,smooth}=context.FieldHeroScroll;
for(const hz of [60,90,120,144]){let x=0;for(let i=0;i<hz;i++)x=smooth(x,1,1000/hz);assert(Math.abs(x-(1-Math.exp(-1000/85)))<.01)}
assert.equal(sample(0).beat,'idle');assert.equal(sample(.15).beat,'ideas');assert.equal(sample(.45).project,1);assert.equal(sample(.61).project,2);assert.equal(sample(.8).beat,'systems');assert.equal(sample(.97).beat,'handoff');
for(let i=0;i<=100;i++){const s=sample(i/100);assert(s.weights.every(n=>n>=0&&n<=1));assert(Math.abs(s.weights.reduce((a,b)=>a+b,0)-1)<1e-9)}
console.log('Hero timeline and dt-based smoothing unit checks passed');

const {cinema}=context.FieldHeroScroll;
const shots=Array.from({length:101},(_,i)=>cinema(i/100));
assert.equal(cinema(0).proof,0);
assert(cinema(.38).proof>.98,'project proof arrives before first change completes');
assert.equal(cinema(.6).proof,1);
assert(cinema(1).proof>.8,'no backward reset before natural sticky release');
assert(cinema(.86).resolve>.99);
assert.equal(cinema(1).release,1);
for(let i=1;i<shots.length;i++){
 assert(shots[i].orbit>=shots[i-1].orbit,'orbit reversed during forward scroll');
 assert(Math.abs(shots[i].proof-shots[i-1].proof)<.09,'abrupt proof position change');
 assert(Math.abs(shots[i].portrait-shots[i-1].portrait)<.09,'abrupt portrait movement');
 const f=sample(i/100);
 assert(f.cuts.every(x=>x>=0&&x<=1));
 assert(f.cuts[0]>=f.cuts[1]);
}
assert.equal(sample(.20).project,0);
assert.equal(sample(.44).project,1);
assert.equal(sample(.62).project,2);
assert.deepEqual(cinema(.44),cinema(.44),'pure reversible poses');
console.log('Cinema blocking, project cuts, continuous positions, and non-resetting exit passed');

const process=context.FieldHeroScroll.process;
assert.equal(process(0).open,0);
assert.equal(process(.3).open,1);
assert.equal(process(1).line,1);
assert.equal(process(1).finish,1);
let prior=process(0);
for(let i=1;i<=200;i++){
 const f=process(i/200);
 assert(Object.values(f).every(x=>Number.isFinite(x)&&x>=0&&x<=1));
 assert(f[1]>=f[2]&&f[2]>=f[3]&&f[3]>=f[4],'process stages out of order');
 assert(f.line>=prior.line-1e-12,'process path reversed');
 assert(f.open>=prior.open,'portrait opening reversed');
 prior=f;
}
assert.equal(process(.45)[1],1);assert.equal(process(.45)[2],1);assert.equal(process(.45)[4],0);
assert.deepEqual(process(.45),process(.45),'reversible deterministic timeline');
console.log('Process reveals, coordinated line, portrait opening, and reversible endpoints passed');
