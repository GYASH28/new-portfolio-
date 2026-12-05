import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
fs.mkdirSync('docs/verification-artifacts/scroll-film-v6',{recursive:true});
const dir='docs/verification-artifacts/scroll-film-v6';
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
  for(const [id,n] of [['process',3],['toolbox',4],['experiments',2],['subject-notes',2]]){
   const chapter=page.locator('#'+id);assert.equal(await chapter.locator('[data-film-frame]').count(),n);
   assert.equal(await chapter.locator('button').count(),0,'no click-driven tabs');
   if(width>900){
    const go=async p=>{await chapter.evaluate((el,p)=>{const stage=el.querySelector('.fn-film-stage');const start=el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(stage).top)||0);scrollTo({top:start+(el.offsetHeight-stage.offsetHeight)*p,behavior:'instant'})},p);await page.waitForTimeout(180)};
    for(const [name,p,i] of [['entry',.04,0],['middle',.5,Math.round((n-1)/2)],['end',.96,n-1],['reverse',.04,0]]){
     await go(p);assert.equal(await chapter.locator('[data-film-active]').count(),1);
     const active=Number(await chapter.locator('[data-film-active]').getAttribute('data-film-frame'));
     if(name==='middle')assert.ok(Math.abs(active-(n-1)/2)<=.5);else assert.equal(active,i,id+' '+name);
     await shot(id+'-'+name);
    }
   }else{
    for(let i=0;i<n;i++){const frame=chapter.locator('[data-film-frame="'+i+'"]');await frame.scrollIntoViewIfNeeded();assert.equal(await frame.isVisible(),true);assert.equal(await frame.getAttribute('aria-hidden'),null);await shot(id+'-frame-'+i)}
   }
  }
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
