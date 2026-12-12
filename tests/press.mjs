import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({args:['--no-sandbox']});
try {
 for(const [width,height,reducedMotion] of [[1440,900,'no-preference'],[320,568,'reduce'],[390,844,'no-preference']]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion});
  const errors=[];
  const el=s=>page.locator(s);
  page.setDefaultTimeout(10000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  async function visit(path){
   await page.goto(base+path);
   await el('main h1').first().waitFor();
   await page.evaluate(()=>document.fonts.ready);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path);
  }
  await visit('/projects/');
  await el('#fn-launch').click();
  await el('#fn-panel').waitFor();
  await page.keyboard.press('Escape');
  await el('#fn-panel').waitFor({state:'hidden'});

  await el('.press-catalogue a').click();
  assert.ok(await el('#archive').evaluate(e=>e===document.activeElement));
  await el('#archive-search').fill('Lernio');
  await el('#search-open').focus();
  await page.keyboard.press('Enter');
  const search=el('#palette-input');
  await search.fill('zzz-no-such-page');
  assert.equal(await el('#palette-results a').count(),0);
  await search.fill('react');
  await search.press('ArrowDown');
  assert.equal(await search.getAttribute('aria-activedescendant'),'palette-option-1');
  await search.press('Escape');
  await page.waitForFunction(()=>document.activeElement.id==='search-open');
  await page.keyboard.press('Control+k');
  await search.fill('electron');
  if(width>700){
   assert.equal(await el('#finder-preview strong').textContent(),'B.R.A.C.E.');
   await el('#finder-preview img').evaluate(img=>img.decode());
  }
  await search.press('Enter');
  await page.waitForURL('**/project/brace/');
  await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-swap'));
  await el('.press-captures').click();
  assert.ok(await el('#case-screens').evaluate(e=>e===document.activeElement));
  await el('#case-screens [data-image]').first().click();
  await el('#lightbox[open]').waitFor();
  await page.keyboard.press('Escape');
  await visit('/about/');
  await el('[data-ab-flip]').click();
  assert.equal(await el('[data-ab-flip]').getAttribute('aria-pressed'),'true');
  await el('[data-ab-tab="1"]').click();
  assert.equal(await el('[data-ab-tab="1"]').getAttribute('aria-pressed'),'true');
  assert.equal(await el('.ab-work .press-thumb').count(),5);
  assert.ok(await el('.ab-work .press-thumb').evaluateAll(images=>images.every(img=>img.offsetHeight<img.offsetWidth)));
  await visit('/contact/');
  await el('[data-contact-form] button').click();
  assert.ok(await el('[name=email]').evaluate(e=>e.matches(':invalid')));
  await el('[name=email]').fill('test@example.com');
  await el('[name=subject]').fill('Question');
  await el('[name=message]').fill('Testing a draft');
  assert.ok(await el('[data-contact-form]').evaluate(e=>e.checkValidity()));
  await visit('/');
  await el('.fn-intro').waitFor({state:'detached'});
  assert.ok(await el('.ideas-cta').evaluate(button=>{
   const navTop=document.querySelector('.dock nav').getBoundingClientRect().top;
   return button.getBoundingClientRect().bottom<=(navTop>innerHeight/2?navTop:innerHeight);
  }));
  const destinations=el('.departures input');
  await destinations.first().focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await el('.flight-views article:visible').getAttribute('id'),'dest-education');
  await page.keyboard.press('Tab');
  assert.ok(await el('#dest-education .flight-cover').evaluate(e=>e===document.activeElement));
  if(width>1050){

   await el('.exhibit-pin').evaluate(e=>scrollTo({top:e.offsetTop+innerHeight*.65,behavior:'instant'}));
   await el('[data-exhibit-jump="2"]').click();
   await el('[data-exhibit-jump="2"][aria-pressed=true]').waitFor();
  }
  assert.deepEqual(errors,[]);
  console.log(width,reducedMotion,'passed');
  await page.close();
 }
} finally {await browser.close()}
