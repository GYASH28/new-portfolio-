import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('src/scroll-seams.js','utf8'),context);
const m=context.FieldScrollSeams;
for(const w of [360,768,1440,1920])for(let i=0;i<7;i++){
 let last=0;
 for(let k=0;k<=100;k++){const p=m.pose(k/100,w,260,i);assert(p.travel>=last);last=p.travel;assert(!/NaN|Infinity/.test(p.ribbon+p.colorField+p.node+p.branches))}
 if(i<6)assert.equal(m.ports(i,w).to,m.ports(i+1,w).from);
}
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
const base=process.env.TEST_URL||'http://127.0.0.1:4173',out='docs/verification-artifacts/living-pigment';fs.mkdirSync(out,{recursive:true});
const reports=[];
for(const [width,height,reducedMotion] of [[1440,900,'no-preference'],[390,844,'no-preference'],[390,844,'reduce']]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
 await page.goto(base+'/');await page.waitForFunction(()=>document.querySelector('.fn-living-ribbon')?.getAttribute('d')?.length>20);
 const seams=await page.locator('.fn-living-seam').evaluateAll(els=>els.map(e=>({top:e.getBoundingClientRect().top+scrollY,h:e.offsetHeight,from:e.style.getPropertyValue('--stitch-from'),to:e.style.getPropertyValue('--stitch-to')})));
 assert.equal(seams.length,7);
 const colors=await page.locator('.fn-living-seam').evaluateAll(els=>els.map(e=>{const leaf=e.nextElementSibling,face=leaf.querySelector('.fn-scroll-face')||leaf;return {to:e.style.getPropertyValue('--stitch-to'),actual:getComputedStyle(face).backgroundColor}}));
 assert(colors.every(c=>c.to===c.actual),'transition fill does not continue onto the actual section: '+JSON.stringify(colors));
 assert.equal(await page.locator('.fn-page-pigment,.fn-color-story').count(),0,'rejected white-first redesign remains');
 const exhibition=await page.locator('#selected').evaluate(e=>({bg:getComputedStyle(e).backgroundColor,shots:[...e.querySelectorAll('.exhibit-shot')].map(x=>getComputedStyle(x).backgroundColor)}));
 assert(exhibition.shots.every(x=>x===exhibition.bg),'exhibition covers the destination pigment');assert(seams.some(s=>s.from!==s.to));assert.equal(await page.locator('.fn-story-stitch,.fn-story-thread,[data-seam-active],.fn-seam-grains').count(),0);
 for(let i=0;i<seams.length;i++){
  const s=seams[i],seam=page.locator('.fn-living-seam').nth(i),y=q=>Math.max(0,s.top-height*.86+(s.h+height*.54)*q);
  const states=[];
  for(const q of [.25,.5,.75,.5]){
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y(q));await page.waitForTimeout(180);
   states.push(await seam.evaluate(e=>({p:Number(e.dataset.morph),ribbon:e.querySelector('.fn-living-ribbon').getAttribute('d'),pigment:e.querySelector('.fn-palette-next').getAttribute('d')})));
   if(i<3&&q===.5)await page.screenshot({path:out+'/'+width+'-'+reducedMotion+'-'+i+'.png'});
  }
  if(reducedMotion==='reduce')assert(states.every(x=>x.p===1),'reduced motion not static');
  else{assert(states[0].p<states[1].p&&states[1].p<states[2].p);assert(states[0].ribbon!==states[2].ribbon);assert.equal(states[1].ribbon,states[3].ribbon,'non-reversible ribbon');}
 }
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
 await page.locator('.dock nav a[href="/projects/"]').click();await page.waitForURL('**/projects/');assert.equal(await page.locator('.fn-living-seam').count(),0);
 assert.equal(errors.length,0,errors.join('; '));reports.push({width,reducedMotion,seams,errors});await page.close();
}
await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(reports,null,2));
console.log('Living pigment geometry, actual scroll poses, reverse, mobile, static mode and route isolation passed');
