import {chromium} from 'playwright';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173',dir=process.env.CAPTURE_DIR||'docs/baseline';
fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const results=[];
for(const width of [390,1440]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:900}});
 for(const route of ['/','/projects/','/world/web/','/project/lernio-ai/','/project/circuitforge/','/about/','/contact/']){
 const errors=[];const capture=e=>errors.push(e.message);page.on('pageerror',capture);
 try{await page.goto(base+route);await page.locator('h1').first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(600);
 const metrics=await page.evaluate(()=>({navigation:performance.getEntriesByType('navigation').map(e=>({transferSize:e.transferSize,domContentLoaded:e.domContentLoadedEventEnd})),resources:performance.getEntriesByType('resource').map(e=>({name:e.name,transferSize:e.transferSize,encodedBodySize:e.encodedBodySize})),width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth+1}));
 const filename=width+'-'+(route.split('/').filter(Boolean).join('-')||'home')+'.png';await page.screenshot({path:dir+'/'+filename});results.push({width,route,metrics,errors});
 }catch(e){results.push({width,route,error:e.message,errors})}finally{page.off('pageerror',capture)}
 }await page.close()
}
await browser.close();fs.writeFileSync(dir+'/capture-results.json',JSON.stringify(results,null,2));
