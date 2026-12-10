"""Field Notes: multi-page, genuine X11 1080p/60 screen footage, edited and scored."""
import os, pathlib, json, time, subprocess, math, wave, signal, sys
import numpy as np
from PIL import Image, ImageGrab
from playwright.sync_api import sync_playwright

ROOT=os.environ.get("SITE","https://yash-ganesh-portfolio-new.onrender.com/").rstrip("/")
OUT=pathlib.Path("recording"); OUT.mkdir(exist_ok=True)
WORK=pathlib.Path("reel-work"); WORK.mkdir(exist_ok=True)
W,H,FPS=1920,1080,60
DISPLAY=os.environ["DISPLAY"]
FONT="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# slug, route, seconds, editorial title, factual subtitle, action
SHOTS=[
("01-hero","/",3.8,"FIELD NOTES","Yash Ganesh / Design, engineering, systems","hero"),
("02-home","/",2.4,"","", "home"),
("03-projects","/projects/",4.2,"Explore the archive","Four disciplines, one creative practice","projects"),
("04-web","/world/web/",3.1,"01 / DIGITAL PRODUCTS","Interfaces, identity and client experiences","world"),
("05-brayro","/project/brayro-ai/",3.2,"BRAYRO AI","Studio website","case"),
("06-merit","/project/merit-os/",2.8,"MERIT OS","Contribution workspace / Prototype","case"),
("07-fakhri","/project/fakhri-mart/",3.0,"FAKHRI MART","Client website","case"),
("07b-fakhri-detail","/project/fakhri-mart/",3.8,"","", "gallery"),
("08-education","/world/education/",3.1,"02 / LEARNING SYSTEMS","Academic tools and learning experiments","world"),
("09-lernio","/project/lernio-ai/",3.1,"LERNIO AI","Learning platform","case"),
("09b-lernio-details","/project/lernio-ai/",4.8,"Inside the interface","Explore the real project record","gallery"),
("10-engineering","/world/engineering/",3.1,"03 / ENGINEERING","Practical systems and circuit design","world"),
("11-circuitforge","/project/circuitforge/",3.1,"CIRCUITFORGE","Circuit design workspace / Local build","case"),
("11b-circuit-details","/project/circuitforge/",4.5,"","", "gallery"),
("12-ai","/world/ai/",3.1,"04 / AI SYSTEMS","Agent interfaces and assistant workspaces","world"),
("13-brace","/project/brace/",3.1,"B.R.A.C.E.","Desktop R&D / Case study","case"),
("13b-brace-detail","/project/brace/",4.5,"","", "gallery"),
("13c-archive","/projects/",4.4,"The full index","Browse and filter the work","archive"),
("14-about","/about/",4.2,"Behind the work","An interactive introduction","about"),
("14b-about-manual","/about/",5.2,"Code. Wire. Learn.","Three sides of a creative practice","manual"),
("15-contact","/contact/",3.2,"","", "contact"),
("16-ending","/contact/",3.5,"YASH GANESH","FIELD NOTES / Explore the portfolio","ending"),
]
def run(cmd, **kwargs):
    print("+"," ".join(str(s) for s in cmd[:9]),flush=True)
    return subprocess.run([str(x) for x in cmd],check=True,**kwargs)
def ff(*a): return run(["ffmpeg","-nostdin","-hide_banner","-loglevel","error","-y",*a])
def probe(p):
    return json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(p)]))
