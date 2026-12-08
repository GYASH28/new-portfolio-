import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const dir='docs/verification-artifacts/hero-direction';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [width,height] of [[390,844],[768,1024],[1024,768],[1366,768],[1440,900],[1672,941],[1920,1080],[2560,1330]]){
  const page=await browser.newPage({viewport:{width,height}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  await page.goto(base+'/');await page.locator('.fn-ideas-hero h1').waitFor();await page.locator('.fn-intro').waitFor({state:'detached'});await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>!document.querySelector('.hero')?.classList.contains('boot'));
  await page.mouse.move(width/2,height/2);
  await page.waitForTimeout(850);
  const g=await page.evaluate(()=>{
   const hero=document.querySelector('.fn-ideas-hero');const rect=e=>{const a=e.getBoundingClientRect();return {left:a.left,right:a.right,top:a.top,bottom:a.bottom,width:a.width,height:a.height}};
   return {hero:rect(hero),portrait:rect(hero.querySelector('.ideas-portrait')),words:[...hero.querySelectorAll('.ideas-word,.ideas-into')].map(rect),cta:rect(hero.querySelector('.ideas-cta')),position:getComputedStyle(hero).position};
  });
  assert.equal(g.position,'sticky','mist handoff requires a sticky hero');assert.ok(g.portrait.width>100&&g.portrait.height>100,'portrait visible');
  assert.ok(Math.abs((g.portrait.left+g.portrait.right)/2-width/2)<4,'portrait horizontally centered '+width+' '+JSON.stringify(g.portrait));
  assert.ok(g.words.every(l=>l.left>=-1&&l.right<=width+1),'headline not clipped '+width+' '+JSON.stringify(g.words));
  assert.ok(g.cta.width>=44&&g.cta.height>=44&&g.cta.bottom<=g.hero.bottom,'CTA reachable');
  if(width>=901)assert.ok(Math.abs(g.hero.height-height)<3,'full viewport');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no overflow '+width);
  assert.equal(await page.locator('.ideas-heading').getAttribute('aria-label'),'Ideas into systems');
  assert.equal(await page.locator('.hero h1').count(),1);
  assert.equal(await page.locator('.hero .hero-subline,.hero .cover-kicker,.hero .cover-note').count(),0);
  assert.equal(await page.locator('svg.ideas-paper').count(),2);
  assert.ok((await page.locator('.ideas-paper.back g path').first().getAttribute('d')).length>150,'native irregular edge');
  for(const [selector,slug] of [['.ideas-systems','circuitforge'],['.ideas-learning','lernio-ai'],['.ideas-assistant','brace']]){
   const a=page.locator(selector);assert.ok((await a.getAttribute('href')).includes(slug));
   const asset=await a.locator('img').evaluate(async im=>{await im.decode();return {w:im.naturalWidth,h:im.naturalHeight}});assert.ok(asset.w>100&&asset.h>100);
   const b=await a.boundingBox();assert.ok(b.width>=44&&b.height>=44,'usable cutout target');
  }
  for(const selector of ['.ideas-brain img','.ideas-building img','.ideas-portrait img'])await page.locator(selector).evaluate(img=>img.decode());
  await page.screenshot({path:dir+'/'+width+'x'+height+'-ideas.png'});
  if(width>=901){
   const float=page.locator('.ideas-assistant .ideas-float');
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('.ideas-assistant .ideas-float')).animationName==='ideas-editorial-float');
   const before=await float.evaluate(el=>getComputedStyle(el).translate);await page.waitForTimeout(650);
   assert.notEqual(await float.evaluate(el=>getComputedStyle(el).translate),before,'AI assistant floats independently');
   await page.mouse.move(width*.65,height*.45);await page.waitForTimeout(300);const a=await page.locator('.ideas-portrait').evaluate(el=>el.style.getPropertyValue('--mx'));
   await page.mouse.move(width*.92,height*.66);await page.waitForTimeout(300);assert.notEqual(await page.locator('.ideas-portrait').evaluate(el=>el.style.getPropertyValue('--mx')),a,'pointer depth updates');
   await page.locator('.fn-editor-cursor[data-visible]').waitFor({state:'attached'});
   assert.equal(await page.locator('.fn-editor-cursor').evaluate(e=>getComputedStyle(e).visibility),'visible','custom cursor must render on hero');
   assert.equal(await page.locator('.fn-editor-point').evaluate(e=>getComputedStyle(e).display),'block');
   const hero=page.locator('.hero');const pos=await hero.evaluate(el=>el.getBoundingClientRect().top);
   await page.evaluate(()=>scrollTo({top:200,behavior:'instant'}));await page.waitForTimeout(250);
   assert.ok(Math.abs(pos-(await hero.evaluate(el=>el.getBoundingClientRect().top)))<3,'hero remains pinned while mist approaches');assert.equal(await page.locator('.fn-hero-mist > i') .count(),6,'six distinct atmospheric layers');assert.ok(await page.locator('.fn-hero-mist').evaluate(el=>Number(getComputedStyle(el.querySelector('.mist-core')).opacity)>.08),'sky visible during hold');
   await page.waitForFunction(()=>[...document.querySelectorAll('.fn-hero-mist img')].length===6&&[...document.querySelectorAll('.fn-hero-mist img')].every(img=>img.complete&&img.naturalWidth===2172));
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(250);
  }
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.locator('.ideas-assistant .ideas-float').evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.locator('.ideas-cta').click();await page.waitForURL('**/projects/**');assert.ok(await page.locator('main h1').first().isVisible(),'CTA opens projects');
  assert.deepEqual(errors,[]);await page.close();
 }
}finally{await browser.close()}
console.log('Ideas into Systems: responsive centered hero, native paper, original assets, links, pointer depth and reduced motion passed');
