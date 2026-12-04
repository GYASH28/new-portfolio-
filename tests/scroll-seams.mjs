import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('src/scroll-seams.js','utf8'),context);
const m=context.FieldScrollSeams;
for(const w of [360,390,768,1440,1920]){
 const h=900,events=m.timeline([0,1332,4437,5337,6237,7137,8037,8937],h,1332,{x:.74,y:.48});
 assert.equal(m.sample(0,w,h,events).base,'#ffffff');
 for(const e of events){
  const start=m.sample(e.start,w,h,events),end=m.sample(e.end,w,h,events);
  assert.equal(start.progress,0);assert.equal(start.radius,0);assert.equal(end.progress,1);assert.equal(end.base,m.palettes[e.to]);
  const mid=(e.start+e.end)/2;assert.deepEqual(m.sample(mid,w,h,events),m.sample(mid,w,h,events));
 }
}
for(const colors of [m.palettes,m.alt])for(const c of colors)assert((m.luminance(c)+.05)/(m.luminance('#142b2c')+.05)>7,'foreground contrast');
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
const base=process.env.TEST_URL||'http://127.0.0.1:4173',dir='docs/verification-artifacts/chromatic-field';fs.mkdirSync(dir,{recursive:true});
const reports=[];
for(const [width,height,reducedMotion] of [[1440,900,'no-preference'],[390,844,'no-preference'],[390,844,'reduce']]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
 await page.goto(base+'/');await page.waitForFunction(()=>document.querySelector('.fn-page-pigment')?.dataset.bloom!==undefined);
 const state=()=>page.evaluate(()=>{const field=document.querySelector('.fn-page-pigment'),main=field.parentElement,style=getComputedStyle(field);return {bloom:Number(field.dataset.bloom),chapter:Number(field.dataset.chapter),base:style.backgroundColor,image:style.backgroundImage,origin:main.style.getPropertyValue('--fn-field-x'),radius:main.style.getPropertyValue('--fn-field-radius'),surfaces:[...main.querySelectorAll('.fn-scroll-face,.exhibit-shot')].map(e=>getComputedStyle(e).backgroundColor)}});
 const first=await state();assert.equal(first.base,'rgb(255, 255, 255)');assert.equal(first.bloom,0);assert(first.surfaces.every(x=>x==='rgba(0, 0, 0, 0)'),'opaque surfaces conceal the bloom');
 assert.equal(await page.locator('.fn-living-seam,.fn-story-stitch,.fn-story-thread').count(),0);
 const tops=await page.locator('.fn-scroll-leaf').evaluateAll(els=>els.map(e=>e.getBoundingClientRect().top+scrollY));
 const heroHeight=await page.locator('.hero-pin').evaluate(e=>e.offsetHeight);
 const events=m.timeline(tops,height,heroHeight,{x:.74,y:.48});
 for(const [i,e] of events.entries()){
  const y=(e.start+e.end)/2;
  if(y>await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight))continue;
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(150);const mid=await state();
  if(reducedMotion==='no-preference'){assert(mid.bloom>.2&&mid.bloom<.8,'no actual bloom');assert(mid.image.includes('radial-gradient'),'no visible color field')}
  else assert([0,1].includes(mid.bloom));
  if(i<3)await page.screenshot({path:dir+'/'+width+'-'+reducedMotion+'-'+i+'.png'});
 }
 const e=events[0],y=(e.start+e.end)/2;await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(150);const f=await state();
 await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(150);assert.equal((await state()).base,'rgb(255, 255, 255)');
 await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(150);assert.deepEqual(await state(),f);
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await page.locator('.dock nav a[href="/projects/"]').click();await page.waitForURL('**/projects/');assert.equal(await page.locator('.fn-page-pigment').count(),0);
 assert.equal(errors.length,0,errors.join('; '));reports.push({width,reducedMotion,events,first,errors});await page.close();
}
await browser.close();fs.writeFileSync(dir+'/report.json',JSON.stringify(reports,null,2));
console.log('White opening, shared background, actual scroll blooms, reversal and route isolation passed');
