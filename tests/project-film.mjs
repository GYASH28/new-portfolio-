import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const records=vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\nPROJECTS');
const output='docs/verification-artifacts/project-film';
fs.mkdirSync(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  await page.goto(base+'/projects/');
  const chapters=page.locator('.atlas-chapter');
  await chapters.first().waitFor();
  assert.equal(await chapters.count(),4);
  assert.equal(await page.locator('#atlas-film-title').count(),1);
  assert.equal(await page.locator('.atlas-opening-print').count(),5,'real project opening prints');
  const opening=page.locator('.atlas-film-opening');
  await opening.evaluate(el=>{const f=el.querySelector('.atlas-opening-stage');scrollTo({top:el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(f).top)||0)+(el.offsetHeight-f.offsetHeight)*.55,behavior:'instant'})});
  await page.waitForFunction(()=>Number(document.querySelector('.atlas-opening-stage').style.getPropertyValue('--opening-spread'))>.85);
  await page.screenshot({path:output+'/'+width+'-opening.png'});
  const hrefs=await page.locator('.atlas-film-project').evaluateAll(els=>els.map(e=>e.getAttribute('href')).sort());
  assert.deepEqual(hrefs,Array.from(records,p=>'/project/'+p.slug+'/').sort(),'all authentic projects remain reachable');
  for(const key of ['web','education','engineering','ai']){
   const chapter=page.locator('#atlas-'+key), frame=chapter.locator('.atlas-frame'),projects=chapter.locator('.atlas-film-project');
   const go=async p=>{
    await chapter.evaluate((el,p)=>{const f=el.querySelector('.atlas-frame');const top=el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(f).top)||0);scrollTo({top:top+(el.offsetHeight-f.offsetHeight)*p,behavior:'instant'})},p);
    await page.waitForFunction(({key,p})=>{const f=document.querySelector('#atlas-'+key+' .atlas-frame');return Math.abs(Number(f.style.getPropertyValue('--atlas-progress'))-p)<.025},{key,p});
   };
   await go(.24);
   assert.equal(await frame.evaluate(e=>getComputedStyle(e).position),'sticky');
   const first=await chapter.locator('.atlas-film-project[data-film-active]').first().getAttribute('href');
   const firstP=await frame.evaluate(e=>Number(e.style.getPropertyValue('--atlas-progress')));
   assert.equal(await frame.getAttribute('data-film-direction'),key,'distinct cinematic choreography');
   assert.equal(await frame.locator('.atlas-optics').count(),1,'optical layers present');
   const firstPose=await chapter.locator('.atlas-film-project[data-film-active]').first().evaluate(e=>getComputedStyle(e).transform);
   assert.notEqual(firstPose,'none','active project spatial transform');
   await page.screenshot({path:output+'/'+width+'-'+key+'-first.png'});
   await go(.95);
   assert.equal(await chapter.locator('.atlas-film-project[data-film-active]').count(),1);
   const last=await chapter.locator('.atlas-film-project[data-film-active]').first().getAttribute('href');
   assert.notEqual(first,last,'scroll advances through projects');
   assert.equal(last,await projects.last().getAttribute('href'));
   assert.ok(await frame.evaluate(e=>Number(e.style.getPropertyValue('--atlas-progress'))>.9));
   await page.screenshot({path:output+'/'+width+'-'+key+'-last.png'});
   await go(firstP);
   assert.equal(await chapter.locator('.atlas-film-project[data-film-active]').first().getAttribute('href'),first,'reverse scroll restores station');
   assert.equal(await chapter.locator('.atlas-film-project[data-film-active] h3 .fn-type-word').count()>0,true,'project typography assembled');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no horizontal overflow');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>[...document.querySelectorAll('.atlas-film-project')].every(e=>!e.inert));
  assert.equal(await chapters.first().locator('.atlas-frame').evaluate(e=>getComputedStyle(e).position),'static');
  assert.deepEqual(errors,[],'no runtime errors');
  await page.close();
 }
}finally{await browser.close()}
console.log('Project film: 13 records, four rooms, forward/reverse scroll, desktop/mobile and reduced-motion fallback passed');
