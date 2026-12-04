import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
const base=process.env.TEST_URL, out=process.env.CAPTURE_DIR;
const b=await chromium.launch({executablePath:process.env.CHROMIUM_BIN||undefined,headless:true,args:['--no-sandbox']});
const output=[];
for(const theme of ['blueprint','paper']) for(const route of ['/','/projects/','/world/web/','/project/circuitforge/','/about/','/contact/']){
 const context=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});const page=await context.newPage();
 await page.goto(base+route);
 await page.evaluate(t=>{document.documentElement.dataset.theme=t},theme);
 const a=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
 const layout=await page.evaluate(()=>{
  const first=document.querySelector('main h1'), dock=document.querySelector('.dock').getBoundingClientRect(), selectors=['.sp-back','.dossier-back','#theme','#motion','#search-open'];
  const visible=[...document.querySelectorAll('main img:not([aria-hidden=true])')].filter(x=>!x.closest('[aria-hidden=true]'));
  return {h1:document.querySelectorAll('main h1').length,title:document.title,mainHeadingTop:first?.getBoundingClientRect().top,headerBottom:dock.bottom,meaningfulAlt:visible.filter(e=>!e.hasAttribute('alt')).map(x=>x.getAttribute('src')),targets:selectors.flatMap(s=>[...document.querySelectorAll(s)].map(x=>[s,x.getBoundingClientRect().width,x.getBoundingClientRect().height])).filter(x=>x[1]&&x[2])};
 });
 output.push({route,theme,layout,violations:a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.slice(0,5).map(x=>({target:x.target,summary:x.failureSummary}))}))});
 await context.close();
}
const page=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
await page.addInitScript(()=>{window.eventSamples=[];try{new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.interactionId)window.eventSamples.push({id:e.interactionId,name:e.name,duration:e.duration})}).observe({type:'event',buffered:true,durationThreshold:16})}catch{}});
const session=await page.context().newCDPSession(page);await session.send('Emulation.setCPUThrottlingRate',{rate:4});
await page.goto(base+'/');await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1000);
const frame=await page.evaluate(()=>new Promise(resolve=>{const out=[],start=performance.now();let prev=start;function run(t){if(t>prev)out.push(t-prev);prev=t;scrollTo(0,Math.min(document.documentElement.scrollHeight,((t-start)/2400)*2300));if(t-start<2400)requestAnimationFrame(run);else {out.sort((a,b)=>a-b);resolve({p95:out[Math.ceil(.95*out.length)-1],n:out.length})}}requestAnimationFrame(run)}));
await page.locator('#theme').click();await page.locator('#motion').click();await page.locator('#search-open').click();await page.keyboard.press('Escape');await page.waitForTimeout(250);
const eventTiming=await page.evaluate(()=>window.eventSamples);await b.close();
fs.writeFileSync(out+'/axe-and-motion.json',JSON.stringify({routes:output,scrollFrameP95_4x:frame,eventTiming,fieldINP:null},null,2));
console.log(JSON.stringify({checked:output.length,violations:output.flatMap(x=>x.violations.map(v=>[x.route,x.theme,v.id,v.impact])),frame,eventTiming}));
