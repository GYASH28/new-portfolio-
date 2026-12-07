import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.env.TEST_URL || 'http://127.0.0.1:4182';
const out = process.env.CAPTURE_DIR || 'docs/verification-artifacts/audio-performance/raw/motion';
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: process.env.CAPTURE_VIDEO === '1' ? { dir: out, size: { width: 960, height: 600 } } : undefined,
});
await context.addInitScript(() => {
  sessionStorage.setItem('notebook-studio-boot','1');
  localStorage.setItem('field-notes-sound','off');
});
const page = await context.newPage();
const states = {};
const errors = [];
page.on('pageerror', error => errors.push(error.message));

async function go(route) {
  await page.goto(base + route, { waitUntil:'load' });
  await page.evaluate(async () => { await document.fonts.ready; await Promise.allSettled([...document.images].filter(image => image.loading !== 'lazy').map(image => image.decode())); });
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-intro-pending'));
}
async function snap(name) {
  await page.screenshot({ path:out + '/' + name + '.png', animations:'disabled' });
}
async function place(selector, fraction) {
  await page.evaluate(({ selector, fraction }) => {
    const el = document.querySelector(selector);
    const y = scrollY + el.getBoundingClientRect().top;
    scrollTo({ top:y + Math.round((el.offsetHeight - innerHeight) * fraction), behavior:'instant' });
  }, { selector, fraction });
  await page.waitForTimeout(400);
}
try {
  await go('/');
  for (const [x,y] of [[560,338],[590,359],[630,396],[660,427]]) await page.mouse.move(x,y);
  states.cursor = await page.locator('.fn-editor-cursor').evaluate(el => ({
    visible: el.hasAttribute('data-visible'), pose: el.style.transform,
  }));
  assert.equal(states.cursor.visible,true);
  assert.match(states.cursor.pose,/660px, 427px/);
  await snap('01-hero-cursor');
  await page.mouse.move(0,896);
  for (const [name, entry] of [['02-cloud-entry',.20],['03-cloud-cover',.55],['04-cloud-reveal',.99]]) {
    await page.evaluate(entry => {
      const hero = document.querySelector('.hero-pin');
      const next = document.querySelector('.fn-scroll-leaf[data-seam-index="1"]');
      const boundary = next.getBoundingClientRect().top + scrollY;
      scrollTo({ top:Math.round(boundary - hero.firstElementChild.offsetHeight + innerHeight * entry), behavior:'instant' });
    }, entry);
    await page.waitForTimeout(380);
    await snap(name);
  }
  await place('.exhibit-pin',.42);
  await snap('05-project-exhibition');
  // Record an actual route transition. The video captures native presentation on the test browser.
  await page.locator('.dock-tab[href="/projects/"]').click();
  await page.waitForURL('**/projects/');
  await page.waitForFunction(() => !document.documentElement.hasAttribute('data-swap'));
  await place('.source-parallax',.33);
  await snap('06-project-index');
  await go('/world/web/');
  await place('.sp-travel',.43);
  await snap('07-project-world');
  await go('/project/lernio-ai/');
  await page.locator('[data-image]').first().click();
  await snap('08-screenshot-gallery');
  await page.keyboard.press('Escape');
  await go('/about/');
  await page.locator('[data-ab-flip]').click();
  await page.waitForTimeout(700);
  await snap('09-about-portrait');
  await page.locator('#fn-launch').click();
  await page.waitForTimeout(650);
  await snap('10-companion');
  await page.keyboard.press('Escape');
  await go('/contact/');
  await page.locator('.end-cover').scrollIntoViewIfNeeded();
  await snap('11-contact-footer');
  assert.deepEqual(errors, []);
} finally {
  await context.close();
  await fs.writeFile(out + '/motion-states.json', JSON.stringify({ states,errors },null,2) + '\n');
  await browser.close();
}
