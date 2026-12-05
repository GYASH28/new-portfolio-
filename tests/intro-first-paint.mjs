import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const dir='docs/verification-artifacts/continuous-story-v7';
fs.mkdirSync(dir,{recursive:true});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let release;const gate=new Promise(r=>release=r);
  await page.route('**/src/intro.mjs*',async r=>{await gate;await r.continue()});
  await page.goto(base+'/',{waitUntil:'commit'});
  await page.waitForFunction(()=>document.documentElement.hasAttribute('data-intro-pending'));
  await page.waitForFunction(()=>!!document.querySelector('.hero'));
  const before=await page.evaluate(()=>{const r=document.documentElement,s=getComputedStyle(r,'::before');return {covered:s.position==='fixed'&&s.backgroundColor==='rgb(20, 43, 44)',body:getComputedStyle(document.body).visibility,film:!!document.querySelector('.fn-intro')}});
  assert.equal(before.covered,true);assert.equal(before.body,'hidden');assert.equal(before.film,false);
  await page.screenshot({path:dir+'/'+width+'-intro-prepaint.jpg',type:'jpeg',quality:70});
  release();
  await page.locator('.fn-intro').waitFor({state:'visible'});
  assert.equal(await page.locator('html').getAttribute('data-intro-pending'),null);
  assert.equal(await page.locator('.fn-intro').evaluate(el=>getComputedStyle(el.querySelector('.fn-v2-ground')).opacity),'1');
  await page.locator('.fn-intro-skip').click();
  await page.locator('.fn-intro').waitFor({state:'detached'});
  assert.equal(await page.locator('body').evaluate(el=>getComputedStyle(el).visibility),'visible');
  await page.reload({waitUntil:'load'});
  assert.equal(await page.locator('html').getAttribute('data-intro-pending'),null);
  assert.equal(await page.locator('.fn-intro').count(),0);
  await page.goto(base+'/about/');
  assert.equal(await page.locator('html').getAttribute('data-intro-pending'),null);
  assert.equal(await page.locator('.fn-intro').count(),0);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 const page=await browser.newPage({reducedMotion:'reduce'});
 await page.goto(base+'/');assert.equal(await page.locator('html').getAttribute('data-intro-pending'),null);
 await page.close();
 console.log('First paint: delayed module, atomic intro handoff, repeat visit, deep route and reduced motion passed.');
}finally{await browser.close()}
