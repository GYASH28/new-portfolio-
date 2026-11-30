const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('site/cinema.js','utf8');
const before=code.slice(code.indexOf('const clamp='),code.indexOf('const root='));
const api=vm.runInNewContext(before+';({sceneAt,advance})');
for(let i=1;i<=8;i++){
 const beforeCut=api.sceneAt(i-1e-8),afterCut=api.sceneAt(i);
 assert.equal(beforeCut.next,i);
 assert.ok(Math.abs(beforeCut.mix-1)<1e-8);
 assert.equal(beforeCut.incomingPhase,afterCut.phase);
}
for(const hz of [30,60,100,144]){
 let p=0;for(let i=0;i<hz;i++){const next=api.advance(p,1,1000/hz);assert.ok(next>=p&&next<=1);p=next}
 assert.ok(p>.999);
 for(let i=0;i<hz;i++){const next=api.advance(p,0,1000/hz);assert.ok(next<=p&&next>=0);p=next}
 assert.ok(p<.001)
}
assert.ok(fs.readFileSync('site/thread.css','utf8').includes('280svh'));
assert.ok(fs.readFileSync('site/assets/index-BekN8nMw.js','utf8').includes('Math.min(S,50)/165'));
console.log('Scroll tests passed: eight continuous cuts; monotonic reversible easing at 30/60/100/144 Hz; hero pacing verified.');
