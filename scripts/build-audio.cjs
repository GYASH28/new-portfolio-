const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const fs = require('node:fs');

const directory = 'site/src/audio';
const { cues, samples, warm } = JSON.parse(fs.readFileSync(directory + '/manifest.json', 'utf8'));
const files = {};
for (const [id, sample] of Object.entries(samples)) {
  assert.match(sample.file, /^[a-z0-9-]+\.(wav|ogg)$/);
  const bytes = fs.readFileSync(directory + '/' + sample.file);
  assert.equal(bytes.length, sample.bytes, id + ' size');
  assert.equal(createHash('sha256').update(bytes).digest('hex'), sample.sha256, id + ' checksum');
  if(sample.file.endsWith('.ogg')) assert.equal(bytes.toString('ascii',0,4),'OggS',id+' media type');
  else {assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', id + ' media type');assert.equal(bytes.toString('ascii', 8, 12), 'WAVE', id + ' media type');}
  assert.ok(sample.sources.length && sample.sources.every(source => source.license === 'CC0-1.0'), id + ' provenance');
  files[id] = sample.file;
}
for (const id of warm) assert.ok(files[id], id + ' critical sample missing');
for (const [id, cue] of Object.entries(cues)) {
  assert.ok(cue.gain > 0 && cue.gain <= .5 && cue.takes.length && cue.takes.every(take => files[take]), id + ' invalid cue');
}
const player = 'site/src/field-audio.js';
const palette = 'globalThis.FieldAudioPalette = ' + JSON.stringify({ cues, files, warm }) + ';\n';
fs.writeFileSync(player, palette + fs.readFileSync(player, 'utf8'));
console.log('Field Notes audio: %d local samples and %d semantic cues verified', Object.keys(files).length, Object.keys(cues).length);
