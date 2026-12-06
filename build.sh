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
# Publish authentic recorded typewriter strikes as normalized local PCM WAV.
node - <<'JS'
const fs=require('node:fs');
const pack=JSON.parse(fs.readFileSync('src/ui-mechanical-pack.json','utf8'));
fs.mkdirSync('site/assets/audio',{recursive:true});
for(const [role,item] of Object.entries(pack.sounds)){
 if(!/^[a-zA-Z0-9]+$/.test(role))throw Error('Invalid audio role');
 const src=Buffer.from(item.base64,'base64');
 if(src.toString('ascii',0,4)!=='RIFF'||src.toString('ascii',8,12)!=='WAVE')throw Error('Invalid WAV '+role);
 let fmt,data;
 for(let i=12;i+8<=src.length;){const name=src.toString('ascii',i,i+4),n=src.readUInt32LE(i+4);if(i+8+n>src.length)throw Error('Invalid chunk '+role);if(name==='fmt ')fmt=src.subarray(i+8,i+8+n);if(name==='data')data=src.subarray(i+8,i+8+n);i+=8+n+(n%2)}
 if(!fmt||!data||fmt.readUInt16LE(0)!==1||fmt.readUInt16LE(2)!==1||fmt.readUInt16LE(14)!==16)throw Error('Expected mono PCM '+role);
 const rate=fmt.readUInt32LE(4),len=data.length/2;
 let peak=0;for(let i=0;i<len;i++)peak=Math.max(peak,Math.abs(data.readInt16LE(i*2)));
 if(!peak)throw Error('Empty audio '+role);
 let first=0;while(first<len-1&&Math.abs(data.readInt16LE(first*2))<peak*.035)first++;
 first=Math.max(0,first-Math.round(rate*.0015));
 const count=Math.min(len-first,Math.round(rate*.31)),out=Buffer.alloc(44+count*2);
 out.write('RIFF',0);out.writeUInt32LE(out.length-8,4);out.write('WAVEfmt ',8);out.writeUInt32LE(16,16);out.writeUInt16LE(1,20);out.writeUInt16LE(1,22);out.writeUInt32LE(rate,24);out.writeUInt32LE(rate*2,28);out.writeUInt16LE(2,32);out.writeUInt16LE(16,34);out.write('data',36);out.writeUInt32LE(count*2,40);
 // Remove leading silence, tame DC/rumble, preserve recorded transient.
 let previous=0,hp=0;const fadeIn=Math.round(rate*.0008),fadeOut=Math.round(rate*.012);
 const samples=new Float32Array(count);let max=0;
 for(let i=0;i<count;i++){const x=data.readInt16LE((first+i)*2)/32768;hp=.994*(hp+x-previous);previous=x;const env=Math.min(1,i/Math.max(1,fadeIn),(count-1-i)/Math.max(1,fadeOut));samples[i]=hp*Math.max(0,env);max=Math.max(max,Math.abs(samples[i]))}
 const gain=.88/Math.max(.001,max);
 for(let i=0;i<count;i++)out.writeInt16LE(Math.round(Math.max(-1,Math.min(1,samples[i]*gain))*32767),44+i*2);
 fs.writeFileSync('site/assets/audio/'+role+'.wav',out);
 console.log('Mechanical audio',role,rate+'Hz',Math.round(count/rate*1000)+'ms');
}
fs.writeFileSync('site/assets/audio/CREDITS.txt',pack.source+' — '+pack.license+'\n'+pack.credits+'\n'+pack.mirror+'\n');
fs.rmSync('site/src/ui-sound-pack.json',{force:true});
fs.rmSync('site/src/ui-mechanical-pack.json',{force:true});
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
