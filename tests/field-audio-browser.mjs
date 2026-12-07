import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, firefox, webkit, devices } from 'playwright';

const base = process.env.TEST_URL || 'http://127.0.0.1:4182';
const manifest = JSON.parse(await fs.readFile(new URL('../src/audio/manifest.json', import.meta.url), 'utf8'));
const engines = { chromium, firefox, webkit };
const requested = process.env.AUDIO_BROWSERS?.split(',') || Object.keys(engines);
const result = {};

function probe(fallback = false) {
  sessionStorage.setItem('notebook-studio-boot', '1');
  window.soundStarts = [];
  window.soundStops = 0;
  if (fallback) {
    Object.defineProperty(window, 'AudioContext', { value: undefined });
    Object.defineProperty(window, 'webkitAudioContext', { value: undefined });
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      if (this.src.includes('/src/audio/')) window.soundStarts.push(this.src.split('/').at(-1));
      return play.apply(this, args);
    };
    return;
  }
  const start = AudioBufferSourceNode.prototype.start, stop = AudioBufferSourceNode.prototype.stop;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const output = start.apply(this, args);
    window.soundStarts.push(this.buffer.duration * 1000);
    return output;
  };
  AudioBufferSourceNode.prototype.stop = function (...args) {
    window.soundStops++;
    return stop.apply(this, args);
  };
}

