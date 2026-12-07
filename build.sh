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
node --check src/hero-particles.js
node --check src/scroll-seams.js
node --check src/animorio-motion.js
node --check src/route-studies.js
for f in src/*.mjs; do node --check "$f"; done
rm -rf site
mkdir -p site
cp index.html styles.css immersive.css app.js data.js site/
cp -R assets src site/
# Download the complete CC0 DAEDAL UI library, published by its creator.
# Preserve original WAV files; select a coherent subset for playback.
python3 - <<'PY'
import io, json, pathlib, re, urllib.request, zipfile
out=pathlib.Path('site/assets/audio')
out.mkdir(parents=True,exist_ok=True)
url='https://github.com/luciansofronie/daedal-downloads/releases/download/packs-v1/DAEDAL_UI_Sounds.zip'
fallback={'click':'ready-click-05','switchOn':'ready-toggle-05','switchOff':'ready-toggle-05','select':'short-ui-menu-05','open':'short-ui-modal-05','close':'short-ui-swipe-05','confirm':'short-ui-confirm-05','success':'ready-success-05','error':'short-ui-error-05'}
mapping={k:'https://sfxmint.com/dl/'+v+'.mp3' for k,v in fallback.items()}
source='SFXMint Crisp UI (CC0), hosted fallback'
try:
 req=urllib.request.Request(url,headers={'User-Agent':'FieldNotes-build/1.0'})
 with urllib.request.urlopen(req,timeout=15) as response: data=response.read(20_000_001)
 if len(data)>20_000_000: raise ValueError('Archive exceeds size budget')
 with zipfile.ZipFile(io.BytesIO(data)) as z:
  wavs=[]
  for f in z.infolist():
   if f.is_dir() or not f.filename.lower().endswith('.wav') or f.file_size>4_000_000: continue
   buf=z.read(f)
   if buf[:4]!=b'RIFF' or buf[8:12]!=b'WAVE': continue
   name=pathlib.PurePosixPath(f.filename).name
   safe=re.sub(r'[^A-Za-z0-9_.-]','_',name)
   if not safe: continue
   wavs.append((name.lower(),safe,buf))
  if len(wavs)<30: raise ValueError('Incomplete library: '+str(len(wavs)))
  lib=out/'daedal'; lib.mkdir(exist_ok=True)
  for _,name,buf in wavs: (lib/name).write_bytes(buf)
  choices={'click':['click'],'switchOn':['toggle_on','switch_on','toggle','switch'],'switchOff':['toggle_off','switch_off','toggle','switch'],'select':['click','pop'],'open':['swipe_up','swipe','whoosh'],'close':['swipe_down','swipe','whoosh'],'confirm':['notification','notify','notif','pop'],'success':['notification','notify','notif','pop'],'error':['click','pop']}
  used=set()
  for role,terms in choices.items():
   hits=[]
   for term in terms:
    hits=[v for v in wavs if term in v[0] and v[1] not in used]
    if hits: break
   if not hits: hits=wavs
   hits.sort(key=lambda v:(v[1] in used, 'long' in v[0],len(v[2])))
   chosen=hits[0];used.add(chosen[1]);mapping[role]='/assets/audio/daedal/'+chosen[1]
  source='DAEDAL UI Sounds v1, CC0 1.0; '+str(len(wavs))+' original WAV files'
  print('Downloaded complete UI library:',len(wavs),'files',json.dumps(mapping))
except Exception as exc:
 print('DAEDAL archive unavailable at build time; use documented CC0 Crisp UI remote links:',repr(exc))
(out/'sound-map.json').write_text(json.dumps({'source':source,'sounds':mapping}))
(out/'CREDITS.txt').write_text(source+'\nhttps://daedal.art/resources/ui-sounds/\n'+url+'\nhttps://sfxmint.com/sets/ui-crisp\n')
for name in ['ui-mechanical-pack.json','ui-sound-pack.json']:
 (pathlib.Path('site/src')/name).unlink(missing_ok=True)
PY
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