def video(p): return next(s for s in probe(p)["streams"] if s["codec_type"]=="video")
events=[]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=False,args=["--no-sandbox","--disable-dev-shm-usage","--start-fullscreen","--kiosk","--window-position=0,0","--window-size=1920,1080","--hide-scrollbars","--disable-infobars","--disable-features=Translate"])
    ctx=browser.new_context(no_viewport=True,reduced_motion="no-preference")
    page=ctx.new_page()
    page.on("pageerror",lambda e:events.append({"page_error":str(e),"url":page.url}))
    def ready(route):
        response=page.goto(ROOT+route,wait_until="domcontentloaded",timeout=90000)
        if response is not None and not response.ok: raise RuntimeError(f"HTTP {response.status} {route}")
        page.locator("html[data-app-ready]").wait_for(timeout=45000)
        page.wait_for_function("document.fonts.status === 'loaded'",timeout=20000)
        page.wait_for_timeout(1900)
        page.wait_for_function("!document.documentElement.hasAttribute('data-intro-pending')",timeout=30000)
    ready("/")
    page.bring_to_front()
    cdp=ctx.new_cdp_session(page)
    window=cdp.send("Browser.getWindowForTarget")
    try: cdp.send("Browser.setWindowBounds",{"windowId":window["windowId"],"bounds":{"windowState":"fullscreen"}})
    except Exception as e: print("CDP fullscreen",e,flush=True)
    subprocess.run(["wmctrl","-r",":ACTIVE:","-b","add,fullscreen"],check=False)
    page.wait_for_timeout(2000)
    dims=page.evaluate("({w:innerWidth,h:innerHeight,dpr:devicePixelRatio})")
    print("Actual viewport",dims,flush=True)
    if dims!={"w":W,"h":H,"dpr":1}: raise RuntimeError(f"Native capture requires full viewport, got {dims}")
    # Confirm physical X11 output is the same page, not browser chrome.
    page.screenshot(path=str(WORK/"browser.png"))
    screen=ImageGrab.grab(xdisplay=DISPLAY).convert("RGB")
    screen.save(WORK/"display.png")
    a=np.asarray(screen.resize((240,135)),dtype=np.float32)
    b=np.asarray(Image.open(WORK/"browser.png").convert("RGB").resize((240,135)),dtype=np.float32)
    mae=float(np.abs(a-b).mean())
    if mae>28: raise RuntimeError(f"Display doesn't match browser pixels: MAE {mae}")
    print("X11 screen/browser match",mae,flush=True)
    def hold(s): page.wait_for_timeout(max(0,round(s*1000)))
    def move(x,y,seconds=.6):
        steps=max(1,int(seconds*30))
        ox,oy=getattr(move,"last",(1000,500))
        for i in range(1,steps+1):
            t=i/steps; u=t*t*(3-2*t)
            page.mouse.move(round(ox+(x-ox)*u),round(oy+(y-oy)*u))
            hold(seconds/steps)
        move.last=(x,y)
    def scroll(pixels,seconds):
        # Real wheel input, eased. Browser owns its authored scroll effects.
        n=max(1,int(seconds*16)); prev=0
        for i in range(1,n+1):
            t=i/n; y=round(pixels*(t*t*(3-2*t)))
            page.mouse.wheel(0,y-prev); prev=y
            hold(seconds/n)
    def target(selector):
        loc=page.locator(selector)
        for i in range(min(loc.count(),12)):
            e=loc.nth(i)
            try:
                if e.is_visible():
                    box=e.bounding_box(timeout=500)
                    if box and box["y"]>=0 and box["y"]+box["height"]<=H and box["x"]>=0 and box["x"]+box["width"]<=W:
                        return e,box
            except Exception: pass
        return None,None
    def tap(selector,click=False):
        e,box=target(selector)
        if not e: return False
        x=box["x"]+box["width"]/2;y=box["y"]+box["height"]/2
        move(x,y,.55);hold(.28)
        if click: page.mouse.click(x,y);hold(.65)
        return True
    def jump(selector):
        loc=page.locator(selector).first
        if not loc.count(): return False
        y=loc.evaluate("(e)=>e.getBoundingClientRect().top+scrollY")
        page.evaluate("(y)=>window.scrollTo({top:Math.max(0,y-115),behavior:'instant'})",y)
        hold(1.8)
        return True
    def prep(kind):
        if kind=="ending":
            # Footer is animated and initially hidden; use genuine page scroll, not locator stability.
            page.evaluate("window.scrollTo({top:document.scrollingElement.scrollHeight,behavior:'instant'})")
            hold(2.0)
            # If weighted scrolling has intercepted the jump, use actual End key.
            if page.evaluate("scrollY < document.scrollingElement.scrollHeight-innerHeight-100"):
                page.keyboard.press("End");hold(1.5)
            print("Ending scroll",page.evaluate("({y:scrollY,max:document.scrollingElement.scrollHeight-innerHeight})"),flush=True)
        elif kind=="home":
            # Set up at first hero scroll, not a synthetic reconstruction.
            scroll(450,.8);hold(.8)
        elif kind=="gallery":
            if not jump("#case-screens"): jump("#case-context")
        elif kind=="archive":
            jump("#archive")
        elif kind=="manual":
            jump(".ab-manual")
        elif kind=="projects":
            pass
        move.last=(1700,900);page.mouse.move(1700,900);hold(.35)
    for idx,(slug,route,seconds,title,subtitle,kind) in enumerate(SHOTS):
        print("SHOOT",slug,route,flush=True)
        ready(route);prep(kind)
        page.screenshot(path=str(WORK/(slug+".png")))
        filename=WORK/(slug+".mp4")
        log=open(WORK/(slug+".log"),"w")
        # Record real display frames at target cadence. No 25fps interpolation.
        rec=subprocess.Popen(["ffmpeg","-nostdin","-hide_banner","-loglevel","warning","-y","-thread_queue_size","1024","-f","x11grab","-draw_mouse","0","-framerate","60","-video_size","1920x1080","-i",DISPLAY+"+0,0","-t",str(seconds),"-an","-c:v","libx264","-threads","2","-preset","ultrafast","-crf","13","-pix_fmt","yuv420p","-fps_mode","cfr",str(filename)],stdout=log,stderr=log)
        start=time.monotonic()
        actions=[]
        def action(name):
            actions.append({"time":round(time.monotonic()-start,3),"action":name})
        try:
            hold(.4)
            if kind=="hero":
                action("pointer parallax");move(1320,430,1);move(820,530,1.1);move(430,690,.9)
            elif kind=="home":
                action("wheel scroll");scroll(1700,3.8)
            elif kind=="projects":
                action("archive scroll");scroll(1180,3.3)
                if tap("[data-deck-step='1']",True):action("next project")
            elif kind=="world":
                action("explore world");scroll(720,2.3)
            elif kind=="case":
                if tap(".dossier-device button, .case-hero button",False):action("hover capture")
                action("scroll case details");scroll(1000,2.5)
            elif kind=="gallery":
                action("explore case gallery")
                if not tap(".dossier-gallery button[data-image], .dossier-photo button",True):
                    scroll(420,.65)
                    tap(".dossier-gallery button[data-image], .dossier-photo button",True)
                else: action("open real capture lightbox")
                hold(.75)
            elif kind=="archive":
                action("browse project index")
                if tap("[data-folder]",True): action("select archive filter")
                scroll(350,1.25)
            elif kind=="manual":
                if tap("[data-ab-tab='1']",True): action("switch to hardware")
                if tap("[data-ab-tab='2']",True): action("switch to learning")
            elif kind=="about":
                if tap("[data-ab-flip]",True): action("flip portrait")
                scroll(1050,2.1);action("explore about")
            elif kind=="contact":
                if tap("input[name='email']",True):action("focus contact form")
                tap("button[type='submit']",False) # hover only, never submit
            elif kind=="ending":
                move(900,500,1.1);action("footer interaction")
            hold(max(0,seconds+.25-(time.monotonic()-start)))
            if rec.wait(timeout=30): raise RuntimeError(f"X11 recording failed {slug}")
        finally:
            if rec.poll() is None:rec.send_signal(signal.SIGINT);rec.wait(timeout=15)
            log.close()
        meta=video(filename)
        if (meta["width"],meta["height"])!=(W,H):raise RuntimeError("Bad capture dimensions")
        if meta["avg_frame_rate"]!="60/1":raise RuntimeError("Capture not 60fps: "+str(meta["avg_frame_rate"]))
        if float(meta["duration"])<seconds-.2:raise RuntimeError("Incomplete recording "+slug)
        events.append({"shot":slug,"route":route,"title":title,"actions":actions,"capture":meta["avg_frame_rate"],"frames":meta.get("nb_frames")})
    ctx.close();browser.close()
