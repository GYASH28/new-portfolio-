const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');

const output = path.resolve('site');
const baseAddress = 'https://yash-ganesh-portfolio-new.onrender.com';
const personId = baseAddress + '/#person';
const preview = !!process.env.RENDER_GIT_BRANCH && process.env.RENDER_GIT_BRANCH !== 'main';
const worldNames = { web: 'Web & product', education: 'Education', engineering: 'Engineering', ai: 'AI & automation' };
const projects = vm.runInNewContext(fs.readFileSync('data.js', 'utf8') + '\nPROJECTS');
const slugs = projects.map(p => p.slug);
if (new Set(slugs).size !== slugs.length || slugs.some(s => !/^[a-z0-9-]+$/.test(s))) throw Error('Invalid project registry');

const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const canonicalPath = route => '/' + (route ? route + '/' : '');
const canonicalFor = route => route === 'work' ? 'projects' : route.startsWith('work/') ? 'project/' + route.slice(5) : route;
const validId = id => typeof id === 'string' && /^[a-z0-9-]+$/.test(id) ? id : '';
const localAsset = value => {
  if (typeof value !== 'string') return null;
  const rel = value.replace(/^\//, '');
  if (!/^assets\/[a-z0-9_./-]+$/i.test(rel) || rel.split('/').some(p => p === '..' || p === '.')) return null;
  return fs.existsSync(path.join(output, rel)) ? '/' + rel : null;
};
const dimensions = new Map();
function imageSize(url) {
  if (!url) return null;
  if (dimensions.has(url)) return dimensions.get(url);
  const b = fs.readFileSync(path.join(output, url.slice(1)));
  let size = null;
  if (b.length >= 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const type = b.toString('ascii', 12, 16);
    if (type === 'VP8X') size = [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (type === 'VP8 ' && b[23] === 0x9d && b[24] === 0x01 && b[25] === 0x2a) size = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (type === 'VP8L' && b[20] === 0x2f) {
      const packed = b.readUInt32LE(21);
      size = [1 + (packed & 0x3fff), 1 + ((packed >>> 14) & 0x3fff)];
    }
  }
  if (b.length >= 24 && b.toString('hex', 0, 8) === '89504e470d0a1a0a') size = [b.readUInt32BE(16), b.readUInt32BE(20)];
  dimensions.set(url, size);
  return size;
}

function figure(src, label, detail, lead = false) {
  const url = localAsset(src);
  if (!url) return '';
  const size = imageSize(url);
  const attrs = size ? ` width="${size[0]}" height="${size[1]}"` : '';
  const caption = label ? `<figcaption><strong>${escape(label)}</strong>${detail ? ' — ' + escape(detail) : ''}</figcaption>` : '';
  const loading = lead ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<figure><img ${loading} decoding="async" style="max-width:100%;height:auto"${attrs} src="${escape(url)}" alt="${escape(label)}">${caption}</figure>`;
}

function list(items, render = escape, element = 'ul') {
  if (!Array.isArray(items) || !items.length) return '';
  return `<${element}>${items.map(item => `<li>${render(item)}</li>`).join('')}</${element}>`;
}
const paragraph = text => text ? `<p>${escape(text)}</p>` : '';
const field = (name, value) => value && !String(value).startsWith('TODO(content)') ? `<dt>${escape(name)}</dt><dd>${escape(value)}</dd>` : '';
function block(entry) {
  const { type, text } = entry || {};
  switch (type) {
    case 'p': return paragraph(text);
    case 'h3': return text ? `<h3>${escape(text)}</h3>` : '';
    case 'list': return list(entry.items);
    case 'quote': return text ? `<blockquote>${paragraph(text)}${entry.source ? `<footer>${escape(entry.source)}</footer>` : ''}</blockquote>` : '';
    case 'code': return `<pre><code>${escape(entry.code ?? text)}</code></pre>`;
    case 'metric': return entry.value != null && entry.source
      ? `<p><strong>${escape(entry.value)}</strong> ${escape(entry.label)} <small>${escape(entry.source)}</small></p>` : '';
    case 'figure': return figure(entry.src, entry.caption ?? entry.alt ?? '');
    case 'compare': return [figure(entry.before, 'Before'), figure(entry.after, 'After'), paragraph(entry.caption)].join('');
    case 'diagram': return paragraph(entry.label) + list(entry.nodes, node => escape([node.label, node.description].filter(Boolean).join(' — ')), 'ol');
    case 'timeline': return list(entry.items, item => escape([item.label, item.text].filter(Boolean).join(' — ')), 'ol');
    case 'decision': {
      const details = field('Question', entry.problem) + field('Chosen', entry.chosen) + field('Why', entry.why) + field('Tradeoff', entry.tradeoff);
      return (details ? '<dl>' + details + '</dl>' : '') + list(entry.options);
    }
    default: return paragraph(text || entry?.chosen);
  }
}
function renderBlocks(items = []) {
  let out = '', loose = [];
  const flush = () => { out += list(loose); loose = []; };
  for (const item of items) {
    if (item.type === 'li') loose.push(item.text);
    else { flush(); out += block(item); }
  }
  flush();
  return out;
}
function sectionsFor(p) {
  if (p.caseStudy?.sections?.length) return p.caseStudy.sections;
  if (p.caseStudy?.blocks?.length) return [{ id: 'record', title: 'Project record', content: p.caseStudy.blocks }];
  return [{ id: 'context', title: 'Context', content: [p.context, p.approach].filter(Boolean).map(text => ({ type: 'p', text })) }];
}

// Browser-rendered project figures may use this map without measuring images in JS.
const intrinsic = {};
for (const filename of fs.readdirSync(path.join(output, 'assets', 'img'))) {
  const url = localAsset('assets/img/' + filename);
  const size = url && /\.(?:webp|png)$/i.test(url) && imageSize(url);
  if (size) intrinsic[url] = size;
}
const builtData = path.join(output, 'data.js');
const originalData = fs.readFileSync(builtData, 'utf8').replace(/\n;globalThis\.FIELD_NOTE_IMAGE_SIZES = Object\.freeze\(.*\);\s*$/, '');
fs.writeFileSync(builtData, originalData + '\n;globalThis.FIELD_NOTE_IMAGE_SIZES = Object.freeze(' + JSON.stringify(intrinsic) + ');\n');

const edits = new Map();
function fingerprintAssets(shell) {
  return shell.replace(/\b(href|src)="(\/?(?:assets\/|src\/|)[a-zA-Z0-9_./-]+\.(?:js|mjs|css))(\?[^"]*)?"/g, (match, attr, asset, query = '') => {
    const rel = asset.replace(/^\//, '');
    if (rel.split('/').includes('..') || !fs.existsSync(path.join(output, rel))) return match;
    if (!edits.has(rel)) edits.set(rel, createHash('sha256').update(fs.readFileSync(path.join(output, rel))).digest('hex').slice(0, 12));
    const args = new URLSearchParams(query.slice(1).replace(/&amp;/g, '&'));
    args.set('v', edits.get(rel));
    return attr + '="/' + rel + '?' + escape(args.toString()) + '"';
  });
}

// Keep the primary face preloads from the application shell; the small mono face is also visible above the fold.
const mono = '<link rel="preload" href="/assets/fonts/e1896b13b2b1.woff2" as="font" type="font/woff2" crossorigin>';
const navAliases = { home: '/', projects: '/projects/', about: '/about/', contact: '/contact/' };
// Preserve the authored stylesheet order while reducing blocking requests.
function bundleStyles(shell) {
 const links=[...shell.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
 if(!links.length)return shell;
 const sheets=links.map(([,href])=>{
  const rel=href.split('?')[0].replace(/^\//,'');
  const file=path.resolve(output,rel);
  if(!file.startsWith(output+path.sep)||!fs.existsSync(file))throw Error('Missing stylesheet '+rel);
  const css=fs.readFileSync(file,'utf8');
  if(/@import\s|@charset\s/i.test(css))throw Error('Stylesheet needs separate handling '+rel);
  return '/* '+rel+' */\n'+css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,(full,quote,value)=>{
   if(/^(?:\/|#|data:|https?:|blob:)/i.test(value)||value.startsWith('var('))return full;
   const resolved=path.posix.normalize(path.posix.join(path.posix.dirname(rel),value));
   if(resolved.startsWith('../'))throw Error('Asset outside site '+resolved);
   return 'url("/'+resolved+'")';
  });
 });
 fs.writeFileSync(path.join(output,'field-notes.bundle.css'),sheets.join('\n\n'));
 let first=true;return shell.replace(/<link rel="stylesheet" href="([^"]+)">/g,()=>{if(!first)return '';first=false;return '<link rel="stylesheet" href="/field-notes.bundle.css?v='+createHash('sha256').update(sheets.join('\n\n')).digest('hex').slice(0,12)+'">'});
}
const base = fingerprintAssets(bundleStyles(fs.readFileSync(path.join(output, 'index.html'), 'utf8')))
  .replace(/href="#(home|projects|about|contact)"/g, (_, route) => 'href="' + navAliases[route] + '"')
  .replace('</head>', mono + '</head>');
const projectList = entries => list(entries, p => `<a href="/project/${p.slug}/">${escape(p.name)}</a> — ${escape(p.desc)}`);
const worlds = () => list(Object.entries(worldNames), ([key, label]) => `<a href="/world/${key}/">${escape(label)}</a>`);
const person = { '@type': 'Person', '@id': personId, name: 'Yash Ganesh', url: baseAddress + '/', sameAs: ['https://github.com/GYASH28'], description: 'Computer engineering and IoT student at CWIT, Pune' };

function renderPage(route) {
  const project = route.startsWith('project/') ? projects.find(p => p.slug === route.slice(8)) : null;
  const world = route.startsWith('world/') ? route.slice(6) : null;
  const title = project?.name || (world ? worldNames[world] : { projects: 'Project worlds', about: 'About Yash Ganesh', contact: 'Contact Yash Ganesh' }[route] || 'Yash Ganesh');
  const description = project?.desc || (world ? `Explore ${worldNames[world]} projects by Yash Ganesh.`
    : { about: 'Computer engineering and IoT student at CWIT, Pune.', contact: 'Contact Yash Ganesh about design and engineering work.' }[route]
    || 'Field Notes — software, design and practical systems by Yash Ganesh.');
  const url = baseAddress + canonicalPath(route);
  const capture = project?.images?.find(im => localAsset(im.src));
  const card = localAsset('assets/social/' + (project?.slug || 'field-notes') + '.jpg');
  const imagePath = card || localAsset(capture?.src) || localAsset('assets/img/portrait-lens.webp');
  const image = imagePath && baseAddress + imagePath;
  const size = card ? [1200, 630] : imageSize(imagePath);
  const imageLabel = card ? `${title} — Field Notes` : capture?.label || 'Yash Ganesh — Field Notes';
  const sections = project ? sectionsFor(project) : [];
  const hero = project?.caseStudy?.hero || {};
  const projectFacts = field('Category', project?.category) + field('Role', hero.role)
    + field('Timeframe', hero.timeframe) + field('Stack', hero.stack?.join(', '));
  let content;
  if (project) {
    const moreCaptures = (project.images || []).filter(im => im !== capture && localAsset(im.src));
    const lead = capture ? figure(capture.src, capture.label || project.name, capture.caption, true) : '';
    content = (lead && !moreCaptures.length ? `<section id="case-screens" aria-label="Project capture">${lead}</section>` : lead)
      + (projectFacts ? `<section id="case-context"><h2>At a glance</h2><dl>${projectFacts}</dl></section>` : '')
      + sections.map(section => `<section${validId(section.id) ? ' id="' + section.id + '"' : ''}><h2>${escape(section.title)}</h2>${renderBlocks(section.content)}${list(section.points, point => escape([point.title, point.text].filter(Boolean).join(' — ')))}</section>`).join('')
      + (moreCaptures.length ? `<section id="case-screens"><h2>More project captures</h2>${moreCaptures.map(im => figure(im.src, im.label || project.name, im.caption)).join('')}</section>` : '')
      + (project.screenArchive?.length ? `<details><summary>Additional screenshots</summary>${list(project.screenArchive, im => `<a href="${escape(localAsset(im.src))}">${escape(im.label)}</a>`)}</details>` : '')
      + (worldNames[project.archive?.group] ? `<p><a href="/world/${project.archive.group}/">Browse ${escape(worldNames[project.archive.group])}</a></p>` : '');
  } else if (route === 'contact') {
    content = '<p><a href="mailto:yash.k.ganesh@gmail.com">Email Yash</a></p>';
  } else if (route === 'about') {
    content = '<p>Working across software, interfaces and practical systems.</p><p><a href="https://github.com/GYASH28">View work on GitHub</a></p>';
  } else {
    const heroEquivalents = !route ? '<section><h2>Ideas become systems</h2><p>AI workspaces, learning tools and circuits.</p><ul>'+['brace','lernio-ai','circuitforge'].map((slug,i)=>{const p=projects.find(x=>x.slug===slug);return '<li><a href="/project/'+slug+'/">'+['AI workspaces','Learning tools','Circuits'][i]+' — '+escape(p.name)+'</a></li>'}).join('')+'</ul></section>' : '';
    content = heroEquivalents + (world ? '' : '<section><h2>Explore the worlds</h2>' + worlds() + '</section>') +
      '<section id="archive"><h2>Project index</h2>' + projectList(world ? projects.filter(p => p.archive?.group === world) : projects) + '</section>';
  }
  const graph = { '@context': 'https://schema.org', '@graph': [person, project
    ? { '@type': 'CreativeWork', '@id': url + '#work', name: project.name, description: project.desc, url, creator: { '@id': personId }, ...(capture ? { image: baseAddress + localAsset(capture.src) } : {}) }
    : { '@type': 'WebPage', '@id': url + '#page', name: title, description, url, about: { '@id': personId } }] };
  const body = '<article class="fn-prerender"><h1>' + escape(title) + '</h1>' + paragraph(description) + content +
    '<p><a href="/projects/">Browse all projects</a> · <a href="/about/">About</a> · <a href="/contact/">Contact</a></p></article>';
  const pageTitle = title + ' — Field Notes';
  const metadata = `<meta property="og:url" content="${escape(url)}"><meta property="og:site_name" content="Field Notes"><meta name="twitter:title" content="${escape(pageTitle)}"><meta name="twitter:description" content="${escape(description)}">`
    + (image ? `<meta property="og:image" content="${escape(image)}"><meta property="og:image:alt" content="${escape(imageLabel)}"><meta name="twitter:image" content="${escape(image)}"><meta name="twitter:image:alt" content="${escape(imageLabel)}">` : '')
    + (size ? `<meta property="og:image:width" content="${size[0]}"><meta property="og:image:height" content="${size[1]}">` : '')
    + (preview ? '<meta name="robots" content="noindex, follow">' : '');
  // Callback replacements treat dollar signs in project descriptions as content, not replacement syntax.
  const shell = route ? base : base.replace('</head>', '<link rel="preload" as="image" href="/assets/img/portrait-lens.webp" fetchpriority="high"></head>');
  return shell.replace(/<title>.*?<\/title>/, () => `<title>${escape(pageTitle)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${escape(description)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, () => `<meta property="og:title" content="${escape(pageTitle)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, () => `<meta property="og:description" content="${escape(description)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, () => `<link rel="canonical" href="${escape(url)}">` + metadata)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => '<script type="application/ld+json">' + JSON.stringify(graph).replace(/</g, '\\u003c') + '</script>')
    .replace(/(<main\b[^>]*\bid="main"[^>]*>)[\s\S]*?<\/main>/, (_, opening) => opening + body +
      '<noscript><p>Interactive motion and the guide require JavaScript; the project records and links above remain available.</p></noscript></main>');
}

const canonicalRoutes = ['', 'projects', 'about', 'contact', ...Object.keys(worldNames).map(w => 'world/' + w), ...slugs.map(s => 'project/' + s)];
const aliases = ['work', ...slugs.map(s => 'work/' + s)];
for (const route of [...canonicalRoutes, ...aliases]) {
  const dir = path.join(output, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderPage(canonicalFor(route)));
}
fs.writeFileSync(path.join(output, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
  canonicalRoutes.map(route => '<url><loc>' + baseAddress + canonicalPath(route) + '</loc></url>').join('') + '</urlset>');
fs.writeFileSync(path.join(output, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + baseAddress + '/sitemap.xml\n');
fs.writeFileSync(path.join(output, '404.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>File missing — Field Notes</title><main><h1>File missing.</h1><p><a href="/">Return to the portfolio</a></p></main></html>');
