#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
node --check app.js
node --check data.js
node --check src/worlds.js
for f in src/*.mjs; do node --check "$f"; done
rm -rf site
mkdir -p site
cp index.html styles.css immersive.css app.js data.js site/
cp -R assets src site/
# The supplied expression pack is optional; publish it only when all source poses exist.
node --input-type=module - <<'JS'
import fs from 'node:fs';
const names='idle greeting thinking replying offline listening puzzled idea empathy wink laugh surprise yawn focus proud left right up down blink badge'.split(' ');
const dir='site/assets/guide-expressions';
const ready=fs.existsSync(dir+'/avatar.mjs')&&fs.existsSync(dir+'/avatar-motion.css')&&names.every(n=>fs.existsSync(dir+'/assets/avatar-'+n+'.webp'));
fs.writeFileSync('site/src/expression-config.mjs','export const expressionReady = '+ready+';\n');
console.log('Expression pack: '+(ready?'original 20 poses':'approved 73-frame fallback'));
JS
node build-routes.cjs
echo "Live Notebook static site built"
