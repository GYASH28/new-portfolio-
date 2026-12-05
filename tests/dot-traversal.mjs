import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});
vm.runInContext(fs.readFileSync('src/scroll-seams.js','utf8'),context);
const m=context.FieldScrollSeams;
for(const color of ['#304846','#f0dfc5','#273f50','#ffffff']){
 for(const p of [0,.1,.2,.32]){
  assert.equal(m.whiteFirst(p,color).surface,'#ffffff');
  assert.equal(m.whiteFirst(p,color).visible,false);
 }
 assert.equal(m.whiteFirst(.5,color).visible,true);
 assert.equal(m.whiteFirst(1,color).surface,color);
 assert.equal(m.whiteFirst(1,color).done,true);
}
for(const w of [390,1440]){
 const h=900;
 for(let i=0;i<8;i++){
  const a=m.traverse(0,w,h,i),b=m.traverse(1,w,h,i);
  assert.equal(a.y,0);assert.equal(b.y,h);
  assert.ok(Math.abs(b.x-m.traverse(0,w,h,i+1).x)<.01,'adjacent paths must share a boundary');
  for(let k=0;k<=100;k++){
   const p=k/100,v=m.traverse(p,w,h,i);
   assert.ok(v.x>=0&&v.x<=w&&v.y>=0&&v.y<=h);
   assert.ok(v.rx>0&&v.ry>0);
  }
 }
 assert.equal(m.arrival(0,0,h,true,70),0);
}
console.log('Dot traversal model checks passed');
