import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../src/field-audio.js', import.meta.url), 'utf8');
const listeners = new Map(), buttonListeners = new Map(), jobs = [], starts = [], stops = [];
const fileResolvers = new Map();
const button = { setAttribute() {}, addEventListener: (name, fn) => buttonListeners.set(name, fn) };
const document = {
  hidden: false, readyState: 'loading', documentElement: { dataset: { route: 'home' } },
  createElement: () => button,
  querySelector: () => ({ append() {} }),
  addEventListener: (name, fn) => listeners.set('doc:' + name, fn),
};
const documentGain = { value: 1, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} };
let now = 0, contexts = 0;
const scene = {
  document, localStorage: { getItem() {}, setItem() {} },
  performance: { now: () => now }, addEventListener: (name, fn) => listeners.set(name, fn),
  setTimeout: fn => jobs.push(fn),
  fetch(url) {
    return new Promise(resolve => fileResolvers.set(url.split('/').at(-1), () => resolve({
      ok: true, arrayBuffer: async () => url.split('/').at(-1),
    })));
  },
  AudioContext: class {
    state = 'running';
    currentTime = 1;
    destination = {};
    constructor() { contexts++; }
    createGain() { return { gain: { ...documentGain }, connect() {}, disconnect() {} }; }
    async decodeAudioData(id) { return { id }; }
    createBufferSource() {
      return { connect() {}, disconnect() {}, start() { starts.push(this.buffer.id); }, stop() { stops.push(this.buffer.id); this.onended(); } };
    }
  },
  FieldAudioPalette: {
    warm: [],
    files: { press: 'a.wav', engage: 'on.wav', release: 'off.wav', forward: 'fw.wav', reverse: 'rev.wav' },
    cues: {
      activate: { gain: .4, takes: ['press'] }, toggleOn: { gain: .4, takes: ['engage'] }, toggleOff: { gain: .4, takes: ['release'] },
      cloudForward: { gain: .3, takes: ['forward'] }, cloudReverse: { gain: .3, takes: ['reverse'] },
    },
  },
};
vm.runInNewContext(source, scene);
const { FieldAudio: audio } = scene;
const trusted = { isTrusted: true, type: 'click' };
async function deliver(name) {
  fileResolvers.get(name)();
  await new Promise(resolve => setImmediate(resolve));
}
function cross() { while (jobs.length) jobs.shift()(); }
function wheel(deltaY) { listeners.get('wheel')({ isTrusted: true, deltaY, deltaX: 0 }); }

audio.play('activate', trusted);
listeners.get('doc:click')({ isTrusted: false });
assert.equal(contexts, 0);
listeners.get('doc:click')(trusted);
assert.equal(contexts, 1);

// A fast cold result can play. The same short cue cannot play after its latency budget.
audio.play('activate', trusted);
now = 24;
await deliver('a.wav');
assert.deepEqual(starts, ['a.wav']);
audio.play('toggleOn', trusted);
now = 130;
await deliver('on.wav');
assert.deepEqual(starts, ['a.wav'], 'late sound discarded');

audio.warm('toggleOff');
await deliver('off.wav');
const beforeMute = audio.actionVersion();
buttonListeners.get('click')(trusted);
assert.deepEqual(stops, ['a.wav']);
assert.deepEqual(starts, ['a.wav','off.wav'], 'only the opt-out tick plays at the mute boundary');
buttonListeners.get('click')(trusted);
audio.afterAction('activate', beforeMute, { isConnected: true });
assert.deepEqual(starts, ['a.wav','off.wav','on.wav'], 'pending result invalidated by mute');
document.hidden = true;
listeners.get('doc:visibilitychange')();
audio.play('activate', trusted);
assert.equal(starts.length, 3);
document.hidden = false;

audio.beginRoute();
audio.cloudBeat(-.28);
audio.cloudBeat(.28);
cross();
assert.equal(starts.length, 3, 'programmatic crossing stayed quiet');
audio.cloudBeat(-.28);
wheel(90);
await deliver('fw.wav');
audio.cloudBeat(.09);
audio.cloudBeat(.20);
cross();
assert.deepEqual(starts.slice(3), ['fw.wav']);
audio.cloudBeat(.10);
audio.cloudBeat(.20);
cross();
assert.equal(starts.length, 4, 'jitter did not repeat cue');
now += 700;
wheel(-90);
await deliver('rev.wav');
audio.cloudBeat(-.20);
cross();
assert.deepEqual(starts.slice(3), ['fw.wav','rev.wav']);
now += 700;
wheel(90);
audio.cloudBeat(.20);
audio.beginRoute();
cross();
assert.equal(starts.length, 5, 'route cancellation discarded queued cloud sound');

console.log('Audio policy: trusted unlock, expiry, mute/hide cancellation, direction, hysteresis and route cancellation passed');
