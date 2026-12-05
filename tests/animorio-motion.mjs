import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});
vm.runInContext(fs.readFileSync('src/animorio-motion.js','utf8'),context);
const m=context.FieldAnimorioModel;
for(const w of [390,1440])for(let i=0;i<9;i++){
 const h=840,a=m.shot(0,w,h,i),b=m.shot(.18,w,h,i),c=m.shot(.42,w,h,i),d=m.shot(1,w,h,i);
 assert.equal(a.drop,false);assert.equal(a.field,false);assert.equal(b.drop,true);assert.equal(c.field,true);assert.equal(d.field,false);assert.equal(d.settle,1);
 for(let k=0;k<=100;k++){const q=m.shot(k/100,w,h,i);assert.ok(!/NaN|Infinity/.test(q.path));assert.ok(q.rx>0&&q.ry>0);assert.ok(q.x>=0&&q.x<=w);assert.ok(q.spread>=0&&q.spread<=1)}
 assert.equal(m.shot(.55,w,h,i).path,m.shot(.55,w,h,i).path);
}
assert.ok(m.luminance('#ffffff')>.99);assert.ok(m.luminance('#142b2c')<.1);
assert.equal(m.phase(0,.3,.8),0);assert.equal(m.phase(1,.3,.8),1);
console.log('Animorio-inspired shot model passed');
