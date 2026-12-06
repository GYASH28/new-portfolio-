import assert from 'node:assert/strict';
import { createWriteStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { finished } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

const { chromium, firefox, webkit } = await import(process.env.QA_PLAYWRIGHT || 'playwright');

const [mode = 'visual', base = 'http://127.0.0.1:4191', out = 'docs/qa/baseline'] = process.argv.slice(2);
const routes = [...new Set((await fs.readFile('site/sitemap.xml', 'utf8')).match(/<loc>[^<]+/g)
  .map(location => new URL(location.slice(5)).pathname))];
const aliases = ['/work/', ...routes.filter(route => route.startsWith('/project/')).map(route => route.replace('/project/', '/work/'))];
const viewports = [[1280,720],[1366,768],[1440,900],[1672,941],[1920,1080],[2560,1330],[2560,1440],
  [3440,1440],[768,1024],[820,1180],[1024,768],[320,568],[360,800],[390,844],[430,932]];
const engines = { chromium, firefox, webkit };
const report = { mode, base, routes, engines: {}, results: [], issues: [] };
const directory = (...parts) => path.join(out, ...parts);
const homeClock = new Date('2026-12-06T08:00:00Z');

function monitor(page) {
  const issues = [];
  page.on('pageerror', error => issues.push({ type: 'exception', detail: error.message }));
  page.on('console', message => {
    if (['error', 'warning'].includes(message.type())) issues.push({ type: message.type(), detail: message.text() });
  });
  page.on('response', response => {
    if (response.status() >= 400) issues.push({ type: 'http', detail: response.status(), url: response.url() });
  });
  page.on('requestfailed', request => {
    const detail = request.failure()?.errorText;
    if (!/ABORT|CANCEL|Binding aborted/i.test(detail || '')) issues.push({ type: 'request', detail, url: request.url() });
  });
  return issues;
}

async function open(page, route) {
  const response = await page.goto(base + route, { waitUntil: 'domcontentloaded' });
  assert(response?.ok(), 'Document returned ' + response?.status());
  await page.locator('html[data-route] main h1').first().waitFor({ state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
}

async function shot(page, name, animations = 'disabled') {
  const file = directory('screenshots', name + '.png');
  const options = { animations, scale:'css', timeout:20000 };
  if (process.env.QA_STABLE_SCREENSHOTS !== '1') return page.screenshot({ ...options,path:file });
  let previous = await page.screenshot(options);
  for (let attempt=0; attempt<4; attempt++) {
    await page.waitForTimeout(300);
    const current = await page.screenshot(options);
    if (current.equals(previous)) break;
    previous=current;
  }
  await fs.mkdir(path.dirname(file),{recursive:true});
  await fs.writeFile(file,previous);
}
async function settle(page) {
  await page.evaluate(async () => {
    const screens = [...document.images].filter(image => {
      const box = image.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight && box.width > 0;
    });
    await Promise.race([Promise.allSettled(screens.map(image => image.decode())), new Promise(resolve => setTimeout(resolve, 5000))]);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}
const slug = route => route.replace(/^\/|\/$/g, '').replaceAll('/', '-') || 'home';

async function settleHero(page) {
  await page.waitForLoadState('networkidle');
  await page.locator('.hero').evaluate(async hero => {
    const images = [...hero.querySelectorAll('img')];
    // The CSS content image and paper backgrounds do not appear in document.images.
    const building = hero.querySelector('.vox-building img');
    const layers = [getComputedStyle(building).content,
      getComputedStyle(hero.querySelector('.cover-paper')).backgroundImage,
      getComputedStyle(hero.querySelector('.vox-bottom-tear')).backgroundImage];
    for (const layer of layers) {
      const src = layer.match(/url\(["']?(.*?)["']?\)/)?.[1];
      if (src) {
        const image = new Image();
        image.src = src;
        images.push(image);
      }
    }
    await Promise.allSettled(images.map(image => image.decode()));
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

async function visual(browser, engine) {
  const live = mode === 'live';
  const viewportSet = live ? [[1440,900],[390,844]] : viewports;
  const requested = process.env.QA_SIZE?.split(',');
  for (const [width,height] of viewportSet.filter(([w,h]) => !requested || requested.includes(`${w}x${h}`))) {
    for (const dpr of (width === 390 || width === 1440) && !live && engine === 'chromium' ? [1,2] : [1]) {
      const context = await browser.newContext({ viewport: { width,height }, deviceScaleFactor: dpr, reducedMotion: 'reduce', hasTouch: width < 761 });
      const page = await context.newPage();
      page.setDefaultTimeout(20000);
      await page.clock.setFixedTime(homeClock);
      const issues = monitor(page);
      const large = width === 1440 && dpr === 1;
      const small = width === 390 && dpr === 1;
      const routeSet = (large || small && engine === 'chromium') ? (large && !live && engine === 'chromium' ? [...routes,...aliases] : routes) : ['/', '/projects/', '/world/web/', '/project/brace/', '/about/', '/contact/'];
      const requestedRoutes = process.env.QA_ROUTES?.split(',') || (process.env.QA_HOME_ONLY === '1' ? ['/'] : null);
      for (const route of requestedRoutes || routeSet) {
        const firstIssue = issues.length;
        const label = `${engine}-${width}x${height}-dpr${dpr}-${slug(route)}`;
        try {
          await open(page, route);
          if (process.env.QA_WARM_FONTS === '1') {
            await page.evaluate(() => Promise.allSettled([...document.fonts].map(font => font.load())));
            await open(page, route);
          }
          await page.waitForLoadState('load');
          if (route === '/') await settleHero(page);
          else await settle(page);
          const geometry = await page.evaluate(() => {
            const main = document.querySelector('main'), hero = document.querySelector('.hero');
            return { h1: main.querySelectorAll('h1').length, width: innerWidth, scrollWidth: document.documentElement.scrollWidth,
              activeTabs: document.querySelectorAll('.dock [aria-current]').length, hero: hero?.getBoundingClientRect().toJSON(),
              broken: [...main.querySelectorAll('img')].filter(img => img.complete && img.currentSrc && img.naturalWidth === 0).map(img => img.currentSrc) };
          });
          await shot(page, label + '-blueprint');
          if (large || small || route === '/') {
            await page.locator('#theme').evaluate(button => button.click());
            await settle(page);
            await shot(page, label + '-paper');
          }
          report.results.push({ label, route, ...geometry, issues: issues.slice(firstIssue) });
        } catch (error) {
          report.issues.push({ label, detail: error.message, issues: issues.slice(firstIssue) });
        }
      }
      await context.close();
      console.log(engine, width, height, 'DPR', dpr, report.results.length, 'captures');
    }
  }
}

async function journey(browser) {
  const context = await browser.newContext({ viewport: { width:1440,height:900 },
    recordVideo: { dir: directory('recordings'), size: { width: 1152, height: 720 } } });
  const page = await context.newPage();
  await page.clock.setFixedTime(homeClock);
  page.setDefaultTimeout(7000);
  const issues = monitor(page);
  const step = async (name, run) => {
    try { await run(); report.results.push({ name, passed:true }); }
    catch (error) { report.issues.push({ name, detail:error.message }); }
  };
  const routeSettled = async name => page.waitForFunction(r => document.documentElement.dataset.route === r &&
    !document.documentElement.hasAttribute('data-swap'), name);
  const dockRoute = async route => {
    await page.locator('.dock a.dock-tab[href="' + route + '"]').evaluate(link => link.click());
  };

  await step('intro and settled Hero', async () => {
    await open(page, '/?intro=1');
    await page.locator('[data-test-intro][data-running]').waitFor({ state:'attached' });
    const film = page.locator('[data-test-intro]');
    for (const [label, fraction] of [['intro-identity',.24],['intro-type',.50],['intro-release',.81]]) {
      await film.evaluate((el, progress) => {
        const duration = parseFloat(el.style.getPropertyValue('--intro-time'));
        for (const animation of el.getAnimations({ subtree:true })) {
          animation.pause();
          animation.currentTime = duration * progress;
        }
      }, fraction);
      await shot(page, label, 'allow');
    }
    await film.evaluate(el => el.getAnimations({ subtree:true }).forEach(animation => animation.play()));
    await page.locator('[data-test-intro]').waitFor({ state:'detached' });
    await shot(page, 'hero-normal');
  });
  await step('homepage chapters, compact nav and wheel reversal', async () => {
    await open(page, '/');
    const positions = await page.locator('.fn-scroll-leaf').evaluateAll(leaves => leaves.map((leaf, index) => {
      const box = leaf.getBoundingClientRect();
      return { index, y: Math.max(0, box.top + scrollY + Math.min(box.height * .25, innerHeight * .48)) };
    }));
    for (const { index,y } of positions) {
      await page.evaluate(top => scrollTo({ top, behavior:'instant' }),y);
      await page.waitForTimeout(500);
      await settle(page);
      await shot(page, 'chapter-' + index, 'allow');
    }
    assert(await page.locator('html[data-nav-compact]').count());
    await shot(page,'compact-navigation');
    for (const delta of [-2400,1800,-1000,100,-100]) await page.mouse.wheel(0,delta);
    await page.evaluate(() => scrollTo({ top: 1000, behavior:'instant' }));
    await page.waitForTimeout(200);
    const saved = await page.evaluate(() => scrollY);
    await dockRoute('/projects/');
    await routeSettled('projects');
    await page.evaluate(() => history.back());
    await routeSettled('home');
    assert(Math.abs(await page.evaluate(() => scrollY) - saved) <= 2, 'Back scroll restoration failed');
    await page.evaluate(() => history.forward());
    await routeSettled('projects');
  });
  await step('folders, keyboard focus, hanger and lightbox', async () => {
    await open(page, '/projects/');
    const folders = page.locator('[data-view="folders"]');
    await folders.click();
    const front = page.locator('[data-folder-toggle]').first();
    await front.scrollIntoViewIfNeeded();
    await front.hover();
    await shot(page,'folder-hover');
    await page.keyboard.press('Tab');
    await shot(page,'folder-keyboard-focus');
    await front.click();
    assert.equal(await front.getAttribute('aria-expanded'),'true');
    await shot(page,'folder-open');
    await open(page,'/');
    const hanger = page.locator('.exhibit-pin').first();
    await hanger.evaluate(el => scrollTo({ top: el.offsetTop + el.offsetHeight * .32, behavior:'instant' }));
    await page.waitForTimeout(500);
    await shot(page,'hanger');
    await open(page, '/project/brace/');
    const trigger = page.locator('[data-image]').first();
    await trigger.click();
    await page.locator('#lightbox[open]').waitFor();
    await settle(page);
    await shot(page, 'lightbox');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await page.locator('#lightbox').waitFor({ state:'hidden' });
  });
  await step('world and case-study scroll states', async () => {
    for (const key of ['web','education','engineering','ai']) {
      await open(page,'/world/'+key+'/');
      const travel = page.locator('.sp-travel');
      await travel.evaluate(el => scrollTo({top:el.offsetTop + el.offsetHeight*.43,behavior:'instant'}));
      await page.waitForTimeout(350);
      await shot(page,'world-'+key+'-mid-scroll','allow');
    }
    await open(page,'/project/brace/');
    await page.locator('.case-film-opening').evaluate(el => scrollTo({top:el.offsetTop + el.offsetHeight*.45,behavior:'instant'}));
    await page.waitForTimeout(350);
    await shot(page,'case-study-opening-scroll','allow');
  });
  await step('palette and guide', async () => {
    await open(page, '/about/');
    await page.keyboard.press('/');
    await page.locator('#palette-input').fill('Lernio');
    await page.keyboard.press('ArrowDown');
    await shot(page, 'search-and-keyboard-focus');
    await page.keyboard.press('Escape');
    await page.locator('#fn-launch').click();
    await page.locator('#fn-panel').waitFor({ state:'visible' });
    await page.locator('#fn-input').fill('What is Lernio AI?');
    await page.locator('#fn-input').press('Enter');
    await page.waitForFunction(() => document.querySelector('#fn-log')?.textContent.includes('Lernio AI'));
    await shot(page,'companion');
    await page.keyboard.press('Escape');
    await page.locator('#fn-panel').waitFor({ state:'hidden' });
  });
  await step('rapid route interruption, resizing and theme changes', async () => {
    await open(page, '/');
    await dockRoute('/projects/');
    await page.waitForTimeout(150);
    await shot(page,'route-transition', 'allow');
    await page.locator('#theme').evaluate(button => button.click());
    await page.setViewportSize({ width:820,height:1180 });
    await dockRoute('/about/');
    await dockRoute('/contact/');
    await routeSettled('contact');
    assert.equal(await page.locator('.dock [aria-current]').count(),1);
    assert.equal(await page.locator('.fn-route-study,.fn-scroll-swap').count(),0);
  });
  report.issues.push(...issues);
  const video = page.video();
  await context.close();
  await video?.saveAs(directory('recordings','desktop-journey.webm'));
  await video?.delete();
}

const percentile = (values, fraction) => {
  const sorted = [...values].sort((a,b) => a-b);
  return sorted[Math.max(0, Math.ceil(fraction * sorted.length) - 1)] ?? 0;
};
async function profile(browser) {
  const context = await browser.newContext({ viewport:{ width:1440,height:900 } });
  const page = await context.newPage();
  const issues = monitor(page);
  const cdp = await context.newCDPSession(page);
  await page.addInitScript(() => sessionStorage.setItem('notebook-studio-boot','1'));
  const rates = process.env.QA_CPU_RATES?.split(',').map(Number) || [1,4,6];
  const targets = process.env.QA_ROUTES?.split(',') || ['/', '/projects/', '/world/web/', '/project/brace/'];
  for (const rate of rates) {
    await cdp.send('Emulation.setCPUThrottlingRate',{ rate });
    for (const route of targets) {
      const label = `cpu${rate}-${slug(route)}`;
      try {
        await open(page, route + '?perf=1');
        await settle(page);
        await page.waitForTimeout(350);
        const raw = await page.evaluate(async () => {
          const frames = [], tasks = [];
          const observer = new PerformanceObserver(list => tasks.push(...list.getEntries().map(entry => entry.duration)));
          observer.observe({type:'longtask'});
          const max = document.documentElement.scrollHeight-innerHeight;
          let start, last;
          await new Promise(resolve => {
            function frame(now) {
              start ??= now;
              if (last !== undefined) frames.push(now-last);
              last = now;
              const fraction = Math.min(1,(now-start)/2600);
              const progress = fraction < .75 ? fraction/.75 : 1 -(fraction-.75)*1.6;
              scrollTo({ top:max*progress, behavior:'instant' });
              if (fraction < 1) requestAnimationFrame(frame);
              else resolve();
            }
            requestAnimationFrame(frame);
          });
          await new Promise(resolve => setTimeout(resolve,100));
          observer.disconnect();
          return { frames, tasks, js:window.FieldScrollTiming || [], max };
        });
        const { frames,tasks,js,max } = raw;
        report.results.push({ label, rate, route, max, count:frames.length, medianMs:percentile(frames,.5), p95Ms:percentile(frames,.95),
          missed60HzIntervals: frames.filter(ms => ms > 25).length, longTasks:tasks.length, jsP95Ms:percentile(js,.95), ...raw });
      } catch (error) { report.issues.push({label,detail:error.message}); }
    }
  }
  report.issues.push(...issues);
  await context.close();
}

async function memory(browser) {
  const context = await browser.newContext({ viewport:{ width:1440,height:900 },reducedMotion:'reduce' });
  const page = await context.newPage();
  const errors = monitor(page);
  const cdp = await context.newCDPSession(page);
  const captureHeap = process.env.QA_HEAP === '1';
  async function snapshot(cycle) {
    const file = createWriteStream(directory('heap-'+cycle+'.heapsnapshot.gz'));
    const gzip = createGzip();
    gzip.pipe(file);
    const saved = finished(file);
    const write = ({chunk}) => gzip.write(chunk);
    cdp.on('HeapProfiler.addHeapSnapshotChunk',write);
    try { await cdp.send('HeapProfiler.takeHeapSnapshot',{reportProgress:false}); }
    finally {
      cdp.off('HeapProfiler.addHeapSnapshotChunk',write);
      gzip.end();
      await saved;
    }
  }
  async function sample(cycle) {
    await cdp.send('HeapProfiler.collectGarbage');
    const heap = await cdp.send('Runtime.getHeapUsage');
    const dom = await cdp.send('Memory.getDOMCounters');
    const duplicates = await page.locator('#fn-assistant').count();
    assert.equal(duplicates,1);
    report.results.push({ cycle,...heap,...dom,guideInstances:duplicates });
  }
  await open(page, '/about/');
  const sequence = ['/', '/projects/', '/world/web/', '/project/brace/', '/contact/', '/about/'];
  for (let cycle = 0; cycle <= 10; cycle++) {
    for (const route of sequence) {
      await page.evaluate(url => {
        const link = document.createElement('a');
        link.href = url;
        document.querySelector('main').append(link);
        link.click();
        link.remove();
      },route);
      await page.waitForURL(new URL(route,base).href);
      assert.equal(await page.locator('main h1').count(),1);
      if (route === '/project/brace/') {
        await page.locator('[data-image]').first().evaluate(button=>button.click());
        await page.locator('#lightbox[open]').waitFor();
        await page.keyboard.press('Escape');
      }
      await page.evaluate(() => scrollTo({ top: innerHeight, behavior:'instant' }));
    }
    await page.locator('#fn-launch').click();
    await page.keyboard.press('Escape');
    await page.locator('#theme').evaluate(button => button.click());
    await page.setViewportSize({ width: cycle % 2 ? 1280 : 1440,height:900 });
    await page.evaluate(() => scrollTo({ top:0,behavior:'instant' }));
    if (cycle % 2 === 0) await sample(cycle);
    if (captureHeap && cycle === 0) {
      await snapshot(cycle);
      await cdp.send('HeapProfiler.startSampling');
    }
  }
  if (captureHeap) {
    const allocations = await cdp.send('HeapProfiler.stopSampling');
    await fs.writeFile(directory('allocations.heapprofile'),JSON.stringify(allocations.profile));
    await snapshot(10);
  }
  report.issues.push(...errors);
  await context.close();
}

async function delivery(browser) {
  for (const [width,height,format] of [[390,844,'webp'],[900,700,'webp'],[901,700,'png'],[1440,900,'png']]) {
    const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const issues = monitor(page);
    await open(page,'/');
    await settleHero(page);
    const assets = await page.locator('.vox-art,.vox-brain img').evaluateAll(images => images.map(img => ({
      source:img.currentSrc,width:img.naturalWidth,height:img.naturalHeight
    })));
    assert.equal(assets.length,4);
    for (const asset of assets) {
      assert(asset.source.endsWith('.'+format),asset.source);
      assert(asset.width>=1000 && asset.height>=900,'original-resolution artwork required');
    }
    report.results.push({width,height,format,assets});
    report.issues.push(...issues);
    await page.close();
  }
}

async function historyDialogs(browser) {
  const context = await browser.newContext({ reducedMotion:'reduce' });
  const page = await context.newPage();
  const issues = monitor(page);
  await open(page,'/about/');
  await page.evaluate(() => {
    const link = document.createElement('a');
    link.href='/project/brace/';
    document.querySelector('main').append(link);
    link.click();
  });
  await page.waitForURL('**/project/brace/');
  const trigger = page.locator('[data-image]').first();
  await trigger.focus();
  await trigger.evaluate(button => button.click());
  await page.locator('#lightbox[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => document.activeElement?.matches('[data-image]'));
  await trigger.evaluate(button => button.click());
  await page.locator('#lightbox[open]').waitFor();
  await page.evaluate(() => history.back());
  await page.waitForURL('**/about/');
  report.results.push({name:'lightbox dismisses on Back', passed:(await page.locator('#lightbox[open]').count())===0});
  await page.keyboard.press('Escape');
  await page.evaluate(() => history.forward());
  await page.waitForURL('**/project/brace/');
  await page.keyboard.press('/');
  await page.locator('#palette[open]').waitFor();
  await page.evaluate(() => history.back());
  await page.waitForURL('**/about/');
  report.results.push({name:'search dismisses on Back', passed:(await page.locator('#palette[open]').count())===0});
  report.issues.push(...issues,...report.results.filter(result => !result.passed));
  await context.close();
}

async function inputs(browser, engine) {
  const context = await browser.newContext({ viewport:{ width:1440,height:900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const issues = monitor(page);
  await page.addInitScript(() => sessionStorage.setItem('notebook-studio-boot','1'));
  const markerAligned = () => page.waitForFunction(() => {
    const nav = document.querySelector('.dock nav');
    const tab = nav.querySelector('[aria-current]');
    const x = parseFloat(nav.style.getPropertyValue('--nav-active-x'));
    const width = parseFloat(nav.style.getPropertyValue('--nav-active-w'));
    return tab && Math.abs(tab.offsetLeft-x) < 1 && Math.abs(tab.offsetWidth-width) < 1;
  });
  await open(page,'/');
  await markerAligned();
  await page.keyboard.press('PageDown');
  await page.waitForFunction(() => scrollY>250);
  await page.evaluate(() => scrollTo({ top:innerHeight*1.5,behavior:'instant' }));
  await page.locator('html[data-nav-compact]').waitFor({ state:'attached' });
  await markerAligned();
  for (const [width,height] of [[820,1180],[1280,720],[1440,900],[1366,580]]) {
    await page.setViewportSize({width,height});
    await markerAligned();
    assert.equal(await page.locator('.dock [aria-current]').count(),1);
  }
  await page.evaluate(() => scrollTo({ top:0,behavior:'instant' }));
  await page.locator('html[data-nav-compact]').waitFor({state:'detached'});
  await markerAligned();
  report.results.push({name:'dock plate alignment after scroll, keyboard and resize',passed:true});

  await open(page,'/about/');
  const motion = page.locator('#motion');
  await motion.click();
  await page.locator('html.paused').waitFor({state:'attached'});
  await motion.click();
  await page.locator('html.paused').waitFor({state:'detached'});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('html.paused').waitFor({state:'attached'});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('html.paused').waitFor({state:'detached'});
  const second = await context.newPage();
  await open(second,'/contact/');
  for (const tab of [second,page]) {
    await tab.bringToFront();
    await tab.locator('main h1').first().waitFor({state:'visible'});
  }
  await second.close();
  await page.reload();
  await markerAligned();
  report.results.push({name:'motion toggle, OS preference, tabs and reload',passed:true});

  for (const percent of [80,100,125,150,200]) {
    await page.setViewportSize({width:Math.round(1440*100/percent),height:Math.round(900*100/percent)});
    await open(page,'/projects/');
    const {size,scroll} = await page.evaluate(() => ({size:innerWidth,scroll:document.documentElement.scrollWidth}));
    assert(scroll-size<=1,'horizontal overflow at '+percent+'% CSS-viewport equivalent');
    report.results.push({name:'viewport equivalent of desktop zoom',percent,passed:true});
  }
  report.issues.push(...issues);
  await context.close();

  const mobile = await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,reducedMotion:'reduce'});
  const touch = await mobile.newPage();
  await open(touch,'/projects/');
  const contact = touch.locator('.dock [href="/contact/"]');
  await contact.tap();
  await touch.waitForURL('**/contact/');
  if (engine === 'chromium') {
    const cdp = await mobile.newCDPSession(touch);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:180,y:650}]});
    for (const y of [610,555,490,420,345,275]) {
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:180,y}]});
      await touch.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await touch.waitForFunction(() => scrollY>80);
  }
  report.results.push({name:'touch navigation and Chromium swipe where supported',passed:true});
  await mobile.close();
}

async function interaction(browser) {
  const context = await browser.newContext({viewport:{width:1440,height:900}});
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.auditEvents = [];
    try {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if (entry.interactionId) window.auditEvents.push({name:entry.name,id:entry.interactionId,duration:entry.duration});
        }
      }).observe({type:'event',durationThreshold:16,buffered:true});
    } catch {}
  });
  await open(page,'/contact/');
  const form = page.locator('[data-contact-form]');
  assert.equal(await form.evaluate(element => element.checkValidity()),false);
  await form.locator('[name=email]').fill('qa@example.invalid');
  await form.locator('[name=subject]').fill('Local QA');
  await form.locator('[name=message]').fill('Test data only');
  assert.equal(await form.evaluate(element => element.checkValidity()),true);
  const button = form.locator('[type=submit]');
  const status = form.locator('[data-contact-status]');
  await form.locator('[name=website]').evaluate(input => {input.value='synthetic';});
  await button.click();
  assert.match(await status.textContent(),/Could not prepare/);
  await form.evaluate(element => {
    element.querySelector('[name=website]').value='';
    element.dataset.endpoint='/qa-local-contact';
  });
  await page.route('**/qa-local-contact',route => route.fulfill({status:503,body:'Unavailable'}));
  await button.click();
  await page.waitForFunction(() => document.querySelector('[data-contact-status]').textContent.includes('Could not send'));
  await page.waitForFunction(() => !document.querySelector('[data-contact-form] [type=submit]').disabled);
  await page.unroute('**/qa-local-contact');
  await page.route('**/qa-local-contact',route => route.fulfill({json:{accepted:true}}));
  await button.click();
  await page.waitForFunction(() => document.querySelector('[data-contact-status]').textContent.includes('Message accepted'));
  assert.equal(await form.locator('[name=message]').inputValue(),'');
  await page.keyboard.press('Control+k');
  await page.locator('#palette-input').fill('CircuitForge');
  await page.keyboard.press('Enter');
  await page.waitForURL('**/project/circuitforge/');
  await page.locator('[data-image]').first().click();
  await page.locator('#lightbox[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#lightbox').waitFor({state:'hidden'});
  await page.waitForTimeout(150);
  const events = await page.evaluate(() => window.auditEvents);
  const durations = new Map();
  for (const {id,duration} of events) durations.set(id,Math.max(durations.get(id) || 0,duration));
  report.results.push({name:'contact validation, failure, retry, keyboard search and lightbox',
    passed:true, capturedInteractions:durations.size,maxObservedMs:Math.max(0,...durations.values()),events});
  await context.close();
}

async function trace(browser) {
  const context = await browser.newContext({ viewport:{ width:1440,height:900 } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  const issues = monitor(page);
  await page.addInitScript(() => {
    sessionStorage.setItem('notebook-studio-boot','1');
    const paints = window.auditCanvasPaints = {};
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      const name = this.canvas.className;
      paints[name] = (paints[name] || 0) + 1;
      return clear.apply(this,args);
    };
  });
  await cdp.send('Performance.enable');
  const stressRate = Number(process.env.QA_TRACE_CPU_RATE || 1);
  if (stressRate !== 1) await cdp.send('Emulation.setCPUThrottlingRate',{rate:stressRate});
  const complete = new Promise(resolve => cdp.once('Tracing.tracingComplete',resolve));
  await cdp.send('Tracing.start', {
    categories:'devtools.timeline,blink.user_timing,cc,loading,disabled-by-default-devtools.timeline',
    transferMode:'ReturnAsStream', streamCompression:'gzip'
  });
  await open(page, '/?perf=1');
  await settle(page);
  await page.waitForTimeout(500);
  const before = await cdp.send('Performance.getMetrics');
  await page.evaluate(() => { window.FieldScrollTiming.length = 0; });
  await page.waitForTimeout(2400);
  const idle = await page.evaluate(() => ({
    frames:window.FieldScrollTiming.length,
    schedulerWorkMs:window.FieldScrollTiming.reduce((total,duration) => total+duration,0),
    paints:window.auditCanvasPaints,
    canvases:[...document.querySelectorAll('.hero canvas')].map(canvas => ({
      name:canvas.className, display:getComputedStyle(canvas).display, width:canvas.width, height:canvas.height
    }))
  }));
  const after = await cdp.send('Performance.getMetrics');
  const interval = Object.fromEntries(after.metrics.map(metric => [
    metric.name, metric.value - (before.metrics.find(item => item.name===metric.name)?.value || 0)
  ]));
  report.results.push({ idle, interval, stressRate });
  if (stressRate === 1) {
    await page.mouse.move(820,390);
    await page.mouse.wheel(0,1100);
    await page.waitForTimeout(800);
  } else {
    await page.evaluate(async () => {
      const max = document.documentElement.scrollHeight-innerHeight;
      let start;
      performance.mark('field-notes-scroll-start');
      await new Promise(resolve => {
        function frame(now) {
          start ??= now;
          const fraction = Math.min(1,(now-start)/2600);
          const progress = fraction < .75 ? fraction/.75 : 1 -(fraction-.75)*1.6;
          scrollTo({top:max*progress,behavior:'instant'});
          if (fraction < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
      performance.mark('field-notes-scroll-end');
    });
  }
  await cdp.send('Tracing.end');
  const { stream } = await complete;
  const file = await fs.open(directory('chromium-trace.json.gz'),'w');
  try {
    let eof;
    do {
      const chunk = await cdp.send('IO.read',{handle:stream,size:1048576});
      await file.write(Buffer.from(chunk.data,chunk.base64Encoded ? 'base64' : 'utf8'));
      eof=chunk.eof;
    } while (!eof);
  } finally {
    await file.close();
    await cdp.send('IO.close',{handle:stream});
  }
  report.issues.push(...issues);
  await context.close();
}

async function resilience(browser) {
  const profiles = [
    { name:'broadband', throughput:2000000, latency:20, cpu:1 },
    { name:'slow-4g-4x', throughput:200000, latency:150, cpu:4 },
    { name:'high-latency-6x', throughput:400000, latency:450, cpu:6 }
  ];
  for (const {name,throughput,latency,cpu} of profiles) {
    const context = await browser.newContext({ viewport:{ width:390,height:844 }, deviceScaleFactor:2, hasTouch:true });
    const page = await context.newPage();
    const issues = monitor(page);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions',{offline:false,latency,downloadThroughput:throughput,uploadThroughput:throughput});
    await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
    await page.addInitScript(() => {
      window.auditStartup = { cls:0,lcp:0 };
      for (const type of ['layout-shift','largest-contentful-paint']) {
        new PerformanceObserver(list => {
          for (const item of list.getEntries()) {
            if (type === 'layout-shift' && !item.hadRecentInput) window.auditStartup.cls+=item.value;
            if (type === 'largest-contentful-paint') {
              window.auditStartup.lcp=item.startTime;
              window.auditStartup.lcpElement=item.element?.className || item.element?.nodeName;
            }
          }
        }).observe({type,buffered:true});
      }
    });
    for (const cache of ['cold','warm']) {
      try {
        if (cache === 'cold') await cdp.send('Network.clearBrowserCache');
        await open(page, '/');
        await page.locator('html:not([data-intro-pending]):not(.fn-intro-playing)').waitFor();
        await settle(page);
        await page.waitForTimeout(350);
        report.results.push({name,cache,...await page.evaluate(() => ({
          ...window.auditStartup,
          transferred:performance.getEntriesByType('resource').reduce((sum,entry) => sum+entry.transferSize,0),
          resourceCount:performance.getEntriesByType('resource').length, destination:document.querySelector('main h1').textContent
        }))});
      } catch (error) { report.issues.push({name,cache,detail:error.message}); }
    }
    report.issues.push(...issues);
    await context.close();
  }
  const context = await browser.newContext();
  const page = await context.newPage();
  for (const target of ['**/src/intro.mjs*','**/src/hero-particles.js*','**/assets/img/portrait-lens.webp']) {
    const abort = route => route.abort('failed');
    await page.route(target,abort);
    await open(page, '/?intro=1');
    const delay = await page.evaluate(async () => {
      while (document.documentElement.hasAttribute('data-intro-pending')) {
        await new Promise(resolve=>setTimeout(resolve,25));
      }
      return performance.now();
    });
    report.results.push({ blocked:target, heroUncoveredAtMs:delay, headingVisible:await page.locator('.hero h1').isVisible() });
    await page.unroute(target,abort);
  }
  await open(page,'/about/');
  await context.setOffline(true);
  await page.keyboard.press('/');
  await page.locator('#palette[open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#fn-launch').click();
  await page.locator('#fn-input').fill('What is Lernio AI?');
  await page.locator('#fn-input').press('Enter');
  await page.waitForFunction(() => document.querySelector('#fn-log')?.textContent.includes('Lernio AI'));
  report.results.push({ name:'offline palette and companion', passed:true });
  await context.close();
}

await fs.mkdir(out, { recursive:true });
const jobs = { visual, live:visual, journey, profile, memory, trace, resilience, history:historyDialogs, inputs, interaction, delivery };
assert(jobs[mode], 'Unknown audit mode ' + mode);
const selection = process.env.QA_ENGINES?.split(',') || (mode === 'visual' ? Object.keys(engines) : ['chromium']);
for (const engine of selection) {
  let browser;
  try {
    browser = await engines[engine].launch();
    report.engines[engine] = browser.version();
    await jobs[mode](browser,engine);
  } catch (error) {
    report.issues.push({engine,detail:error.message});
  } finally { await browser?.close(); }
}
const suffix = process.env.QA_ENGINES ? '-' + process.env.QA_ENGINES.replaceAll(',','-') : '';
const warnings = report.issues.filter(issue => issue.type === 'warning' && /preloaded.*not used/.test(issue.detail));
report.issues = report.issues.filter(issue => !warnings.includes(issue));
report.warnings = warnings;
const failingCaptures = report.results.filter(result => result.issues?.some(issue => issue.type !== 'warning') ||
  result.broken?.length || result.scrollWidth > result.width+1 || (result.route && result.h1 !== undefined && result.h1 !== 1));
await fs.writeFile(directory(mode+suffix+'.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({ mode, engines:report.engines, results:report.results.length,
  warnings:warnings.length, issues:report.issues, failingCaptures:failingCaptures.map(result => result.label) }));
if (!report.results.length || report.issues.length || failingCaptures.length) process.exitCode = 1;
