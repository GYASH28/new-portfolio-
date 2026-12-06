/* FIELD NOTES — paper cut / editor's mark.
   Small exact hotspot; a real scene-owned, short-lived torn-paper aperture;
   additive movement of existing decorative grids and target annotations. */
(function(g){
'use strict';
const root=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const NS='http://www.w3.org/2000/svg';
const cursor=document.createElement('div');cursor.className='fn-field-cursor fn-editor-cursor';cursor.setAttribute('aria-hidden','true');
cursor.innerHTML='<span class="fn-editor-point"></span><svg class="fn-editor-nib" viewBox="-18 -18 36 36"><path d="M-12 4Q-15-5-6-12M5-12Q15-7 12 3M9 8Q2 15-6 12" pathLength="100"/></svg><span class="fn-editor-caption"><span class="fn-editor-word"></span></span>';
document.body.append(cursor);
const word=cursor.querySelector('.fn-editor-word'),nib=cursor.querySelector('.fn-editor-nib');
const annotation=document.createElementNS(NS,'svg');annotation.setAttribute('class','fn-editor-annotation');annotation.setAttribute('aria-hidden','true');annotation.setAttribute('viewBox','0 0 100 100');annotation.setAttribute('preserveAspectRatio','none');annotation.innerHTML='<path class="fn-editor-annotation-main" pathLength="100" vector-effect="non-scaling-stroke"/><path class="fn-editor-annotation-echo" pathLength="100" vector-effect="non-scaling-stroke"/>';document.body.append(annotation);
const stamp=document.createElementNS(NS,'svg');stamp.setAttribute('class','fn-editor-stamp');stamp.setAttribute('viewBox','-28 -28 56 56');stamp.setAttribute('aria-hidden','true');stamp.innerHTML='<path d="M-19 2C-22-12-6-22 9-17S24 2 12 16-14 19-19 2M-6 1l4 5 10-12" pathLength="100"/>';document.body.append(stamp);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let visible=false,inside=false,pressed=false,kind='',target=null,marked=null,edgeKey='',x=-1,y=-1,lastInput=0,raf=0,frameTime=0,speed=0,angle=0,goalAngle=0,annotationKey='',markPose='';
let surfaceTarget=null,selectedSurface=null,surface=null,host=null,tear=null,tearPaths=null,decor=null,decorOriginal='',decorX=0,decorY=0,localRect=null,localDirty=true;
const points=[],MAX=18,LIFE=380,REACH=112;
let pendingDeposit=null,lastTearPaint=-Infinity,lastDecorPose='',lastSurfaceCheck=-Infinity;
const surfaces='.fn-ideas-hero,.ab-theatre,.sheet,.end-cover,.atlas-opening-stage,.atlas-frame,.fn-story-stage';
function enabled(){return fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!root.hasAttribute('data-app-pending')&&!root.hasAttribute('data-intro-pending')&&!document.hidden&&!document.fullscreenElement&&!document.querySelector('dialog[open],.fn-intro')}
function clearField(){pendingDeposit=null;lastTearPaint=-Infinity;lastDecorPose='';if(tear)tear.remove();if(decor){decor.style.translate=decorOriginal;decor.removeAttribute('data-editor-displaced')}surface=host=tear=tearPaths=decor=localRect=null;decorOriginal='';decorX=decorY=0;points.length=0;localDirty=true}
function chooseSurface(el){let s=el?.closest?.(surfaces);while(s){const cs=getComputedStyle(s);if(cs.display!=='contents'&&cs.position!=='static'&&(s.matches('.fn-ideas-hero,.ab-theatre,.end-cover')||cs.isolation==='isolate'||cs.zIndex!=='auto'||cs.transform!=='none'||cs.position==='sticky'))return s;s=s.parentElement?.closest(surfaces)}return null}
function attachField(s){clearField();if(!s)return;surface=s;host=s.matches('.fn-ideas-hero')?s.querySelector('.ideas-atmosphere')||s:s;
 tear=document.createElementNS(NS,'svg');tear.setAttribute('class','fn-paper-tear');tear.setAttribute('aria-hidden','true');tear.setAttribute('viewBox','-136 -136 272 272');
 tear.dataset.plane=host!==surface?'hero':'sheet';tear.dataset.paper=String(s.matches('.ab-theatre,.paper,.ab-manual,.ab-thinking,.ab-type-lab'));
 tear.innerHTML='<defs><pattern id="fn-tear-grain" width="74" height="74" patternUnits="userSpaceOnUse"><image href="/assets/img/grain.webp" width="74" height="74" opacity=".38"/></pattern></defs><path class="fn-tear-shadow"/><path class="fn-tear-under"/><path class="fn-tear-grain"/><path class="fn-tear-lip-a"/><path class="fn-tear-lip-b"/><path class="fn-tear-fibre-a"/><path class="fn-tear-fibre-b"/>';
 tearPaths=[...tear.querySelectorAll(':scope > path')];host.append(tear);
 decor=s.querySelector('.ideas-grid,.ab-grid,.end-grain');if(decor){decorOriginal=decor.style.translate;decor.dataset.editorDisplaced='';if(decorOriginal&&decorOriginal!=='none'){decor.removeAttribute('data-editor-displaced');decor=null}}
 localDirty=true;
}
function locate(){if(!host?.isConnected)return null;if(localDirty||!localRect){const r=host.getBoundingClientRect();localRect={left:r.left,top:r.top,sx:host.offsetWidth/Math.max(1,r.width),sy:host.offsetHeight/Math.max(1,r.height)};localDirty=false}return localRect}
function deposit(now,oldX,oldY){if(surfaceTarget!==target||selectedSurface&&!selectedSurface.isConnected){surfaceTarget=target;selectedSurface=chooseSurface(target)}const s=selectedSurface;if(s!==surface){attachField(s);lastSurfaceCheck=now}const r=locate();if(!r)return;const p={x:(x-r.left)*r.sx,y:(y-r.top)*r.sy,t:now};if(!points.length){const distance=Math.hypot(x-oldX,y-oldY);if(distance<REACH*1.5)points.push({x:(oldX-r.left)*r.sx,y:(oldY-r.top)*r.sy,t:now-8})}points.push(p);if(points.length>MAX)points.shift()}
const xy=p=>p.x.toFixed(1)+' '+p.y.toFixed(1);
function line(pts){return 'M'+pts.map(xy).join('L')}
function closed(a,b){return line(a)+'L'+b.slice().reverse().map(xy).join('L')+'Z'}
function paintField(now,dt){if(pendingDeposit){const p=pendingDeposit;pendingDeposit=null;deposit(p.now,p.ox,p.oy)}if(!host?.isConnected){if(host)clearField();return false}while(points.length&&now-points[0].t>LIFE)points.shift();const end=points[points.length-1];let live=false;if(end&&points.length>1){const age=now-end.t,fade=clamp(1-age/LIFE,0,1),lengthCap=REACH;let len=0;const center=[{x:0,y:0}];let px=end.x,py=end.y;
 for(let i=points.length-2;i>=0;i--){const p=points[i],dx=p.x-px,dy=p.y-py,d=Math.hypot(dx,dy);if(d<1.5)continue;const f=Math.min(1,(lengthCap-len)/d);if(f<=0)break;px+=dx*f;py+=dy*f;len+=d*f;center.push({x:px-end.x,y:py-end.y});if(f<1)break}
 if(center.length>1&&len>3&&fade>.01){live=true;
 if(now-lastTearPaint>=28){lastTearPaint=now;
 // Resample the real path to a short, jagged aperture, not a round glow.
 const samples=[],count=13;let j=1,passed=0,seg=Math.hypot(center[1].x,center[1].y);for(let i=0;i<count;i++){const d=len*i/(count-1);while(j<center.length-1&&passed+seg<d){passed+=seg;j++;seg=Math.hypot(center[j].x-center[j-1].x,center[j].y-center[j-1].y)}const a=center[j-1],b=center[j],t=clamp((d-passed)/Math.max(.001,seg),0,1);samples.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t})}
 const A=[],B=[],AA=[],BB=[],open=(3.5+Math.min(10,speed*4))*Math.pow(fade,.75);
 samples.forEach((p,i)=>{const t=i/(count-1),a=samples[Math.max(0,i-1)],b=samples[Math.min(count-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,n=Math.max(.001,Math.hypot(dx,dy)),nx=-dy/n,ny=dx/n,env=Math.pow(Math.sin(Math.PI*t),.7),jag=Math.sin(i*2.71)*1.8+Math.cos(i*4.31)*.9,w=Math.max(.3,(open+jag)*env),lip=2.2*env*fade;A.push({x:p.x+nx*w,y:p.y+ny*w});B.push({x:p.x-nx*w,y:p.y-ny*w});AA.push({x:p.x+nx*(w+lip),y:p.y+ny*(w+lip)});BB.push({x:p.x-nx*(w+lip),y:p.y-ny*(w+lip)})});
 const d=closed(A,B);[closed(AA,BB),d,d,closed(AA,A),closed(B,BB),line(A),line(B)].forEach((v,i)=>tearPaths[i].setAttribute('d',v));tear.style.transform='translate3d('+end.x.toFixed(1)+'px,'+end.y.toFixed(1)+'px,0)';tear.style.opacity=fade.toFixed(3);tear.dataset.open='';
 }
 }else{tear.style.opacity='0';tear.removeAttribute('data-open')}
 }else{tear.style.opacity='0';tear.removeAttribute('data-open')}
 if(decor){const k=1-Math.exp(-dt*13),strength=live?Math.min(4.5,speed*2):0;decorX+=(Math.cos(goalAngle)*strength-decorX)*k;decorY+=(Math.sin(goalAngle)*strength-decorY)*k;if(Math.hypot(decorX,decorY)>.035){const pose=decorX.toFixed(2)+'px '+decorY.toFixed(2)+'px';if(pose!==lastDecorPose){lastDecorPose=pose;decor.style.translate=pose}live=true}else if(decor.style.translate!==decorOriginal)decor.style.translate=decorOriginal}
 return live}
function mode(el){if(!el?.closest)return ['idle','',null];if(el.closest('input:not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable]:not([contenteditable=false])'))return ['native','',null];const p=el.closest('[data-ab-flip]');if(p)return ['inspect','TURN',p];const media=el.closest('[data-image],[data-lightbox],.gallery img,.dossier-photo img,.portrait-frame');if(media)return ['inspect','VIEW',media];const drag=el.closest('.panorama-stage');if(drag&&!el.closest('a,button'))return ['drag','DRAG',drag];const item=el.closest('a,button,[role=button],[role=tab],summary,input[type=checkbox],input[type=radio]');if(!item)return ['idle','',null];let label='';if(item.matches('#fn-sound-toggle'))label='SOUND';else if(item.matches('[data-copy]'))label='COPY';else if(item.matches('#search-open'))label='FIND';else if(item.matches('[data-ab-type]'))label='PLAY';else if(item.matches('[data-exhibit-next],[data-lightbox-step]'))label='NEXT';else if(item.matches('a[target=_blank]'))label='VISIT';else if(item.matches('.atlas-enter,.exhibit-object,[data-ab-tab]'))label='EXPLORE';return [item.matches('a,.dock-tab')?'line':'action',label,item]}
function drawAnnotation(){if(!marked?.isConnected||!visible){annotation.removeAttribute('data-active');annotationKey='';return}const r=marked.getBoundingClientRect();if(r.width<4||r.height<4||r.width>460||r.height>240||r.bottom<0||r.top>innerHeight){annotation.removeAttribute('data-active');annotationKey='';return}const pad=kind==='line'?5:8,w=r.width+pad*2,h=kind==='line'?11:r.height+pad*2,left=r.left-pad,top=kind==='line'?r.bottom-4:r.top-pad;
 annotation.style.width=w+'px';annotation.style.height=h+'px';annotation.style.transform='translate3d('+left.toFixed(1)+'px,'+top.toFixed(1)+'px,0)';annotation.dataset.kind=kind;
 const key=kind+':'+Math.round(w)+':'+Math.round(h);if(key!==annotationKey){annotationKey=key;const paths=annotation.querySelectorAll('path');if(kind==='line'){paths[0].setAttribute('d','M1 43Q22 18 49 48T99 35');paths[1].setAttribute('d','M16 70Q48 57 81 62')}else if(kind==='inspect'||kind==='drag'){paths[0].setAttribute('d','M25 8Q4 11 4 35M4 65Q3 91 25 93M75 7Q96 5 96 31M96 65Q98 91 75 93');paths[1].setAttribute('d','M12 15L18 6M87 93L93 85')}else{paths[0].setAttribute('d','M15 13C40-4 88 3 96 36S80 96 46 97 2 78 3 46 9 22 15 13');paths[1].setAttribute('d','M70 94Q91 89 97 68')}}
 if(!annotation.hasAttribute('data-active')){annotation.dataset.active='';annotation.querySelectorAll('path').forEach((p,i)=>{p.getAnimations().forEach(a=>a.cancel());p.animate([{strokeDashoffset:100,opacity:0},{strokeDashoffset:0,opacity:i?.52:.95}],{duration:330+i*80,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'})})}}
function setMode(el){target=el;const [k,label,m]=mode(el);if(k===kind&&m===marked&&word.textContent===label)return;kind=k;marked=m;cursor.dataset.mode=k;word.textContent=label;cursor.toggleAttribute('data-label',!!label);annotation.removeAttribute('data-active');annotationKey='';if(k==='native'){hide();return}if(label&&visible){word.getAnimations().forEach(a=>a.cancel());word.animate([{transform:'translateY(110%)',opacity:0},{transform:'none',opacity:1}],{duration:230,easing:'cubic-bezier(.16,1,.3,1)'})}drawAnnotation()}
function schedule(){if(!raf&&visible)raf=requestAnimationFrame(paint)}
function paint(now){raf=0;if(!visible)return;const dt=clamp((now-(frameTime||now-16))/1000,.001,.032);frameTime=now;speed*=Math.exp(-dt*10);const d=Math.atan2(Math.sin(goalAngle-angle),Math.cos(goalAngle-angle));angle+=d*(1-Math.exp(-dt*17));const pose='rotate('+angle.toFixed(3)+'rad) scale('+(1+Math.min(.24,speed*.08)).toFixed(3)+')';if(pose!==markPose){markPose=pose;nib.style.transform=pose}const active=paintField(now,dt);if(active||speed>.02||Math.abs(d)>.015)schedule();else{frameTime=0;nib.style.transform='';markPose=''}}
function hide(){if(!visible&&!pressed)return;visible=pressed=false;if(raf)cancelAnimationFrame(raf);raf=0;frameTime=0;speed=0;surfaceTarget=selectedSurface=null;clearField();cursor.removeAttribute('data-visible');cursor.removeAttribute('data-pressed');annotation.removeAttribute('data-active');annotationKey='';stamp.getAnimations().forEach(a=>a.cancel());stamp.removeAttribute('data-fire');root.classList.remove('fn-cursor-active')}
function update(nx,ny){if(!inside||!enabled()||kind==='native')return hide();const now=performance.now();if(!visible){visible=true;cursor.dataset.visible='';root.classList.add('fn-cursor-active');x=nx;y=ny;lastInput=now;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';drawAnnotation()}if(nx!==x||ny!==y){const ox=x,oy=y,dx=nx-x,dy=ny-y,dist=Math.hypot(dx,dy);speed=speed*.3+Math.min(2.8,dist/Math.max(5,Math.min(32,now-lastInput)))*.7;goalAngle=Math.atan2(dy,dx);x=nx;y=ny;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';lastInput=now;if(!pendingDeposit)pendingDeposit={now,ox,oy};else pendingDeposit.now=now;schedule()}const edge=(x>innerWidth-130?'left':'right')+'-'+(y>innerHeight-42?'above':'below');if(edge!==edgeKey){edgeKey=edge;cursor.dataset.edge=edge}}
function clickStamp(cx,cy){stamp.getAnimations().forEach(a=>a.cancel());stamp.style.transform='translate3d('+cx+'px,'+cy+'px,0)';stamp.dataset.fire='';const anim=stamp.animate([{opacity:1,scale:.55},{opacity:.82,scale:1.05,offset:.3},{opacity:0,scale:1.35}],{duration:430,easing:'cubic-bezier(.16,1,.3,1)'});anim.onfinish=()=>stamp.removeAttribute('data-fire')}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'){inside=false;hide();return}inside=true;if(e.target!==target)setMode(e.target);update(e.clientX,e.clientY)},{passive:true});
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){inside=true;setMode(e.target);update(e.clientX,e.clientY)}},{passive:true});
document.addEventListener('pointerout',e=>{if(!e.relatedTarget){inside=false;hide()}},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&visible&&enabled()&&e.button===0){pressed=true;cursor.dataset.pressed='';clickStamp(e.clientX,e.clientY)}},{passive:true});
function release(){pressed=false;cursor.removeAttribute('data-pressed')}
g.addEventListener('pointerup',release,{passive:true});g.addEventListener('pointercancel',release,{passive:true});g.addEventListener('blur',()=>{inside=false;hide()});document.addEventListener('visibilitychange',hide);document.addEventListener('fullscreenchange',hide);reduce.addEventListener('change',hide);fine.addEventListener('change',hide);
let modeFrame=0;function refreshMode(){localDirty=true;if(!visible||modeFrame)return;modeFrame=requestAnimationFrame(()=>{modeFrame=0;if(!enabled())hide();else if(inside&&x>=0){setMode(document.elementFromPoint(x,y));update(x,y);drawAnnotation()}})}
g.addEventListener('scroll',refreshMode,{passive:true});g.addEventListener('resize',refreshMode,{passive:true});let route=root.getAttribute('data-route');new MutationObserver(()=>{const next=root.getAttribute('data-route');if(next!==route){route=next;surfaceTarget=selectedSurface=null;clearField();marked=null;annotation.removeAttribute('data-active')}if(!enabled())hide();else refreshMode()}).observe(root,{attributes:true,attributeFilter:['class','data-route','data-app-pending','data-intro-pending']});
// Dedicated free website UI sound library, selected by build manifest.
const roles={click:['click'],switchOn:['switchOn'],switchOff:['switchOff'],select:['select'],open:['open'],close:['close'],confirm:['confirm'],success:['success'],error:['error']};
const volumes={click:.34,switchOn:.36,switchOff:.31,select:.32,open:.29,close:.27,confirm:.40,success:.35,error:.32};
let soundOn=true,lastSound=-Infinity,clickIndex=0,audioContext=null,master=null;const buffers=new Map(),loads=new Map(),active=new Set(),fallback=new Map();let audioUnlocked=false;
let soundMap={};const mapReady=fetch('/assets/audio/sound-map.json').then(r=>r.ok?r.json():Promise.reject(Error('sound map'))).then(m=>{soundMap=m.sounds||{};return soundMap}).catch(()=>({}));
try{soundOn=localStorage.getItem('field-notes-sound')!=='off'}catch{}
const soundButton=document.createElement('button');soundButton.id='fn-sound-toggle';soundButton.type='button';
soundButton.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h3l5-4v12l-5-4H3Z"/><path class="fn-sound-wave" d="M14 7q4 3 0 6m2-8q6 5 0 10"/><path class="fn-sound-mute" d="m14 7 5 6m0-6-5 6"/></svg>';
document.querySelector('.dock-tools')?.append(soundButton);
function syncSound(){soundButton.setAttribute('aria-pressed',String(soundOn));soundButton.setAttribute('aria-label',soundOn?'Mute interface sounds':'Enable interface sounds');soundButton.title=soundOn?'Sound on · click to mute':'Sound off · click to enable'}
syncSound();
function ensureAudio(){if(!audioUnlocked)return null;if(!audioContext){const AC=g.AudioContext||g.webkitAudioContext;if(!AC)return null;try{audioContext=new AC();master=audioContext.createGain();master.gain.value=soundOn?1:0;const comp=audioContext.createDynamicsCompressor();comp.threshold.value=-12;comp.knee.value=8;comp.ratio.value=3;comp.attack.value=.002;comp.release.value=.075;master.connect(comp);comp.connect(audioContext.destination)}catch{return null}}return audioContext}
const sampleBytes=new Map();
function fetchSample(name){if(sampleBytes.has(name))return sampleBytes.get(name);const p=mapReady.then(()=>{if(!soundMap[name])throw Error('unavailable audio');return fetch(soundMap[name])}).then(r=>{if(!r.ok)throw Error('audio asset '+name);return r.arrayBuffer()}).catch(e=>{sampleBytes.delete(name);throw e});sampleBytes.set(name,p);return p}
function loadSample(name){if(buffers.has(name))return Promise.resolve(buffers.get(name));if(loads.has(name))return loads.get(name);const ctx=ensureAudio();if(!ctx)return Promise.resolve(null);const p=fetchSample(name).then(data=>ctx.decodeAudioData(data.slice(0))).then(buffer=>{buffers.set(name,buffer);sampleBytes.delete(name);return buffer}).catch(()=>null).finally(()=>loads.delete(name));loads.set(name,p);return p}
function warmSounds(){if(!soundOn)return;for(const name of ['click','select','switchOn','switchOff']){if(audioUnlocked)loadSample(name);else fetchSample(name).catch(()=>{})}}
function unlockAudio(e){if(!e.isTrusted||!soundOn||audioUnlocked)return;audioUnlocked=true;const ctx=ensureAudio();if(ctx?.state==='suspended')ctx.resume().catch(()=>{});warmSounds()}
document.addEventListener('pointerdown',unlockAudio,{capture:true,passive:true});
document.addEventListener('keydown',unlockAudio,{capture:true});
if('requestIdleCallback'in g)g.requestIdleCallback(warmSounds,{timeout:1800});else setTimeout(warmSounds,900);
function playBuffer(ctx,buffer,role){if(!soundOn||document.hidden||!buffer)return;if(active.size>=3){const oldest=active.values().next().value;try{oldest.stop()}catch{}active.delete(oldest)}const node=ctx.createBufferSource(),gain=ctx.createGain();node.buffer=buffer;gain.gain.value=volumes[role];node.connect(gain);gain.connect(master);active.add(node);node.onended=()=>{active.delete(node);node.disconnect();gain.disconnect()};try{node.start()}catch{active.delete(node);node.disconnect();gain.disconnect()}}
function playSound(role){if(!soundOn||document.hidden||!roles[role])return;const now=performance.now();if(now-lastSound<65)return;lastSound=now;const name=role==='click'?roles.click[clickIndex++%roles.click.length]:roles[role][0],ctx=ensureAudio();
 if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});const buffer=buffers.get(name);if(buffer)playBuffer(ctx,buffer,role);else loadSample(name).then(buf=>{if(performance.now()-now<250&&now===lastSound)playBuffer(ctx,buf,role)});return}
 let voice=fallback.get(name);if(!voice){if(!soundMap[name])return;voice=new Audio(soundMap[name]);fallback.set(name,voice)}voice.volume=volumes[role];try{voice.currentTime=0;voice.play()?.catch(()=>{})}catch{}
}
function muteAll(){if(master)master.gain.value=0;for(const node of active)try{node.stop()}catch{}active.clear();for(const voice of fallback.values())voice.pause()}
soundButton.addEventListener('click',()=>{soundOn=!soundOn;try{localStorage.setItem('field-notes-sound',soundOn?'on':'off')}catch{}syncSound();if(soundOn){audioUnlocked=true;if(master)master.gain.value=1;lastSound=-Infinity;playSound('switchOn');warmSounds()}else muteAll()});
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
const main=document.querySelector('main');if(main)new MutationObserver(records=>{if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&!node.matches('.fn-paper-tear,.fn-editor-annotation,.fn-editor-stamp')&&!node.closest('.fn-paper-tear'))))queueDecorate()}).observe(main,{childList:true,subtree:true});decorate();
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
