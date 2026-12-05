import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});
vm.runInContext(fs.readFileSync('src/animorio-motion.js','utf8'),context);
const m=context.FieldAnimorioModel;
for(const w of [390,1440])for(let i=0;i<9;i++)for(const first of [false,true]){
 const h=840,at=p=>m.shot(p,w,h,i,.72,first),a=at(0),b=at(.18),c=at(.58),d=at(.86);
 assert.equal(a.visible,false);assert.equal(b.visible,true);assert.equal(b.stage,'travel');assert.equal(c.stage,'expand');assert.equal(d.visible,false);
 assert.equal(b.r,a.seed);assert.ok(c.r>b.r);assert.ok(d.r>=d.cover-1e-6);
 for(const [x,y] of [[0,0],[w,0],[0,h],[w,h]])assert.ok(Math.hypot(d.x-x,d.y-y)<=d.r);
 let last=0;for(let k=0;k<=100;k++){const q=at(k/100);assert.ok([q.x,q.y,q.r].every(Number.isFinite));assert.ok(q.r>=last-1e-6);last=q.r;assert.ok(q.x>=0&&q.x<=w);}
 assert.equal(JSON.stringify(at(.58)),JSON.stringify(at(.58)));
}
console.log('Geometric dot: travel, coverage and reversibility passed');
