"""Geometry regression: nine widths × both themes × both motion modes × three progress values."""
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright
out=Path(os.environ.get("CAPTURE_DIR","docs/verification-artifacts"));out.mkdir(parents=True,exist_ok=True)
base=os.environ.get("TEST_URL","http://127.0.0.1:4173")
widths=[360,390,430,768,1024,1280,1440,1920,2560]
fail=[]; measurements=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"),args=["--no-sandbox"])
 for w in widths:
  page=b.new_page(viewport={"width":w,"height":844 if w<768 else 900},is_mobile=w<768,has_touch=w<768)
  page.goto(base+"/",wait_until="load");page.locator(".end-cover").wait_for();page.evaluate("document.fonts.ready")
  for theme in ["blueprint","paper"]:
   for motion in ["no-preference","reduce"]:
    page.emulate_media(reduced_motion=motion)
    page.evaluate("""th=>{document.documentElement.dataset.theme=th;const f=document.querySelector('.end-cover');scrollTo(0,f.getBoundingClientRect().top+scrollY-58);}""",theme)
    page.wait_for_timeout(135)
    for p in [0,.5,1]:
     d=page.evaluate("""p=>{
       let f=document.querySelector('.end-cover');f.style.setProperty('--p',p,'important');
       const el=s=>document.querySelector(s);const b=s=>typeof s==='string'?el(s).getBoundingClientRect().toJSON():s.getBoundingClientRect().toJSON();
       const text=s=>{let rg=document.createRange();rg.selectNodeContents(el(s));return rg.getBoundingClientRect().toJSON()};
       const em=text('.end-title em'),mail=b('.end-email'),name=b('.end-name'),nav=b('.dock nav'),bottom=b('.foot-bottom'),badge=b('.end-return');
       const links=[...f.querySelectorAll('.end-links a')].map(x=>({h:b(x).height,text:b(x.querySelector('span')).left}));
       const words=[text('.end-name span:first-child'),text('.end-name span:last-child')];
       const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
       return {gap:mail.top-em.bottom,headBadge:overlap(em,badge),wordsFit:words.every(x=>x.left>=name.left-1&&x.right<=name.right+2),nameClips:getComputedStyle(el('.end-name')).overflow!=='visible',aligned:Math.abs(links[0].text-links[2].text)<1&&Math.abs(links[1].text-links[3].text)<1,targets:links.map(x=>x.h),overflow:document.documentElement.scrollWidth-innerWidth,progressInDock:el('.dock nav').contains(el('#dock-progress')),launcher:getComputedStyle(el('#fn-launch')).visibility,footerVisible:document.documentElement.hasAttribute('data-footer-visible'),isBottomDock:getComputedStyle(el('.dock nav')).position==='fixed',trace:getComputedStyle(el('.end-trace')).display};
      }""",str(p));label=f"{w}/{theme}/{motion}/p{p}"
     assert len(d["targets"])==4
     checks={"headline/email clearance":d["gap"]>=8,"return badge":not d["headBadge"],"name visible":d["wordsFit"] and not d["nameClips"],"footer link height":min(d["targets"])>=48,"no horizontal overflow":d["overflow"]<=1,"progress lives in dock":d["progressInDock"],"launcher hidden if footer visible":not d["footerVisible"] or d["launcher"]=="hidden"}
     if w<=760:checks.update({"mobile rows aligned":d["aligned"],"mobile trace hidden":d["trace"]=="none"})
     fail.extend(label+" "+k for k,v in checks.items() if not v)
     measurements.append(dict(width=w,theme=theme,motion=motion,p=p,**d))
    if w in [390,1440] and theme=="paper":
     page.screenshot(path=out/f"{w}-paper-footer-{motion}.png")
   # At the final scroll position the last text must sit over, not under, the fixed dock.
   page.evaluate("scrollTo(0,document.documentElement.scrollHeight)");page.wait_for_timeout(110)
   if w<=760 and not page.evaluate("document.querySelector('.foot-bottom').getBoundingClientRect().bottom <= document.querySelector('.dock nav').getBoundingClientRect().top-8"):
    fail.append(f"{w}/{theme}: bottom text under dock")
  page.close()
 b.close()
(out/"footer-matrix.json").write_text(json.dumps({"cases":len(measurements),"failures":fail,"measurements":measurements},indent=2))
print(f'{len(measurements)} geometries, {len(fail)} failures');print("\n".join(fail[:40]))
if fail:raise SystemExit(1)
