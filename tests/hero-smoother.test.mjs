import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('src/hero-scroll.js','utf8'),context);
const {sample,smooth}=context.FieldHeroScroll;
for(const hz of [60,90,120,144]){let x=0;for(let i=0;i<hz;i++)x=smooth(x,1,1000/hz);assert(Math.abs(x-(1-Math.exp(-1000/85)))<.01)}
assert.equal(sample(0).beat,'idle');assert.equal(sample(.15).beat,'ideas');assert.equal(sample(.45).project,1);assert.equal(sample(.61).project,2);assert.equal(sample(.8).beat,'systems');assert.equal(sample(.97).beat,'handoff');
for(let i=0;i<=100;i++){const s=sample(i/100);assert(s.weights.every(n=>n>=0&&n<=1));assert(Math.abs(s.weights.reduce((a,b)=>a+b,0)-1)<1e-9)}
console.log('Hero timeline and dt-based smoothing unit checks passed');
