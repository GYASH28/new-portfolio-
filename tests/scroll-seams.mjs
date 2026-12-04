import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('src/scroll-seams.js','utf8'),context);
const model=context.FieldScrollSeams;
assert.equal(model.progress(2000,1100,900),0);assert.equal(model.progress(2000,1550,900),.5);assert.equal(model.progress(2000,2000,900),1);
assert.equal(model.pose(0,900).seat,900);assert.equal(model.pose(1,900).seat,0);let prev=[0,0,0];for(let i=0;i<=1000;i++){const p=model.pose(i/1000,900);for(const [j,v] of [p.blend,p.enter,p.exit].entries()){assert(v>=prev[j]-1e-8&&v<=1);prev[j]=v}assert(p.inY>=0&&p.outY<=0);assert.equal(p.seat,(1-i/1000)*900);assert((1-p.exit)*p.enter*p.blend<.08,'foregrounds overlap excessively');}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const out='docs/verification-artifacts/scroll-seams';fs.mkdirSync(out,{recursive:true});
const page=await browser.newPage({viewport:{width:1440,height:900}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
await page.goto(base+'/');await page.locator('.fn-scroll-leaf').first().waitFor();
const leaves=await page.locator('.fn-scroll-leaf').evaluateAll(els=>els.map(el=>({top:el.getBoundingClientRect().top+scrollY,hold:-parseFloat(getComputedStyle(el).marginBottom),height:el.firstElementChild.offsetHeight})));
assert.equal(leaves.length,8,'homepage section count changed');
assert(leaves.slice(0,-2).every(o=>o.hold>=899),'missing overlap distance');
assert.equal(await page.locator('.story-pin').count(),0);
const reports=[];
for(let i=1;i<leaves.length-1;i++){
 const incoming=page.locator('.fn-scroll-leaf').nth(i),outgoing=page.locator('.fn-scroll-leaf').nth(i-1);
 const y=leaves[i].top-450;
 if(y>await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight))continue;
 await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);
 await page.waitForTimeout(220);
 const a=await outgoing.locator('.fn-scroll-face').evaluate(e=>e.getBoundingClientRect().toJSON());
 const b=await incoming.locator('.fn-scroll-face').evaluate(e=>({box:e.getBoundingClientRect().toJSON(),clip:getComputedStyle(e).clipPath,opacity:Number(getComputedStyle(e).opacity),translate:getComputedStyle(e).translate}));
 assert(Math.abs(b.box.top)<3,'incoming composition not seated at viewport top');
 assert(a.bottom>=899,'outgoing composition does not cover viewport');
 assert.equal(b.clip,'none','old aperture remains');assert(b.opacity>.2&&b.opacity<.9,'camera cross-dissolve missing');
 assert.equal(await page.locator('.fn-seam-grains').count(),0,'rejected scroll canvas returned');
 await page.evaluate(y=>scrollTo({top:y+90,behavior:'instant'}),y);await page.waitForTimeout(100);
 await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(100);
 const reverse=await incoming.locator('.fn-scroll-face').evaluate(e=>Number(getComputedStyle(e).opacity));
 assert.equal(reverse,b.opacity,'reverse scroll changed the camera blend');
 await page.screenshot({path:out+'/'+i+'-midpoint.png'});
 reports.push({i,y,outgoing:a,incoming:b});
}
await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(350);
assert.equal(await page.locator('[data-seam-active],[data-seam-out]').count(),0,'reverse scroll left stale seam');assert.equal(await page.locator('.fn-seam-grains').count(),0);
await page.locator('.dock nav a[href="/projects/"]').click();
await page.waitForURL('**/projects/');assert.equal(await page.locator('.fn-scroll-leaf').count(),0,'effect leaked to projects');assert.equal(await page.locator('.fn-seam-grains').count(),0,'particle canvas leaked to projects');
assert.equal(errors.length,0,errors.join('; '));await page.close();
for(const reducedMotion of ['no-preference','reduce']){
 const mobile=await browser.newPage({viewport:{width:390,height:844},reducedMotion});
 await mobile.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
 await mobile.goto(base+'/');await mobile.locator('.fn-scroll-leaf').first().waitFor();
 assert(await mobile.locator('.fn-scroll-leaf').evaluateAll(els=>els.every(e=>parseFloat(getComputedStyle(e).marginBottom)===0)),'mobile added pin');
 assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile overflow');
 await mobile.close();
}
await browser.close();
fs.writeFileSync(out+'/report.json',JSON.stringify({leaves,reports,errors},null,2));
console.log('Scroll seam model, layered homepage, reverse scroll, route isolation and compact fallback passed');
