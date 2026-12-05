import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const base=process.env.TEST_URL||'http://127.0.0.1:4173';
const dir='docs/verification-artifacts/hero-direction';fs.mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 for(const [width,height] of [[390,844],[1024,768],[1440,900],[1731,1320]]){
  const page=await browser.newPage({viewport:{width,height}});
  await page.addInitScript(()=>sessionStorage.setItem('notebook-studio-boot','1'));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/');await page.locator('.hero-copy h1').waitFor();
  await page.locator('.fn-intro').waitFor({state:'detached'});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>!document.querySelector('.hero')?.classList.contains('boot'));
  const g=await page.evaluate(()=>{
   const hero=document.querySelector('.hero'),copy=hero.querySelector('.hero-copy'),title=copy.querySelector('h1'),portrait=hero.querySelector('.portrait-stage');
   const r=e=>{const a=e.getBoundingClientRect();return {left:a.left,right:a.right,top:a.top,bottom:a.bottom,width:a.width,height:a.height}};
   return {hero:r(hero),copy:r(copy),title:r(title),portrait:r(portrait),lines:[...title.querySelectorAll('.line>span')].map(r),opacity:getComputedStyle(copy).opacity,visible:getComputedStyle(copy).visibility,photo:getComputedStyle(hero.querySelector('.cover-photo')).opacity,extra:getComputedStyle(hero.querySelector('.cover-negative')).display,position:getComputedStyle(hero).position};
  });
  assert.equal(g.opacity,'1');assert.equal(g.visible,'visible');assert.equal(g.photo,'1');assert.equal(g.extra,'none');
  assert.ok(g.copy.width>100&&g.copy.height>100&&g.title.top>=0&&g.title.bottom<=g.hero.bottom,'headline visible');
  assert.ok(g.lines.every(l=>l.left>=-1&&l.right<=width+1),'headline not clipped '+width);
  assert.ok(g.portrait.width>100&&g.portrait.height>100,'portrait visible');
  if(width>=901){assert.equal(g.position,'relative');assert.ok(Math.abs(g.hero.height-height)<3,'full viewport');assert.ok(g.title.right<=g.portrait.left+12,'title and portrait safe areas')}
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'no overflow '+width);
  await page.screenshot({path:dir+'/'+width+'x'+height+'-blueprint.png'});
  assert.deepEqual(errors,[]);
  await page.close();
 }
}finally{await browser.close()}
console.log('Refined hero: visible type, responsive geometry, native scroll and original portrait passed');
