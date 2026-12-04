import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {answer,prepareCatalog} from '../src/guide-engine.mjs';
import {greetings,nudges} from '../src/guide-copy.mjs';
import {greet,createNudgeBudget} from '../src/guide-nudges.mjs';
import {makeTour} from '../src/guide-tours.mjs';
import {pageRecommendation} from '../src/guide-recs.mjs';

const load=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
const projects=vm.runInNewContext(load('../data.js')+'\nPROJECTS');
const fixtures=JSON.parse(load('./guide-queries.json'));
assert(fixtures.length>=80);
const start=performance.now();
const index=prepareCatalog(projects);
const build=performance.now()-start;
assert(index.skills.get('React').proof.some(entry=>entry.project.slug==='lernio-ai'));
const times=[],failures=[];
for(const spec of fixtures){
  const began=performance.now();
  const result=answer(spec.question,projects,spec.state,spec.pathname);
  times.push(performance.now()-began);
  const search=JSON.stringify(result);
  try{
    assert.equal(result.intent,spec.intent);
    if(spec.project)assert.equal(result.last,spec.project);
    if(spec.ask)assert.equal(result.ask,spec.question);
    if(spec.action)assert(result.actions.some(action=>action.type===spec.action),'missing '+spec.action);
    for(const text of spec.mustInclude)assert(search.toLowerCase().includes(text.toLowerCase()),'missing '+text);
    for(const text of spec.mustNotInclude)assert(!search.includes(text),'unexpected '+text);
  }catch(error){failures.push({question:spec.question,handoff:spec.handoff,error:error.message})}
}
const passed=fixtures.length-failures.length;
const p95=times.sort((a,b)=>a-b)[Math.floor(times.length*.95)];
console.log(passed+'/'+fixtures.length+' fixtures, '+(fixtures.filter(f=>f.handoff).length-failures.filter(f=>f.handoff).length)+'/10 handoff cases');
console.log('Catalog index '+build.toFixed(2)+' ms, answer p95 '+p95.toFixed(2)+' ms');
assert(failures.length===0,JSON.stringify(failures,null,2));
assert(p95<5);
for(const id of ['hiring','client','engineer','student','surprise']){
  const tour=makeTour(id,projects);
  assert.deepEqual(tour,makeTour(id,projects));
  assert(tour.stops.length<6&&tour.stops.length>=(id==='surprise'?1:3));
  assert.equal(new Set(tour.stops.map(p=>p.href)).size,tour.stops.length);
}
assert(makeTour('surprise',projects,projects.map(p=>p.slug)).stops.length===0);

let now=0;
let persisted;
const budget=createNudgeBudget(()=>now,{},snapshot=>{persisted=snapshot});
assert.equal(budget.next(true),null);
now=8000;assert.equal(budget.next(false),null);
assert(budget.next(true));assert.equal(budget.next(true),null);
budget.enter();now+=8000;assert.equal(budget.next(true),null);
now+=37000;assert(budget.next(true));budget.enter();now+=45000;
assert(budget.next(true));budget.enter();now+=45000;assert.equal(budget.next(true),null);
assert(budget.yawn());
const restored=createNudgeBudget(()=>now,persisted);
now+=90000;assert.equal(restored.next(true),null);assert(!restored.yawn());
for(const [bank,limit] of [[greetings,18],[nudges,14]]){
  assert.equal(new Set(bank.map(row=>row.id)).size,bank.length);
  for(const {text} of bank){
    assert(text.trim().split(/\s+/).length<=limit,text);
    assert(!/as an ai|[{}]|\p{Extended_Pictographic}/iu.test(text),text);
  }
}
for(const hour of [2,7,14,20])assert(greet({hour}));
const project=projects[0];
assert.equal(pageRecommendation(projects,{route:'case',depth:.69,project}),null);
assert(pageRecommendation(projects,{route:'case',depth:.71,project,world:project.archive.group}).reason);
assert.equal(pageRecommendation(projects,{route:'contact',passport:false,seen:[project.slug]}),null);
assert(pageRecommendation(projects,{route:'contact',passport:true,seen:[project.slug]}).reason);
console.log('Tour selection, recommendation disclosure, greeting copy and nudge budget passed.');