async function setup(context, path) {
  const page = await context.newPage();
  const errors = [], requests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (/AudioContext was not allowed|decodeAudioData.*error/i.test(msg.text())) errors.push(msg.text()); });
  page.on('request', request => { if (/\/(?:src|assets)\/audio\//.test(request.url())) requests.push(request.url()); });
  await page.goto(base + path, { waitUntil: 'load' });
  await page.locator('#fn-sound-toggle').waitFor();
  return { page, errors, requests };
}

async function expectCue(page, id, action) {
  await page.evaluate(() => window.soundStarts.length = 0);
  await action();
  await page.waitForFunction(() => window.soundStarts.length > 0, null, { timeout: 2500 });
  await page.waitForTimeout(120);
  const actual = await page.evaluate(() => window.soundStarts);
  assert.equal(actual.length, 1, id + ' duplicate: ' + actual);
  assert.ok(manifest.cues[id].takes.some(take => Math.abs(actual[0] - manifest.samples[take].durationMs) < .7
    || actual[0] === manifest.samples[take].file), id + ' wrong take: ' + actual);
  return actual[0];
}

async function expectSilence(page, action) {
  await page.evaluate(() => window.soundStarts.length = 0);
  await action();
  await page.waitForTimeout(160);
  assert.deepEqual(await page.evaluate(() => window.soundStarts), []);
}

async function prepare(page) {
  // A trusted non-control activation followed by decoding all candidates isolates cue mapping from the cold-start test.
  await page.mouse.click(4, 150);
  await page.evaluate(ids => FieldAudio.warm(...ids), Object.keys(manifest.cues));
  await page.waitForFunction(n => performance.getEntriesByType('resource').filter(entry => /\/src\/audio\/.*\.wav/.test(entry.name)).length === n, Object.keys(manifest.samples).length, { timeout: 8000 });
  await page.waitForTimeout(500);
}

for (const name of requested) {
  const browser = await engines[name].launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await context.addInitScript(probe);
    const { page, errors, requests } = await setup(context, '/about/');
    await page.waitForTimeout(200);
    assert.deepEqual(await page.evaluate(() => window.soundStarts), [], name + ' startup sound');
    assert.ok(requests.every(url => manifest.warm.some(id => url.endsWith('/' + manifest.samples[id].file))), 'lazy files before first gesture');
    await prepare(page);
    const sound = page.locator('#fn-sound-toggle');
    await expectCue(page, 'toggleOff', () => sound.click());
    assert.equal(await sound.getAttribute('aria-pressed'), 'false');
    await expectSilence(page, () => page.locator('#theme').click());
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(180);
    assert.equal(await sound.getAttribute('aria-pressed'), 'false');
    await expectSilence(page, () => page.locator('#theme').click());
    // First enable after a muted reload can be cold. Subsequent real actions exercise decoded playback.
    await sound.press('Enter');
    assert.equal(await sound.getAttribute('aria-pressed'), 'true');
    await prepare(page);
    const theme = page.locator('#theme');
    const on = await theme.getAttribute('aria-pressed') !== 'true';
    await expectCue(page, on ? 'toggleOn' : 'toggleOff', () => theme.press('Enter'));
    await expectCue(page, on ? 'toggleOff' : 'toggleOn', () => theme.click());
    await expectCue(page, 'open', () => page.keyboard.press('/'));
    await expectSilence(page, () => page.locator('#palette-input').fill('projects'));
    await expectCue(page, 'close', () => page.keyboard.press('Escape'));
    await expectCue(page, 'paper', () => page.locator('[data-ab-flip]').click());
    await expectCue(page, 'detent', () => page.locator('[data-ab-type]').click());
    const tab = page.locator('[data-ab-tab][aria-pressed=false]').first();
    await expectCue(page, 'detent', () => tab.click());
    const selected = page.locator('[data-ab-tab][aria-pressed=true]');
    await expectSilence(page, () => selected.click());
    await expectCue(page, 'navigate', () => page.locator('.dock-tab').nth(1).click());
    await page.waitForURL('**/projects/');
    await expectSilence(page, () => page.goBack());
    await page.waitForURL('**/about/');
    assert.deepEqual(errors, []);
    assert.ok(requests.every(url => new URL(url).origin === new URL(base).origin), 'all audio local');
    result[name] = { engine: browser.version(), playback: 'pass', requests: requests.length };
    await context.close();

    if (name === 'chromium') {
      const touchContext = await browser.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce' });
      await touchContext.addInitScript(probe);
      const touch = await setup(touchContext, '/project/lernio-ai/');
      await touch.page.tap('h1');
      await touch.page.evaluate(ids => FieldAudio.warm(...ids), Object.keys(manifest.cues));
      await touch.page.waitForTimeout(700);
      await expectCue(touch.page, 'open', () => touch.page.locator('main [data-image]').first().tap());
      if (await touch.page.locator('[data-lightbox-step="1"]').isEnabled()) {
        await expectCue(touch.page, 'detent', () => touch.page.locator('[data-lightbox-step="1"]').tap());
      }
      await expectCue(touch.page, 'close', () => touch.page.locator('#lightbox [data-close]').tap());
      assert.deepEqual(touch.errors, []);
      await touchContext.close();
      result[name].touch = 'pass';

      const fallbackContext = await browser.newContext({ reducedMotion: 'reduce' });
      await fallbackContext.addInitScript(probe, true);
      const fallback = await setup(fallbackContext, '/about/');
      await fallback.page.mouse.click(4, 150);
      await fallback.page.waitForTimeout(900);
      const toggle = fallback.page.locator('#theme');
      await expectCue(fallback.page, 'toggleOn', () => toggle.click());
      await expectCue(fallback.page, 'toggleOff', () => fallback.page.locator('#fn-sound-toggle').click());
      await expectSilence(fallback.page, () => toggle.click());
      assert.deepEqual(fallback.errors, []);
      await fallbackContext.close();
      result[name].mediaFallback = 'pass';

      for (const native of [true,false]) {
        const routes = await browser.newContext({ viewport:{width:1180,height:800} });
        await routes.addInitScript(probe);
        if (!native) await routes.addInitScript(() => Object.defineProperty(document,'startViewTransition',{value:undefined,configurable:true}));
        const visit = await setup(routes, '/about/');
        await prepare(visit.page);
        await expectCue(visit.page, 'route', () => visit.page.locator('.dock-tab[href="/projects/"]').click());
        await visit.page.waitForURL('**/projects/');
        await visit.page.waitForFunction(() => !document.documentElement.hasAttribute('data-swap'));
        await expectCue(visit.page, 'worldRoute', () => visit.page.locator('.source-worlds a[href="/world/web/"]').click());
        await visit.page.waitForURL('**/world/web/');
        assert.deepEqual(visit.errors, []);
        await routes.close();
      }
      result[name].routeCovers = 'native and fallback passed';
    }
  } finally { await browser.close(); }
  console.log(name, result[name]);
}
