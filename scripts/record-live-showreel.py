"""Record the actual live site, no compositing or generated imagery."""
import os, sys, subprocess, time, pathlib, json, signal
from playwright.sync_api import sync_playwright

ROOT=os.environ.get("SITE","https://yash-ganesh-portfolio-new.onrender.com/").rstrip("/")
OUT=pathlib.Path("recording"); OUT.mkdir(exist_ok=True)
display=os.environ.get("DISPLAY")
if not display: raise SystemExit("Run under Xvfb or a 1920x1080 X11 display.")
events=[]
with sync_playwright() as p:
    browser=p.chromium.launch(headless=False,args=["--no-sandbox","--kiosk","--window-size=1920,1080","--window-position=0,0","--disable-dev-shm-usage"])
    context=browser.new_context(no_viewport=True, reduced_motion="no-preference", record_video_dir=str(OUT/"native"), record_video_size={"width":1920,"height":1080})
    created=time.monotonic()
    page=context.new_page()
    try:
        cdp=context.new_cdp_session(page)
        window=cdp.send("Browser.getWindowForTarget")
        cdp.send("Browser.setWindowBounds",{"windowId":window["windowId"],"bounds":{"windowState":"fullscreen"}})
    except Exception as e:
        events.append({"fullscreen_error":str(e)})
    page.on("pageerror",lambda exc: events.append({"page_error":str(exc)}))
    page.goto(ROOT,wait_until="domcontentloaded",timeout=90000)
    page.locator("html[data-app-ready]").wait_for(timeout=60000)
    page.wait_for_timeout(5500)
    page.bring_to_front()
    dimensions=page.evaluate("({width:innerWidth,height:innerHeight,devicePixelRatio})")
    use_x11=dimensions["width"]==1920 and dimensions["height"]==1080
    if not use_x11:
        page.set_viewport_size({"width":1920,"height":1080})
        page.wait_for_timeout(1200)
        dimensions=page.evaluate("({width:innerWidth,height:innerHeight,devicePixelRatio})")
    assert dimensions["width"]==1920 and dimensions["height"]==1080
    print("Capture mode:", "X11 60fps" if use_x11 else "browser-native video (source cadence)",dimensions,flush=True)
    page.mouse.move(1850,980)
    page.screenshot(path=str(OUT/"first-frame.png"))
    log=open(OUT/"ffmpeg.log","w")
    rec=subprocess.Popen(["ffmpeg","-y","-hide_banner","-loglevel","warning","-f","x11grab","-framerate","60","-video_size","1920x1080","-draw_mouse","1","-i",display+"+0,0","-t","60","-c:v","libx264","-preset","ultrafast","-crf","17","-pix_fmt","yuv420p","-movflags","+faststart",str(OUT/"Field_Notes_Real_Website.mp4")],stdout=log,stderr=log) if use_x11 else None
    start=time.monotonic()
    native_trim=start-created
    native_video=page.video
    def stamp(action):
        events.append({"t":round(time.monotonic()-start,2),"action":action,"url":page.url})
    def hold(seconds): page.wait_for_timeout(round(seconds*1000))
    def until(seconds): hold(max(0,seconds-(time.monotonic()-start)))
    def scroll(amount,seconds):
        steps=max(1,round(seconds*12))
        for i in range(steps):
            page.mouse.wheel(0,round(amount/steps))
            hold(seconds/steps)
    def click_link(selectors,fallback):
        for sel in selectors:
            loc=page.locator(sel)
            for n in range(min(loc.count(),12)):
                a=loc.nth(n)
                if not a.is_visible(): continue
                try:
                    a.scroll_into_view_if_needed(timeout=1800)
                    a.hover(timeout=1800)
                    hold(.65)
                    a.click(timeout=2500,no_wait_after=True)
                    stamp("clicked "+sel)
                    return
                except Exception: continue
        stamp("direct navigation to real route "+fallback)
        page.goto(ROOT+fallback,wait_until="domcontentloaded",timeout=20000)
        page.locator("html[data-app-ready]").wait_for(timeout=15000)
    try:
        stamp("hero live")
        page.mouse.move(960,540,steps=35)
        until(5)
        stamp("home scroll interaction")
        scroll(2350,13)
        until(20)
        click_link(['.dock a[href="#projects"]','.dock a[href="/projects/"]','a[href="#projects"]','a[href="/projects/"]'],'/projects/')
        until(25)
        stamp("project archive interaction")
        scroll(600,4)
        until(31)
        click_link(['a[data-project="lernio-ai"]','a[href="#project/lernio-ai"]','a[href="/project/lernio-ai/"]','a.case-file'],'/project/lernio-ai/')
        until(37)
        stamp("case study scroll")
        scroll(1450,10)
        until(49)
        click_link(['.dock a[href="#about"]','.dock a[href="/about/"]','a[href="#about"]','a[href="/about/"]'],'/about/')
        until(54)
        scroll(420,3)
        until(61)
        if rec is not None and rec.wait(timeout=20)!=0: raise RuntimeError("FFmpeg recording failed")
    finally:
        if rec is not None and rec.poll() is None: rec.send_signal(signal.SIGINT); rec.wait(timeout=20)
        log.close()
        (OUT/"capture-log.json").write_text(json.dumps({"viewport":dimensions,"events":events,"source":ROOT,"capture_mode":"x11" if use_x11 else "browser-native"},indent=2))
        context.close()
        if not use_x11:
            raw=native_video.path()
            subprocess.run(["ffmpeg","-y","-v","error","-ss",str(max(0,native_trim-.4)),"-i",str(raw),"-t","60","-vf","scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2","-c:v","libx264","-preset","fast","-crf","17","-pix_fmt","yuv420p","-movflags","+faststart",str(OUT/"Field_Notes_Real_Website.mp4")],check=True)
        browser.close()
video=OUT/"Field_Notes_Real_Website.mp4"
subprocess.run(["ffmpeg","-v","error","-i",str(video),"-f","null","-"],check=True)
probe=subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(video)],text=True)
(OUT/"ffprobe.json").write_text(probe)
duration=float(json.loads(probe)["format"]["duration"])
if duration<59 or duration>61: raise RuntimeError(f"Incorrect duration {duration}")
print("Verified genuine live-site recording:",video)
subprocess.run(["ffmpeg","-y","-v","error","-i",str(video),"-vf","fps=1/5,scale=480:270,tile=3x4","-frames:v","1",str(OUT/"contact-sheet.jpg")],check=True)
