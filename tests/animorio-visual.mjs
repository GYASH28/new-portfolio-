import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
fs.mkdirSync('docs/verification-artifacts/evidence-v5',{recursive:true});
const dir='docs/verification-artifacts/evidence-v5';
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
  await page.locator('#process').scrollIntoViewIfNeeded();await page.waitForTimeout(200);await shot('process');
  for(const [id,count] of [['process',3],['tool',5],['lab',2]]){
   for(let i=0;i<count;i++){
    const b=page.locator('[data-'+id+'-tab="'+i+'"]');await b.scrollIntoViewIfNeeded();await b.click();
    assert.equal(await b.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-'+id+'-panel]:not([hidden])').count(),1);
    assert.equal(await page.locator('[data-'+id+'-panel="'+i+'"]').isVisible(),true);
   }
  }
  await page.locator('#toolbox').scrollIntoViewIfNeeded();await page.waitForTimeout(850);await shot('tools');
  await page.locator('#experiments').scrollIntoViewIfNeeded();await page.waitForTimeout(850);await shot('lab');
  assert.equal(await page.locator('.fn-animo-pigment,.fn-journey-art,.fn-study-droplet').count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'home overflows');

  await page.goto(base+'/projects/');await page.locator('.atlas-chapter').first().waitFor();await page.waitForTimeout(200);await shot('projects');
  await page.locator('#fn-launch').click();await page.waitForTimeout(600);await shot('companion');
  assert.deepEqual(errors,[],width+' browser errors');await page.close();
 }
}finally{await browser.close()}
console.log('Visual frame assertions passed; screenshots saved');
