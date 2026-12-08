/* The existing dock control and the site's shared, gesture-gated cue player. */
(function (g) {
  'use strict';
  const palette = g.FieldAudioPalette;
  if (!palette) return;
  delete g.FieldAudioPalette;

  // Keep the original PCM paper cues as a fallback for browsers without Vorbis.
  const supportsOgg=!!document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"');
  if(!supportsOgg){palette.cues.cloudForward={gain:.27,takes:['cloud-forward']};palette.cues.cloudReverse={gain:.25,takes:['cloud-reverse']};palette.cues.skyReveal={gain:.22,takes:['route-cover']}}
  const storageKey = 'field-notes-sound';
  const masterLevel = .74;
  const maxCueDelay = 85;
  const maxVoices = 2;
  const sampleRoot = '/src/audio/';
  const samples = new Map(Object.entries(palette.files).map(([id, file]) => [
    id, { url: sampleRoot + file, bytes: null, buffer: null, media: null, loading: null, decoding: null, failed: false },
  ]));
  const voices = new Set();
  const variants = new Map();
  let enabled = true, unlocked = false, context, master, resume = null, pending = 0, routeVersion = 0;
  let lastCue = '', lastCueAt = -Infinity, touchY = null;
  let cloudPrevious=NaN,cloudForwardArmed=false,cloudReverseArmed=false,skyRevealArmed=false, cloudIntent = 0, cloudIntentUntil = 0, cloudLastAt = -Infinity;
  try { enabled = localStorage.getItem(storageKey) !== 'off'; } catch {}

  const button = document.createElement('button');
  button.id = 'fn-sound-toggle';
  button.type = 'button';
  button.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h3l5-4v12l-5-4H3Z"/><path class="fn-sound-wave" d="M14 7q4 3 0 6m2-8q6 5 0 10"/><path class="fn-sound-mute" d="m14 7 5 6m0-6-5 6"/></svg>';
  document.querySelector('.dock-tools')?.append(button);

  function syncButton() {
    button.setAttribute('aria-pressed', String(enabled));
    button.setAttribute('aria-label', enabled ? 'Mute interface sounds' : 'Enable interface sounds');
    button.title = enabled ? 'Sound on · click to mute' : 'Sound off · click to enable';
  }
  syncButton();

  function bytesFor(sample) {
    if (sample.bytes) return Promise.resolve(sample.bytes);
    if (!sample.loading) {
      sample.loading = fetch(sample.url, { priority: 'low' }).then(response => {
        if (!response.ok) throw new Error('Audio sample unavailable');
        return response.arrayBuffer();
      }).then(bytes => sample.bytes = bytes).catch(() => null).finally(() => sample.loading = null);
    }
    return sample.loading;
  }

  function mediaFor(sample, preload) {
    if (!sample.media) {
      sample.media = new Audio();
      sample.media.preload = preload;
      sample.media.src = sample.url;
    }
    return sample.media;
  }

  function decode(sample) {
    if (sample.buffer) return Promise.resolve(sample.buffer);
    if (sample.failed) return Promise.resolve(null);
    if (!sample.decoding) {
      sample.decoding = bytesFor(sample).then(async bytes => {
        if (!bytes) return null;
        try {
          sample.buffer = await context.decodeAudioData(bytes);
          return sample.buffer;
        } catch {
          sample.failed = true;
          if (enabled && !document.hidden) mediaFor(sample, 'auto');
          return null;
        } finally {
          sample.bytes = null;
        }
      }).finally(() => sample.decoding = null);
    }
    return sample.decoding;
  }

  function prepare(names) {
    if (!enabled || document.hidden) return;
    for (const id of names) {
      const sample = samples.get(id);
      if (sample.buffer || sample.failed) continue;
      if (context) decode(sample);
      else if (unlocked) mediaFor(sample, 'auto');
      else if (g.AudioContext || g.webkitAudioContext) bytesFor(sample);
    }
  }

  function resumeContext() {
    if (!context || context.state === 'running') return null;
    if (!resume) resume = context.resume().catch(() => {}).finally(() => resume = null);
    return resume;
  }

  function unlock(event, allowMuted = false) {
    if (event.type === 'pointerdown' && event.pointerType !== 'mouse') return;
    if (!event.isTrusted || (!enabled && !allowMuted) || document.hidden) return;
    if (!unlocked) {
      unlocked = true;
      const AudioContext = g.AudioContext || g.webkitAudioContext;
      if (AudioContext) {
        try {
          const candidate = new AudioContext({ latencyHint: 'interactive' });
          const gain = candidate.createGain();
          gain.gain.value = masterLevel;
          gain.connect(candidate.destination);
          context = candidate;
          master = gain;
        } catch {}
      }
      resumeContext();
      prepare(document.documentElement.dataset.route==='home'?[...palette.warm,...palette.cues.cloudForward.takes,...palette.cues.cloudReverse.takes,...palette.cues.skyReveal.takes]:palette.warm);
    } else if (context?.state !== 'running') resumeContext();
  }

  function evict(voice) {
    voices.delete(voice);
    voice.stop();
  }

  function stopAll() {
    pending++;
    routeVersion++;
    for (const voice of voices) evict(voice);
    lastCue = '';
    lastCueAt = -Infinity;
  }

  function reserve(voice) {
    if (voices.size >= maxVoices) evict(voices.values().next().value);
    voices.add(voice);
  }

  function startBuffer(sample, cue, group) {
    const gain=cue.gain,rate=cue.rate||1;
    const source = context.createBufferSource();
    source.buffer = sample.buffer;
    source.playbackRate.value=rate;
    const envelope = context.createGain();
    envelope.gain.value = gain;
    if(cue.attack||cue.release){const now=context.currentTime,duration=sample.buffer.duration/rate,attack=Math.min(cue.attack||0,duration*.25),release=Math.min(cue.release||0,duration*.4);envelope.gain.setValueAtTime(0,now);envelope.gain.linearRampToValueAtTime(gain,now+attack);envelope.gain.setValueAtTime(gain,now+duration-release);envelope.gain.linearRampToValueAtTime(0,now+duration)}
    source.connect(envelope);
    envelope.connect(master);
    const cleanup = () => {
      voices.delete(voice);
      source.disconnect();
      envelope.disconnect();
    };
    const voice = { group, stop() {
      // A short release avoids a new transient when muting or replacing a playing voice.
      const now = context.currentTime;
      envelope.gain.cancelScheduledValues(now);
      envelope.gain.setValueAtTime(envelope.gain.value, now);
      envelope.gain.linearRampToValueAtTime(0, now + .004);
      try { source.stop(now + .004); } catch { cleanup(); }
    } };
    source.onended = cleanup;
    try { source.start(); reserve(voice); } catch { cleanup(); }
  }

  function startMedia(sample, cue, group) {
    const gain=cue.gain;
    const media = mediaFor(sample, 'auto');
    for (const voice of voices) if (voice.media === media) evict(voice);
    const cleanup = () => voices.delete(voice);
    const voice = { group, media, stop() {
      media.removeEventListener('ended', cleanup);
      media.pause();
    } };
    try {
      if (media.readyState < 2) return;
      media.currentTime = 0;
      media.playbackRate=cue.rate||1;media.preservesPitch=false;
      media.volume = gain * masterLevel;
      media.addEventListener('ended', cleanup, { once: true });
      reserve(voice);
      media.play()?.catch(() => { if (voices.has(voice)) evict(voice); });
    } catch { evict(voice); }
  }

  function play(id, event, options) {
    const cue = palette.cues[id];
    if (!cue || !unlocked || document.hidden || event && !event.isTrusted || (!enabled && !options?.whileMuting)) return;
    const now = performance.now();
    if (id === lastCue && now - lastCueAt < 35 && cue.takes.length === 1) return;
    lastCue = id;
    lastCueAt = now;

    const index = variants.get(id) || 0;
    const sample = samples.get(cue.takes[index]);
    variants.set(id, (index + 1) % cue.takes.length);
    const group = options?.group;
    const serial = ++pending;
    if (!context || sample.failed) {
      startMedia(sample, cue, group);
      return;
    }
    if (sample.buffer && context.state === 'running') {
      startBuffer(sample, cue, group);
      return;
    }
    // A cold cue can finish loading for the next activation. Expired or superseded feedback stays silent.
    if (options?.whileMuting) return;
    const ready = decode(sample);
    Promise.all([ready, resume]).then(([buffer]) => {
      if (buffer && enabled && !document.hidden && serial === pending
          && performance.now() - now <= maxCueDelay && context.state === 'running') {
        startBuffer(sample, cue, group);
      }
    });
  }

  function resetCloud() {
    cloudPrevious=NaN;cloudForwardArmed=cloudReverseArmed=skyRevealArmed=false;
    cloudIntent = 0;
    cloudIntentUntil = 0;
  }

  function beginRoute() {
    routeVersion++;
    pending++;
    resetCloud();
    for (const voice of voices) if (voice.group === 'route'||voice.group==='sky') evict(voice);
  }

  function afterAction(id, version, element) {
    if (version === routeVersion && element.isConnected) play(id);
  }

  function noteScroll(event, direction) {
    if (!event.isTrusted || !direction || !enabled || document.hidden || document.documentElement.dataset.route !== 'home') return;
    cloudIntent = direction;
    cloudIntentUntil = performance.now() + 420;
    if (unlocked) {
      const id = direction > 0 ? 'cloudForward' : 'cloudReverse';
      const sample = samples.get(palette.cues[id].takes[0]);
      if (!sample.buffer && !sample.bytes && !sample.decoding && !sample.loading && !sample.media) prepare(palette.cues[id].takes);
    }
  }

  function cloudBeat(entry) {
    if (!Number.isFinite(entry)) return resetCloud();
    if(entry<=-.67){cloudForwardArmed=true;skyRevealArmed=false}
    if(entry>=1.25)cloudReverseArmed=true;
    const previous=cloudPrevious;cloudPrevious=entry;
    if(!enabled||!unlocked||!Number.isFinite(previous))return;
    const now=performance.now();
    const forward=cloudForwardArmed&&previous<-.52&&entry>=-.52;
    const reverse=cloudReverseArmed&&previous>.96&&entry<=.96;
    const reveal=skyRevealArmed&&previous<.22&&entry>=.22;
    if(reveal){skyRevealArmed=false;if(cloudIntent===1&&now<=cloudIntentUntil)play('skyReveal',null,{group:'sky'});return}
    if(!forward&&!reverse)return;
    const side=forward?1:-1;if(forward)cloudForwardArmed=false;else{cloudReverseArmed=false;skyRevealArmed=false}
    if(side!==cloudIntent||now>cloudIntentUntil||now-cloudLastAt<1200)return;
    cloudLastAt=now;if(forward)skyRevealArmed=true;
    const version=routeVersion,serial=pending;
    setTimeout(()=>{
      if(version===routeVersion&&serial===pending&&cloudLastAt===now&&performance.now()-now<=maxCueDelay)play(forward?'cloudForward':'cloudReverse',null,{group:'sky'});
    },0);
  }

  document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
  document.addEventListener('pointerup', unlock, { capture: true, passive: true });
  document.addEventListener('click', unlock, { capture: true, passive: true });
  document.addEventListener('keydown', event => {
    // Text entry still behaves normally. This only obtains the browser's audio activation.
    if (!event.isComposing && !['Escape','Tab','Shift','Alt','Meta','Control'].includes(event.key)) unlock(event);
  }, { capture: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { stopAll(); resetCloud(); } });
  g.addEventListener('pagehide', () => { stopAll(); resetCloud(); });
  g.addEventListener('resize', resetCloud, { passive: true });
  g.addEventListener('wheel', event => {
    if (!event.ctrlKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) noteScroll(event, Math.sign(event.deltaY));
  }, { passive: true });
  g.addEventListener('touchstart', event => { touchY = event.touches.length === 1 ? event.touches[0].clientY : null; }, { passive: true });
  g.addEventListener('touchmove', event => {
    if (touchY === null || event.touches.length !== 1) return;
    const y = event.touches[0].clientY;
    const delta = touchY - y;
    if (Math.abs(delta) > 3) { touchY = y; noteScroll(event, Math.sign(delta)); }
  }, { passive: true });
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.target.closest?.('input,textarea,select,[contenteditable],dialog')) return;
    if (event.key === ' ' && event.target.closest?.('button,a')) return;
    if (['ArrowDown','PageDown',' '].includes(event.key)) noteScroll(event, event.shiftKey && event.key === ' ' ? -1 : 1);
    else if (['ArrowUp','PageUp'].includes(event.key)) noteScroll(event, -1);
  });

  button.addEventListener('click', event => {
    if (enabled) {
      stopAll();
      enabled = false;
      resetCloud();
      play('toggleOff', event, { whileMuting: true });
    } else {
      stopAll();
      enabled = true;
      unlock(event, true);
      play('toggleOn', event);
    }
    try { localStorage.setItem(storageKey, enabled ? 'on' : 'off'); } catch {}
    syncButton();
  });

  function warmAfterLoad() {
    const warm = () => prepare(document.documentElement.dataset.route==='home'?[...palette.warm,...palette.cues.cloudForward.takes,...palette.cues.cloudReverse.takes,...palette.cues.skyReveal.takes]:palette.warm);
    if ('requestIdleCallback' in g) g.requestIdleCallback(warm, { timeout: 1600 });
    else setTimeout(warm, 450);
  }
  if (document.readyState === 'complete') warmAfterLoad();
  else g.addEventListener('load', warmAfterLoad, { once: true });

  g.FieldAudio = Object.freeze({
    play, beginRoute, cloudBeat, resetCloud,
    afterAction, actionVersion: () => routeVersion,
    toggle(on, event) { play(on ? 'toggleOn' : 'toggleOff', event); },
    warm(...ids) { for (const id of ids) prepare(palette.cues[id].takes); },
  });
})(globalThis);
