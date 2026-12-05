import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {chromium} from 'playwright';
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync('src/case-film.js','utf8'),ctx);
const model=ctx.FieldCaseModel;
for(const group of ['web','education','engineering','ai']){
 assert.ok(model.opening(0,group).pitch>0);
 assert.equal(model.opening(1,group).pitch,0);
 assert.equal(model.opening(1,group).focus,0);
 assert.equal(model.opening(0,group).expand,0);assert.equal(model.opening(1,group).expand,1);
 assert.equal(model.opening(1,group).gate,1);
 for(let i=0;i<=1000;i++){
  const p=i/1000,a=model.opening(p,group),b=model.opening(Math.min(1,p+.001),group);
  assert.ok(a.pitch>=0&&a.pitch>=b.pitch&&a.scale<=b.scale&&a.focus>=b.focus&&a.expand<=b.expand&&a.copy<=b.copy&&a.gate<=b.gate);
 }
}
const records=vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\nPROJECTS');
const output='docs/verification-artifacts/case-film';fs.mkdirSync(output,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const p of records){
   const response=await page.goto((process.env.TEST_URL||'http://127.0.0.1:4173')+'/project/'+p.slug+'/');
   assert.ok(response?.ok(),p.slug);
   const dossier=page.locator('[data-case-film-ready]');await dossier.waitFor();
   assert.equal((await dossier.locator('h1').textContent()).trim(),p.name);
   assert.equal(await dossier.locator('.dossier-chapter').count(),p.caseStudy.sections.length,p.slug+' preserved chapters');
   assert.equal(await dossier.locator('.dossier-gallery .dossier-photo').count(),p.images.length,p.slug+' evidence');
   assert.equal(await dossier.locator('.dossier-record').count(),p.images.length?0:1,p.slug+' honest evidence placeholder');
   assert.equal(await dossier.locator('.fn-case-chips').locator('text=TODO(content)').count(),0,'no internal TODO chips in hero');
   if(p.images.length){
    const shot=dossier.locator('.dossier-device img');await shot.evaluate(img=>img.decode());
    await page.waitForFunction(()=>Number(document.querySelector('.dossier-device').style.getPropertyValue('--proof-ratio'))>0);
    const geom=await shot.evaluate(img=>{const f=img.closest('.dossier-device'),b=img.closest('button'),r=getComputedStyle(f);return {border:r.borderTopWidth,shadow:r.boxShadow,background:getComputedStyle(b).backgroundColor,ratioError:Math.abs(img.offsetWidth/Math.max(1,img.offsetHeight)-img.naturalWidth/img.naturalHeight)}});
    assert.equal(geom.border,'0px','no ornamental frame');assert.equal(geom.shadow,'none');assert.equal(geom.background,'rgba(0, 0, 0, 0)');assert.ok(geom.ratioError<.035,'intrinsic image aspect ratio preserved');
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),p.slug+' horizontal overflow '+width);
   if(width===1440&&await dossier.locator('.dossier-opening').getAttribute('data-case-fit')!=='natural'){
    await page.locator('.case-film-opening').evaluate(el=>{const s=el.firstElementChild;scrollTo({top:el.getBoundingClientRect().top+scrollY+(el.offsetHeight-s.offsetHeight)*.6,behavior:'instant'})});
    await page.waitForFunction(()=>Number(document.querySelector('.dossier-opening').style.getPropertyValue('--case-p'))>.45);
    assert.equal(await dossier.locator('.dossier-opening').evaluate(e=>getComputedStyle(e).position),'sticky');
    assert.ok(await dossier.locator('.dossier-opening').evaluate(e=>Number(e.style.getPropertyValue('--case-expand')))>.3,'proof expands with scroll');
    if(p.images.length)assert.equal(await dossier.locator('.dossier-gallery').evaluate(e=>!!e.closest('.dossier-reading')),false,'gallery escapes reading column');
    if(['merit-os','lernio-ai','circuitforge','brace','examverse'].includes(p.slug))await page.screenshot({path:output+'/'+width+'-'+p.slug+'-opening.png'});
   }
   const chapter=dossier.locator('.dossier-chapter').first();await chapter.evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));
   await page.waitForFunction(()=>Number(document.querySelector('.dossier-chapter').style.getPropertyValue('--case-reveal'))>.9);
   assert.ok(await chapter.locator('.chapter-heading h2 .fn-type-word').count()>0);
   if(['merit-os','lernio-ai','circuitforge','brace','examverse'].includes(p.slug))await page.screenshot({path:output+'/'+width+'-'+p.slug+'-chapter.png'});
   assert.deepEqual(errors,[],p.slug+' runtime errors');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto((process.env.TEST_URL||'http://127.0.0.1:4173')+'/project/lernio-ai/');
  await page.locator('[data-case-film-ready]').waitFor();
  assert.notEqual(await page.locator('.dossier-opening').evaluate(e=>getComputedStyle(e).position),'sticky');
  assert.equal(await page.locator('.dossier-device img').evaluate(e=>getComputedStyle(e).filter),'none');
  await page.close();
 }
}finally{await browser.close()}
console.log('All 13 case studies: authentic evidence, chapters, desktop/mobile layout, scroll motion and reduced motion passed');
