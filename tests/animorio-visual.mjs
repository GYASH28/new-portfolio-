import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
fs.mkdirSync('docs/verification-artifacts/continuous-story-v7',{recursive:true});
const dir='docs/verification-artifacts/continuous-story-v7';
try {
 for(const width of [390,1440]){
  const height=900,page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  await page.goto(base+'/about/');await page.locator('h1').first().waitFor();
  const shot=async(name)=>page.screenshot({path:dir+'/'+width+'-'+name+'.jpg',type:'jpeg',quality:65});
  for(const [name,y] of [['about-entry',0],['about-scroll',250],['about-bottom',650],['about-return',0]]){
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(150);
   assert.equal(await page.locator('.fn-animo-pigment,.fn-journey-art,[data-animo-phase]').count(),0);await shot(name);
  }
  await page.goto(base+'/?intro=1');await page.locator('.fn-intro-v2').waitFor();await page.waitForTimeout(600);await shot('intro-construction');await page.waitForTimeout(width===390?650:1000);await shot('intro-type');await page.waitForTimeout(width===390?650:750);await shot('intro-shutter');await page.locator('.fn-intro').waitFor({state:'detached',timeout:7000});await shot('hero');
  assert.equal(await page.locator('.hero .fn-animo-pigment').count(),0);
  const heroStage=page.locator('.hero');
  const initialHero=await heroStage.evaluate(el=>({top:el.getBoundingClientRect().top,height:el.getBoundingClientRect().height,position:getComputedStyle(el).position,copy:getComputedStyle(el.querySelector('.hero-copy')).transform,opacity:getComputedStyle(el.querySelector('.hero-copy')).opacity}));
  assert.equal(initialHero.position,'relative','hero must not pin');
  await page.evaluate(()=>scrollTo({top:200,behavior:'instant'}));await page.waitForTimeout(200);
  const scrolledHero=await heroStage.evaluate(el=>({top:el.getBoundingClientRect().top,copy:getComputedStyle(el.querySelector('.hero-copy')).transform,opacity:getComputedStyle(el.querySelector('.hero-copy')).opacity}));
  assert.ok(Math.abs(initialHero.top-scrolledHero.top-200)<2,'native hero travel');assert.equal(scrolledHero.copy,initialHero.copy);assert.equal(scrolledHero.opacity,initialHero.opacity);
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(200);
  const portrait=page.locator('.hero .portrait-frame');
  assert.equal(await portrait.locator('.fn-portrait-stipple').count(),0);
  assert.equal(await portrait.locator('.cover-photo').count(),1);
  assert.equal(await portrait.locator('.cover-print').count(),1);
  assert.equal(await portrait.locator('.lens-ring').count(),1);
  const disc=page.locator('.cover-sun .fn-sun-atmosphere');
  assert.equal(await page.locator('.cover-sun svg,.fn-disc-lathe').count(),0,'mechanical elements removed');
  await disc.waitFor({state:'visible'});
  const discPose=()=>disc.evaluate(el=>getComputedStyle(el).transform);
  const discFirst=await discPose();await page.waitForTimeout(550);assert.notEqual(await discPose(),discFirst,'hero disc light moves at idle');
  await shot('hero-disc');
  const particles=page.locator('.hero .fn-hero-particles');
  await particles.waitFor({state:'visible'});
  await page.waitForFunction(()=>Number(document.querySelector('.fn-hero-particles')?.dataset.particleFrame)>2);
  const state=()=>particles.evaluate(el=>{const hero=el.closest('.hero').getBoundingClientRect(),layer=el.getBoundingClientRect(),p=el.getContext('2d').getImageData(0,0,el.width,el.height).data;let hash=0,lit=0,quadrants=[0,0,0,0];for(let i=3;i<p.length;i+=4){if(p[i]>0){lit++;const q=(i-3)/4,x=q%el.width,y=Math.floor(q/el.width);quadrants[(x>=el.width/2?1:0)+(y>=el.height/2?2:0)]++;hash=(Math.imul(hash^i,16777619)^p[i])>>>0}}return {w:layer.width/hero.width,h:layer.height/hero.height,pointer:getComputedStyle(el).pointerEvents,frame:Number(el.dataset.particleFrame),count:Number(el.dataset.particleCount),hash,lit,quadrants,photo:getComputedStyle(el.closest('.hero').querySelector('.cover-photo')).opacity}});
  const first=await state();await page.waitForTimeout(350);const second=await state();
  assert.ok(first.w>.99&&first.h>.99&&first.count>300&&first.lit>1000&&first.quadrants.every(n=>n>100),'full hero coverage');
  assert.equal(first.pointer,'none');assert.equal(first.photo,'1');
  assert.ok(second.frame>first.frame&&second.hash!==first.hash,'pixels really animate without mouse movement');
  await shot('hero-particles');
  await page.waitForTimeout(600);await shot('hero-particles-later');if(width===1440){await page.locator('.hero .cover-cta').hover();await page.waitForTimeout(150);await shot('precision-cursor')}
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(180);const frozen=await state();const discFrozen=await discPose();await page.waitForTimeout(300);const frozen2=await state();assert.equal(frozen.hash,frozen2.hash,'reduced-motion freeze');assert.equal(frozen.frame,frozen2.frame);assert.equal(await discPose(),discFrozen,'disc respects reduced motion');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(180);
  if(width===1440){await page.setViewportSize({width,height:570});await page.waitForTimeout(300);const short1=await state();await page.waitForTimeout(350);const short2=await state();assert.ok(short2.frame>short1.frame&&short2.hash!==short1.hash,'short viewport particles still animate');await page.setViewportSize({width,height});await page.waitForTimeout(250)}
  const story=page.locator('[data-story-film]');
  assert.equal(await story.count(),1);assert.equal(await story.locator('button').count(),0);assert.equal(await story.locator('[data-story-print]').count(),3);
  const go=async p=>{await story.evaluate((el,p)=>{const stage=el.querySelector('.fn-story-stage');const start=el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0);scrollTo({top:start+(el.offsetHeight-stage.offsetHeight)*p,behavior:'instant'})},p);await page.waitForTimeout(650)};
  const samples=[];
  await go(0);assert.equal(await story.locator('.fn-story-half-top').evaluate(el=>getComputedStyle(el).filter),'blur(0px)','opening headline stays sharp');
  await go(.15);assert.ok(await story.locator('.fn-story-half-top').evaluate(el=>parseFloat(getComputedStyle(el).filter.match(/blur\(([\d.]+)/)?.[1]||'0'))>0,'opening focus pull engages');
  assert.equal(await story.locator('.fn-story-ghost').evaluate(el=>getComputedStyle(el).display),'none','unnecessary ghost text suppressed');
  await go(0);assert.equal(await story.locator('.fn-story-half-top').evaluate(el=>getComputedStyle(el).filter),'blur(0px)','reverse scroll restores sharp title');
  for(const [name,p] of [['opening',.015],['slit',.15],['build',.28],['unfold',.43],['row',.55],['handoff',.70],['portrait',.91],['return',.43]]){
   await go(p);const actual=Number(await story.getAttribute('data-story-progress'));assert.ok(Math.abs(actual-p)<.025,'scroll progress '+actual+' != '+p);
   const state=await story.evaluate(el=>[...el.querySelectorAll('[data-story-print]')].map(p=>Array.from(new DOMMatrixReadOnly(getComputedStyle(p).transform).toFloat64Array())));
   if(name==='unfold')samples.push(state);if(name==='return'){for(let k=0;k<state.length;k++)assert.ok(state[k].every((v,j)=>Math.abs(v-samples[0][k][j])<1.1),'reverse scrub matrix geometry within 1.1 units')};
   await shot('story-'+name);
  }
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);assert.equal(await story.locator('.fn-story-stage').evaluate(el=>getComputedStyle(el).position),'relative');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(100);
  assert.equal(await page.locator('#contact [data-contact-form]').count(),1);
  assert.equal(await page.locator('footer.end-cover .end-name').count(),1);
  assert.equal(await page.locator('.fn-animo-pigment,.fn-journey-art,.fn-study-droplet').count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'home overflows');

  await page.goto(base+'/projects/');await page.locator('.atlas-chapter').first().waitFor();await page.waitForTimeout(200);await shot('projects');
  await page.locator('#fn-launch').click();await page.waitForTimeout(600);await shot('companion');
  assert.deepEqual(errors,[],width+' browser errors');await page.close();
 }
}finally{await browser.close()}
console.log('Visual frame assertions passed; screenshots saved');
