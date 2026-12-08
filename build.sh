#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node --check src/frame-clock.js
node tests/frame-clock.mjs
node --check app.js
node tests/runtime-regression.mjs
node --check data.js
node --check src/worlds.js
node --check src/hero-scroll.js
node --check src/pacing.js
node --check src/weighted-scroll.js
node --check src/type-motion.js
node --check src/source-showcase.js
node --check src/case-film.js
node --check src/interaction-craft.js
node --check src/field-audio.js
node --check src/hero-particles.js
node --check src/scroll-seams.js
node --check src/animorio-motion.js
node --check src/route-studies.js
for f in src/*.mjs; do node --check "$f"; done
rm -rf site
mkdir -p site
cp index.html styles.css immersive.css app.js data.js site/
cp -R assets src site/
# Publish a small cue index derived from the pinned local files.
node scripts/build-audio.cjs
node - <<'JS'
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const m=JSON.parse(fs.readFileSync('site/src/sky/manifest.json','utf8'));
let total=0;for(const [name,v] of Object.entries(m.assets)){const b=fs.readFileSync('site/src/sky/'+name+'.webp');assert.equal(b.length,v.bytes);assert.equal(crypto.createHash('sha256').update(b).digest('hex'),v.sha256);assert.equal(b.toString('ascii',8,12),'WEBP');total+=b.length;}
console.log('Cinematic sky: six source images and exact transferred bytes verified, '+total+' bytes');
JS
# The two superseded palettes remain in source history and are excluded from playback.
rm -f site/src/ui-mechanical-pack.json site/src/ui-sound-pack.json
# Decode the generated cloud cutouts into actual WebP files. Verify every byte.
node - <<'JS'
const fs=require('node:fs'),crypto=require('node:crypto');
for(const [name,hash] of Object.entries({
 'ribbon':'e6c02be77d99164d58c07fb2ecd21b2597381e4b31d35d996ae1e7743ebf37e1',
 'bank':'e7ff505da597c3e8908518a2fe762bc60e9d51dedaf2aec9033a295b7447bbe1'
})){
 const source='src/paper-cloud-'+name+'.webp.b64';
 const bytes=Buffer.from(fs.readFileSync(source,'utf8').trim(),'base64');
 if(crypto.createHash('sha256').update(bytes).digest('hex')!==hash)throw Error('Cloud asset checksum mismatch: '+name);
 fs.writeFileSync('site/src/paper-cloud-'+name+'.webp',bytes);
 fs.rmSync('site/'+source,{force:true});
}
console.log('Generated paper cloud WebP cutouts verified and published');
JS
# The supplied expression pack is optional; publish it only when all source poses exist.
node --input-type=module - <<'JS'
import fs from 'node:fs';
const names='idle greeting thinking replying offline listening puzzled idea empathy wink laugh surprise yawn focus proud left right up down blink badge'.split(' ');
const dir='site/assets/guide-expressions';
const ready=fs.existsSync(dir+'/avatar.mjs')&&fs.existsSync(dir+'/avatar-motion.css')&&names.every(n=>fs.existsSync(dir+'/assets/avatar-'+n+'.webp'));
fs.writeFileSync('site/src/expression-config.mjs','export const expressionReady = '+ready+';\n');
console.log('Expression pack: '+(ready?'original 20 poses':'approved 73-frame fallback'));
JS
# Use the editorial News face when ready, without a forced late swap under slow loading.
node - <<'JS'
const fs = require('node:fs');
const file = 'site/styles.css';
const css = fs.readFileSync(file, 'utf8').replace(/(@font-face\{[^}]*font-family:News;[^}]*font-display:)swap/, '$1optional');
fs.writeFileSync(file, css);
JS
# Activate photographic collage only when the complete asset set is present.
node - <<'JS'
const fs = require('node:fs');
const assets = ['cwit.webp','hero-paper-seam.webp','hero-paper-foreground.webp'];
if (assets.every(name => fs.existsSync('site/assets/img/' + name)) && fs.existsSync('site/src/hero-photo.css')) {
  const path = 'site/index.html';
  const html = fs.readFileSync(path, 'utf8');
  fs.writeFileSync(path, html.replace('</head>', '<link rel="stylesheet" href="/src/hero-photo.css?v=7-layered-cloud-motion"></head>'));
  console.log('Hero artwork: photographic CWIT and torn-paper assets enabled');
} else {
  console.log('Hero artwork: existing safe fallback (photographic assets not installed)');
}
JS
node scripts/social-cards.cjs
node build-routes.cjs
echo "Live Notebook static site built"
