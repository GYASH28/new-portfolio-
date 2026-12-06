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
  const initialHero=await heroStage.evaluate(el=>({top:el.getBoundingClientRect().top,height:el.getBoundingClientRect().height,position:getComputedStyle(el).position,copy:getComputedStyle(el.querySelector('.ideas-heading')).transform,opacity:getComputedStyle(el.querySelector('.ideas-heading')).opacity}));
  assert.equal(initialHero.position,'relative','hero must not pin');
  await page.evaluate(()=>scrollTo({top:200,behavior:'instant'}));await page.waitForTimeout(200);
  const scrolledHero=await heroStage.evaluate(el=>({top:el.getBoundingClientRect().top,copy:getComputedStyle(el.querySelector('.ideas-heading')).transform,opacity:getComputedStyle(el.querySelector('.ideas-heading')).opacity}));
  assert.ok(Math.abs(initialHero.top-scrolledHero.top-200)<2,'native hero travel');assert.equal(scrolledHero.copy,initialHero.copy);assert.equal(scrolledHero.opacity,initialHero.opacity);
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(200);
  const portrait=page.locator('.hero .ideas-portrait');
  assert.equal(await portrait.locator('img').count(),1);
  assert.ok((await portrait.locator('img').getAttribute('src')).includes('portrait-lens.webp'));
  const disc=page.locator('.ideas-disc');await disc.waitFor({state:'visible'});
  await shot('hero-disc');
  const art=page.locator('.ideas-assistant .ideas-float');await art.waitFor({state:'visible'});
  const pose=()=>art.evaluate(el=>getComputedStyle(el).translate);
  const first=await pose();await page.waitForTimeout(550);assert.notEqual(await pose(),first,'assistant independent idle motion');
  await shot('hero-illustrations');
  if(width===1440){await page.locator('.ideas-cta').hover();await page.waitForTimeout(150);await shot('hero-cta-hover')}
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(180);
  assert.equal(await art.evaluate(el=>getComputedStyle(el).animationName),'none','reduced-motion freeze');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForTimeout(180);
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

  await page.goto(base+'/projects/');await page.locator('.source-showcase').waitFor();await page.waitForTimeout(200);await shot('projects');
  await page.locator('#fn-launch').click();await page.waitForTimeout(600);await shot('companion');
  assert.deepEqual(errors,[],width+' browser errors');await page.close();
 }
}finally{await browser.close()}
console.log('Visual frame assertions passed; screenshots saved');
