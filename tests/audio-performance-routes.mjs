import fs from 'node:fs/promises';
import vm from 'node:vm';
import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const base = process.env.TEST_URL || 'http://127.0.0.1:4182';
const path = process.env.QA_JSON || 'docs/verification-artifacts/audio-performance/browser-matrix.json';
const registry = vm.runInNewContext(await fs.readFile('data.js', 'utf8') + '\nPROJECTS');
const routes = ['/', '/projects/', '/about/', '/contact/', ...['web','education','engineering','ai'].map(key => '/world/' + key + '/'), ...registry.map(p => '/project/' + p.slug + '/'), '/404.html'];
const report = {};
const browsers = { chromium, firefox, webkit };
for (const name of (process.env.TEST_BROWSERS?.split(',') || Object.keys(browsers))) {
  const browser = await browsers[name].launch();
  const engine = report[name] = { version: browser.version(), visits: [], axe: [] };
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await context.addInitScript(() => {
      sessionStorage.setItem('notebook-studio-boot', '1');
      localStorage.setItem('field-notes-sound', 'off');
    });
    const page = await context.newPage();
    let errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (new URL(response.url()).origin === new URL(base).origin && response.status() >= 400) errors.push(response.status() + ' ' + new URL(response.url()).pathname);
    });
    const widths = name === 'chromium' ? [[1440,900], [820,1180], [390,844], [844,390]] : [[1440,900],[390,844]];
    for (const [width,height] of widths) {
      await page.setViewportSize({ width,height });
      const visit = width === 1440 ? routes : routes.filter(route => !route.startsWith('/project/') || route === '/project/brace/');
      for (const route of visit) {
        errors = [];
        let state = {};
        try {
          const response = await page.goto(base + route, { waitUntil: 'load', timeout: 20000 });
          await page.locator('main h1').first().waitFor({ timeout: 5000 });
          state = await page.evaluate(isNotFound => ({
            heading: document.querySelector('main h1').innerText,
            route: document.documentElement.dataset.route,
            overflow: document.documentElement.scrollWidth - innerWidth,
            muted: isNotFound ? null : document.querySelector('#fn-sound-toggle')?.getAttribute('aria-pressed') === 'false',
          }), route === '/404.html');
          state.http = response.status();
        } catch (error) { errors.push(error.message); }
        engine.visits.push({ width,height,route,...state,errors });
      }
    }
    if (name === 'chromium') {
      await page.setViewportSize({ width: 1440,height: 900 });
      for (const route of ['/', '/projects/', '/project/brace/', '/about/', '/contact/']) {
        await page.goto(base + route, { waitUntil:'load' });
        const result = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
        engine.axe.push({ route, violations: result.violations.map(v => ({ id:v.id, impact:v.impact, nodes:v.nodes.map(n => n.target) })) });
      }
      const cdp = await context.newCDPSession(page);
      const counters = async () => {
        await cdp.send('HeapProfiler.collectGarbage');
        const memory = await cdp.send('Runtime.getHeapUsage');
        return { ...await cdp.send('Memory.getDOMCounters'), usedBytes:memory.usedSize };
      };
      engine.session = [];
      await page.goto(base + '/about/');
      await page.locator('#fn-sound-toggle').waitFor();
      for (let cycle = 0; cycle < 4; cycle++) {
        if (cycle) for (let i = 0; i < 6; i++) {
          const path = i % 2 ? '/about/' : '/projects/';
          await page.locator('.dock-tab[href="' + path + '"]').click();
          await page.waitForURL('**' + path);
        }
        engine.session.push({ cycle, ...await counters() });
      }
    }
  } finally {
    await browser.close();
    await fs.writeFile(path, JSON.stringify(report,null,2) + '\n');
  }
  console.log(name, engine.visits.length, 'visits;', engine.visits.filter(v => v.errors.length || v.overflow > 1 || v.muted === false).length, 'with issues');
}
