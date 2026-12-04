import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('src/scroll-seams.js','utf8'),context);
const m=context.FieldScrollSeams;
for(const w of [360,390,768,1440,1920])for(let k=0;k<=100;k++)for(let i=0;i<7;i++){
 const f=m.pose(k/100,w,900,i,.72);assert(!/NaN|Infinity/.test(f.field+f.rim+f.cap));assert(f.energy>=0&&f.energy<=1);
}
for(const [from,to,ink] of [['#142b2c','#304846','#f3e6cb'],['#304846','#f0dfc5','#142b2c'],['#f0dfc5','#284437','#f7ead1'],['#284437','#efd0b9','#142b2c'],['#efd0b9','#273f50','#f7ead1'],['#273f50','#efe2ce','#142b2c'],['#efe2ce','#243a38','#f7ead1']]){
 const start=m.safeStart(from,to,ink);assert(m.contrast(start,ink)>=Math.min(7,m.contrast(to,ink))-.08);
}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
const base=process.env.TEST_URL||'http://127.0.0.1:4173',out='docs/verification-artifacts/pigment-journey';fs.mkdirSync(out,{recursive:true});
const report=[];
for(const [width,height,reducedMotion] of [[1440,900,'no-preference'],[390,844,'no-preference'],[390,844,'reduce']]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
 await page.goto(base+'/');await page.waitForFunction(()=>document.querySelector('.fn-journey-chapter')?.dataset.journey!==undefined);
 assert.equal(await page.locator('.fn-journey-art').count(),7);
 assert.equal(await page.locator('.fn-living-seam,.fn-page-pigment,.fn-story-thread,.fn-story-stitch').count(),0,'old transition inserts remain');
 const chapters=await page.locator('.fn-scroll-leaf').evaluateAll(els=>els.map(e=>({top:e.getBoundingClientRect().top+scrollY,bottom:e.getBoundingClientRect().bottom+scrollY})));
 assert.equal(chapters.length,8);
 const states=[];
 for(let i=1;i<chapters.length;i++){
  const c=chapters[i],section=page.locator('.fn-journey-chapter').nth(i-1);
  const y=q=>Math.max(0,Math.ceil(c.top-height*.98+height*.88*q));
  const pose=()=>section.evaluate(e=>({p:Number(e.dataset.journey),background:getComputedStyle(e).backgroundColor,target:e.style.getPropertyValue('--fn-journey-target'),path:e.querySelector('.fn-journey-fill').getAttribute('d'),visibility:getComputedStyle(e.querySelector('.fn-journey-art')).visibility,ink:getComputedStyle(e).color}));
  const frames=[];
  for(const q of [.25,.5,.75,.5,1]){
   const position=y(q),max=await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
   if(position>max){frames.push(null);continue}
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),position);await page.waitForTimeout(160);frames.push(await pose());
   if(i<=3&&q===.5)await page.screenshot({path:out+'/'+width+'-'+reducedMotion+'-'+i+'.png'});
  }
  if(reducedMotion==='reduce')assert(frames.filter(Boolean).every(x=>x.p===1&&x.visibility==='hidden'));
  else if(frames.slice(0,4).every(Boolean)){
   assert(frames[0].p<frames[1].p&&frames[1].p<frames[2].p,'scroll progression stalled');
   assert(frames[0].path!==frames[2].path,'shape never morphs');assert.equal(frames[1].path,frames[3].path,'reverse pose changed');
  }
  if(frames[4]){
   assert.equal(frames[4].p,1);assert.equal(frames[4].visibility,'hidden');
   assert(await section.evaluate(e=>{const c=document.createElement('i');c.style.backgroundColor=e.style.getPropertyValue('--fn-journey-target');document.body.append(c);const target=getComputedStyle(c).backgroundColor;c.remove();return getComputedStyle(e).backgroundColor===target}),'final color does not belong to actual section');
  }
  states.push({i,frames});
 }
 await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(200);
 assert.equal(await page.locator('.hero').evaluate(e=>e.style.getPropertyValue('--fn-sun-exit')),'0.0000');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
 await page.locator('.dock nav a[href="/projects/"]').click();await page.waitForURL('**/projects/');assert.equal(await page.locator('.fn-journey-art').count(),0);
 assert.equal(errors.length,0,errors.join('; '));report.push({width,reducedMotion,chapters,states,errors});await page.close();
}
await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(report,null,2));console.log('Integrated pigment geometry, actual chapter surface, native flow, reverse, mobile, static and route isolation passed');
