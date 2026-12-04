import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
const url=process.env.TEST_URL||'http://127.0.0.1:4173',dir='docs/verification-artifacts/particle-navigation';
fs.mkdirSync(dir,{recursive:true});
const results=[];
for(const [width,height] of [[1440,900],[390,844]]){
 const p=await browser.newPage({viewport:{width,height}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{sessionStorage.setItem('notebook-studio-boot','1');Object.defineProperty(document,'startViewTransition',{value:undefined,configurable:true});window.__mark=Math.random()});
 await p.goto(url+'/');const mark=await p.evaluate(()=>window.__mark);
 const nav=p.locator('.dock nav');
 const state=async()=>nav.evaluate(n=>{let a=n.querySelector('[aria-current=page]');return {href:a?.getAttribute('href'),x:parseFloat(n.style.getPropertyValue('--nav-active-x')),w:parseFloat(n.style.getPropertyValue('--nav-active-w')),actualX:a?.offsetLeft,actualW:a?.offsetWidth}});
 let s=await state();assert.equal(s.href,'/');assert.equal(s.x,s.actualX);assert.equal(s.w,s.actualW);
 const transition=async(path,act)=>{
  await act();await p.locator('.fn-route-particles').waitFor({state:'visible'});
  await p.waitForTimeout(220);
  assert(await p.locator('.fn-route-particles').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)),'route field is empty');
  await p.screenshot({path:dir+'/'+width+'-'+path.replaceAll('/','_')+'.png'});
  await p.waitForURL('**'+path);await p.locator('.fn-route-particles').waitFor({state:'detached'});assert.equal(await p.evaluate(()=>window.__mark),mark,'document reloaded');
 };
 await transition('/projects/',()=>nav.locator('a[href="/projects/"]').click());
 s=await state();assert.equal(s.href,'/projects/');assert.equal(s.x,s.actualX);assert.equal(s.w,s.actualW);
 await transition('/about/',()=>nav.locator('a[href="/about/"]').click());
 await transition('/projects/',()=>p.evaluate(()=>history.back()));
 // A second navigation supersedes the first, without a stuck overlay.
 await nav.locator('a[href="/contact/"]').click();await nav.locator('a[href="/about/"]').click();
 await p.waitForURL('**/about/');await p.locator('.fn-route-particles').waitFor({state:'detached'});
 assert.equal(await p.locator('.fn-route-particles').count(),0);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.equal(errors.length,0,errors.join('; '));results.push({width,errors});await p.close();
}
const p=await browser.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
await p.goto(url+'/');await p.locator('.dock nav a[href="/projects/"]').click();await p.waitForURL('**/projects/');assert.equal(await p.locator('.fn-route-particles').count(),0);await p.close();
await browser.close();fs.writeFileSync(dir+'/report.json',JSON.stringify(results,null,2));
console.log('Particle routes without View Transition API, Back, rapid navigation, dock coordinates, reduced motion passed');
