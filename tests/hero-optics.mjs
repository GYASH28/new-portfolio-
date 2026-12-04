import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const dir='docs/verification-artifacts/hero-optics';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const report=[],failures=[];
for(const [width,height] of [[1440,900],[390,844]]){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,recordVideo:{dir,size:{width,height}}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 try{
  await page.addInitScript(()=>{sessionStorage.setItem('notebook-studio-boot','1');sessionStorage.setItem('fn-motion-paused','0')});
  await page.goto(process.env.TEST_URL||'http://127.0.0.1:4173/');
  await page.locator('.hero-optical-art').waitFor();
  await page.waitForFunction(()=>document.querySelector('.hero')?.style.getPropertyValue('--mx')!=='');
  const pin=page.locator('.hero-pin');
  const geometry=await pin.evaluate(el=>({travel:el.offsetHeight-el.firstElementChild.offsetHeight,top:el.getBoundingClientRect().top+scrollY,sticky:getComputedStyle(el.firstElementChild).position}));
  assert.equal(geometry.sticky,'sticky');assert(geometry.travel>height*.65,'pin travel missing');
  const samples=[];
  for(const p of [0,.16,.29,.4,.54,.69,.84,.94,1,.54,0]){
   await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),geometry.top+geometry.travel*p);
   await page.waitForFunction(p=>Math.abs(Number(document.querySelector('.hero-pin').style.getPropertyValue('--hero-progress'))-p)<.018,p,{timeout:5000});
   await page.waitForTimeout(180);
   const state=await pin.evaluate(el=>{const q=s=>el.querySelector(s),style=getComputedStyle(el);return {
    p:Number(style.getPropertyValue('--hero-progress')),zoom:Number(style.getPropertyValue('--camera-zoom')),cardScale:Number(style.getPropertyValue('--camera-card-scale')),
    lens:Number(q('.hero-lens-displacement').getAttribute('scale')),filter:getComputedStyle(q('.hero-optical-art')).filter,
    stickyTop:q('.hero').getBoundingClientRect().top,artTransform:getComputedStyle(q('.hero-optical-art')).transform,
    cardTransform:getComputedStyle(q('.cover-project')).transform,cardRect:q('.cover-project').getBoundingClientRect().toJSON(),
    copyRect:q('.hero-copy').getBoundingClientRect().toJSON(),project:q('.cover-project').dataset.project,
    map:q('.hero-lens-map').getAttribute('href')?.startsWith('data:image/png;'),overflow:document.documentElement.scrollWidth>innerWidth+1,
   }});
   samples.push(state);await page.screenshot({path:dir+'/'+width+'-'+samples.length+'-'+p+'.png'});
   assert(state.map,'radial displacement map was not constructed');assert(!state.overflow,'horizontal overflow');
   if(p>.01&&p<.94){assert(Math.abs(state.stickyTop)<2,'sticky stage drift');assert(state.lens>.01&&state.filter.includes('fn-hero-fisheye'),'actual filter not active')}
   if(p===0||p===1){assert(state.lens<.015,'lens should settle at endpoints')}
  }
  assert(Math.max(...samples.map(x=>x.zoom))>1.3);assert(Math.min(...samples.map(x=>x.zoom))<.77);
  assert(Math.max(...samples.map(x=>x.cardScale))>1.8);assert.equal(new Set(samples.map(x=>x.project)).size,3);
  assert.equal(samples[4].project,samples[9].project,'reverse scroll changed the selected project');
  assert.equal(samples[0].project,samples[10].project,'reverse scroll did not restore the opening state');
  await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),geometry.top+geometry.travel*.54);await page.waitForTimeout(600);
  await page.locator('#motion').click();await page.waitForTimeout(300);
  assert(await page.locator('.hero-static-links').isVisible(),'paused content equivalent missing');
  assert.equal(await page.locator('.hero-optical-art').evaluate(e=>getComputedStyle(e).filter),'none');
  assert.notEqual(await pin.evaluate(e=>getComputedStyle(e.firstElementChild).position),'sticky');
  assert.equal(errors.length,0,errors.join('; '));report.push({width,height,geometry,samples,errors});
 }catch(err){failures.push(width+': '+err.message)}finally{await page.close()}
}
await browser.close();fs.writeFileSync(dir+'/report.json',JSON.stringify({report,failures},null,2));console.log(JSON.stringify({viewports:report.length,failures}));if(failures.length)process.exitCode=1;
