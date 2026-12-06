/* FIELD NOTES / registration mark.
   Exact point, finite spring response, print-inspired contextual feedback.
   No trails, canvas, background filters or perpetual animation loop. */
(function(g){
'use strict';
const root=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const cursor=document.createElement('div');cursor.className='fn-field-cursor fn-register-cursor';cursor.setAttribute('aria-hidden','true');
cursor.innerHTML='<span class="fn-register-impression"><i></i><i></i></span><span class="fn-register-mark"><i></i></span><span class="fn-register-ticket"><span class="fn-register-ticket-word"></span><span class="fn-register-ticket-notch"></span></span>';
document.body.append(cursor);
const mark=cursor.querySelector('.fn-register-mark'),impression=cursor.querySelector('.fn-register-impression'),word=cursor.querySelector('.fn-register-ticket-word');
let visible=false,inside=false,pressed=false,kind='',target=null,edgeKey='',lastX=-1,lastY=-1,lastInput=0,raf=0,frameTime=0,vx=0,vy=0,dx=0,dy=0,px=0,py=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const enabled=()=>fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!root.hasAttribute('data-app-pending')&&!root.hasAttribute('data-intro-pending')&&!document.hidden&&!document.fullscreenElement&&!document.querySelector('dialog[open],.fn-intro');
function hide(){if(!visible&&!pressed)return;if(raf)cancelAnimationFrame(raf);raf=0;frameTime=0;visible=false;pressed=false;vx=vy=dx=dy=px=py=0;cursor.removeAttribute('data-visible');cursor.removeAttribute('data-pressed');cursor.removeAttribute('data-moving');root.classList.remove('fn-cursor-active');impression.style.transform='';mark.getAnimations().forEach(a=>a.cancel());for(const el of stamps){el.getAnimations({subtree:true}).forEach(a=>a.cancel());el.removeAttribute('data-fire')}}
function mode(el){
 if(!el?.closest)return ['idle',''];
 if(el.closest('input:not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable=true],[contenteditable=""]'))return ['native',''];
 if(el.closest('[data-exhibit-next],[data-lightbox-step]'))return ['next','NEXT'];
 if(el.closest('[data-ab-flip]'))return ['turn','TURN'];
 if(el.closest('[data-ab-type]'))return ['type','PLAY'];
 if(el.closest('[data-ab-tab]'))return ['open','EXPLORE'];
 if(el.closest('[data-image],[data-lightbox],.gallery img,.dossier-photo img'))return ['inspect','VIEW'];
 if(el.closest('.portrait-frame'))return ['inspect','INSPECT'];
 if(el.closest('.exhibit-object,.case-file a,.atlas-enter,.sp-case-link'))return ['open','EXPLORE'];
 if(el.closest('a[target=_blank]'))return ['open','VISIT'];
 if(el.closest('[data-copy]'))return ['action','COPY'];
 if(el.closest('#search-open'))return ['action','FIND'];
 if(el.closest('#motion'))return ['action','MOTION'];
 if(el.closest('#fn-sound-toggle'))return ['action','SOUND'];
 if(el.closest('.panorama-stage')&&!el.closest('a,button'))return ['drag','DRAG'];
 if(el.closest('button,a,[role=button],summary,input[type=checkbox],input[type=radio]'))return ['action',''];
 return ['idle',''];
}
function setMode(el){target=el;const [k,label]=mode(el);if(k===kind&&word.textContent===label)return;kind=k;cursor.dataset.mode=k;word.textContent=label;cursor.toggleAttribute('data-label',!!label);if(k==='native'){hide();return}if(label&&visible){word.getAnimations().forEach(a=>a.cancel());word.animate([{transform:'translateY(110%)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:240,easing:'cubic-bezier(.16,1,.3,1)'})}}
function schedule(){if(!raf&&visible)raf=requestAnimationFrame(paint)}
function paint(now){raf=0;if(!visible)return;const dt=clamp((now-(frameTime||now-16))/1000,.001,.032);frameTime=now;const moving=now-lastInput<95;if(!moving){dx=dy=0}vx+=(dx-px)*270*dt;vy+=(dy-py)*270*dt;const damping=Math.exp(-21*dt);vx*=damping;vy*=damping;px+=vx*dt;py+=vy*dt;impression.style.transform='translate3d('+px.toFixed(2)+'px,'+py.toFixed(2)+'px,0)';if(cursor.hasAttribute('data-moving')!==moving)cursor.toggleAttribute('data-moving',moving);if(moving||Math.hypot(px,py)>.06||Math.hypot(vx,vy)>.3)schedule();else{frameTime=0;impression.style.transform='';cursor.removeAttribute('data-moving')}}
function update(x,y){if(!inside||!enabled()||kind==='native')return hide();const now=performance.now();if(!visible){visible=true;cursor.dataset.visible='';root.classList.add('fn-cursor-active');lastX=x;lastY=y;lastInput=now;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'}if(x!==lastX||y!==lastY){dx=clamp((lastX-x)*.32,-7,7);dy=clamp((lastY-y)*.32,-7,7);lastX=x;lastY=y;lastInput=now;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';schedule()}const edge=(x>innerWidth-140?'left':'right')+'-'+(y>innerHeight-48?'above':'below');if(edge!==edgeKey){edgeKey=edge;cursor.dataset.edge=edge}}
const stamps=Array.from({length:2},()=>{const el=document.createElement('div');el.className='fn-register-stamp';el.setAttribute('aria-hidden','true');el.innerHTML='<i></i><i></i>';document.body.append(el);return el});let stampIndex=0;
function stamp(x,y){const el=stamps[stampIndex++%stamps.length];el.getAnimations({subtree:true}).forEach(a=>a.cancel());el.style.transform='translate3d('+x+'px,'+y+'px,0)';el.dataset.fire='';const rings=[...el.children];rings.forEach((ring,i)=>{const anim=ring.animate([{opacity:.72,transform:'rotate(45deg) scale(.45)'},{opacity:.6,transform:'rotate(45deg) scale(1.15)',offset:.35},{opacity:0,transform:'rotate(45deg) scale(1.9)'}],{duration:320+i*80,delay:i*25,easing:'cubic-bezier(.16,1,.3,1)'});if(i===1)anim.onfinish=()=>el.removeAttribute('data-fire')})}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'){inside=false;hide();return}inside=true;if(e.target!==target)setMode(e.target);update(e.clientX,e.clientY)},{passive:true});
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){inside=true;setMode(e.target);update(e.clientX,e.clientY)}},{passive:true});
document.addEventListener('pointerout',e=>{if(!e.relatedTarget){inside=false;hide()}},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&visible&&enabled()&&e.button===0){pressed=true;cursor.dataset.pressed='';if(kind!=='idle')stamp(e.clientX,e.clientY)}},{passive:true});
function release(){if(pressed&&visible){mark.getAnimations().forEach(a=>a.cancel());mark.animate([{scale:.72},{scale:1.12,offset:.55},{scale:1}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})}pressed=false;cursor.removeAttribute('data-pressed')}
g.addEventListener('pointerup',release,{passive:true});g.addEventListener('pointercancel',release,{passive:true});g.addEventListener('blur',()=>{inside=false;hide()});document.addEventListener('visibilitychange',hide);document.addEventListener('fullscreenchange',hide);reduce.addEventListener('change',hide);fine.addEventListener('change',hide);
let modeFrame=0;function refreshMode(){if(!visible||modeFrame)return;modeFrame=requestAnimationFrame(()=>{modeFrame=0;if(!enabled())hide();else if(inside&&lastX>=0){setMode(document.elementFromPoint(lastX,lastY));update(lastX,lastY)}})}
g.addEventListener('scroll',refreshMode,{passive:true});
new MutationObserver(()=>{if(!enabled())hide();else if(inside&&lastX>=0){setMode(document.elementFromPoint(lastX,lastY));update(lastX,lastY)}}).observe(root,{attributes:true,attributeFilter:['class','data-route','data-app-pending','data-intro-pending']});

// Recorded IBM Selectric II mechanical action. Three physical click takes,
// distinct switch/route/confirmation strikes; no synthetic tones or hover audio.
const roles={click:['click','click2','click3'],switchOn:['switchOn'],switchOff:['switchOff'],select:['select'],open:['open'],close:['close'],confirm:['confirm']};
const volumes={click:.48,switchOn:.53,switchOff:.44,select:.54,open:.51,close:.48,confirm:.62};
let soundOn=true,lastSound=-Infinity,clickIndex=0,audioContext=null,master=null;const buffers=new Map(),loads=new Map(),active=new Set(),fallback=new Map();
try{soundOn=localStorage.getItem('field-notes-sound')!=='off'}catch{}
const soundButton=document.createElement('button');soundButton.id='fn-sound-toggle';soundButton.type='button';
soundButton.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h3l5-4v12l-5-4H3Z"/><path class="fn-sound-wave" d="M14 7q4 3 0 6m2-8q6 5 0 10"/><path class="fn-sound-mute" d="m14 7 5 6m0-6-5 6"/></svg>';
document.querySelector('.dock-tools')?.append(soundButton);
function syncSound(){soundButton.setAttribute('aria-pressed',String(soundOn));soundButton.setAttribute('aria-label',soundOn?'Mute interface sounds':'Enable interface sounds');soundButton.title=soundOn?'Sound on · click to mute':'Sound off · click to enable'}
syncSound();
function ensureAudio(){if(!audioContext){const AC=g.AudioContext||g.webkitAudioContext;if(!AC)return null;try{audioContext=new AC();master=audioContext.createGain();master.gain.value=soundOn?1:0;const comp=audioContext.createDynamicsCompressor();comp.threshold.value=-12;comp.knee.value=8;comp.ratio.value=3;comp.attack.value=.002;comp.release.value=.075;master.connect(comp);comp.connect(audioContext.destination)}catch{return null}}return audioContext}
function loadSample(name){if(loads.has(name))return loads.get(name);const ctx=ensureAudio();if(!ctx)return Promise.resolve(null);const p=fetch('/assets/audio/'+name+'.wav').then(r=>{if(!r.ok)throw Error('audio asset '+name);return r.arrayBuffer()}).then(data=>ctx.decodeAudioData(data)).then(buffer=>{buffers.set(name,buffer);return buffer}).catch(()=>{loads.delete(name);return null});loads.set(name,p);return p}
function warmSounds(){if(soundOn)for(const name of Object.values(roles).flat()){loadSample(name);if(!fallback.has(name)){const a=new Audio('/assets/audio/'+name+'.wav');a.preload='auto';fallback.set(name,a)}}}
if('requestIdleCallback'in g)g.requestIdleCallback(warmSounds,{timeout:1500});else setTimeout(warmSounds,400);
function playSound(role){if(!soundOn||document.hidden||!roles[role])return;const now=performance.now();if(now-lastSound<65)return;lastSound=now;const name=role==='click'?roles.click[clickIndex++%roles.click.length]:roles[role][0],ctx=ensureAudio();if(ctx&&ctx.state==='suspended')ctx.resume().catch(()=>{});const buffer=buffers.get(name);if(ctx&&buffer){if(active.size>=3){const oldest=active.values().next().value;try{oldest.stop()}catch{}active.delete(oldest)}const node=ctx.createBufferSource(),gain=ctx.createGain();node.buffer=buffer;gain.gain.value=volumes[role];node.connect(gain);gain.connect(master);active.add(node);node.onended=()=>{active.delete(node);node.disconnect();gain.disconnect()};try{node.start()}catch{active.delete(node)}return}
 let voice=fallback.get(name);if(!voice){voice=new Audio('/assets/audio/'+name+'.wav');fallback.set(name,voice)}voice.volume=volumes[role];try{voice.currentTime=0;voice.play()?.catch(()=>{})}catch{}loadSample(name)}
function muteAll(){if(master)master.gain.value=0;for(const node of active)try{node.stop()}catch{}active.clear();for(const voice of fallback.values())voice.pause()}
soundButton.addEventListener('click',()=>{soundOn=!soundOn;try{localStorage.setItem('field-notes-sound',soundOn?'on':'off')}catch{}syncSound();if(soundOn){if(master)master.gain.value=1;lastSound=-Infinity;playSound('switchOn');warmSounds()}else muteAll()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)muteAll();else if(master)master.gain.value=soundOn?1:0});
document.addEventListener('click',e=>{if(!e.isTrusted||e.button!==0)return;const el=e.target?.closest?.('button,a,summary,[role=button],[role=switch],[role=tab],input[type=checkbox],input[type=radio],select');if(!el||el===soundButton||el.matches(':disabled,[aria-disabled=true]'))return;
 if(el.matches('[data-close]'))return playSound('close');
 if(el.matches('[data-ab-tab],[data-exhibit-next],[data-lightbox-step],a,[role=tab]'))return playSound('select');
 if(el.matches('[data-image],[data-lightbox],#search-open,[data-ab-flip]'))return playSound('open');
 if(el.matches('[aria-pressed],[aria-checked],[role=switch],input[type=checkbox],#theme,#motion'))return playSound(el.getAttribute('aria-pressed')==='true'||el.getAttribute('aria-checked')==='true'||(el.matches('input[type=checkbox]')&&!el.checked)?'switchOff':'switchOn');
 if(el.matches('[type=submit]'))return playSound('confirm');
 playSound('click')
},{capture:true});
/* Animorio: layered button, reading line, mat card, ticker, weight-under-finger,
   visit-live-site, developing instant photo, cursor gallery and split proof.
   The motifs act on existing real links, never create false actions or metrics. */
const selectors=[['layered','main .atlas-enter,main .dossier-next a,main .exhibit-all'],['line','main .textlink,main .exhibit-link,main .fn-story-close a'],['mat','main .exhibit-object,main .archive-zone .case-file'],['lift','main .dossier-photo,main .gallery figure'],['launch','main a[target="_blank"]'],['press','main button,.dock button'],['step','.dock .dock-tab'],['folder','main .field-folder'],['proof','main .dossier-device,main .dossier-chapter .point'],['signal','main .part,main .exhibit-stops button']];
function decorate(){for(const [name,sel] of selectors)for(const el of document.querySelectorAll(sel)){if(el.closest('.hero,#contact,.end-cover,#fn-assistant'))continue;el.classList.add('fn-craft-'+name)}}
let decorateQueued=false;function queueDecorate(){if(decorateQueued)return;decorateQueued=true;queueMicrotask(()=>{decorateQueued=false;decorate()})}
const main=document.querySelector('main');if(main)new MutationObserver(records=>{if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1)))queueDecorate()}).observe(main,{childList:true,subtree:true});decorate();
// Animorio fullscreen-corners motif, wired to a real screenshot viewer.
const viewer=document.querySelector('#lightbox'),full=viewer?.querySelector('[data-craft-fullscreen]');
if(full){
 full.hidden=!document.fullscreenEnabled||!viewer.requestFullscreen;
 function refresh(){const active=document.fullscreenElement===viewer;full.setAttribute('aria-pressed',String(active));full.querySelector('span').textContent=active?'Exit fullscreen':'Fullscreen'}
 full.addEventListener('click',async()=>{try{if(document.fullscreenElement===viewer)await document.exitFullscreen();else await viewer.requestFullscreen()}catch{full.querySelector('span').textContent='Fullscreen unavailable'}});
 document.addEventListener('fullscreenchange',refresh);viewer.addEventListener('close',()=>{if(document.fullscreenElement===viewer)document.exitFullscreen().catch(()=>{})});
}
g.FieldCursor=Object.freeze({update,hide});
})(globalThis);
