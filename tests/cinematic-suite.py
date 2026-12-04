"""Cinematic preview smoke, phases 2–8. Run against a built site."""
import base64,json,os,subprocess,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect, Error

root=os.environ.get("TEST_URL","http://127.0.0.1:4173").rstrip("/")
out=Path(os.environ.get("CAPTURE_DIR","docs/verification-artifacts/cinematic"))
out.mkdir(parents=True,exist_ok=True)
seen=[]
def route(page,path):
 page.wait_for_function("path=>location.pathname===path",arg=path,timeout=7000)
 expect(page.locator("main h1").first).to_be_attached()
def records(page,action,name,ms=1000):
 if os.environ.get("RECORD")!="1":
  action();page.wait_for_timeout(min(ms,1000));return
 cdp=page.context.new_cdp_session(page)
 with tempfile.TemporaryDirectory() as td:
  d=Path(td);files=[]
  def frame(e):
   jpeg=d/f'{len(files):05d}.jpg';jpeg.write_bytes(base64.b64decode(e["data"]))
   files.append((jpeg,e["metadata"].get("timestamp",0)))
   try:cdp.send("Page.screencastFrameAck",{"sessionId":e["sessionId"]})
   except Error:pass
  cdp.on("Page.screencastFrame",frame)
  cdp.send("Page.startScreencast",{"format":"jpeg","quality":76,"maxWidth":1152,"maxHeight":768,"everyNthFrame":1})
  try:
   action();page.wait_for_timeout(ms)
  finally:
   cdp.remove_listener("Page.screencastFrame",frame)
   cdp.send("Page.stopScreencast")
   if len(files)>1:
    lines=[]
    for i,(jpeg,t) in enumerate(files):
     next_time=files[i+1][1] if i+1<len(files) else t+.16
     lines+=["file '"+str(jpeg)+"'","duration "+str(max(.016,min(.45,next_time-t)))]
    lines+=["file '"+str(files[-1][0])+"'"]
    (d/'frames.txt').write_text("\n".join(lines))
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(d/'frames.txt'),'-vf','fps=25,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p','-c:v','libx264','-crf','24','-movflags','+faststart',str(out/(name+'.mp4'))],check=True)
  cdp.detach()

