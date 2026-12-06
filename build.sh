#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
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
node --check src/hero-particles.js
node --check src/scroll-seams.js
node --check src/animorio-motion.js
node --check src/route-studies.js
for f in src/*.mjs; do node --check "$f"; done
rm -rf site
mkdir -p site
cp index.html styles.css immersive.css app.js data.js site/
cp -R assets src site/
# Publish the vendored CC0 interface samples as real local audio assets.
node - <<'JS'
const fs=require('node:fs');
const pack=JSON.parse(fs.readFileSync('src/ui-sound-pack.json','utf8'));
fs.mkdirSync('site/assets/audio',{recursive:true});
for(const [role,item] of Object.entries(pack.sounds)){
 if(!/^[a-zA-Z]+$/.test(role))throw Error('Invalid audio role');
 const bytes=Buffer.from(item.base64,'base64');
 if(bytes.toString('ascii',0,4)!=='OggS')throw Error('Invalid Ogg audio: '+role);
 fs.writeFileSync('site/assets/audio/'+role+'.ogg',bytes);
}
fs.writeFileSync('site/assets/audio/CREDITS.txt',pack.source+' — '+pack.license+'\n'+pack.sourceUrl+'\n'+pack.mirror+'\n');
fs.rmSync('site/src/ui-sound-pack.json',{force:true});
JS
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
