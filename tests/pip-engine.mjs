import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {answer} from '../src/guide-engine.mjs';
const files=vm.runInNewContext(fs.readFileSync('data.js','utf8')+';PROJECTS');
let state={};
function ask(prompt){
 const reply=answer(prompt,files,state);
 assert.ok(!/TODO\(|undefined/.test(reply.text));
 assert.ok(reply.ids.every(id=>files.some(p=>p.slug===id)));
 state=reply.state;
 return reply;
}
assert.equal(ask('What is Lernio AI?').ids[0],'lernio-ai');
assert.match(ask('How was it built?').text,/PostgreSQL/);
assert.equal(ask('Show screenshots').gallery,true);
assert.deepEqual(ask('B.R.A.C.E. vs BRACE Brain').ids,['brace','brace-brain']);
assert.equal(ask('Second one').ids[0],'brace-brain');
assert.equal(ask('I am hiring').ids[0],'brace');
assert.equal(ask('Next stop').ids[0],'lernio-ai');
assert.equal(ask('Next stop').ids[0],'circuitforge');
assert.equal(ask('Next stop').ids.length,3);
assert.equal(ask('How do I get in touch?').page.href,'/contact/');
assert.equal(ask('What is his best project?').ids[0],'circuitforge');
assert.equal(ask('who made this website').page.href,'/about/');
assert.ok(ask('give me tomorrow’s lottery numbers').unknown);
for(const p of files)assert.equal(ask('Tell me about '+p.name).ids[0],p.slug);
for(const [prompt,pose] of [['tell me a joke','laugh'],['thanks Pip','grateful'],['I’m sad','gentle'],['wink','wink'],['wow','surprise']]){
 assert.equal(ask(prompt).pose,pose);
}
console.log('Pip dialogue and expression tests passed');
