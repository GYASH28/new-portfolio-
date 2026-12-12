import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const projects=vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\nPROJECTS');
const paths=['/','/projects/','/work/','/about/','/contact/',...['web','education','engineering','ai'].map(k=>'/world/'+k+'/'),...projects.flatMap(p=>['/project/'+p.slug+'/','/work/'+p.slug+'/'])];
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
fs.mkdirSync('docs/verification-artifacts',{recursive:true});
const failures=[];
for(const width of [360,390,430,768,1024,1280,1440,1920,2560]){
 const page=await browser.newPage({viewport:{width,height:width<768?844:900}});let errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 for(const path of (width===390||width===1440?paths:['/','/projects/','/world/web/','/project/brace/'])){
  errors=[];
  try{
   const response=await page.goto(base+path);assert(response?.ok(),'HTTP '+response?.status());
   await page.locator('h1').first().waitFor();
   assert.equal(await page.locator('h1').count(),1,'h1 count');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
   assert.equal(errors.length,0,errors.join('; '));
   if(path==='/projects/'){
    const map=page.locator('.source-showcase');
    const keys=['web','education','engineering','ai'];
    assert.equal(await map.locator('.source-worlds a[href^="/world/"]').count(),keys.length,'four world routes required');
    for(const key of keys){
     const entrance=map.locator('.source-worlds a[href="/world/'+key+'/"]');
     assert.equal(await entrance.count(),1);
     const target=await entrance.boundingBox();
     assert(target.x>=0&&target.x+target.width<=width+1&&target.height>=44,'entrance clipped or undersized');
    }
    assert.equal(await map.locator('.source-proof-row').count(),3);
    assert.equal(await map.locator('.source-wall-item').count(),13);
    assert.ok(await map.locator('.source-parallax-stage').isVisible());
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   }
   if(path==='/'&&width>=1280&&await page.locator('.exhibit-pin').count()){
    const pin=await page.locator('.exhibit-pin').evaluate(el=>({top:el.getBoundingClientRect().top+scrollY,travel:el.offsetHeight-el.firstElementChild.offsetHeight}));
    assert(pin.travel>0,'exhibition has no scroll travel');
    const poses=[];
    for(const q of [.05,.5,.95]){
     await page.evaluate(y=>scrollTo(0,y),pin.top+pin.travel*q);await page.waitForTimeout(600);
     const state=await page.locator('#selected').evaluate(el=>({bounds:el.getBoundingClientRect().toJSON(),p:Number(el.parentElement.style.getPropertyValue('--p')),slides:[...el.querySelectorAll('.exhibit-shot:not([data-exhibit-culled])')].map(s=>({index:Number(s.dataset.exhibitIndex),pose:s.style.transform})),width:innerWidth,height:innerHeight}));
     assert(Math.abs(state.bounds.top)<3&&Math.abs(state.bounds.height-state.height)<3,'exhibition not fullscreen '+JSON.stringify(state));
     assert(state.slides.length>=1&&state.slides.length<=3,'active exhibition slide culling');
     assert(state.slides.every(s=>s.pose.startsWith('translate3d(')),'missing per-slide scroll transform');poses.push(state.p);
    }
    assert(poses[0]<poses[1]&&poses[1]<poses[2],'exhibition scroll progress must advance');
    assert.equal(await page.locator('.exhibit-shot').count(),5);
   }
   if(path.startsWith('/world/')&&await page.locator('.sp-stage').count()){
    const progress=await page.locator('.sp-travel').evaluate(el=>{const s=el.querySelector('.sp-stage');return {top:el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(s).top)||0),distance:el.offsetHeight-s.offsetHeight}});
    assert(progress.distance>0,'no camera travel');
    await page.evaluate(y=>scrollTo(0,y),progress.top+progress.distance*.5);
    await page.waitForTimeout(550);
    const bounds=await page.locator('.sp-viewport').evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,w:innerWidth,h:innerHeight}});
    assert(Math.abs(bounds.left)<2&&Math.abs(bounds.right-bounds.w)<2&&Math.abs(bounds.top)<3&&Math.abs(bounds.bottom-bounds.h)<3,'world not full bleed '+JSON.stringify(bounds));
    const observed=[];
    for(const f of [.1,.5,.9]){await page.evaluate(y=>scrollTo(0,y),progress.top+progress.distance*f);await page.waitForTimeout(550);observed.push(await page.locator('.sp-stage').evaluate(el=>Number(el.style.getPropertyValue('--sp'))))}
    assert(observed[0]<observed[1]&&observed[1]<observed[2],JSON.stringify(observed));
    await page.locator('[data-sp-jump]').first().click();await page.waitForTimeout(750);
    assert.equal(await page.locator('[data-sp-jump]').first().getAttribute('aria-pressed'),'true');
   }
   if([390,1440].includes(width)&&['/','/projects/','/world/web/','/world/education/','/world/engineering/','/world/ai/','/project/brace/'].includes(path))await page.screenshot({path:'docs/verification-artifacts/'+width+'-'+(path.replaceAll('/','-')||'home')+'.png'});
  }catch(e){failures.push(width+' '+path+' '+e.message)}
 }
 await page.close();
}
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
try{await p.goto(base+'/world/web/');assert(await p.locator('.sp-object').count()===5);assert(await p.locator('.sp-stage').evaluate(el=>getComputedStyle(el).position!=='sticky'));}catch(e){failures.push('Reduced motion: '+e.message)}
const chat=await browser.newPage({viewport:{width:1440,height:900}});try{
 const errors=[];chat.on('pageerror',e=>errors.push(e.message));
 await chat.goto(base+'/');await chat.locator('.fn-intro').waitFor({state:'detached'});await chat.evaluate(()=>scrollTo(0,Math.ceil(document.querySelector('.hero-pin').offsetHeight+innerHeight*.25)));await chat.locator('#fn-launch').waitFor();
 assert.equal(await chat.locator('#fn-assistant').count(),1,'duplicate assistant');
 await chat.locator('#fn-launch').click();await chat.locator('#fn-panel').waitFor();
 await chat.waitForFunction(()=>{const c=document.querySelector('#fn-panel .pip-art svg'),a=document.querySelector('#fn-panel [data-guide-avatar] img');return (c&&!c.hidden)||(a?.complete&&a.naturalWidth>0)});
 const input=chat.locator('#fn-input');await input.fill('What is Lernio AI?');await input.press('Enter');
 assert(await chat.locator('#fn-log').innerText().then(t=>t.includes('Lernio AI')));
 await input.fill('How was it built?');await input.press('Enter');await chat.locator('#fn-log .fn-guide').filter({hasText:'PostgreSQL'}).first().waitFor();assert((await chat.locator('#fn-log').innerText()).includes('PostgreSQL'));
 await input.fill('B.R.A.C.E. vs BRACE Brain');await input.press('Enter');
 await chat.locator('#fn-log .fn-guide a[href$="/project/brace-brain/"]').first().waitFor();
 assert(await chat.locator('#fn-log .fn-message').last().locator('a[href$="/project/brace-brain/"]').count());
 await chat.screenshot({path:'docs/verification-artifacts/chatbot-1440.png'});
 await input.press('Escape');await chat.locator('#fn-panel').waitFor({state:'hidden'});
 await chat.goto(base+'/about/');await chat.locator('#fn-launch').click();await chat.waitForFunction(()=>document.querySelector('#fn-context-title')?.textContent==='About',{},{timeout:5000});assert((await chat.locator('#fn-log').innerText()).includes('BRACE Brain'),'session history lost');
 assert.equal(errors.length,0,errors.join('; '));
}catch(e){failures.push('Chatbot: '+e.message)}await chat.close();
const mobileChat=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});try{
 await mobileChat.goto(base+'/');await mobileChat.locator('.fn-intro').waitFor({state:'detached'});await mobileChat.evaluate(()=>scrollTo(0,Math.ceil(document.querySelector('.hero-pin').offsetHeight+innerHeight*.25)));await mobileChat.locator('#fn-launch').click();const rect=await mobileChat.locator('#fn-panel').boundingBox();assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=391&&rect.y+rect.height<=844,'chat overflow');
 assert(await mobileChat.locator('.pip-art').evaluate(el=>el.hasAttribute('data-rest')),'reduced motion avatar not static');
 await mobileChat.screenshot({path:'docs/verification-artifacts/chatbot-390.png'});
}catch(e){failures.push('Mobile chat: '+e.message)}await mobileChat.close();

