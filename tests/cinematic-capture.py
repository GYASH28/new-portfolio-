"""Phase 0/1 viewport and resource capture. Requires Python Playwright and Chromium."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
BASE=os.environ.get("TEST_URL","http://127.0.0.1:4173").rstrip("/")
OUT=Path(os.environ.get("CAPTURE_DIR","docs/verification-artifacts"))
OUT.mkdir(parents=True,exist_ok=True)
ROUTES={"/":"home","/projects/":"work","/world/web/":"world","/project/lernio-ai/":"case-lernio","/project/circuitforge/":"case-circuitforge","/about/":"about","/contact/":"contact"}
def inspect_footer(page,p):
 return page.evaluate("""p=>{const f=document.querySelector('.end-cover');
 f.style.setProperty('--p',p,'important');
 const r=e=>{if(typeof e==='string')e=document.querySelector(e);if(!e)return null;const b=e.getBoundingClientRect();const cs=getComputedStyle(e);return {x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom,right:b.right,visibility:cs.visibility,display:cs.display,opacity:cs.opacity}};
 const word=sel=>{const e=f.querySelector(sel),a=document.createRange();a.selectNodeContents(e);return r(a);};
 const box=sel=>{const e=f.querySelector(sel),a=document.createRange();a.selectNodeContents(e);const b=a.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom,right:b.right};};
 return {p,head:box('.end-title em'),email:r('.end-email'),name:r('.end-name'),nameWords:[box('.end-name span:first-child'),box('.end-name span:last-child')],links:[...f.querySelectorAll('.end-links a')].map(r),footer:r(f),dock:r('.dock nav'),progress:r('#dock-progress'),launcher:r('#fn-launch'),bottom:r('.foot-bottom'),decor:r('.end-trace'),paintName:getComputedStyle(f.querySelector('.end-name')).overflow};
 }""",str(p))
def settle(page):
 page.locator('main h1').first.wait_for(state='attached',timeout=8000)
 page.evaluate("document.fonts.ready");page.wait_for_timeout(300)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox','--disable-dev-shm-usage'])
 results=[]; footer=[]
 for w in [390,1440]:
  for route,slug in ROUTES.items():
   page=b.new_page(viewport={'width':w,'height':844 if w==390 else 900},device_scale_factor=1,is_mobile=w==390,has_touch=w==390)
   errors=[]; warnings=[]; failures=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('console',lambda m:warnings.append(m.text) if m.type in ('warning','error') else None)
   page.on('response',lambda r:failures.append([r.status,r.url]) if r.status>=400 else None)
   response=page.goto(BASE+route,wait_until='load',timeout=15000)
   settle(page)
   if slug=='home':page.wait_for_timeout(650)
   page.screenshot(path=OUT/f'{w}-{slug}.png')
   data=page.evaluate("""()=>({title:document.title,h1:[...document.querySelectorAll('main h1')].map(x=>x.textContent.trim()),overflow:document.documentElement.scrollWidth-innerWidth,routeKind:document.documentElement.dataset.route,nav:[...performance.getEntriesByType('navigation')].map(x=>({bytes:x.transferSize,encoded:x.encodedBodySize})),resources:performance.getEntriesByType('resource').map(x=>({path:new URL(x.name,location.href).pathname,bytes:x.transferSize,encoded:x.encodedBodySize,type:x.initiatorType}))})""")
   results.append(dict(width=w,route=route,status=response.status,errors=errors,warnings=warnings,failures=failures,**data))
   if slug=='home':
    f=page.locator('.end-cover'); f.evaluate("e=>window.scrollTo(0,e.offsetTop-35)");page.wait_for_timeout(550)
    page.screenshot(path=OUT/f'{w}-footer-entry.png')
    for p in [0,.5,1]:
     inspect_footer(page,p);page.wait_for_timeout(180)
     footer.append(dict(width=w,mode="entry",**inspect_footer(page,p)))
     if p==.5:page.screenshot(path=OUT/f'{w}-footer-mid.png')
    page.evaluate("window.scrollTo(0,document.documentElement.scrollHeight)");page.wait_for_timeout(500)
    footer.append(dict(width=w,mode="bottom",**inspect_footer(page,1)))
    page.screenshot(path=OUT/f'{w}-footer-bottom.png')
   page.close()
 b.close()
 (OUT/'routes-transfer-console.json').write_text(json.dumps(results,indent=2))
 (OUT/'footer-geometry.json').write_text(json.dumps(footer,indent=2))
 print(f'{len(results)} route/viewport captures, {len(footer)} footer state checks')
