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
