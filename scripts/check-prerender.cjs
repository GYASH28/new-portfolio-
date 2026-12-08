/* Run after bash build.sh. Asserts semantic fallback and publication metadata without a browser. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dir = 'site';
const routes = fs.readdirSync(dir, { recursive: true }).filter(name => name.endsWith('index.html'));
const canonicalPaths = new Set();
const isPreview = !!process.env.RENDER_GIT_BRANCH && process.env.RENDER_GIT_BRANCH !== 'main';
assert(routes.length >= 35, 'Every project, world, route and compatibility alias must be built');

for (const route of routes) {
  const source = fs.readFileSync(path.join(dir, route), 'utf8');
  assert.equal((source.match(/<h1>/g) || []).length, 1, route + ': exactly one prerendered heading');
  assert.match(source, /<article class="fn-prerender"><h1>[^<]+<\/h1><p>[^<]+<\/p>/, route);
  const canonical = source.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
  assert(canonical, route + ': missing canonical');
  assert(!canonical.includes('/work/'), route + ': legacy alias used as canonical');
  assert.equal(source.includes('content="noindex, follow"'), isPreview, route + ': incorrect indexing policy');
  assert.match(source, /<script (?:defer )?src="\/app\.js\?v=[a-z0-9]{12}"/, route);
  const graph = JSON.parse(source.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert(graph['@graph'].some(item => item['@type'] === 'Person'), route);
  if (route.startsWith('project' + path.sep) || route.startsWith('work' + path.sep) && route !== path.join('work', 'index.html')) {
    const work = graph['@graph'].find(item => item['@type'] === 'CreativeWork' && item.url === canonical);
    assert(work, route);
    if (work.image) {
      const lead = source.slice(source.indexOf('<article class="fn-prerender">')).split(' id="case-context"')[0];
      const image = lead.match(/<img loading="eager" fetchpriority="high"[^>]* src="([^"]+)"/)?.[1];
      assert.equal(image, new URL(work.image).pathname, route + ': eager cover capture before the case details');
    }
  }
  if (!route.startsWith('work' + path.sep)) {
    assert(!canonicalPaths.has(canonical), route + ': duplicated canonical URL');
    canonicalPaths.add(canonical);
  }
  const image = source.match(/<meta property="og:image" content="([^"]+)">/)?.[1];
  assert(image && fs.existsSync(path.join(dir, new URL(image).pathname.slice(1))), route + ': share image missing');
  if (image.includes('/assets/social/')) {
    assert.match(source, /<meta property="og:image:width" content="1200">/);
    assert.match(source, /<meta property="og:image:height" content="630">/);
  }
}
assert.equal(fs.readFileSync(path.join(dir, 'src/avatar.mjs'), 'utf8'), fs.readFileSync('src/avatar.mjs', 'utf8'));
assert.match(fs.readFileSync(path.join(dir, 'data.js'), 'utf8'), /FIELD_NOTE_IMAGE_SIZES = Object.freeze\(\{"\/assets\/img\//);
assert.equal((fs.readFileSync(path.join(dir, 'sitemap.xml'), 'utf8').match(/<loc>/g) || []).length, canonicalPaths.size);
console.log(`Prerender contract passed: ${routes.length} route files, ${canonicalPaths.size} canonical URLs, avatar source unchanged.`);