(OUT/"capture-log.json").write_text(json.dumps({"source":ROOT,"viewport":[W,H],"capture":"native X11 at 60fps (display refresh and browser rendering may vary)","events":events},indent=2))
# EDIT: render each shot with restrained informational lower thirds. Shorter, distinct shots,
# hard match cuts plus custom moving-edge cross transitions at chapter boundaries.
def esc(s):return s.replace("\\","\\\\").replace("'","’").replace(":","\\:").replace("%","\\%")
edited=[]
for i,(slug,route,d,title,subtitle,kind) in enumerate(SHOTS):
    source=WORK/(slug+".mp4");dest=WORK/(slug+"-edit.mp4")
    # Captions are part of the film edit, not DOM changes. Only display for 2.7s.
    end=min(d-.25,3.15); e=f"between(t,0.38,{end:.3f})"
    alpha=f"if(lt(t,0.62),(t-0.38)/0.24,if(gt(t,{end-.22:.3f}),({end:.3f}-t)/0.22,1))"
    # Letterbox-free: slim editorial band, upper-left margin, avoiding center of interface.
    filters=[f"drawbox=x=48:y=932:w=620:h=100:color=0x142b2c@0.86:t=fill:enable='{e}'",f"drawbox=x=48:y=932:w=3:h=100:color=0xeeb44c:t=fill:enable='{e}'",
        f"drawtext=fontfile={BOLD}:text='{esc(title)}':fontsize=28:fontcolor=0xffeed5:x=68:y=948:alpha='{alpha}':enable='{e}'",
        f"drawtext=fontfile={FONT}:text='{esc(subtitle)}':fontsize=19:fontcolor=0xffeed5:x=68:y=989:alpha='{alpha}':enable='{e}'"]
    if not title: filters=["null"]
    ff("-i",source,"-vf",",".join(filters),"-t",str(d),"-an","-c:v","libx264","-preset","fast","-crf","16","-threads","3","-pix_fmt","yuv420p","-r","60",dest)
    edited.append(dest)