with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"),args=['--no-sandbox','--disable-dev-shm-usage'])
 ctx=browser.new_context(viewport={'width':1440,'height':900})
 page=ctx.new_page();err=[]
 page.on('pageerror',lambda e:err.append(str(e)))
 page.add_init_script("""window.__documentMark=Math.random();window.__transitionKinds=[];const v=document.startViewTransition;if(v)document.startViewTransition=function(cb){window.__transitionKinds.push([document.documentElement.dataset.swap,document.documentElement.dataset.swapDirection]);return v.call(this,cb)};""")
 records(page,lambda:page.goto(root+'/?intro=1'),"1440-intro",4570)
 expect(page.locator('[data-test-intro]')).to_have_count(0,timeout=5000)
 page.reload();expect(page.locator('.fn-intro-skip')).to_be_visible()
 page.get_by_role('button',name='Skip intro').click();expect(page.locator('[data-test-intro]')).to_have_count(0)
 page.goto(root+'/');expect(page.locator('[data-test-intro]')).to_have_count(0)
 page.locator('[data-intro-replay]').click();expect(page.locator('[data-test-intro]')).to_be_visible()
 page.keyboard.press('Escape');expect(page.locator('[data-test-intro]')).to_have_count(0)
 page.evaluate("scrollTo(0,0)");page.wait_for_timeout(350)
 page.screenshot(path=out/'1440-home.png')
 mark=page.evaluate('window.__documentMark')
 records(page,lambda:page.locator('.dock nav a[href="/projects/"]').click(),"1440-home-to-work")
 route(page,'/projects/')
 page.screenshot(path=out/'1440-work.png')
 def open_world():
  page.locator('main a[href="/world/web/"]').first.click()
 records(page,open_world,"1440-work-to-world")
 route(page,'/world/web/')
 def open_case():
  page.evaluate("""()=>document.querySelector('main a.sp-case-link').click()""")
 records(page,open_case,"1440-world-to-case")
 page.wait_for_function("location.pathname.startsWith('/project/')")
 case=page.evaluate('location.pathname')
 page.screenshot(path=out/'1440-case.png')
 records(page,lambda:page.locator('.dossier-next').click(),"1440-case-to-case")
 page.wait_for_function('path=>location.pathname!==path',arg=case)
 records(page,lambda:page.evaluate('history.back()'),"1440-case-back")
 route(page,case)
 assert page.evaluate('window.__documentMark')==mark,'document reloaded'
 records(page,lambda:page.locator('.dock nav a[href="/about/"]').click(),"1440-about")
 route(page,'/about/')
 records(page,lambda:page.locator('.dock nav a[href="/contact/"]').click(),"1440-contact")
 route(page,'/contact/')
 page.evaluate("scrollTo(0,0)")
 records(page,lambda:page.evaluate('scrollTo(0,document.documentElement.scrollHeight)'),"1440-footer")
 page.evaluate("scrollTo(0,0)")
 page.wait_for_timeout(650)
 page.evaluate("scrollTo(0,0)")
 expect(page.locator('#fn-launch')).to_be_visible()
 def talk():
  page.locator('#fn-launch').click()
  expect(page.locator('#fn-panel')).to_be_visible()
  field=page.locator('#fn-input')
  field.fill('Compare B.R.A.C.E. and BRACE Brain');field.press('Enter')
  expect(page.locator('#fn-log')).to_contain_text('BRACE Brain')
 records(page,talk,"1440-interview",1250)
 page.screenshot(path=out/'1440-interview.png')
 stage=page.locator('#fn-panel').bounding_box()
 assert stage and stage['width']>=1438 and stage['height']>=898,stage
 page.keyboard.press('Escape')
 expect(page.locator('#fn-panel')).to_be_hidden()
 assert page.evaluate('document.activeElement.id')=='fn-launch'
 page.locator('#fn-launch').click()
 first=page.locator('#fn-assistant').evaluate_handle('e=>e')
 page.locator('#fn-input').fill('Open Lernio');page.locator('#fn-input').press('Enter')
 route(page,'/project/lernio-ai/')
 assert page.locator('#fn-assistant').evaluate('(e,first)=>e===first',first)
 assert page.evaluate('window.__documentMark')==mark
 kinds=page.evaluate("window.__transitionKinds")
 assert ['folio','forward'] in kinds and ['world','forward'] in kinds and ['case','forward'] in kinds and ['index','forward'] in kinds and ['index','back'] in kinds,kinds
 assert not err,err
 ctx.close()
 tiny=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 p=tiny.new_page()
 records(p,lambda:p.goto(root+'/?intro=1'),"390-intro",2950)
 expect(p.locator('[data-test-intro]')).to_have_count(0,timeout=4100)
 p.screenshot(path=out/'390-home.png')
 records(p,lambda:p.locator('#fn-launch').tap(),"390-interview",900)
 expect(p.locator('#fn-panel')).to_be_visible()
 p.screenshot(path=out/'390-interview.png')
 rect=p.locator('#fn-panel').bounding_box()
 assert rect and rect['width']>=388 and rect['height']>=842,rect
 p.locator('#fn-close').tap();expect(p.locator('#fn-panel')).to_be_hidden()
 records(p,lambda:p.evaluate('scrollTo(0,document.documentElement.scrollHeight)'),"390-footer")
 p.screenshot(path=out/'390-footer.png')
 assert p.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 tiny.close()
 alt=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
 p=alt.new_page()
 p.add_init_script("Object.defineProperty(document,'startViewTransition',{value:undefined});")
 p.goto(root+'/?slowmo=1&intro=1')
 expect(p.locator('[data-test-intro]')).to_have_count(0,timeout=750)
 assert p.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--fn-debug-factor').trim()")=='4'
 p.locator('.dock nav a[href="/projects/"]').click();route(p,'/projects/')
 assert 'slowmo=1' in p.url
 expect(p.locator('#fn-launch')).to_be_visible();p.locator('#fn-launch').click()
 assert p.locator('#fn-panel canvas').is_hidden()
 alt.close();browser.close()
 (out/'cinematic-results.json').write_text(json.dumps({"pass":True,"transitionKinds":kinds,"errorCount":len(err),"chromium":True},indent=2))
 print('PASS: intro play-once/force/skip/replay; transition kinds and Back; Interview at 390/1440, compare and project action; reduced motion/fallback')
