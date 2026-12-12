import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({args:['--no-sandbox']});
try{
for(const [width,height] of [[1366,768],[390,844],[320,568]]){
 const page=await b.newPage({viewport:{width,height},reducedMotion:width===320?'reduce':'no-preference'});
 page.setDefaultTimeout(15000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
 const el=s=>page.locator(s);
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4173/');
 await el('.fn-intro').waitFor({state:'detached'});
 await el('#fn-launch').click();
 const shot=async label=>{await page.waitForTimeout(550);if(process.env.PIP_SHOTS)await page.screenshot({path:process.env.PIP_SHOTS+width+label+'.jpg'})};
 await shot('first');
 await el('.pip-art svg').waitFor();
 assert.equal(await el('.pip-art').evaluate(el=>el.hasAttribute('data-rest')),width===320);
 assert.ok(await el('#fn-panel').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
 console.log(await el('#pip-mode').textContent());
 await el('.pip-art').click();
 assert.equal(await el('.pip-art').getAttribute('data-pose'),'cheer');
 const running=await el('.pip-art').evaluate(el=>el.getAnimations({subtree:true}).length);
 assert.equal(running>0,width!==320);
 await el('.pip-options button').first().click();await page.waitForTimeout(500);
 await el('.pip-options button').first().click();await page.waitForTimeout(500);
 await shot('reply');
 await el('[data-pin]').first().click();
 await el('#fn-input').fill('Lernio AI vs CircuitForge');await el('#fn-input').press('Enter');
 await el('#fn-log a[href="/project/lernio-ai/"]').first().waitFor();
 await shot('compare');
 await el('#fn-log a[href="/project/lernio-ai/"]').first().click();
 await page.waitForURL('**/project/lernio-ai/');
 await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-swap'));
 await shot('case');
 await el('.dossier-actions .ask-case').click();
 await el('.fn-user').last().getByText('Tell me about Lernio AI').waitFor();
 await page.waitForTimeout(550);
 await el('#fn-input').fill('How was it built?');await el('#fn-input').press('Enter');
 await page.getByText(/PostgreSQL/).and(el('#fn-log p')).first().waitFor();
 await el('#fn-reset').click();await el('#pip-saved').click();assert.equal(await el('[data-pin]').count(),1);
 await page.keyboard.press('Escape');await el('#fn-panel').waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);console.log('passed',width);await page.close()
}
}finally{await b.close()}
