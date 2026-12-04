import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('src/viewport-optics.js','utf8'),ctx);
const {edgeMap,strength}=ctx.FieldViewportOptics;
const size=129,map=edgeMap(size),at=(x,y,c)=>map[(y*size+x)*4+c];
for(let x=26;x<=102;x++)for(let y=26;y<=102;y++){assert.equal(at(x,y,0),128);assert.equal(at(x,y,1),128)}
assert(at(119,64,0)>128);assert(at(9,64,0)<128);assert(at(64,119,1)>128);assert(at(64,9,1)<128);
assert.equal(strength(0),0);assert.equal(strength(-20),strength(20));assert(strength(20)>strength(5));assert(strength(25,true)<strength(25));assert(strength(100)<=.30);
console.log('Peripheral optical field: neutral center, four curved edges, bounded reversible velocity response passed');
