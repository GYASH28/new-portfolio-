import {chromium} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const data=vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\n({PROJECTS,ASSETS})');
const root=path.resolve('site'),url=process.env.TEST_URL||'http://127.0.0.1:4173';
const routes=['/','/projects/','/about/','/contact/',...['web','education','engineering','ai'].map(k=>'/world/'+k+'/'),...data.PROJECTS.map(p=>'/project/'+p.slug+'/')];
const out='docs/verification-artifacts/deep-qa';fs.mkdirSync(out,{recursive:true});
const issues=[],results=[],refs=new Set();
function walk(v){if(typeof v==='string'&&/^\/?assets\//.test(v))refs.add(v.replace(/^\//,''));else if(v&&typeof v==='object')Object.values(v).forEach(walk)}
walk(data.PROJECTS);walk(data.ASSETS);
assert.equal(new Set(data.PROJECTS.map(p=>p.slug)).size,data.PROJECTS.length);
assert(data.PROJECTS.every(p=>['web','education','engineering','ai'].includes(p.archive?.group)));
for(const p of refs)assert(fs.existsSync(path.join(root,(data.ASSETS[p]||p).replace(/^\//,''))),'missing registry asset '+p);
for(const route of routes){const shell=fs.readFileSync(path.join(root,route,'index.html'),'utf8');assert(shell.includes('field-notes.bundle.css'),'bundle absent '+route);assert.equal((shell.match(/rel="stylesheet"/g)||[]).length,1,'multiple blocking sheets '+route);assert(shell.includes('<h1>'),'no-JS heading absent '+route)}
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
for(const [width,height] of [[390,844],[1440,900]]){
 const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
 const page=await context.newPage();let errors=[],responses=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.url().startsWith(url)&&r.status()>=400)responses.push(r.status()+' '+r.url())});page.on('requestfailed',r=>{if(r.url().startsWith(url)&&r.failure()?.errorText!=='net::ERR_ABORTED')requests.push(r.url()+' '+r.failure()?.errorText)});
 await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
 for(const route of routes){
  errors=[];responses=[];requests=[];
  try{
   const res=await page.goto(url+route);assert(res?.ok(),'HTTP '+res?.status());await page.locator('main h1').waitFor();
   for(const theme of ['blueprint','paper']){
    if(await page.evaluate(()=>document.documentElement.dataset.theme)!==theme)await page.locator('#theme').click();
    await page.waitForTimeout(120);
    const state=await page.evaluate(()=>{const main=document.querySelector('main'),ids=[...document.querySelectorAll('[id]')].map(e=>e.id),seen=new Set(),dupes=ids.filter(id=>seen.has(id)||!seen.add(id));const broken=[...main.querySelectorAll('img[src]')].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src'));const unnamed=[...main.querySelectorAll('button,a[href]')].filter(e=>e.getClientRects().length&&!e.textContent.trim()&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')&&!e.querySelector('img[alt]:not([alt=""])')).map(e=>e.outerHTML.slice(0,240));return {h1:main.querySelectorAll('h1').length,overflow:document.documentElement.scrollWidth-innerWidth,dupes,broken,unnamed}});
    const axe=(await new AxeBuilder({page}).analyze()).violations.filter(v=>['critical','serious'].includes(v.impact)).map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}));
    const row={route,width,theme,...state,axe};results.push(row);
    if(state.h1!==1||state.overflow>1||state.dupes.length||state.broken.length||state.unnamed.length||axe.length)issues.push(row);
    if(['/', '/projects/','/world/web/','/project/brace/','/about/','/contact/'].includes(route))await page.screenshot({path:out+'/'+width+'-'+theme+'-'+route.replaceAll('/','-')+'.png'});
   }
   if(errors.length||responses.length||requests.length)issues.push({route,width,errors,responses,requests});
  }catch(e){issues.push({route,width,error:e.message})}
 }
 await page.goto(url+'/contact/');const form=page.locator('[data-contact-form]');
 assert.equal(await form.evaluate(e=>e.checkValidity()),false);
 await form.locator('[name=email]').fill('qa@example.invalid');await form.locator('[name=subject]').fill('QA draft');await form.locator('[name=message]').fill('Local test only');
 assert.equal(await form.evaluate(e=>e.checkValidity()),true);
 await form.locator('[name=website]').evaluate(e=>e.value='bot');
 await form.locator('button[type=submit]').click();assert((await form.locator('[data-contact-status]').innerText()).includes('Could not prepare'));
 await context.close();
}
const nojs=await browser.newContext({javaScriptEnabled:false});const p=await nojs.newPage();for(const route of routes){await p.goto(url+route);assert.equal(await p.locator('main h1').count(),1,'no-JS heading '+route);assert(await p.locator('main a[href="/projects/"]').count()>0,'no-JS navigation '+route)}await nojs.close();
await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify({routes:routes.length,checks:results.length,registryAssets:refs.size,issues,results},null,2));console.log(JSON.stringify({routes:routes.length,checks:results.length,issues:issues.length,registryAssets:refs.size,details:issues.slice(0,15)}));if(issues.length)process.exitCode=1;
