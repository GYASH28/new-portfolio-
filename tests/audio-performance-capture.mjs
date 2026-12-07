import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const base = process.env.TEST_URL || 'http://127.0.0.1:4182';
const output = process.env.CAPTURE_DIR || 'docs/verification-artifacts/audio-performance';
await fs.mkdir(output, { recursive: true });
const browser = await chromium.launch({
  args: process.env.HEADED ? ['--no-sandbox','--enable-gpu','--ozone-platform=wayland'] : ['--no-sandbox'],
  executablePath: process.env.CHROMIUM_BIN,
  headless: !process.env.HEADED,
});
const result = { browser: browser.version(), headed: !!process.env.HEADED, scenarios: {} };
const round = x => +x.toFixed(2);
const stats = xs => {
  const sorted = xs.toSorted((a, b) => a - b);
  return Object.fromEntries([['median', .5], ['p95', .95], ['p99', .99]].map(([key, p]) => [key, round(sorted[Math.ceil(sorted.length * p) - 1] || 0)]));
};
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function ready(page, route) {
  await page.goto(base + route, { waitUntil: 'load' });
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-intro-pending') && !document.querySelector('.fn-intro'));
  await page.evaluate(async () => {
    await document.fonts.ready;
    const visible = [...document.images].filter(img => img.loading !== 'lazy' || img.getBoundingClientRect().top < innerHeight);
    await Promise.allSettled(visible.map(img => img.decode()));
  });
}
const paths = ['/', '/projects/', '/world/web/', '/world/education/', '/world/engineering/', '/world/ai/', '/project/brace/', '/about/', '/contact/', '/404.html'];
try {
  if (!process.env.CAPTURE_LOADS && process.env.CAPTURE_VISUALS !== 'only') {
    const selected = process.env.CAPTURE_SCENES?.split(',');
    const scenarios = [
      ['idle', '/'], ['pointer', '/'], ['cloud', '/'], ['exhibition', '/'],
      ['atlas', '/projects/'], ['case', '/project/brace/'], ['about', '/about/'],
      ['route', '/'], ['guide', '/about/'],
    ].filter(([scene]) => !selected || selected.includes(scene));
    const rates = process.env.CAPTURE_RATES?.split(',').map(Number) || [1, 4];
    for (const rate of rates) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
      await context.addInitScript(() => {
        localStorage.setItem('field-notes-sound', 'off');
        sessionStorage.setItem('notebook-studio-boot', '1');
        sessionStorage.setItem('field-notes-intro-seen', '1');
      });
      for (const [name, route] of scenarios) {
        const page = await context.newPage();
        page.on('pageerror', error => console.error(name, error.message));
        const cdp = await context.newCDPSession(page);
        await cdp.send('Performance.enable');
        await cdp.send('Emulation.setCPUThrottlingRate', { rate });
        await ready(page, route);
        if (name === 'exhibition') {
          await page.evaluate(() => scrollTo(0, document.querySelector('.exhibit-pin').getBoundingClientRect().top + scrollY));
        }
        await pause(350);
        const events = [];
        cdp.on('Tracing.dataCollected', ({ value }) => events.push(...value));
        const traceEnd = new Promise(resolve => cdp.once('Tracing.tracingComplete', resolve));
        const counters = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
        const before = await counters();
        await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline.frame,cc,blink.user_timing' });
        await page.evaluate(() => {
          const frames = [], tasks = [];
          const observer = new PerformanceObserver(list => tasks.push(...list.getEntries().map(x => x.duration)));
          try { observer.observe({ type: 'longtask' }); } catch {}
          let prev, token;
          const tick = t => { if (prev) frames.push(t - prev); prev = t; token = requestAnimationFrame(tick); };
          token = requestAnimationFrame(tick);
          window.stopCapture = () => { cancelAnimationFrame(token); observer.disconnect(); return { frames, tasks }; };
        });
        if (name === 'pointer') {
          for (let i = 0; i < 60; i++) await page.mouse.move(50 + (i * 59) % 1300, 82 + (i * 47) % 600);
        } else if (['cloud','exhibition','atlas','case','about'].includes(name)) {
          await page.evaluate(async ({ name }) => {
            const from = scrollY;
            const span = name === 'cloud' ? innerHeight * 2.8 : Math.min(innerHeight * 3.8, document.documentElement.scrollHeight - from - innerHeight);
            const start = performance.now();
            await new Promise(resolve => {
              function tick(now) {
                const p = Math.min(1, (now - start) / 2400);
                scrollTo({ top: from + span * (p < .8 ? p / .8 : 1 - (p - .8)), behavior: 'instant' });
                if (p < 1) requestAnimationFrame(tick); else resolve();
              }
              requestAnimationFrame(tick);
            });
          }, { name });
        } else if (name === 'route') {
          await page.locator('.dock-tab').nth(1).click();
          await page.waitForURL('**/projects/');
          await page.waitForFunction(() => !document.documentElement.hasAttribute('data-swap'));
          await page.locator('.dock-tab').nth(2).click();
          await page.waitForURL('**/about/');
          await page.waitForFunction(() => !document.documentElement.hasAttribute('data-swap'));
        } else if (name === 'guide') {
          await page.locator('#fn-launch').click({ timeout: 5000 }).catch(async () => {
            await page.locator('#fn-assistant button').first().click({ timeout: 5000 });
          });
          await pause(700);
          await page.keyboard.press('Escape');
          await pause(700);
        } else await pause(2400);
        const capture = await page.evaluate(() => stopCapture());
        await cdp.send('Tracing.end');
        await traceEnd;
        const after = await counters();
        const names = ['Layout', 'UpdateLayoutTree', 'Paint', 'RasterTask', 'CompositeLayers', 'DrawFrame', 'DroppedFrame'];
        const trace = {};
        for (const event of events) {
          if (!names.includes(event.name)) continue;
          const total = trace[event.name] ||= { count: 0, durationMs: 0 };
          total.count++;
          total.durationMs += (event.dur || 0) / 1000;
        }
        for (const total of Object.values(trace)) total.durationMs = round(total.durationMs);
        const key = rate + 'x-' + name;
        const data = result.scenarios[key] = {
          frames: capture.frames.length, intervalMs: stats(capture.frames),
          missed60HzSlots: capture.frames.reduce((sum, ms) => sum + Math.max(0, Math.round(ms / 16.667) - 1), 0),
          longTasks: capture.tasks.map(round), trace,
          cdpMs: Object.fromEntries(['ScriptDuration', 'LayoutDuration', 'RecalcStyleDuration', 'TaskDuration'].map(k => [k, round((after[k] - before[k]) * 1000)])),
          heapUsedBytes: after.JSHeapUsedSize, nodes: after.Nodes,
          load: await page.evaluate(() => {
            const nav = performance.getEntriesByType('navigation')[0];
            const resources = performance.getEntriesByType('resource');
            return { domContentLoadedMs: nav.domContentLoadedEventEnd, loadMs: nav.loadEventEnd, resourceTransferBytes: resources.reduce((sum, row) => sum + row.transferSize, nav.transferSize), zeroTransferResources: resources.filter(row => row.transferSize === 0).length };
          }),
        };
        if (process.env.RAW_TRACE_DIR) {
          await fs.mkdir(process.env.RAW_TRACE_DIR, { recursive: true });
          await fs.writeFile(process.env.RAW_TRACE_DIR + '/' + key + '.json', JSON.stringify({ traceEvents: events }));
        }
        console.log(key, JSON.stringify(data));
        await fs.writeFile(output + '/trace-summary.json', JSON.stringify(result, null, 2) + '\n');
        await page.close();
      }
      await context.close();
    }
  }
  if (!process.env.CAPTURE_LOADS && process.env.CAPTURE_VISUALS !== 'off') {
    const widths = [[1672,941,1], [1920,1080,1], [2560,1330,1], [1440,900,1], [820,1180,2], [390,844,2], [844,390,1]];
    for (const [width,height,dpr] of widths) {
      const context = await browser.newContext({ viewport: { width,height }, deviceScaleFactor: dpr, reducedMotion: 'reduce', isMobile: width < 500, hasTouch: width < 900 });
      const page = await context.newPage();
      for (const route of (width === 1440 || width === 390 ? paths : ['/'])) {
        await ready(page, route);
        await page.waitForTimeout(900);
        await page.screenshot({ path: output + '/' + width + '-' + (route.replace(/^\/|\/$/g,'').replaceAll('/','-') || 'home') + '.png', animations: 'disabled' });
      }
      await context.close();
    }
  }
  if (process.env.CAPTURE_LOADS) {
    const loads = [];
    for (let run = 0; run < 3; run++) {
     for (const mobile of [false,true]) {
      const viewport = mobile ? {width:390,height:844} : {width:1440,height:900};
      const context = await browser.newContext({viewport,deviceScaleFactor:mobile?2:1,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
      await context.addInitScript(() => {
        sessionStorage.setItem('notebook-studio-boot','1');
        localStorage.setItem('field-notes-sound','off');
        window.lastLcp = null;
        new PerformanceObserver(list => {
          const entry = list.getEntries().at(-1);
          if(entry) window.lastLcp = {ms:entry.startTime,url:entry.url};
        }).observe({type:'largest-contentful-paint',buffered:true});
      });
      const page = await context.newPage();
      const cdp = await context.newCDPSession(page);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
      if (mobile) {
        await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
        await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:40,downloadThroughput:1250000,uploadThroughput:375000});
      }
      await ready(page,'/');
      await page.waitForTimeout(450);
      const measurement = await page.evaluate(() => {
        const nav=performance.getEntriesByType('navigation')[0];
        const entries=performance.getEntriesByType('resource');
        return {domContentLoadedMs:nav.domContentLoadedEventEnd,loadMs:nav.loadEventEnd,lcp:window.lastLcp,
          transferBytes:nav.transferSize+entries.reduce((sum,entry)=>sum+entry.transferSize,0),
          heroAssets:[...document.querySelectorAll('.ideas-art img')].map(img=>new URL(img.currentSrc).pathname)};
      });
      const result = {run,mobile,...measurement};
      loads.push(result);
      console.log(JSON.stringify(result));
      await fs.writeFile(output + '/cold-loads.json',JSON.stringify(loads,null,2) + '\n');
      await context.close();
     }
    }
  }
} finally { await browser.close(); }
