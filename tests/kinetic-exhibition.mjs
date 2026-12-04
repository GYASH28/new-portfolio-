import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const c=vm.createContext({});vm.runInContext(fs.readFileSync('src/hero-scroll.js','utf8'),c);
const model=c.FieldHeroScroll;
for(let i=0;i<=1000;i++){let f=model.sun(i/1000);assert(Object.values(f).every(Number.isFinite));assert(f.zoom>=1&&f.zoom<=1.181)}
assert(model.sun(.6).spin>150);assert(model.sun(.5).zoom>1.15);
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base=process.env.TEST_URL||'http://127.0.0.1:4173',out='docs/verification-artifacts/kinetic-exhibition';fs.mkdirSync(out,{recursive:true});
const reports=[];
for(const [width,height,reducedMotion] of [[1728,900,'no-preference'],[1440,900,'no-preference'],[1280,720,'no-preference'],[390,844,'no-preference'],[390,844,'reduce']]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
 await page.goto(base+'/');await page.locator('.fn-sun-instrument').waitFor();
 const pin=page.locator('.hero-pin');
 const travel=await pin.evaluate(e=>e.offsetHeight-e.firstElementChild.offsetHeight);
 const state=()=>pin.evaluate(e=>({spin:parseFloat(e.style.getPropertyValue('--fn-sun-spin')),zoom:parseFloat(e.style.getPropertyValue('--fn-sun-zoom')),rings:getComputedStyle(e.querySelector('.fn-sun-orbital')).transform}));
 if(travel>10&&reducedMotion==='no-preference'){
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),travel*.5);await page.waitForTimeout(450);const mid=await state();assert(mid.spin>80&&mid.zoom>1.1,'sun remains static');await page.screenshot({path:out+'/'+width+'-sun-mid.png'});
  await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(450);assert((await state()).spin<2,'sun did not reset');
 }
 const gallery=page.locator('.exhibit-pin');
 const range=await gallery.evaluate(e=>({top:e.getBoundingClientRect().top+scrollY,travel:e.offsetHeight-e.firstElementChild.offsetHeight}));
 assert.equal(await page.locator('.exhibit-rig').count(),5);
 assert.equal(await page.locator('.exhibit-trolley').count(),5);
 const mounting=await page.locator('.exhibit-rig').evaluateAll(els=>els.map(e=>{let c=e.querySelector('.exhibit-suspension'),f=e.querySelector('.exhibit-object');return {cableEnds:c.offsetTop+c.offsetHeight,frameTop:f.offsetTop,links:f.href}}));
 assert(mounting.every(m=>Math.abs(m.cableEnds-m.frameTop)<2),'cable/frame detachment');
 if(width>=1051&&height>=701&&reducedMotion==='no-preference'){
  for(let i=0;i<5;i++){
   const btn=page.locator('[data-exhibit-jump]').nth(i);
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),range.top);await page.waitForTimeout(180);
   await btn.click();
   await page.waitForTimeout(1300);
   const state=await gallery.evaluate((e,i)=>{const win=e.querySelector('.exhibit-window').getBoundingClientRect(),a=e.querySelectorAll('.exhibit-shot')[i],r=a.getBoundingClientRect(),rig=a.querySelector('.exhibit-rig').getBoundingClientRect(),rail=e.querySelector('.exhibit-rail').getBoundingClientRect();return {win:win.toJSON(),slide:r.toJSON(),rig:rig.toJSON(),rail:rail.toJSON(),active:a.style.getPropertyValue('--focus')}},i);
   assert(Math.abs(state.win.left-state.slide.left)<4&&Math.abs(state.win.width-state.slide.width)<2,'gallery slides misaligned');
   assert(state.rig.bottom<height-30&&state.rig.left>=-1&&state.rig.right<=width+1,'display exceeds viewport');
   assert(Math.abs(state.rig.top-state.rail.top)<5,'suspension not attached to rail');
   await page.screenshot({path:out+'/'+width+'-project-'+i+'.png'});
  }
 }else{
  await page.locator('.exhibit-rig').first().scrollIntoViewIfNeeded();await page.screenshot({path:out+'/'+width+'-'+reducedMotion+'-gallery.png'});
 }
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
 assert.equal(errors.length,0,errors.join('; '));reports.push({width,height,reducedMotion,mounting,errors});await page.close();
}
await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(reports,null,2));console.log('Kinetic sun and structural gallery passed');
