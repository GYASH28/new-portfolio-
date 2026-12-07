import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
let next=0;const frames=new Map(),log=[];const ctx=vm.createContext({requestAnimationFrame:fn=>{frames.set(++next,fn);return next},cancelAnimationFrame:id=>frames.delete(id),reportError:e=>{throw e}});
vm.runInContext(fs.readFileSync('src/frame-clock.js','utf8'),ctx);const f=ctx.FieldFrame;const run=t=>{const tasks=[...frames.values()];frames.clear();tasks.forEach(fn=>fn(t))};
f.update(t=>{log.push('write '+t);f.update(t=>log.push('next '+t))});f.read(t=>{log.push('read '+t);f.update(t=>log.push('same-frame '+t))});const id=f.update(()=>log.push('cancelled'));f.cancel(id);assert.equal(frames.size,1);run(8.333);assert.deepEqual(log,['read 8.333','write 8.333','same-frame 8.333']);assert.equal(frames.size,1);run(16.666);assert.deepEqual(log,['read 8.333','write 8.333','same-frame 8.333','next 16.666']);assert.equal(frames.size,0);
const idle=f.read(()=>{});f.cancel(idle);assert.equal(frames.size,0);
for(const hz of [60,120,144]){let calls=0;const repeat=()=>{calls++;if(calls<hz)f.update(repeat)};f.update(repeat);for(let i=0;i<hz;i++)run(i*1000/hz);assert.equal(calls,hz);assert.equal(frames.size,0)}
console.log('Frame clock: read/write order, cancellation, one display clock, 60/120/144Hz and idle suspension passed');
