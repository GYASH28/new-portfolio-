import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('src/route-studies.js','utf8'),context);
const choose=context.FieldRouteStudies.choose;
for(const [a,b,kind] of [['home','projects','liquid'],['projects','world/web','match'],['world/web','project/brace','origami'],['project/brace','project/lernio-ai','reconstruct'],['about','contact','ribbon']]){assert.equal(choose(a,b),kind);assert.equal(choose(b,a,true),kind)}
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const url=process.env.TEST_URL||'http://127.0.0.1:4173',dir='docs/verification-artifacts/route-studies';fs.mkdirSync(dir,{recursive:true});
const results=[];
for(const [width,height] of [[1440,900],[390,844]]){
 const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  sessionStorage.setItem('notebook-studio-boot','1');window.__studies=[];
  const orig=document.startViewTransition;
  if(orig)document.startViewTransition=function(cb){const rec={kind:document.documentElement.dataset.routeStudy};window.__studies.push(rec);const vt=orig.call(this,cb);vt.ready.then(()=>{rec.ready=true;rec.animation=getComputedStyle(document.documentElement,'::view-transition-new(root)').animationName;rec.old=getComputedStyle(document.documentElement,'::view-transition-old(root)').animationName},e=>rec.error=String(e));return vt}
 });
 await page.goto(url+'/');await page.locator('.hero-pin').waitFor();
 const nav=page.locator('.dock nav'),mark=await page.evaluate(()=>performance.timeOrigin);
 async function move(path,kind,act){
  await act();
  await page.waitForURL('**'+path);
  await page.waitForFunction(k=>window.__studies.some(r=>r.kind===k&&r.ready),kind);
  await page.waitForTimeout(150);
  await page.screenshot({path:dir+'/'+width+'-'+kind+'.png'});
  await page.waitForFunction(()=>!document.documentElement.dataset.swap);
  assert.equal(await page.evaluate(()=>performance.timeOrigin),mark);
  assert.equal(await page.locator('.fn-study-droplet').count(),0);
 }
 await move('/projects/','liquid',()=>nav.locator('a[href="/projects/"]').click());
 const world=page.locator('#atlas-web .atlas-enter[href="/world/web/"]');await world.scrollIntoViewIfNeeded();
 await move('/world/web/','match',()=>world.click());
 const project=page.locator('a[href^="/project/"]').first();let path=await project.getAttribute('href');
 await move(path,'origami',()=>project.click());
 const next=page.locator('.dossier-next');path=await next.getAttribute('href');
 await move(path,'reconstruct',()=>next.click());
 await move('/about/','origami',()=>nav.locator('a[href="/about/"]').click());
 await move('/contact/','ribbon',()=>nav.locator('a[href="/contact/"]').click());
 const rec=await page.evaluate(()=>window.__studies);assert(rec.every(r=>r.ready&&!r.error),JSON.stringify(rec));assert(rec.some(r=>r.animation?.includes('fn-study-liquid')));assert(rec.some(r=>r.animation?.includes('fn-study-ribbon')));assert(rec.some(r=>r.animation?.includes('fn-study-match')));assert(rec.some(r=>r.old?.includes('fn-study-fold')));assert(rec.some(r=>r.animation?.includes('fn-study-fragments')));
 assert.equal(errors.length,0,errors.join('; '));results.push({width,height,rec});await page.close();
}
await browser.close();fs.writeFileSync(dir+'/report.json',JSON.stringify(results,null,2));console.log('All five native navigation studies passed');
