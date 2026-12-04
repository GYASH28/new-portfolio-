import {chromium,firefox,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const dir='docs/verification-artifacts';
fs.mkdirSync(dir,{recursive:true});
const results=[];
const engines={chromium,firefox,webkit};
const requested=process.env.TEST_BROWSERS?.split(',')||Object.keys(engines);
for(const name of requested){
 const type=engines[name];assert(type,'Unknown browser '+name);
 const executablePath=name==='chromium'?(process.env.CHROMIUM_BIN||undefined):undefined;
 const browser=await type.launch({headless:true,executablePath});
 const context=await browser.newContext({viewport:{width:1440,height:900}});const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.type()+': '+m.text())});
 try{
 await page.goto(base+'/');await page.locator('#main h1').waitFor();await page.evaluate(()=>window.__fnIdentity=crypto.randomUUID());const identity=await page.evaluate(()=>window.__fnIdentity);
 await page.locator('a[href="/projects/"]').first().click();await page.waitForURL('**/projects/');await page.locator('#main h1').waitFor();assert.equal(await page.evaluate(()=>window.__fnIdentity),identity,'navigation reloaded document');
 await page.goto(base+'/project/lernio-ai/');await page.locator('#main h1').waitFor();await page.evaluate(()=>window.__fnIdentity=crypto.randomUUID());const caseIdentity=await page.evaluate(()=>window.__fnIdentity);
 const next=page.locator('.dossier-next');await next.scrollIntoViewIfNeeded();await next.click();await page.waitForFunction(()=>location.pathname!=='/project/lernio-ai/');await page.waitForTimeout(700);assert.equal(await page.evaluate(()=>window.__fnIdentity),caseIdentity);
 await page.goBack();await page.waitForURL('**/project/lernio-ai/');await page.waitForTimeout(600);assert.equal(await page.evaluate(()=>window.__fnIdentity),caseIdentity);await page.goForward();await page.waitForFunction(()=>location.pathname!=='/project/lernio-ai/');
 await page.goto(base+'/project/lernio-ai/');await page.locator('[data-image]').first().click();await page.keyboard.press('ArrowRight');assert((await page.locator('#lightbox p').innerText()).includes('2 /'));await page.keyboard.press('Escape');assert(await page.locator('#lightbox').isHidden());
 await page.keyboard.press('Control+k');await page.locator('#palette-input').fill('CircuitForge');assert(await page.locator('#palette-input').getAttribute('aria-activedescendant'));await page.keyboard.press('Enter');await page.waitForURL('**/project/circuitforge/');
 await page.locator('#fn-launch').waitFor();await page.locator('#fn-launch').click();await page.locator('#fn-expand').click();assert.equal(await page.locator('#fn-expand').getAttribute('aria-pressed'),'true');await page.locator('#fn-roam').click();assert.equal(await page.locator('#fn-roam').getAttribute('aria-pressed'),'false');await page.locator('#fn-close').click();
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('a[href="/about/"]').first().click();await page.waitForURL('**/about/');assert(await page.locator('#main h1').isVisible());
 for(const width of [360,390,430,768,1024,1280,1440,1920,2560]){await page.setViewportSize({width,height:900});await page.goto(base+'/project/merit-os/');await page.locator('#main h1').waitFor();assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width)}
 const violations=(await new AxeBuilder({page}).analyze()).violations.filter(v=>['serious','critical'].includes(v.impact)).map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));
 results.push({browser:name,errors,violations});
 }catch(e){results.push({browser:name,error:e.message,errors})}finally{await browser.close()}
}
fs.writeFileSync(dir+'/upgrade-results.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));if(results.some(r=>r.error||r.errors.length||r.violations?.length))process.exitCode=1;
