import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const output='docs/verification-artifacts/type-motion';
fs.mkdirSync(output,{recursive:true});
const seen=new Set();
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  for(const route of ['/','/about/','/projects/','/world/web/','/project/brace/','/contact/']){
   const response=await page.goto(base+route);assert.ok(response?.ok(),route);
   await page.locator('h1').first().waitFor();
   await page.locator('.fn-intro').waitFor({state:'detached',timeout:10000});
   const effects=await page.locator('[data-type-reveal]').evaluateAll(els=>els.map(el=>el.dataset.typeReveal));
   for(const effect of effects)seen.add(effect);
   assert.ok(effects.length,route+' reveal styles');
   assert.equal(await page.locator('.hero [data-type-reveal]').count(),0,'hero protected');
   assert.equal(await page.locator('.fn-type-slice:not([aria-hidden=true])').count(),0,'decorative slices hidden from AT');
   assert.equal(await page.locator('[data-type-reveal] .motion-word').count(),0,'no double word splitting');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),route+' overflow');
   if(route==='/projects/'){
    const heading=page.locator('[data-type-reveal=distort]').first();
    await heading.evaluate(e=>scrollTo({top:Math.max(0,e.getBoundingClientRect().top+scrollY-innerHeight*.72),behavior:'instant'}));
    await page.waitForFunction(()=>{const e=document.querySelector('[data-type-reveal=distort]');const p=Number(e.style.getPropertyValue('--type-p'));return p>.15&&p<.85&&e.hasAttribute('data-type-distorting')});
    assert.ok(await page.locator('#fn-type-displace feDisplacementMap').evaluate(e=>Number(e.getAttribute('scale'))>0));
    await page.screenshot({path:output+'/'+width+'-distortion.png'});
   }
   if(route==='/about/'){
    const title=page.locator('[data-type-reveal=ink]').last();await title.evaluate(e=>scrollTo({top:Math.max(0,e.getBoundingClientRect().top+scrollY-innerHeight*.72),behavior:'instant'}));
    await page.waitForFunction(()=>{const e=[...document.querySelectorAll('[data-type-reveal=ink]')].at(-1);const p=Number(e.style.getPropertyValue('--type-p'));return p>0&&p<1});
    await page.screenshot({path:output+'/'+width+'-ink.png'});
   }
   if(route==='/'){
    const film=page.locator('[data-story-film]');
    if(await film.evaluate(e=>e.querySelector('.fn-story-stage').offsetHeight<e.offsetHeight-innerHeight*.5)){
     await film.evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY+(e.offsetHeight-e.querySelector('.fn-story-stage').offsetHeight)*.37,behavior:'instant'}));
     await page.waitForTimeout(450);
     await page.screenshot({path:output+'/'+width+'-letterbox.png'});
    }
   }
   assert.deepEqual(errors,[],route+' runtime errors');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto(base+'/about/');await page.locator('[data-type-reveal=ink]').first().waitFor();await page.waitForTimeout(200);
  assert.equal(await page.locator('[data-type-reveal]').evaluateAll(els=>els.filter(el=>getComputedStyle(el).filter!=='none').length),0,'reduced-motion filters disabled');
  await page.close();
 }
 assert.deepEqual([...seen].sort(),['about-custom','distort','focus','fog','ink','lead','letterbox','sliced','stretch']);
}finally{await browser.close()}
console.log('All eight shared type treatments and custom About typography registered across routes, mobile/desktop, no double splitting, reduced-motion and SVG checks passed');
