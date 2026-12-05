import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const results={};
const routes=['/','/projects/','/world/web/','/about/','/project/brace/','/contact/'];
const percentile=(a,q)=>a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*q))]??0;
try{
 for(const [label,base] of [['before','http://127.0.0.1:4174'],['after','http://127.0.0.1:4173']]){
  results[label]={};
  for(const route of routes){
   const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
   await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   const cdp=await page.context().newCDPSession(page);
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
   await page.goto(base+route+'?perf=1');await page.locator('h1').first().waitFor();
   await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(350);
   const result=await page.evaluate(async()=>{
    const times=[],tasks=[];let last=0,observer;
    try{observer=new PerformanceObserver(l=>tasks.push(...l.getEntries().map(e=>e.duration)));observer.observe({type:'longtask',buffered:false})}catch{}
    const max=Math.max(0,document.documentElement.scrollHeight-innerHeight);
    const duration=Math.max(2200,max/1250*1000/.85);const start=performance.now();
    await new Promise(resolve=>{function step(t){if(last)times.push(t-last);last=t;let p=Math.min(1,(t-start)/duration);window.scrollTo({top:max*(p<=.85?p/.85:1-(p-.85)/.15*.18),behavior:'instant'});if(p<1)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)});
    observer?.disconnect();return {times,tasks,max,work:window.FieldScrollTiming||[]};
   });
   const a=result.times;results[label][route]={frames:a.length,medianMs:+percentile(a,.5).toFixed(2),p95Ms:+percentile(a,.95).toFixed(2),over33ms:a.filter(x=>x>33.4).length,longTasks:result.tasks.length,scrollPx:result.max,jsP95Ms:result.work.length?+percentile(result.work,.95).toFixed(2):null,errors};
   console.log('SCROLL_METRIC '+label+' '+route+' '+JSON.stringify(results[label][route]));
   if(label==='after')assert.deepEqual(errors,[],route+' runtime errors');
   await page.close();
  }
 }
}finally{await browser.close();fs.mkdirSync('docs/verification-artifacts/continuous-story-v7',{recursive:true});fs.writeFileSync('docs/verification-artifacts/continuous-story-v7/scroll-performance.json',JSON.stringify(results,null,2))}