/* Cinematic opening: real timeline samples, video and session/skip contracts. */
for(const width of [390,1440]){
 const height=width===390?844:900;
 const context=await browser.newContext({viewport:{width,height},recordVideo:{dir:'docs/verification-artifacts/intro-video',size:{width,height}}});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 try{
  await page.goto(base+'/?intro=1',{waitUntil:'domcontentloaded'});
  const intro=page.locator('[data-test-intro]');await intro.waitFor({state:'attached'});
  assert.equal(await page.locator('.fn-v2-pieces path').count(),3,'three logo construction pieces');
  assert.equal(await page.locator('.fn-v2-ground').count(),1,'intro ground missing');
  assert.equal(await page.locator('.fn-v2-title').count(),2,'editorial typography missing');
  assert.equal(await page.locator('.fn-v2-shutters i').count(),9,'cinematic handoff missing');
  await page.waitForFunction(()=>document.querySelector('[data-test-intro]')?.hasAttribute('data-running'));
  const total=await intro.evaluate(el=>parseFloat(el.style.getPropertyValue('--intro-time')));
  assert(total<=(width===390?3000:4500),'intro duration exceeds budget');
  const start=Date.now();
  for(const [label,fraction] of [['construction',.30],['type-specimen',.60],['handoff',.76],['hero',.93]]){
   const remaining=start+total*fraction-Date.now();if(remaining>0)await page.waitForTimeout(remaining);
   if(label==='construction')assert.ok(await page.locator('.fn-v2-logo').isVisible(),'construction mark not rendered');
   if(label==='type-specimen')assert.ok(await page.locator('.fn-v2-title').first().isVisible(),'title not rendered');
   await page.screenshot({path:'docs/verification-artifacts/intro-'+width+'-'+label+'.png'});
  }
  await intro.waitFor({state:'detached',timeout:5500});assert.equal(await page.locator('html.fn-intro-playing').count(),0,'intro state retained');
  await page.goto(base+'/');await page.waitForTimeout(450);assert.equal(await intro.count(),0,'intro replayed in same session');
  await page.goto(base+'/?intro=1');await intro.waitFor({state:'attached'});await page.keyboard.press('Escape');await intro.waitFor({state:'detached'});
  await page.goto(base+'/?intro=1');await intro.waitFor({state:'attached'});await page.locator('.fn-intro-skip').click();await intro.waitFor({state:'detached'});
  assert.equal(await page.locator('main h1').count(),1,'underlying hero missing');
  assert.equal(errors.length,0,errors.join('; '));
 }catch(e){failures.push('Intro '+width+': '+e.message)}finally{await context.close()}
}
const reducedIntro=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
try{await reducedIntro.goto(base+'/?intro=1',{waitUntil:'domcontentloaded'});await reducedIntro.waitForTimeout(450);assert.equal(await reducedIntro.locator('[data-test-intro]').count(),0,'reduced intro persists');assert.equal(await reducedIntro.locator('.fn-intro-v2').count(),0,'reduced motion showed moving intro')}catch(e){failures.push('Reduced intro: '+e.message)}finally{await reducedIntro.close()}

await browser.close();
fs.writeFileSync('docs/verification-artifacts/results.json',JSON.stringify({failures},null,2));
if(failures.length){console.error(failures);process.exitCode=1}else console.log('Route, width, station scroll and reduced-motion checks passed');