# Real footage transitions: short smooth horizontal reveals into each world and dissolves into about/end.
# Split video into heads, cores, tails, then join independently rendered overlaps for bounded memory.
trans={3:"smoothleft",8:"smoothleft",11:"smoothleft",14:"smoothleft",18:"fade",21:"fade"}
overlap=12/FPS
parts=[];timeline=[];clock=0.0
def slice_clip(path,start,destdur,output):
    ff("-ss",f"{start:.6f}","-i",path,"-t",f"{destdur:.6f}","-an","-c:v","libx264","-preset","fast","-crf","17","-threads","3","-pix_fmt","yuv420p","-r","60",output)
for i,shot in enumerate(SHOTS):
    slug,route,d,title,subtitle,kind=shot
    head=overlap if i in trans else 0;tail=overlap if i+1 in trans else 0
    length=d-head-tail
    core=WORK/(slug+"-core.mp4")
    slice_clip(edited[i],head,length,core);parts.append(core)
    timeline.append({"shot":slug,"title":title,"start":round(clock-head,3),"end":round(clock+length+tail,3),"transition_in":trans.get(i,"cut")})
    clock+=length
    if tail:
        nxt=WORK/(slug+"-transition.mp4")
        ff("-ss",f"{d-overlap:.6f}","-i",edited[i],"-i",edited[i+1],"-filter_complex_threads","1","-filter_complex",f"[0:v]trim=duration={overlap},setpts=PTS-STARTPTS,settb=AVTB[a];[1:v]trim=duration={overlap},setpts=PTS-STARTPTS,settb=AVTB[b];[a][b]xfade=transition={trans[i+1]}:duration={overlap}:offset=0,format=yuv420p[v]","-map","[v]","-t",str(overlap),"-an","-c:v","libx264","-preset","fast","-crf","17","-threads","3","-r","60",nxt)
        parts.append(nxt);clock+=overlap
concat=WORK/"concat.txt"
concat.write_text("".join("file '"+str(f.resolve())+"'\n" for f in parts))
picture=WORK/"picture.mp4"
ff("-f","concat","-safe","0","-i",concat,"-c","copy",picture)
duration=float(probe(picture)["format"]["duration"])
# AUDIO: custom original pulse score plus distinct tactile clicks, page swishes, soft impacts.
# Music and Foley are separate stems, all synthesized from scratch, no borrowed tracks.
sr=48000; count=round(duration*sr); rng=np.random.default_rng(38012)
music=np.zeros((count,2),np.float32); fx=np.zeros_like(music)
def add(buf,at,w,vol=1.,pan=0.):
    start=max(0,round(at*sr));end=min(count,start+len(w))
    if end<=start:return
    w=w[:end-start]*vol
    buf[start:end,0]+=w*math.sqrt((1-pan)/2)
    buf[start:end,1]+=w*math.sqrt((1+pan)/2)
def osc(f,t):return np.sin(2*np.pi*f*t)
def kick():
    t=np.arange(int(sr*.33))/sr
    return np.sin(2*np.pi*(52*t+70*.045*(1-np.exp(-t/.045))))*np.exp(-t/0.078)
def tick():
    t=np.arange(int(sr*.12))/sr; n=rng.standard_normal(len(t))
    return (np.diff(n,prepend=0)*.22+osc(1850,t)*.12)*np.exp(-t/.026)
