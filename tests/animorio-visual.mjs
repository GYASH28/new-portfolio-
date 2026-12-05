import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
fs.mkdirSync('docs/verification-artifacts/animorio-v2',{recursive:true});
const dir='docs/verification-artifacts/animorio-v2';
try {
 for(const width of [390,1440]){
  const height=900,page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  await page.goto(base+'/about/');await page.locator('.fn-animo-surface').first().waitFor();
  const shot=async(name,locator=null)=>{const file=dir+'/'+width+'-'+name+'.jpg';if(locator)await locator.screenshot({path:file,type:'jpeg',quality:65});else await page.screenshot({path:file,type:'jpeg',quality:65});return file};
  const phaseAt=async(p)=>{await page.evaluate(p=>{const el=document.querySelector('.fn-animo-surface');const top=el.getBoundingClientRect().top+scrollY,nav=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))||0;scrollTo({top:Math.max(0,top-nav)+p*innerHeight*.73,behavior:'instant'})},p);await page.waitForTimeout(150);return Number(await page.locator('.fn-animo-surface').first().getAttribute('data-animo-progress'))};
  let last=0;
  for(const [name,p] of [['paper',0],['fall',.20],['impact',.36],['spread',.58],['coverage',.90],['resolved',1]]){
   const q=await phaseAt(p);assert.ok(q>=last-.03,'phase order');assert.ok(Math.abs(q-p)<.055,'phase '+name+' '+q);last=q;
   const state=await page.locator('.fn-animo-surface').first().evaluate(el=>{const svg=el.querySelector('.fn-animo-pigment'),drop=svg.querySelector('.fn-animo-drop'),field=svg.querySelector('.fn-animo-field');return {bg:getComputedStyle(el).backgroundColor,display:getComputedStyle(svg).display,drop:getComputedStyle(drop).visibility,field:getComputedStyle(field).visibility,dropFill:getComputedStyle(drop).fill,fieldFill:getComputedStyle(field).fill}});
   if(p===0){assert.equal(state.bg,'rgb(255, 255, 255)');assert.equal(state.display,'none')}
   if(p===.20){assert.equal(state.display,'block');assert.equal(state.drop,'visible');assert.equal(state.field,'hidden')}
   if(p===.36||p===.58){assert.equal(state.display,'block');assert.equal(state.drop,'hidden');assert.equal(state.field,'visible');assert.equal(state.dropFill,state.fieldFill)}
   if(p===1)assert.equal(state.display,'none');
   assert.ok(await page.locator('.fn-animo-surface[data-animo-phase=ink],.fn-animo-surface[data-animo-phase=fall]').count()<=1,'multiple active colour fields');
   await shot('ink-'+name);
  }
  await phaseAt(.58);const d=await page.locator('.fn-animo-field').first().getAttribute('d');await phaseAt(.95);await phaseAt(.58);assert.equal(await page.locator('.fn-animo-field').first().getAttribute('d'),d,'reverse geometry');
  await page.goto(base+'/?intro=1');await page.locator('.fn-intro-v2').waitFor();await page.waitForTimeout(600);await shot('intro-construction');await page.waitForTimeout(width===390?650:1000);await shot('intro-type');await page.waitForTimeout(width===390?650:750);await shot('intro-shutter');await page.locator('.fn-intro').waitFor({state:'detached',timeout:7000});await shot('hero');
  assert.equal(await page.locator('.hero .fn-animo-pigment').count(),0);
  await page.goto(base+'/projects/');await page.locator('.atlas-chapter').first().waitFor();await page.waitForTimeout(200);await shot('projects');
  await page.locator('#fn-launch').click();await page.waitForTimeout(600);await shot('companion');
  assert.deepEqual(errors,[],width+' browser errors');await page.close();
 }
}finally{await browser.close()}
console.log('Visual frame assertions passed; screenshots saved');
