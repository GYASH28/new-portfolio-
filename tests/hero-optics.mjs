import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{try{sessionStorage.setItem('notebook-studio-boot','1');sessionStorage.setItem('fn-motion-paused','0')}catch{}});
 const base=process.env.TEST_URL||'http://127.0.0.1:4173';
 for(const path of ['/','/projects/','/about/','/project/brace/']){
  await page.goto(base+path);await page.waitForFunction(()=>!!window.FieldViewportOptics);
  await page.waitForFunction(()=>document.querySelector('main h1'));
  // Directly sample the optics independently of device wheel-event scheduling.
  await page.evaluate(()=>FieldViewportOptics.update(25,false));
  const state=await page.evaluate(()=>({active:document.querySelector('#viewport-optics')?.classList.contains('is-active'),main:getComputedStyle(document.querySelector('main')).filter,portrait:document.querySelector('.portrait-frame')?getComputedStyle(document.querySelector('.portrait-frame')).filter:null,interactive:getComputedStyle(document.querySelector('#viewport-optics')).pointerEvents}));
  assert.equal(state.active,true,path+' overlay absent');assert.equal(state.main,'none');if(state.portrait!==null)assert.equal(state.portrait,'none');assert.equal(state.interactive,'none');
  await page.evaluate(()=>FieldViewportOptics.reset());assert.equal(await page.locator('#viewport-optics').evaluate(e=>e.classList.contains('is-active')),false);
 }
 await page.goto(base+'/');await page.locator('.hero-pin').waitFor();assert.equal(await page.locator('.hero-pin').evaluate(el=>getComputedStyle(el.firstElementChild).position),'sticky');
 await page.mouse.wheel(0,450);
 await page.waitForFunction(()=>document.querySelector('#viewport-optics')?.classList.contains('is-active'),{},{timeout:5000});
 await page.waitForFunction(()=>!document.querySelector('#viewport-optics')?.classList.contains('is-active'),{},{timeout:5000});
 assert.equal(errors.length,0,errors.join('; '));
 console.log('Global optics route, actual wheel, settle and native sticky tests passed');
}finally{await browser.close()}