def swish():
    t=np.arange(int(sr*.46))/sr;n=rng.standard_normal(len(t));filtered=np.diff(n,prepend=0)*.30
    env=np.sin(np.pi*np.clip(t/.46,0,1))**2
    return (filtered+osc(95+420*t,t)*.16)*env
def paper():
    t=np.arange(int(sr*.24))/sr;n=rng.standard_normal(len(t))
    return (n-np.roll(n,4))*.16*np.sin(np.pi*t/.24)**2
beat=60/116
notes=[110,130.81,146.83,98]
for k,at in enumerate(np.arange(0,duration,beat)):
    gain=.8 if at<duration-5 else .38
    if k%4 in (0,2):add(music,at,kick(),.28*gain)
    if k%2==1:add(music,at,tick(),.10*gain,(-.3 if k%4==1 else .3))
    root=notes[(k//8)%len(notes)]
    t=np.arange(int(sr*.46))/sr; f=root*[1,1.5,2,1.25][k%4]
    env=(1-np.exp(-t/.008))*np.exp(-t/.17)
    add(music,at,(osc(f,t)+.20*osc(f*2,t)+.07*osc(f*3,t))*env,.065*gain,(-.25 if k%2 else .25))
for k,at in enumerate(np.arange(0,duration,beat*8)):
    root=notes[k%len(notes)]; t=np.arange(int(sr*beat*8.1))/sr
    env=np.minimum(t/.55,1)*np.minimum((len(t)/sr-t)/.65,1)
    chord=sum(osc(root*r,t)+.12*osc(root*r*2.004,t) for r in (1,1.5,2.0))/3
    add(music,at,chord*env,.032)
for i,cue in enumerate(timeline):
    at=cue["start"]
    if i==0:add(fx,.05,paper(),.19);add(fx,.12,kick(),.20)
    elif i in trans:
        add(fx,max(0,at-.1),swish(),.24, -.25 if i%2 else .25);add(fx,at+.18,kick(),.18)
    else:
        add(fx,at,tick(),.20);add(fx,at+.035,paper(),.12)
    ev=next((e for e in events if e.get("shot")==cue["shot"]),{})
    for action in ev.get("actions",[]):
        moment=at+action["time"]
        if any(x in action["action"] for x in ("flip","focus","next","open","switch","select")):
            add(fx,moment,tick(),.22,.15)
        elif "scroll" in action["action"] or "explore" in action["action"]:
            add(fx,moment,paper(),.10,-.15)
fade=np.ones(count,np.float32);n=min(count,int(sr*1.2));fade[-n:]=np.linspace(1,0,n)
def wav(path,arr):
    arr=arr*fade[:,None];peak=max(1.,float(np.abs(arr).max())/.93);arr=arr/peak
    with wave.open(str(path),"wb") as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(arr,-1,1)*32767).astype("<i2").tobytes())
wav(WORK/"music.wav",music);wav(WORK/"foley.wav",fx);wav(WORK/"mix.wav",music+fx)
final=OUT/"Field_Notes_Multipage_Showreel_1080p60.mp4"
ff("-i",picture,"-i",WORK/"mix.wav","-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","256k","-af","loudnorm=I=-15:TP=-1.5:LRA=8","-ar","48000","-shortest","-movflags","+faststart",final)
ff("-i",final,"-f","null","-")
meta=probe(final);(OUT/"ffprobe.json").write_text(json.dumps(meta,indent=2))
v=next(s for s in meta["streams"] if s["codec_type"]=="video")
assert v["width"]==W and v["height"]==H and v["avg_frame_rate"]=="60/1"
assert any(s["codec_type"]=="audio" for s in meta["streams"])
assert 65<float(meta["format"]["duration"])<95
(OUT/"edit-timeline.json").write_text(json.dumps({"shots":timeline,"duration":duration,"notes":"All visuals recorded from real production website. Overlays added in post; original synthesized stereo score and Foley; 0.2s real-footage transitions."},indent=2))
ff("-i",final,"-vf",f"fps={24/duration},scale=480:270,tile=4x6","-frames:v","1",OUT/"contact-sheet.jpg")
print("VERIFIED",final,"duration",meta["format"]["duration"],"frames",v.get("nb_frames"),"fps",v["avg_frame_rate"],flush=True)
