import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const baseline=process.argv.includes('--baseline'),dir=process.env.HERO_AUDIT_DIR||(baseline?'docs/baseline-hero':'docs/verification-artifacts/hero');
fs.mkdirSync(dir,{recursive:true});
const base=process.env.TEST_URL||'http://127.0.0.1:4173', browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
const reports=[],failures=[];
for(const [width,height] of [[1440,900],[1280,720],[1920,1080],[768,1024],[430,932],[390,844],[360,740]]){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<=768,isMobile:width<=768,deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(['error','warning'].includes(m.type()))errors.push(m.text())});
 try{
 await page.addInitScript(()=>{try{sessionStorage.setItem('notebook-studio-boot','1')}catch{}});
 await page.goto(base+'/');await page.locator('.hero-pin').waitFor();
 if(!baseline){
 await page.waitForFunction(()=>{const hero=document.querySelector('.hero');return hero&&hero.style.getPropertyValue('--mx')!==''},{},{timeout:5000});
 const before=await page.locator('.hero').evaluate(e=>e.style.getPropertyValue('--mx'));
 await page.mouse.move(width*.87,height*.42);await page.waitForTimeout(400);
 const after=await page.locator('.hero').evaluate(e=>e.style.getPropertyValue('--mx'));
 if(width>768)assert.notEqual(after,before,'shared scheduler/pointer motion stalled');
 assert.equal(errors.length,0,errors.join('; '));
 }
 const info=await page.locator('.hero-pin').evaluate(el=>({height:el.getBoundingClientRect().height-Math.max(0,-parseFloat(getComputedStyle(el).marginBottom||0)),stage:el.firstElementChild.getBoundingClientRect().height,top:el.getBoundingClientRect().top+scrollY}));
 const travel=Math.max(0,info.height-info.stage),samples=[];
 async function sample(y){await page.evaluate(y=>scrollTo(0,y),Math.round(y));await page.waitForTimeout(440);return page.evaluate(()=>{
 const q=s=>document.querySelector(s),box=e=>e?e.getBoundingClientRect().toJSON():null,pin=q('.hero-pin'),card=q('.cover-project');
 return {y:scrollY,p:Number(getComputedStyle(pin).getPropertyValue('--p')),beat:pin.dataset.beat,step:pin.dataset.step,project:card?.dataset.project,href:card?.getAttribute('href'),caption:card?.querySelector('.hero-card-name')?.textContent,note:q('.cover-note')?.textContent,opacity:Math.min(...[...document.querySelectorAll('.hero h1 .line>span')].map(e=>Number(getComputedStyle(e).opacity))),overflow:document.documentElement.scrollWidth>innerWidth+1,h1:box(q('.hero h1')),kicker:box(q('.cover-kicker')),card:box(card),cue:box(q('.immersive-cue')),noteBox:box(q('.cover-note')),copy:box(q('.hero-copy')),lines:[...document.querySelectorAll('.hero h1 .line>span')].map(box),processOpen:Number(getComputedStyle(pin).getPropertyValue('--process-open')),processLine:Number(getComputedStyle(pin).getPropertyValue('--process-line')),processSteps:[1,2,3,4].map(i=>Number(getComputedStyle(pin).getPropertyValue('--process-'+i))),processBox:box(q('.hero-process')),portraitBox:box(q('.hero .portrait-frame')),proof:Number(getComputedStyle(pin).getPropertyValue('--shot-proof')),orbit:Number(getComputedStyle(pin).getPropertyValue('--shot-orbit')),launcher:box(q('#fn-launch')),viewport:{w:innerWidth,h:innerHeight}};
 })}
 samples.push(await sample(info.top));samples.push(await sample(info.top+Math.min(20,travel)));
 for(let i=1;i<=40;i++){const state=await sample(info.top+travel*i/40);samples.push(state);if([1,4,11,20,28,38,40].includes(i))await page.screenshot({path:dir+'/'+width+'-'+i+'.png'});}
 const first=samples[0],second=samples[1],projects=[...new Set(samples.map(s=>s.project))],beats=[...new Set(samples.map(s=>s.beat))],windows=[];
 for(let i=0;i<10;i++){const a=samples[i===0?0:1+4*i],b=samples[Math.min(samples.length-1,5+4*i)];windows.push(a.step!==b.step||a.project!==b.project||a.beat!==b.beat)}
 const report={width,height,travel,firstResponse:second.p!==first.p||second.step!==first.step,projects,beats,windows,opacityMin:Math.min(...samples.map(x=>x.opacity)),overflow:samples.some(s=>s.overflow),errors,samples};reports.push(report);
 if(!baseline){assert(travel>0,'no pin travel');assert(report.firstResponse,'no response in first 20px');assert.equal(await page.locator('.hero .cover-project,.hero .hero-card-face').count(),0,'removed project card returned');assert(beats.includes('ideas')&&beats.includes('build')&&beats.includes('systems')&&beats.includes('handoff'),'missing beat');assert(report.opacityMin>=.9,'headline fade');assert(!report.overflow,'overflow');assert(windows.every(Boolean),'missing content change in a 10% sample window');assert.equal(await page.locator('.story-pin,#process').count(),0,'removed home section returned');assert.equal(await page.locator('.hero-process-step').count(),4,'process diagram incomplete');assert(samples.at(-1).processOpen>.98&&samples.at(-1).processLine>.98,'process reveal stalled');assert(samples.at(-1).processSteps.every(x=>x>.98),'not all stages revealed');assert(samples.every(s=>s.processSteps.every((x,i,a)=>i===0||a[i-1]>=x)),'process reveal order');assert(samples.at(-1).portraitBox.width<first.portraitBox.width*.82,'portrait did not make room for process');assert(!errors.length,errors.join('; '));for(const s of samples){assert(s.h1.x>=-1&&s.h1.right<=width+1,'headline exceeds viewport');for(const l of s.lines){assert(l.left>=-1&&l.right<=width+1,'headline line clipped');}if(s.processOpen>.99){assert(s.processBox.left>=0&&s.processBox.right<=width+1,'process graphic outside viewport');}}}
 if(!baseline){const back=await sample(info.top+travel*.45);assert(back.processOpen>.98&&back.processSteps[3]<.02,'reverse process state');const start=await sample(info.top);assert(start.processOpen<.02&&start.processLine<.02,'reverse opening pose');await page.locator('.immersive-cue').focus();await page.keyboard.press('Enter');await page.waitForTimeout(900);assert(await page.evaluate(()=>document.activeElement?.id==='selected'||document.activeElement?.closest('#selected')!==null),'skip focus not handed to selected work');}
 }catch(e){failures.push(width+': '+e.message)}finally{await page.close()}
}
if(!baseline){for(const mode of ['reduced','paused']){const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:mode==='reduced'?'reduce':'no-preference'});try{await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));await page.goto(base+'/');if(mode==='paused')await page.locator('#motion').click();assert(await page.locator('.hero-static-links').isVisible(),'content-equivalent links missing');assert.equal(await page.locator('.hero-static-links a').count(),3);assert(await page.locator('.hero-pin').evaluate(el=>getComputedStyle(el.firstElementChild).position!=='sticky'),'pin remains in '+mode)}catch(e){failures.push(mode+': '+e.message)}finally{await page.close()}}}
await browser.close();fs.writeFileSync(dir+'/report.json',JSON.stringify({baseline,reports,failures},null,2));console.log(JSON.stringify({baseline,viewports:reports.length,failures}));if(failures.length)process.exitCode=1;
