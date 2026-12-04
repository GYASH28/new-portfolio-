import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const output=process.env.GUIDE_CAPTURE_DIR||'docs/verification-artifacts/guide';
const engine=process.env.GUIDE_ENGINE==='webkit'?webkit:chromium;
const browser=await engine.launch({executablePath:process.env.CHROMIUM_BIN||undefined});
fs.mkdirSync(output,{recursive:true});
const opts={viewport:{width:1440,height:900}};
const errors=[];
const open=async(page,width=1440,height=900)=>{
  await page.goto(base+'/projects/');
  await page.locator('#fn-launch').waitFor();
  await page.locator('#fn-launch').click();
  await page.locator('#fn-panel').waitFor();
};
const ask=async(page,q)=>{
  await page.locator('#fn-input').fill(q);
  await page.locator('#fn-input').press('Enter');
  return page.locator('#fn-log .fn-guide').last();
};
const page=await browser.newPage(opts);
page.on('pageerror',error=>errors.push(error.message));
page.on('console',message=>{if(message.type()==='error')errors.push(message.text())});
try {
  await page.goto(base+'/projects/');
  await page.locator('#fn-launch').waitFor();
  await page.keyboard.press('?');
  await page.locator('#fn-panel').waitFor();
  assert(await page.locator('#fn-input').evaluate(el=>el===document.activeElement));
  const cases=[
    ['why did you build lernio','Diploma students'],
    ['I need someone to build a website for my shop','Fakhri Mart'],
    ['does he know react','Lernio AI'],
    ['is yash good at design','Product design'],
    ['which project would impress a startup founder','B.R.A.C.E.'],
    ['what should I look at in 2 minutes','Start tour'],
    ['what is the hardest bug you fixed','Ask Yash this'],
    ['tell me something not on the portfolio','published records'],
    ['what did you learn from brace','Agent World'],
    ['show me the design of circuitforge','SVG workspace']
  ];
  for(const [question,expected] of cases){
    const answer=await ask(page,question);
    assert((await answer.textContent()).includes(expected),question);
    assert(await answer.locator('.fn-sources a').count(),question+' has no source');
  }
  let latest=await ask(page,'Does Yash use Rust?');
  assert.match(await latest.innerText(),/Not on file/i);
  assert.match(await latest.getByRole('link',{name:'Ask Yash this',exact:false}).getAttribute('href'),/^mailto:.*Rust/);
  latest=await ask(page,'Does he know React?');
  await latest.locator('.fn-sources a').first().waitFor();
  await page.screenshot({path:output+'/blueprint-answer.png'});

  await ask(page,'Show me AI projects');
  await page.locator('#fn-action-note').getByRole('button',{name:'Cancel',exact:true}).click();
  await page.waitForTimeout(1350);
  assert.equal(new URL(page.url()).pathname,'/projects/');
  await ask(page,'Show me AI projects');
  await page.locator('#fn-action-note').getByRole('button',{name:'Cancel',exact:true}).waitFor();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(1290);
  assert.equal(new URL(page.url()).pathname,'/projects/');
  await ask(page,'Show me AI projects');
  await page.waitForURL(base+'/world/ai/');
  await page.locator('.sp-station-name').waitFor();
  await page.goBack();
  await page.waitForURL(base+'/projects/');

  await page.locator('#fn-launch').click();
  await ask(page,'Show me Lernio’s interface');
  await page.waitForURL(base+'/project/lernio-ai/');
  await page.locator('#lightbox[open]').waitFor();
  assert(await page.locator('#lightbox img').evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
  await page.keyboard.press('Escape');
  await page.goBack();
  await page.waitForURL(base+'/projects/');

  await page.locator('#fn-launch').click();
  await ask(page,"Where's your tech stack?");
  await page.waitForURL(base+'/#toolbox');
  await page.locator('#toolbox.fn-spotlight').waitFor();
  await page.goBack();
  await page.waitForURL(base+'/projects/');

  await page.locator('#fn-launch').click();
  await ask(page,'2-minute tour');
  await page.waitForURL(/\/project\//);
  const tour=page.locator('#fn-tour');
  assert.match(await tour.innerText(),/1 \/ 5/);
  await tour.getByRole('button',{name:'Next',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#fn-tour')?.textContent.includes('2 / 5')&&document.querySelector('#fn-outside-action')?.textContent.startsWith('Showing'));
  await tour.getByRole('button',{name:'Back',exact:true}).click();
  await page.waitForFunction(()=>document.querySelector('#fn-tour')?.textContent.includes('1 / 5')&&document.querySelector('#fn-outside-action')?.textContent.startsWith('Showing'));
  await tour.getByRole('button',{name:'Pause',exact:true}).click();
  await tour.getByRole('button',{name:'Resume',exact:true}).waitFor();
  await page.screenshot({path:output+'/blueprint-tour.png'});
  await tour.getByRole('button',{name:'Resume',exact:true}).click();
  await page.mouse.wheel(0,300);
  await tour.getByRole('button',{name:'Resume',exact:true}).waitFor();
  await tour.getByRole('button',{name:'Stop',exact:true}).click();
  assert(await tour.isHidden());

  await page.locator('#fn-launch').click();
  latest=await ask(page,'Compare Lernio AI vs CampusMate');
  assert.equal(await latest.locator('table tbody tr').count(),8);
  await latest.getByRole('button',{name:'Compare projects',exact:true}).click();
  await page.locator('.fn-feature select').first().waitFor();
  assert.equal(await page.locator('.fn-feature select').count(),2);
  await page.locator('.fn-feature select').nth(1).selectOption('circuitforge');
  assert.match(await page.locator('.fn-feature table').innerText(),/CircuitForge/);
  await page.screenshot({path:output+'/blueprint-compare.png'});
  await page.keyboard.press('Escape');
  latest=await ask(page,'Find work for a recruiter');
  await latest.getByRole('button',{name:'Make a case file'}).click();
  const dossier=page.locator('.fn-dossier-page');
  await dossier.locator('li').first().waitFor();
  assert.equal(await dossier.locator('li').count(),3);
  await page.screenshot({path:output+'/blueprint-dossier.png'});
  await page.evaluate(()=>{window.print=()=>{}});
  await page.getByRole('button',{name:'Print / Save as PDF',exact:true}).click();
  await page.emulateMedia({media:'print'});
  await page.locator('#fn-print-copy').waitFor();
  assert(await page.locator('#fn-print-copy').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  if(engine===chromium)await page.pdf({path:output+'/dossier.pdf',format:'A4'});
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({media:'screen'});
  await page.getByRole('button',{name:'Close case file',exact:true}).click();

  assert.equal(await page.evaluate(()=>localStorage.getItem('fn-passport-v1')),null,'passport was enabled without consent');
  await page.locator('#fn-passport').click();
  await page.getByRole('button',{name:'Yes, keep my visits'}).click();
  assert(await page.evaluate(()=>JSON.parse(localStorage.getItem('fn-passport-v1')).enabled));
  await page.reload();
  await page.locator('#fn-launch').click();
  await page.locator('#fn-passport').click();
  assert.equal(await page.locator('.fn-stamp-sheet li').count(),13);
  await page.keyboard.press('Escape');
  await page.getByText('Guide settings',{exact:true}).click();
  await page.locator('#fn-forget').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('fn-passport-v1')),null);
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('fn-guide-v3')),null);
  await page.keyboard.press('Escape');
  assert(await page.locator('#fn-launch').evaluate(el=>el===document.activeElement));
  assert.deepEqual(errors,[]);

  for(const width of [360,390,430]){
    const phone=await browser.newPage({viewport:{width,height:844},hasTouch:true,reducedMotion:'reduce'});
    phone.on('pageerror',error=>errors.push(error.message));
    await open(phone);
    const panel=phone.locator('#fn-panel'),rect=await panel.boundingBox();
    assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=width+1&&rect.y+rect.height<=789);
    assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert(await phone.locator('.fn-character canvas').isHidden());
    const targetSizes=await panel.locator('button:visible').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().height));
    assert(targetSizes.every(height=>height>=43.5),'mobile target below 44px');
    await phone.keyboard.press('Escape');
    await phone.locator('#theme').click();
    await phone.locator('#fn-launch').click();
    await ask(phone,'How was Lernio AI built?');
    const clipped=await panel.evaluate(el=>{
      const bounds=el.getBoundingClientRect();
      return ['.fn-head','#fn-close','.fn-stage','#fn-form button','.fn-message.fn-guide:last-child']
        .map(selector=>[selector,el.querySelector(selector).getBoundingClientRect()])
        .filter(([,rect])=>rect.left<bounds.left||rect.right>bounds.right).map(([selector])=>selector);
    });
    assert.deepEqual(clipped,[],'guide controls or answer card clipped after filling the transcript');
    assert(await phone.locator('#fn-log').evaluate(log=>{
      const latest=log.querySelector('.fn-guide:last-child h3').getBoundingClientRect();
      const viewport=log.getBoundingClientRect();
      return latest.top>=viewport.top-1&&latest.bottom<=viewport.bottom+1;
    }),'new answer headline scrolled out of the phone viewport');
    if(width===390)await phone.screenshot({path:output+'/paper-phone.png'});
    await ask(phone,'Show me AI projects');
    await phone.waitForURL(base+'/world/ai/');
    await phone.locator('#fn-launch').click();
    await ask(phone,'2-minute tour');
    await phone.waitForURL(/\/project\//);
    assert(await phone.locator('#fn-tour').isVisible());
    await phone.locator('#fn-tour').getByRole('button',{name:'Stop',exact:true}).click();
    await phone.close();
  }

  const blocked=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await blocked.addInitScript(()=>{
    for(const key of ['localStorage','sessionStorage'])Object.defineProperty(window,key,{get(){throw new DOMException('Storage access denied','SecurityError')}});
  });
  await open(blocked);
  assert.match(await (await ask(blocked,'Does Yash know React?')).innerText(),/React appears/);
  await blocked.close();

  const idle=await browser.newPage(opts);
  await idle.clock.install();
  await idle.goto(base+'/projects/');
  await idle.locator('#fn-launch').waitFor();
  assert(await idle.locator('#fn-nudge').isHidden());
  await idle.clock.runFor(15500);
  assert(await idle.locator('#fn-nudge').isVisible());
  await idle.locator('#fn-nudge').getByRole('button',{name:'Dismiss tip'}).click();
  await idle.clock.fastForward(47000);
  assert(await idle.locator('#fn-nudge').isHidden(),'second nudge during a route');
  await idle.locator('#fn-launch').click();
  await idle.clock.fastForward(20000);
  assert(await idle.locator('#fn-nudge').isHidden(),'nudge with open panel');
  await idle.locator('#fn-hints').click();
  await idle.keyboard.press('Escape');
  await idle.clock.fastForward(45000);
  assert(await idle.locator('#fn-nudge').isHidden(),'nudge after tips off');
  await idle.close();

  const pack=await browser.newPage(opts);
  await pack.route('**/src/expression-config.mjs',route=>route.fulfill({
    contentType:'text/javascript',body:'export const expressionReady = true;'
  }));
  await pack.route('**/assets/guide-expressions/avatar.mjs',route=>route.fulfill({
    contentType:'text/javascript',
    body:`export function createGuideAvatar({widget}) {
      return {open(){widget.dataset.testPack='greeting'},close(){delete widget.dataset.testPack},
        submitted(){widget.dataset.testPack='thinking'},received(){widget.dataset.testPack='replying'},
        failed(){widget.dataset.testPack='puzzled'},preference(){},play(pose){widget.dataset.testPack=pose}};
    }`
  }));
  await pack.route('**/assets/guide-expressions/avatar-motion.css',route=>route.fulfill({contentType:'text/css',body:''}));
  await open(pack);
  await pack.locator('.fn-character-art[data-test-pack="greeting"]').waitFor();
  await ask(pack,'What is CircuitForge?');
  await pack.locator('.fn-character-art[data-test-pack="replying"]').waitFor();
  await pack.close();
  assert.deepEqual(errors,[]);
  console.log('Guide keyboard, sourced answers, actions, tours, print, passport, phone, blocked storage and nudge checks passed.');
} finally {
  await browser.close();
}
