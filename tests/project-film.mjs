import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const records=vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\nPROJECTS');
const modelContext=vm.createContext({});
vm.runInContext(fs.readFileSync('src/source-showcase.js','utf8'),modelContext);
const model=modelContext.FieldShowcaseModel;
assert.equal(model.wallScale(0),0);assert.equal(model.wallScale(.5),1);assert.equal(model.wallScale(1),0);
assert.equal(model.parallax(0,1440).rx,15);assert.equal(model.parallax(.26,1440).rx,0);
assert.equal(Array.from(model.buildLayout(13,4).flat()).filter(n=>n>=0).length,13);
assert.equal(model.buildLayout(13,4).length,7,'balanced rows');
assert.equal(model.parallax(1,1440).y,1,'camera traverses measured content');
const output='docs/verification-artifacts/project-film';
fs.mkdirSync(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  await page.goto(base+'/projects/');
  await page.locator('.source-showcase').waitFor();
  assert.equal(await page.locator('.source-proof-row').count(),3);
  assert.equal(await page.locator('.source-worlds a[href^="/world/"]').count(),4);
  assert.equal(await page.locator('.source-wall-item').count(),records.length);
  assert.deepEqual(await page.locator('.source-wall-item').evaluateAll(els=>els.map(e=>e.getAttribute('href')).sort()),Array.from(records,p=>'/project/'+p.slug+'/').sort());
  const hero=page.locator('.source-parallax');
  const go=async p=>{
   await hero.evaluate((el,p)=>{const stage=el.firstElementChild;const top=el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0);scrollTo({top:top+(el.offsetHeight-stage.offsetHeight)*p,behavior:'instant'})},p);
   await page.waitForFunction(p=>Math.abs(Number(document.querySelector('.source-parallax-stage').style.getPropertyValue('--spx-p'))-p)<.035,p);
  };
  await go(.12);await page.screenshot({path:output+'/'+width+'-parallax-entry.png'});
  const first=await page.locator('.source-parallax-plane').evaluate(el=>getComputedStyle(el).transform);
  await go(.62);const later=await page.locator('.source-parallax-plane').evaluate(el=>getComputedStyle(el).transform);
  assert.notEqual(first,later,'camera changes during scroll');
  await go(.96);
  const visibleLast=await page.locator('.source-proof-row').last().evaluate(e=>{const a=e.getBoundingClientRect(),s=e.closest('.source-parallax-stage').getBoundingClientRect();return Math.min(a.bottom,s.bottom)-Math.max(a.top,s.top)});
  assert.ok(visibleLast>50,'last parallax row must actually enter the viewport');
  await page.screenshot({path:output+'/'+width+'-parallax-travel.png'});
  await go(.12);
  const row=page.locator('.source-wall-cell').first();
  await row.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
  await page.waitForFunction(()=>Number(document.querySelector('.source-wall-cell').style.getPropertyValue('--wall-scale'))>.75);
  await page.screenshot({path:output+'/'+width+'-wall.png'});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no horizontal overflow');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.source-parallax-stage')).position!=='sticky');
  assert.equal(await page.locator('.source-wall-item').first().evaluate(el=>getComputedStyle(el).transform),'none');
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close()}
console.log('Source showcase: parallax model, project links, responsive scroll and static reduced-motion verified');
