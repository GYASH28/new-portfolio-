import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const dir='docs/verification-artifacts/hero-direction';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [width,height] of [[390,844],[1024,768],[1440,900],[1731,1320]]){
  const page=await browser.newPage({viewport:{width,height}});
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/');await page.locator('.hero-copy h1').waitFor();
  await page.locator('.fn-intro').waitFor({state:'detached'});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>!document.querySelector('.hero')?.classList.contains('boot'));
  const g=await page.evaluate(()=>{
   const hero=document.querySelector('.hero'),copy=hero.querySelector('.hero-copy'),title=copy.querySelector('h1'),portrait=hero.querySelector('.portrait-stage');
   const r=e=>{const a=e.getBoundingClientRect();return {left:a.left,right:a.right,top:a.top,bottom:a.bottom,width:a.width,height:a.height}};
   return {hero:r(hero),copy:r(copy),title:r(title),portrait:r(portrait),lines:[...title.querySelectorAll('.line>span')].map(r),opacity:getComputedStyle(copy).opacity,visible:getComputedStyle(copy).visibility,photo:getComputedStyle(hero.querySelector('.cover-photo')).opacity,extra:getComputedStyle(hero.querySelector('.cover-negative')).display,position:getComputedStyle(hero).position};
  });
  assert.equal(g.opacity,'1');assert.equal(g.visible,'visible');assert.equal(g.photo,'1');assert.equal(g.extra,'none');
  assert.ok(g.copy.width>100&&g.copy.height>100&&g.title.top>=0&&g.title.bottom<=g.hero.bottom,'headline visible');
  assert.ok(g.lines.every(l=>l.left>=-1&&l.right<=width+1),'headline not clipped '+width);
  assert.ok(g.portrait.width>100&&g.portrait.height>100,'portrait visible');
  if(width>=901){assert.equal(g.position,'relative');assert.ok(Math.abs(g.hero.height-height)<3,'full viewport');assert.ok(g.title.right<=g.portrait.left+12,'title and portrait safe areas')}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no overflow '+width);
  assert.equal(await page.locator('.hero').getAttribute('data-cover-revision'),'approved-collage');
  assert.equal(await page.locator('.hero-topic,.hero-static-links,.cover-proof-print').count(),0,'no rejected hero information or bottom strip');
  assert.equal(await page.locator('.vox-cutout').count(),3);
  assert.equal(await page.locator('.vox-chip').count(),0);
  assert.equal(await page.locator('.hero').getAttribute('data-collage-art'),'transparent');
  assert.equal(await page.locator('svg.vox-native-tear').count(),2);
  assert.ok((await page.locator('.vox-native-seam .vox-tear-fill').getAttribute('d')).length>1200,'paper edge is detailed vector geometry');
  const alphaImages=await page.locator('.vox-art').evaluateAll(async els=>Promise.all(els.map(async im=>{await im.decode();return {width:im.naturalWidth,height:im.naturalHeight}})));
  assert.ok(alphaImages.every(im=>im.width>=1000&&im.height>=900),'original-resolution transparent artwork loaded');
  assert.equal(await page.locator('.hero-copy h1').getAttribute('aria-label'),'I build ideas into living systems.');
  for(const [selector,slug] of [['.vox-ai','circuitforge'],['.vox-learn','lernio-ai'],['.vox-assistant','brace']]){
   const a=page.locator(selector);assert.ok((await a.getAttribute('href')).includes(slug));
   assert.ok(await a.isVisible());
   await a.locator('img').evaluate(img=>img.decode());
   const b=await a.boundingBox();assert.ok(b.width>=44&&b.height>=44,'usable cutout target');
  }
  for(const selector of ['.vox-brain img','.vox-building img'])await page.locator(selector).evaluate(img=>img.decode());
  if(width>=901){
   const frame=await page.locator('.portrait-frame').boundingBox();
   assert.ok(frame.width>width*.29&&frame.width<width*.61,'balanced portrait composition');
  }
  await page.screenshot({path:dir+'/'+width+'x'+height+'-blueprint.png'});
  if(width>=901){
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('.vox-assistant-float')).animationName==='vox-assistant-hover');
   const float=await page.locator('.vox-assistant-float').evaluate(el=>getComputedStyle(el).transform);
   await page.waitForTimeout(650);
   assert.notEqual(await page.locator('.vox-assistant-float').evaluate(el=>getComputedStyle(el).transform),float,'AI assistant floats independently');
  }
  if(width>=901){
   await page.mouse.move(width*.7,height*.45);await page.waitForTimeout(500);
   const before=await page.locator('.portrait-frame').evaluate(el=>getComputedStyle(el).transform);
   await page.mouse.move(width*.92,height*.67);await page.waitForTimeout(500);
   assert.notEqual(await page.locator('.portrait-frame').evaluate(el=>getComputedStyle(el).transform),before,'portrait tracks pointer');
   if(width===1440){
    const boundary=await page.locator('.exhibit-pin').evaluate(el=>el.getBoundingClientRect().top+scrollY);
    await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),Math.max(0,boundary-400));
    await page.waitForTimeout(300);
    const result=await page.evaluate(async()=>{
     const frames=[],start=performance.now(),y=scrollY;let previous=0,travelSeen=false;
     await new Promise(resolve=>{function step(t){if(previous)frames.push(t-previous);previous=t;const p=Math.min(1,(t-start)/1800);scrollTo({top:y+p*1100,behavior:'instant'});travelSeen||=document.documentElement.hasAttribute('data-gallery-travel');if(p<1)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)});
     return {travelSeen,frames:frames.length,p95Ms:frames.sort((a,b)=>a-b)[Math.floor(frames.length*.95)],end:scrollY,delta:scrollY-y};
    });
    assert.ok(result.travelSeen,'render-cost mode activates during actual handoff travel');
    assert.ok(Math.abs(result.delta-1100)<2,'scroll distance preserved');
    fs.writeFileSync(dir+'/handoff-performance.json',JSON.stringify(result,null,2));
    console.log('HERO_HANDOFF '+JSON.stringify(result));
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
    await page.waitForTimeout(300);
   }
   await page.emulateMedia({reducedMotion:'reduce'});
   assert.equal(await page.locator('.cover-light-volume').evaluate(el=>getComputedStyle(el).animationName),'none');
   assert.equal(await page.locator('.vox-cutout').first().evaluate(el=>getComputedStyle(el).animationName),'none');
   assert.equal(await page.locator('.vox-assistant-float').evaluate(el=>getComputedStyle(el).animationName),'none');
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close()}
console.log('Refined hero: visible type, responsive geometry, native scroll and original portrait passed');
