import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const base=process.env.TEST_URL||'http://127.0.0.1:4188';
const b=await chromium.launch({args:['--no-sandbox']});
try {
 for(const [key,width,height] of [['web',1366,768],['engineering',1366,768],['ai',1366,768],['education',1366,768],['web',390,844]]){
  const p=await b.newPage({viewport:{width,height}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  p.setDefaultTimeout(15000);
  await p.goto(base+'/world/'+key+'/');
  const room=p.locator('.room-ready .room-gl');
  await room.waitFor();
  await p.waitForTimeout(550);
  if(process.env.ROOM_SHOTS)await p.screenshot({path:process.env.ROOM_SHOTS+'/'+key+width+'.jpg'});
  assert.ok(await room.evaluate(el=>el.width>0&&el.height>0));
  assert.equal(await p.locator('.sp-object.is-active').count(),1);
  const href=await p.locator('.sp-object').nth(1).getAttribute('href');
  const jump=p.locator('[data-sp-jump="1"]');
  await jump.focus();await jump.press('Enter');
  await p.locator('[data-station="1"].is-active').waitFor();
  assert.equal(await p.locator('.sp-case-link').getAttribute('href'),href);
  await p.mouse.move(width*.8,height*.45);
  await p.waitForTimeout(500);
  if(process.env.ROOM_SHOTS&&key==='web')await p.screenshot({path:process.env.ROOM_SHOTS+'/second'+width+'.jpg'});
  await p.emulateMedia({reducedMotion:'reduce'});
  await room.waitFor({state:'detached'});
  await p.locator('html.paused .sp-object').nth(1).waitFor({state:'visible'});
  assert.equal(await p.locator('.sp-object:visible').count(),await p.locator('.sp-object').count());
  assert.deepEqual(errors,[]);
  console.log(key,width,'passed');
  await p.close();
 }
}finally{await b.close()}
