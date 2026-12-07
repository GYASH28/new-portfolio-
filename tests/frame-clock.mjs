import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
let next=0;const frames=new Map(),log=[];const ctx=vm.createContext({requestAnimationFrame:fn=>{frames.set(++next,fn);return next},cancelAnimationFrame:id=>frames.delete(id),reportError:e=>{throw e}});
vm.runInContext(fs.readFileSync('src/frame-clock.js','utf8'),ctx);const f=ctx.FieldFrame;const run=t=>{const tasks=[...frames.values()];frames.clear();tasks.forEach(fn=>fn(t))};
f.update(t=>{log.push('write '+t);f.update(t=>log.push('next '+t))});f.read(t=>{log.push('read '+t);f.update(t=>log.push('same-frame '+t))});const id=f.update(()=>log.push('cancelled'));f.cancel(id);assert.equal(frames.size,1);run(8.333);assert.deepEqual(log,['read 8.333','write 8.333','same-frame 8.333']);assert.equal(frames.size,1);run(16.666);assert.deepEqual(log,['read 8.333','write 8.333','same-frame 8.333','next 16.666']);assert.equal(frames.size,0);
const idle=f.read(()=>{});f.cancel(idle);assert.equal(frames.size,0);
for(const hz of [60,120,144]){let calls=0;const repeat=()=>{calls++;if(calls<hz)f.update(repeat)};f.update(repeat);for(let i=0;i<hz;i++)run(i*1000/hz);assert.equal(calls,hz);assert.equal(frames.size,0)}
console.log('Frame clock: read/write order, cancellation, one display clock, 60/120/144Hz and idle suspension passed');

const animations=[];let committed=0,removed=0;
const layer={style:{setProperty(){}},setAttribute(){},remove(){removed++},animate(keyframes,options){let resolve,reject;const finished=new Promise((a,b)=>{resolve=a;reject=b});const anim={keyframes,options,finished,resolve,cancel(){reject(new Error('cancelled'))}};animations.push(anim);return anim}};
const navCtx=vm.createContext({document:{createElement:()=>layer,body:{append(){}}},requestAnimationFrame:()=>{throw Error('native transition should not request a JS animation frame')},cancelAnimationFrame(){}});
vm.runInContext(fs.readFileSync('src/scroll-seams.js','utf8'),navCtx);
const job=navCtx.FieldScrollSeams.transition(()=>committed++,{effect:'project-aperture'});assert.equal(animations.length,1);assert.equal(animations[0].options.duration,380);assert.equal(committed,0);
animations[0].resolve();await Promise.resolve();assert.equal(committed,1);assert.equal(animations.length,2);assert.equal(layer.style.transform,'scaleY(1)');animations[1].resolve();await job.finished;assert.equal(committed,1);assert.equal(removed,1);
const cancelled=navCtx.FieldScrollSeams.transition(()=>committed++,{});cancelled.cancel();await cancelled.finished;assert.equal(committed,1);
const complete=navCtx.FieldScrollSeams.transition(()=>committed++,{});complete.complete();await complete.finished;assert.equal(committed,2);
console.log('Native curtain: full-cover commit, original duration, cancel and complete passed');
