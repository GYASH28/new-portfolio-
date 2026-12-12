import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';

const base = process.env.TEST_URL || 'http://127.0.0.1:4182';
const browsers = { chromium, firefox, webkit };
const engines = (process.env.TEST_BROWSERS || 'chromium,firefox,webkit').split(',');
const checkpoints = [-.65, -.12, 0, .23, .72, .91, 1.16, 1.40, .23, -.22];

async function session(browser, disableTimeline) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.addInitScript(disable => {
    sessionStorage.setItem('notebook-studio-boot', '1');
    localStorage.setItem('field-notes-sound', 'off');
    if (disable) Object.defineProperty(window, 'ScrollTimeline', { value: undefined, configurable: true });
  }, disableTimeline);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(base + '/', { waitUntil: 'load', timeout: 20000 });
  await page.locator('.fn-hero-mist').waitFor({ state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  return { page, errors };
}

async function capture(page) {
  const poses = [];
  for (const entry of checkpoints) {
    await page.evaluate(entry => {
      const hero = document.querySelector('.hero-pin');
      const next = document.querySelector('.fn-scroll-leaf[data-seam-index="1"]');
      const y = scrollY + next.getBoundingClientRect().top - hero.firstElementChild.offsetHeight + entry * innerHeight;
      scrollTo({ top: Math.round(y), behavior: 'instant' });
    }, entry);
    // Give the geometry read, timeline update and style sampling separate frames.
    await page.evaluate(() => new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)))));
    poses.push(await page.locator('.fn-hero-mist').evaluate(fog => {
      const opacity = Number(getComputedStyle(fog).opacity);
      const layers = [...fog.children].map(layer => {
        const style = getComputedStyle(layer);
        const transform = new DOMMatrix(style.transform === 'none' ? undefined : style.transform);
        const alpha = style.visibility === 'hidden' ? 0 : opacity * Number(style.opacity);
        return { alpha, x: transform.e, y: transform.f };
      });
      return { scroll: scrollY, layers };
    }));
  }
  return poses;
}

for (const name of engines) {
  const browser = await browsers[name].launch();
  try {
    const native = await session(browser, false);
    assert.equal(await native.page.locator('.fn-hero-mist').getAttribute('data-native-mist'), '');
    assert.equal(await native.page.locator('.fn-hero-mist > i').count(),6);
    await native.page.evaluate(()=>scrollTo({top:40,behavior:'instant'}));
    await native.page.waitForFunction(()=>document.querySelectorAll('.fn-hero-mist [data-art-ready]').length===6,{},{timeout:20000});
    const actual = await capture(native.page);
    assert.ok(actual[2].layers[0].alpha>.98&&actual[2].layers[0].alpha<=1,'cinematic sky handoff peak');
    assert.ok(actual[3].layers.slice(0,5).every(l=>l.alpha>.8),'sky, mountains, birds and clouds visible together');
    assert.ok(actual[4].layers[5].alpha>.5,'residual mist');
    assert.ok(actual[7].layers.every(layer=>layer.alpha===0),'mist fully clears');
    await native.page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await native.page.locator('.fn-hero-mist').evaluate(el => getComputedStyle(el).display), 'none');
    await native.page.emulateMedia({ reducedMotion: 'no-preference' });
    await native.page.waitForFunction(() => !document.documentElement.classList.contains('paused'));
    await native.page.evaluate(() => {
      scrollTo({ top: 0, behavior: 'instant' });
      window.addEventListener('wheel', event => {
        window.scrollWheelWasCancelled = event.defaultPrevented;
        function sample() {
          if (scrollY > 0) window.firstWeightedScrollPosition = scrollY;
          else requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      }, { passive: true, once: true });
    });
    await native.page.waitForFunction(() => scrollY === 0);
    await native.page.mouse.move(650, 410);
    await native.page.mouse.wheel(0, 385);
    await native.page.waitForFunction(() => Math.abs(scrollY - 385) <= 1 && window.firstWeightedScrollPosition > 0);
    assert.equal(await native.page.evaluate(() => window.scrollWheelWasCancelled), true);
    assert.ok(await native.page.evaluate(() => window.firstWeightedScrollPosition < 384), 'weighted wheel eases into motion');
    await native.page.mouse.wheel(0, -385);
    await native.page.waitForFunction(() => scrollY <= 1);
    // Small pixel deltas used by precision wheels must keep the same elastic path.
    await native.page.evaluate(() => {
      window.addEventListener('wheel', event => {
        window.smallWheelWeighted = event.defaultPrevented;
      }, {passive:true,once:true});
    });
    await native.page.mouse.wheel(0, 24);
    await native.page.waitForFunction(() => Math.abs(scrollY - 24) <= 1);
    assert.equal(await native.page.evaluate(() => window.smallWheelWeighted), true);
    assert.deepEqual(native.errors, []);
    await native.page.close();

    const fallback = await session(browser, true);
    assert.equal(await fallback.page.locator('.fn-hero-mist').getAttribute('data-native-mist'), null);
    const expected = await capture(fallback.page);
    let maxAlpha = 0, maxTravel = 0;
    for (const [sample, pose] of actual.entries()) {
      assert.equal(pose.scroll, expected[sample].scroll, name + ' scroll position at ' + checkpoints[sample]);
      pose.layers.forEach(({ alpha, x, y }, index) => {
        const reference = expected[sample].layers[index];
        maxAlpha = Math.max(maxAlpha, Math.abs(alpha - reference.alpha));
        if (alpha > .005 && reference.alpha > .005) {
          maxTravel = Math.max(maxTravel, Math.abs(x - reference.x), Math.abs(y - reference.y));
        }
      });
    }
    assert.ok(maxAlpha < .008, name + ' alpha difference ' + maxAlpha);
    assert.ok(maxTravel < 1.2, name + ' travel difference ' + maxTravel);
    assert.deepEqual(fallback.errors, []);
    await fallback.page.close();
    console.log(name, { poses: checkpoints.length, maxAlpha, maxTravel, wheel: 'weighted, both directions' });
  } finally {
    await browser.close();
  }
}
