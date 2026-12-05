import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});
const source=fs.readFileSync('src/animorio-motion.js','utf8');
vm.runInContext(source,context);
assert.equal(context.FieldAnimorioModel.phase(0,.1,.8),0);
assert.equal(context.FieldAnimorioModel.phase(1,.1,.8),1);
for(const p of ['src/animorio-motion.js','src/animorio-motion.css','app.js','src/scroll-seams.js','src/scroll-seams.css','src/route-studies.js']){
 const code=fs.readFileSync(p,'utf8');assert.ok(!/fn-animo-pigment|fn-animo-circle|fn-journey-art|data-animo-phase|fn-study-droplet/.test(code),p+' removed effects must stay removed');
}
console.log('Removed dot and ink transitions; retained component motion passed');

vm.runInContext(fs.readFileSync('src/pacing.js','utf8'),context);
const score=context.FieldPacing;
for(const fn of [p=>score.station(p,5),p=>score.story(p)]){
 assert.equal(fn(0),0);assert.equal(fn(1),1);
 let prev=0;for(let i=1;i<=2000;i++){const p=i/2000,q=fn(p);assert.ok(q>=prev-1e-9&&q<=1+1e-9,'monotonic bounded pacing');prev=q}
}
assert.equal(score.station(.06,5),0);assert.equal(score.station(.96,5),1);
const d=.0001,center=.10+.81/4,mid=.10+.81/8;
const speed=x=>(score.station(x+d,5)-score.station(x-d,5))/(2*d);
assert.ok(speed(center)<speed(mid)*.3,'reading beat slower than transition');
console.log('Editorial pacing score: endpoints, monotonicity and station holds passed');

vm.runInContext(fs.readFileSync('src/weighted-scroll.js','utf8'),context);
const wheel=context.FieldWeightedModel;
assert.equal(wheel.gain(120),1);assert.equal(wheel.gain(12),1);
assert.equal(wheel.accumulate(0,500,4000),500);
assert.equal(wheel.accumulate(wheel.accumulate(0,500,4000),500,4000),1000);
assert.equal(wheel.accumulate(1000,-500,4000),500);
assert.equal(wheel.accumulate(3900,500,4000),4000);
assert.equal(wheel.accumulate(100,-500,4000),0);
assert.ok(wheel.advance(0,500,16.67)<60,'slow initial processing without losing distance');
for(const hz of [60,120,144]){let p=0;for(let i=0;i<hz*1.5;i++){const next=wheel.advance(p,320,1000/hz);assert.ok(next>=p&&next<=320);p=next}assert.ok(Math.abs(320-p)<1)}
console.log('Weighted wheel: monotonic settling at 60, 120 and 144 Hz passed');

assert.equal(wheel.stretchTarget(.001),0);
assert.equal(wheel.stretchTarget(-.09),0);
assert.equal(wheel.stretchTarget(17),1);
assert.equal(wheel.stretchTarget(-17),1);
for(const hz of [60,120,144]){
 let e=1,v=17;
 for(let i=0;i<hz*2;i++){v*=Math.exp(-(1000/hz)/115);e=wheel.advanceStretch(e,wheel.stretchTarget(v),1000/hz)}
 assert.equal(e,0,'elastic motion settles exactly at '+hz+' Hz');
}
console.log('Elastic surface settles without an endless animation loop');
