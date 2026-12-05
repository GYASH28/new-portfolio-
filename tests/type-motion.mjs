import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});
vm.runInContext(fs.readFileSync('src/type-motion.js','utf8'),context);
const model=context.FieldTypeModel;
assert.equal(model.progress(0,1000,1100),0);
assert.equal(model.progress(0,1000,400),1);
assert.ok(model.progress(0,1000,725)>.45&&model.progress(0,1000,725)<.55);
for(const lag of [0,.11,.22]){
 assert.equal(model.stagger(0,lag),0);
 assert.equal(model.stagger(1,lag),1);
 let previous=0;
 for(let i=0;i<=1000;i++){
  const p=model.stagger(i/1000,lag);
  assert.ok(p>=previous&&p<=1);previous=p;
 }
}
const css=fs.readFileSync('src/type-motion.css','utf8');
for(const effect of ['lead','ink','focus','sliced','letterbox','distort','fog','stretch'])assert.ok(css.includes('data-type-reveal='+effect),effect);
assert.ok(css.includes('prefers-reduced-motion:reduce'));
console.log('Eight editorial type styles; monotonic reversible reveal and stagger models passed');
