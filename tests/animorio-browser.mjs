import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const path of ['/','/projects/','/about/','/contact/','/world/web/','/project/brace/']){
   const response=await page.goto('http://127.0.0.1:4173'+path);assert(response?.ok(),path);
   await page.locator('h1').first().waitFor();
   assert.equal(await page.locator('.fn-animo-pigment,.fn-journey-art,[data-animo-phase],.fn-study-droplet').count(),0);
   if(path==='/')assert.equal(await page.locator('.hero .ideas-disc').count(),1);
   await page.evaluate(()=>scrollTo(0,Math.min(420,document.documentElement.scrollHeight-innerHeight)));
   await page.waitForTimeout(180);
   await page.evaluate(()=>scrollTo(0,0));await page.waitForTimeout(120);
   assert.equal(await page.locator('.fn-animo-pigment,.fn-journey-art,[data-animo-phase]').count(),0);
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path+' overflow');
   assert.deepEqual(errors,[],path+' runtime errors');
  }
  await page.goto('http://127.0.0.1:4173/');await page.locator('.fn-intro').waitFor({state:'detached',timeout:9000});await page.locator('#motion').click();assert.equal(await page.locator('html').evaluate(e=>e.classList.contains('paused')),true);await page.locator('#motion').click();assert.equal(await page.locator('html').evaluate(e=>e.classList.contains('paused')),false);
  if(width===1440){
   await page.locator('.exhibit-pin').evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY+100,behavior:'instant'}));await page.waitForTimeout(300);await page.mouse.move(230,220);await page.locator('.fn-field-cursor[data-visible] .fn-cursor-ring').waitFor();assert.equal(await page.locator('.fn-field-cursor').count(),1);
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(300);await page.locator('.ideas-cta').hover();assert.ok(await page.locator('.ideas-cta').isVisible());
   await page.locator('#motion').click();assert.equal(await page.locator('.fn-field-cursor[data-visible]').count(),0);await page.locator('#motion').click();
   await page.locator('.exhibit-pin').evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY+(e.offsetHeight-innerHeight)*.35,behavior:'instant'}));await page.waitForTimeout(150);
   assert.ok(await page.locator('.exhibit-shot[data-exhibit-culled]').count()>0);assert.equal(await page.locator('.exhibit-track').evaluate(e=>getComputedStyle(e).transform),'none');
  }
  if(width===1440){
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(300);await page.mouse.move(500,400);
   const initialHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
   await page.mouse.wheel(0,500);await page.waitForTimeout(100);
   const during=await page.evaluate(()=>({y:scrollY,stretch:document.querySelector('#main').hasAttribute('data-page-stretch'),scale:getComputedStyle(document.querySelector('#main')).scale,height:document.documentElement.scrollHeight}));
   assert.ok(during.y>0&&during.y<400,'gradual wheel processing: '+during.y);
   assert.ok(during.stretch&&during.scale!=='none','whole page stretches');
   assert.equal(during.height,initialHeight,'stretch must not change scroll range');
   await page.waitForTimeout(1500);
   const y=await page.evaluate(()=>scrollY);assert.ok(y>497&&y<503,'full wheel distance: '+y);
   await page.waitForTimeout(450);assert.equal(await page.locator('#main[data-page-stretch]').count(),0,'page settles');
   await page.mouse.wheel(0,-500);await page.waitForTimeout(1600);assert.ok(await page.evaluate(()=>scrollY)<3,'wheel reversal');
   await page.mouse.wheel(0,500);await page.mouse.wheel(0,500);await page.waitForTimeout(1800);assert.ok(await page.evaluate(()=>Math.abs(scrollY-1000)<3),'accumulated input not capped');
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(900);
   await page.locator('#motion').click();await page.mouse.move(500,400);await page.mouse.wheel(0,400);await page.waitForTimeout(400);
   assert.ok(await page.evaluate(()=>scrollY)>360,'native scroll when paused');await page.locator('#motion').click();
  }
  await page.locator('.exhibit-pin').evaluate(e=>scrollTo({top:e.getBoundingClientRect().top+scrollY+100,behavior:'instant'}));await page.waitForTimeout(300);
  await page.locator('#fn-launch').click();
  await page.locator('#fn-input').fill('Tell me about CircuitForge');
  await page.locator('#fn-form button[type=submit]').click();
  await page.waitForFunction(()=>document.querySelector('#fn-log .fn-message.fn-guide:last-child')!==null||document.querySelectorAll('#fn-log .fn-message.fn-guide').length>=2);
  assert.equal(await page.locator('#fn-panel').evaluate(e=>e.open),true);
  await page.locator('#fn-close').click();await page.waitForFunction(()=>!document.querySelector('#fn-panel').open);
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('http://127.0.0.1:4173/about/');await page.locator('h1').first().waitFor();await page.waitForTimeout(150);
  assert.equal(await page.locator('.fn-animo-surface[data-animo-phase]').count(),0);
  assert.deepEqual(errors,[]);await page.close();
 }
}finally{await browser.close()}
console.log('Animorio route and companion smoke tests passed');
