import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('src/scroll-seams.js','utf8'),context);
const m=context.FieldScrollSeams;
const samples=[{top:0,bottom:1000,light:false},{top:1100,bottom:2200,light:true},{top:2300,bottom:3200,light:false}];
assert(m.threadPath(samples,1440).startsWith('M1404.00'));
assert.equal(m.colorStops(samples,3200).length,6);
assert.equal(m.lightColor('#f7ead1'),true);assert.equal(m.lightColor('rgb(20,43,44)'),false);
assert.equal(m.threadProgress(100,100,[{length:0,x:10,y:0},{length:200,x:10,y:200}]).length,172);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN||undefined,args:['--no-sandbox']});
const base=process.env.TEST_URL||'http://127.0.0.1:4173',out='docs/verification-artifacts/scroll-thread';fs.mkdirSync(out,{recursive:true});
const reports=[];
for(const [width,height,reducedMotion] of [[1440,900,'no-preference'],[390,844,'no-preference'],[390,844,'reduce']]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
 await page.goto(base+'/');await page.waitForFunction(()=>document.querySelector('.fn-thread-live')?.getAttribute('d')?.length>20);
 const geometry=await page.evaluate(()=>{const leaves=[...document.querySelectorAll('.fn-scroll-leaf')],bridges=[...document.querySelectorAll('.fn-story-stitch')];return {count:leaves.length,bridges:bridges.map(e=>({top:e.getBoundingClientRect().top+scrollY,height:e.offsetHeight,from:e.style.getPropertyValue('--stitch-from'),to:e.style.getPropertyValue('--stitch-to'),paint:getComputedStyle(e).backgroundImage})),holds:leaves.map(e=>parseFloat(getComputedStyle(e).marginBottom)),path:document.querySelector('.fn-thread-live').getAttribute('d')}});
 assert.equal(geometry.count,8);assert.equal(geometry.bridges.length,7);assert(geometry.holds.every(x=>x===0),'old overlap holds retained');
 assert(geometry.bridges.every(x=>x.height>=54&&x.height<=132&&x.from&&x.to&&x.paint.includes('linear-gradient')));
 assert(geometry.bridges.some(x=>x.from!==x.to),'no color variation');
 assert.equal(await page.locator('[data-seam-active],[data-seam-out],.fn-seam-grains').count(),0);
 const values=[];
 for(let i=0;i<geometry.bridges.length;i++){
  const b=geometry.bridges[i],y=Math.max(0,b.top+b.height*.5-height*.72);
  await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(150);
  const v=await page.locator('.fn-thread-live').evaluate(e=>parseFloat(e.style.strokeDashoffset));
  if(values.length&&reducedMotion==='no-preference')assert(v<values.at(-1),'thread did not draw forward');
  values.push(v);if(i<3)await page.screenshot({path:out+'/'+width+'-'+reducedMotion+'-'+i+'.png'});
 }
 if(reducedMotion==='reduce')assert(values.every(x=>Math.abs(x)<1),'static thread should be fully drawn');
 else{
  const b=geometry.bridges[1],y=b.top+b.height*.5-height*.72;await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(180);
  const v=await page.locator('.fn-thread-live').evaluate(e=>parseFloat(e.style.strokeDashoffset));assert(Math.abs(v-values[1])<1,'reverse scroll not deterministic');
 }
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow');
 await page.locator('.dock nav a[href="/projects/"]').click();await page.waitForURL('**/projects/');assert.equal(await page.locator('.fn-story-thread,.fn-story-stitch').count(),0);
 assert.equal(errors.length,0,errors.join('; '));reports.push({width,reducedMotion,geometry,values,errors});await page.close();
}
await browser.close();fs.writeFileSync(out+'/report.json',JSON.stringify(reports,null,2));
console.log('Continuous thread, color bridges, native flow, reversal and route isolation passed');
