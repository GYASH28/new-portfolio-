/* Adapted interaction motifs from supplied Animorio portfolio archive.
   Direct pointer hotspot; bounded page pigment and CSS/WAAPI effects.
   No wheel interception, full-viewport canvas or perpetual animation loop. */
(function(g){
'use strict';
const root=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
// Ink-orb: an exact hotspot, a compact scene-background color reaction and
// bounded, position-anchored click effects. No full-screen drawing surface.
const cursor=document.createElement('div');cursor.className='fn-field-cursor fn-ink-cursor';cursor.setAttribute('aria-hidden','true');
cursor.innerHTML='<canvas class="fn-ink-particles" width="360" height="360"></canvas><span class="fn-ink-halo"><i></i><i></i><i></i></span><span class="fn-ink-satellites"><i style="--orbit:0deg;--delay:0s;--radius:15px"></i><i style="--orbit:45deg;--delay:-0.23s;--radius:19px"></i><i style="--orbit:90deg;--delay:-0.46s;--radius:23px"></i><i style="--orbit:135deg;--delay:-0.6900000000000001s;--radius:15px"></i><i style="--orbit:180deg;--delay:-0.92s;--radius:19px"></i><i style="--orbit:225deg;--delay:-1.1500000000000001s;--radius:23px"></i><i style="--orbit:270deg;--delay:-1.3800000000000001s;--radius:15px"></i><i style="--orbit:315deg;--delay:-1.61s;--radius:19px"></i></span><span class="fn-ink-focus"><i></i><i></i><i></i><i></i></span><span class="fn-ink-corona" aria-hidden="true"><svg viewBox="-30 -30 60 60"><circle class="fn-corona-dash" r="24" pathLength="100"/><circle class="fn-corona-arc" r="21" pathLength="100"/><path class="fn-corona-ticks" d="M0 -28V-25M28 0H25M0 28V25M-28 0H-25"/><circle class="fn-corona-bead" cx="0" cy="-24" r="1.6"/></svg></span><span class="fn-ink-body"><span class="fn-ink-seed"></span><span class="fn-ink-glint"></span></span><span class="fn-ink-label"><span class="fn-ink-label-window"><span class="fn-ink-label-text"></span></span><i></i></span>';
document.body.append(cursor);
const opticalFilters=document.createElementNS('http://www.w3.org/2000/svg','svg');
opticalFilters.setAttribute('class','fn-ink-optical-filters');opticalFilters.setAttribute('aria-hidden','true');
opticalFilters.innerHTML='<defs><filter id="fn-ink-refraction-a" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045 .095" numOctaves="1" seed="5" result="flow"/><feDisplacementMap in="SourceGraphic" in2="flow" scale="11" xChannelSelector="R" yChannelSelector="G"/><feOffset dx="-4" dy="-5"/></filter><filter id="fn-ink-refraction-b" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045 .095" numOctaves="1" seed="5" result="flow"/><feDisplacementMap in="SourceGraphic" in2="flow" scale="-11" xChannelSelector="R" yChannelSelector="G"/><feOffset dx="4" dy="5"/></filter></defs>';
document.body.append(opticalFilters);

const tag=cursor.querySelector('.fn-ink-label-text'),body=cursor.querySelector('.fn-ink-body'),corona=cursor.querySelector('.fn-ink-corona');
let deform=0,deformV=0;
// Original Kenney CC0 samples, hosted locally; sounds only on user actions.
const soundRoles={click:.20,switchOn:.19,switchOff:.19,select:.16,disrupt:.11,open:.18,close:.17};
const soundPools=new Map();let soundOn=true,soundLast=-Infinity,lastSoundRole='',soundStarted=false;
try{soundOn=localStorage.getItem('field-notes-sound')!=='off'}catch{}
const soundButton=document.createElement('button');soundButton.id='fn-sound-toggle';soundButton.type='button';
soundButton.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8h3l5-4v12l-5-4H3Z"/><path class="fn-sound-wave" d="M14 7q4 3 0 6m2-8q6 5 0 10"/><path class="fn-sound-mute" d="m14 7 5 6m0-6-5 6"/></svg>';
document.querySelector('.dock-tools')?.append(soundButton);
function syncSound(){soundButton.setAttribute('aria-pressed',String(soundOn));soundButton.setAttribute('aria-label',soundOn?'Mute interface sounds':'Enable interface sounds');soundButton.title=soundOn?'Sound on · click to mute':'Sound off · click to enable'}
syncSound();
function getSound(role){let pool=soundPools.get(role);if(!pool){pool={index:0,voices:Array.from({length:2},()=>{const a=new Audio('/assets/audio/'+role+'.ogg');a.preload='auto';a.volume=soundRoles[role];return a})};soundPools.set(role,pool)}return pool}
function playSound(role){if(!soundOn||document.hidden||!soundRoles[role])return;const now=performance.now();if(now-soundLast<55)return;soundLast=now;lastSoundRole=role;soundStarted=true;const pool=getSound(role),voice=pool.voices[pool.index++%pool.voices.length];try{voice.currentTime=0;voice.playbackRate=role==='click'?0.96+(pool.index%3)*.045:1;const playing=voice.play();playing?.catch(()=>{})}catch{}}
function warmSounds(){if(soundOn)for(const role of Object.keys(soundRoles))getSound(role)}
if('requestIdleCallback'in g)g.requestIdleCallback(warmSounds,{timeout:1600});else setTimeout(warmSounds,500);
soundButton.addEventListener('click',()=>{soundOn=!soundOn;try{localStorage.setItem('field-notes-sound',soundOn?'on':'off')}catch{}syncSound();if(soundOn){playSound('switchOn');warmSounds()}else for(const pool of soundPools.values())for(const voice of pool.voices)voice.pause()});
document.addEventListener('click',e=>{if(!e.isTrusted||e.button!==0)return;const el=e.target?.closest?.('button,a,summary,[role=button],[role=switch],[role=tab],input[type=checkbox],input[type=radio],select');if(el===soundButton||el?.matches(':disabled,[aria-disabled=true]'))return;if(e.target?.closest?.('input:not([type=checkbox]):not([type=radio]),textarea,[contenteditable=true]'))return;
 if(!el){if(e.target?.closest?.('main')&&!g.getSelection()?.toString())playSound('click');return}
 if(el.matches('[aria-pressed],[aria-checked],[role=switch],input[type=checkbox],#theme,#motion')){playSound(el.getAttribute('aria-pressed')==='true'||el.getAttribute('aria-checked')==='true'?'switchOff':'switchOn');return}
 if(el.matches('[data-close]')){playSound('close');return}
 if(el.matches('[data-image],[data-lightbox],#search-open,[data-ab-flip]')){playSound('open');return}
 if(el.matches('a,[role=tab],[data-ab-tab],[data-exhibit-next],[data-lightbox-step],input[type=radio],select')){playSound('select');return}
 playSound('click')
},{capture:true});

const impacts=Array.from({length:2},()=>{const el=document.createElement('div');el.className='fn-ink-impact';el.setAttribute('aria-hidden','true');el.innerHTML='<svg viewBox="-48 -48 96 96"><path d="M-31 7A32 32 0 0 1 24-22M31-7A32 32 0 0 1-24 22"/><path d="M-23-4A24 24 0 0 1 9-22M23 4A24 24 0 0 1-9 22"/></svg><span class="fn-ink-impact-ring"></span>'+Array.from({length:24},(_,i)=>'<i style="--a:'+i*15+'deg;--n:'+i+'"></i>').join('');document.body.append(el);return el});
let visible=false,inside=false,pressed=false,kind='',target=null,edgeKey='',lastX=-1,lastY=-1,lastInput=-Infinity,raf=0,frameTime=0,speed=0,heading=0,goalHeading=0,impactIndex=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
let bodyCache='';
// A fixed, local particle field. Particles live in world coordinates, so
// they drift off the brush rather than sticking to the cursor silhouette.
// Bounded pool, pre-rendered glints, no per-particle DOM updates.
const field=cursor.querySelector('.fn-ink-particles'),ctx=field.getContext('2d',{alpha:true});
const SIZE=256,HALF=128,MAX_PARTICLES=120,DPR=Math.min(1.75,g.devicePixelRatio||1);
field.width=Math.round(SIZE*DPR);field.height=Math.round(SIZE*DPR);
const particles=Array.from({length:MAX_PARTICLES},()=>({born:-Infinity,x:0,y:0,vx:0,vy:0,life:0,r:1,c:0,phase:0}));
const colors=['#f8d68a','#fef0c8','#40aa98','#1b3a30','#ce6241'];
let particleIndex=0,particleActive=false,lastParticlePaint=0,emissionCarry=0,particleSerial=0;
const sprites=colors.map((color,i)=>{const c=document.createElement('canvas');c.width=c.height=24;const p=c.getContext('2d');if(!p)return c;const glow=p.createRadialGradient(12,12,0,12,12,12);glow.addColorStop(0,color);glow.addColorStop(.22,color);glow.addColorStop(.5,i<3?'#edbd5840':'#d1b67b20');glow.addColorStop(1,'#00000000');p.fillStyle=glow;p.fillRect(0,0,24,24);p.beginPath();p.arc(12,12,2.6,0,Math.PI*2);p.fillStyle=color;p.fill();p.strokeStyle=i===3?'#f3ddb1':'#182c25';p.lineWidth=.65;p.stroke();return c});
function emitParticles(x0,y0,x1,y1,now){
 const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy);if(d<.6||!ctx)return;
 const nx=-dy/d,ny=dx/d,ux=dx/d,uy=dy/d;
 emissionCarry+=d;const count=Math.min(18,Math.floor(emissionCarry/2.1));if(count<1)return;emissionCarry%=2.1;
 for(let i=0;i<count;i++){const p=particles[particleIndex++%MAX_PARTICLES],j=particleSerial++,t=1-Math.min(d,84)/d*(1-(i+.5)/count),wave=Math.sin(j*2.399963),spread=(3+Math.min(10,speed*5))*wave,drift=Math.cos(j*1.713)*.018;
 p.x=x0+dx*t+nx*spread;p.y=y0+dy*t+ny*spread;p.vx=-ux*(.012+.025*(j%5)/4)+nx*drift;p.vy=-uy*(.012+.025*(j%5)/4)+ny*drift-.008;p.born=now;p.life=260+(j%7)*24;p.r=.85+(j%6)*.25;p.c=j%5;p.phase=j*1.37}
 particleActive=true;
}
function clearParticles(){for(const p of particles)p.born=-Infinity;particleActive=false;lastParticlePaint=0;emissionCarry=0;if(ctx){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,field.width,field.height)}field.style.opacity='0'}
function paintParticles(now){
 if(!ctx||!particleActive)return false;
 if(now-lastParticlePaint<8)return true;
 lastParticlePaint=now;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,SIZE,SIZE);let alive=false;
 for(const p of particles){const age=now-p.born;if(age<0||age>=p.life)continue;const t=age/p.life,x=HALF+p.x-lastX+p.vx*age+Math.sin(t*5+p.phase)*t*4,y=HALF+p.y-lastY+p.vy*age+Math.cos(t*4+p.phase)*t*3;if(x<0||x>SIZE||y<0||y>SIZE||Math.hypot(x-HALF,y-HALF)>106){p.born=-Infinity;continue}alive=true;const alpha=Math.min(1,age/20)*Math.pow(1-t,.85),size=p.r*(1-.35*t)*5.6;ctx.globalAlpha=alpha*.95;ctx.drawImage(sprites[p.c],x-size/2,y-size/2,size,size)}
 ctx.globalAlpha=1;particleActive=alive;const opacity=alive?'1':'0';if(field.style.opacity!==opacity)field.style.opacity=opacity;return alive;
}
// Color belongs to the scene itself. Mount in the actual atmosphere
// on the hero, and in the background stacking plane on other sheets.
const SURFACE_SELECTOR='.fn-ideas-hero,.sheet,.end-cover,.atlas-frame,.atlas-opening-stage,.fn-story-stage';
const COLOR_LIFE=520,COLOR_REACH=108,COLOR_SLOTS=12;
let pigmentSurface=null,pigmentLayer=null,pigmentPending=null,pigmentActive=false,pigmentSerial=0,lastDeposit=null,pigmentHost=null,lastDisrupt=-Infinity;
const pigmentMarks=Array.from({length:COLOR_SLOTS},()=>({el:null,born:-Infinity,x:0,y:0}));
function clearPigment(){pigmentPending=null;pigmentActive=false;lastDeposit=null;for(const m of pigmentMarks){m.born=-Infinity;if(m.el)m.el.style.opacity='0'}if(pigmentLayer){pigmentLayer.remove();pigmentLayer=null}pigmentSurface=pigmentHost=null;for(const m of pigmentMarks)m.el=null}
function findSurface(el){return el?.closest?.(SURFACE_SELECTOR)||null}
function attachPigment(surface){
 clearPigment();if(!surface)return false;
 const host=surface.matches('.fn-ideas-hero')?surface.querySelector('.ideas-atmosphere')||surface:surface;
 if(getComputedStyle(host).position==='static')return false;
 pigmentSurface=surface;pigmentHost=host;pigmentLayer=document.createElement('div');pigmentLayer.className='fn-page-ink';pigmentLayer.setAttribute('aria-hidden','true');
 pigmentLayer.dataset.plane=host!==surface?'atmosphere':surface.matches('.ab-theatre')?'editorial':'sheet';
 const surfaceStyle=getComputedStyle(surface),back=surfaceStyle.backgroundImage,base=surfaceStyle.backgroundColor;
 pigmentLayer.style.setProperty('--split-base',base==='rgba(0, 0, 0, 0)'?'#142e29':base);
 // Use the real authored scene background as the displaced paper source.
 // Raster grain is sampled at its own repeat scale; gradient layers are
 // aligned to the scene dimensions instead of restarting in each patch.
 pigmentLayer.style.setProperty('--split-bg',back==='none'?'url("/assets/img/grain.webp")':back);
 pigmentLayer.style.setProperty('--split-bg-size',back.includes('gradient(')?surface.offsetWidth+'px '+surface.offsetHeight+'px':surfaceStyle.backgroundSize);

 for(const [i,m] of pigmentMarks.entries()){m.el=document.createElement('i');m.el.className='fn-page-ink-mark';m.el.dataset.inkSlot=String(i);if(i%2===0){m.el.classList.add('fn-ink-split');m.el.innerHTML='<b class="fn-ink-split-half fn-ink-split-a"></b><b class="fn-ink-split-half fn-ink-split-b"></b><b class="fn-ink-split-seam"></b>'}pigmentLayer.append(m.el)}
 // Atmosphere is a real full-size background element at z=0. Its opaque
 // pseudo background used to hide the negative-z marks on the hero.
 host.append(pigmentLayer);
 return true;
}
function depositPigment(x0,y0,x1,y1,now){pigmentPending={x:x1,y:y1,fromX:x0,fromY:y0,now,target};}
function paintPigment(now){
 const pending=pigmentPending;pigmentPending=null;
 if(pending){
  const surface=findSurface(pending.target);
  if(surface!==pigmentSurface)attachPigment(surface);
  if(pigmentHost){
   const r=pigmentHost.getBoundingClientRect(),sx=pigmentHost.offsetWidth/Math.max(1,r.width),sy=pigmentHost.offsetHeight/Math.max(1,r.height);
   const x=(pending.x-r.left)*sx,y=(pending.y-r.top)*sy;
   if(!lastDeposit||Math.hypot(x-lastDeposit.x,y-lastDeposit.y)>=8||now-lastDeposit.t>70){
    const prev=lastDeposit,dx=prev?x-prev.x:(pending.x-pending.fromX)*sx,dy=prev?y-prev.y:(pending.y-pending.fromY)*sy,d=Math.hypot(dx,dy),count=Math.max(1,Math.min(7,Math.ceil(Math.min(d,COLOR_REACH)/12)));
    for(let i=0;i<count;i++){const m=pigmentMarks[pigmentSerial++%COLOR_SLOTS],back=count===1?0:Math.min(d,COLOR_REACH)*(count-1-i)/count;m.x=x-(d?dx/d*back:0);m.y=y-(d?dy/d*back:0);m.born=now;
     m.el.style.transform='translate3d('+m.x.toFixed(1)+'px,'+m.y.toFixed(1)+'px,0)';m.el.dataset.inkTone=String(Math.floor(pigmentSerial/8)%3);if(m.el.classList.contains('fn-ink-split')){const angle=Math.atan2(dy,dx),co=Math.cos(angle),si=Math.sin(angle);m.el.style.setProperty('--split-angle',(angle*180/Math.PI).toFixed(1)+'deg');const point=(u,v)=>(50+u*co-v*si).toFixed(1)+'% '+(50+u*si+v*co).toFixed(1)+'%';const poly=pts=>'polygon('+pts.map(p=>point(p[0],p[1])).join(',')+')';m.el.style.setProperty('--split-clip-a',poly([[-90,-90],[90,-90],[90,1],[24,-1],[0,3],[-26,-3],[-90,1]]));m.el.style.setProperty('--split-clip-b',poly([[-90,4],[-26,1],[0,7],[24,3],[90,5],[90,90],[-90,90]]));m.el.style.setProperty('--split-dx',(-si*8).toFixed(1)+'px');m.el.style.setProperty('--split-dy',(co*8).toFixed(1)+'px');m.el.style.setProperty('--split-power',String(Math.min(1,.25+speed*.32)));m.el.style.setProperty('--split-x',m.x.toFixed(1)+'px');m.el.style.setProperty('--split-y',m.y.toFixed(1)+'px')}}
    lastDeposit={x,y,t:now};
   }
  }
 }
 if(!pigmentHost?.isConnected){if(pigmentSurface)clearPigment();return false}
 let active=false;
 for(const m of pigmentMarks){const age=Math.max(0,now-m.born),dist=lastDeposit?Math.hypot(m.x-lastDeposit.x,m.y-lastDeposit.y):0;const alpha=age>=COLOR_LIFE||dist>COLOR_REACH?0:Math.pow(1-age/COLOR_LIFE,1.2)*Math.pow(Math.max(0,1-dist/(COLOR_REACH+24)),.65);if(alpha>0)active=true;if(m.el){const v=alpha.toFixed(3);if(m.el.style.opacity!==v)m.el.style.opacity=v;if(m.el.classList.contains('fn-ink-split'))m.el.style.setProperty('--split-life',alpha.toFixed(3))}}
 pigmentActive=active;return active;
}
function resetTrail(){cursor.removeAttribute('data-disrupt');corona.getAnimations().forEach(a=>a.cancel());clearPigment();clearParticles();if(raf)cancelAnimationFrame(raf);raf=0;frameTime=0;speed=0;deform=deformV=0;lastInput=-Infinity;heading=goalHeading=0;body.style.transform='';corona.style.transform='';bodyCache='';cursor.removeAttribute('data-moving')}
const enabled=()=>fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!root.hasAttribute('data-app-pending')&&!root.hasAttribute('data-intro-pending')&&!document.hidden&&!document.fullscreenElement&&!document.querySelector('dialog[open],.fn-intro');
function clearImpacts(){for(const el of impacts){el.getAnimations({subtree:true}).forEach(a=>a.cancel());el.removeAttribute('data-fire')}}
function hide(){if(visible){visible=false;resetTrail();cursor.removeAttribute('data-visible');root.classList.remove('fn-cursor-active');clearImpacts()}if(pressed){pressed=false;cursor.removeAttribute('data-pressed')}}
function mode(el){
 if(!el?.closest)return ['idle',''];
 if(el.closest('input,textarea,select,[contenteditable=true],[contenteditable=""]'))return ['native',''];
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
 if(el.closest('.panorama-stage')&&!el.closest('a,button'))return ['drag','DRAG'];
 if(el.closest('button,a,[role=button],summary'))return ['action',''];
 return ['idle',''];
}
function setMode(el){target=el;const [k,word]=mode(el);if(k===kind&&tag.textContent===word)return;kind=k;cursor.dataset.mode=k;tag.textContent=word;cursor.toggleAttribute('data-label',!!word);if(k==='native'){hide();return}if(word&&visible){tag.getAnimations().forEach(a=>a.cancel());tag.animate([{transform:'translateY(100%)',opacity:0},{transform:'none',opacity:1}],{duration:300,easing:'cubic-bezier(.16,1,.3,1)'})}}
function schedule(){if(!raf&&visible)raf=requestAnimationFrame(paint)}
function paint(now){
 raf=0;if(!visible)return;const dt=clamp(now-(frameTime||now-16),1,32);frameTime=now;
 const age=now-lastInput;speed=mix(speed,0,1-Math.exp(-dt/95));const delta=Math.atan2(Math.sin(goalHeading-heading),Math.cos(goalHeading-heading));heading+=delta*(1-Math.exp(-dt/52));
 const goal=Math.min(.47,speed*.21),step=dt/1000;deformV+=(goal-deform)*230*step;deformV*=Math.exp(-13*step);deform+=deformV*step;deform=clamp(deform,-.14,.52);const stretch=deform,pose='rotate('+heading.toFixed(3)+'rad) scale('+(1+stretch).toFixed(3)+','+(1-stretch*.57).toFixed(3)+')';
 if(pose!==bodyCache){bodyCache=pose;body.style.transform=pose;corona.style.transform='rotate('+(-heading*.45).toFixed(3)+'rad) scale('+(1+Math.max(0,stretch)*.55).toFixed(3)+')'}
 const particlesAlive=paintParticles(now),pigmentAlive=paintPigment(now),moving=age<150&&speed>.025;
 if(cursor.hasAttribute('data-moving')!==moving)cursor.toggleAttribute('data-moving',moving);
 if(particlesAlive||pigmentAlive||speed>.012||Math.abs(delta)>.02||Math.abs(deform)>.003||Math.abs(deformV)>.025)schedule();else{frameTime=0;speed=0;deform=deformV=0;body.style.transform='';corona.style.transform='';bodyCache=''}
}
function update(x,y){
 if(!inside||!enabled()||kind==='native')return hide();
 const now=performance.now();
 if(!visible){visible=true;cursor.dataset.visible='';root.classList.add('fn-cursor-active');lastX=x;lastY=y;lastInput=now;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'}
 if(x!==lastX||y!==lastY){const dx=x-lastX,dy=y-lastY,d=Math.hypot(dx,dy);const gap=now-lastInput;if(d>0){speed=mix(speed,Math.min(2.4,d/Math.max(5,Math.min(gap,32))),.65);goalHeading=Math.atan2(dy,dx);emitParticles(lastX,lastY,x,y,now);depositPigment(lastX,lastY,x,y,now);if(speed>1.75&&now-lastDisrupt>180){lastDisrupt=now;cursor.setAttribute('data-disrupt','');corona.getAnimations().forEach(a=>a.cancel());corona.animate([{opacity:1,scale:1},{opacity:.45,scale:1.45,offset:.3},{opacity:1,scale:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'}).finished.then(()=>cursor.removeAttribute('data-disrupt'),()=>{});if(pressed&&soundStarted)playSound('disrupt')}}lastInput=now;lastX=x;lastY=y;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';schedule()}
 const edge=(x>innerWidth-165?'left':'right')+'-'+(y>innerHeight-68?'above':'below');if(edge!==edgeKey){edgeKey=edge;cursor.dataset.edge=edge}
}
function impact(x,y){if(pigmentHost?.isConnected){const now=performance.now();const r=pigmentHost.getBoundingClientRect();const m=pigmentMarks[pigmentSerial++%COLOR_SLOTS];m.born=now;m.x=(x-r.left)*pigmentHost.offsetWidth/Math.max(1,r.width);m.y=(y-r.top)*pigmentHost.offsetHeight/Math.max(1,r.height);m.el.style.transform='translate3d('+m.x+'px,'+m.y+'px,0)';m.el.style.setProperty('--split-power','1');lastDeposit={x:m.x,y:m.y,t:now};pigmentActive=true;schedule()}const el=impacts[impactIndex++%impacts.length];el.getAnimations({subtree:true}).forEach(a=>a.cancel());el.style.transform='translate3d('+x+'px,'+y+'px,0)';el.setAttribute('data-fire','');const [arcs,ring,...dots]=el.children;const ease='cubic-bezier(.16,1,.3,1)';const animation=arcs.animate([{opacity:.95,transform:'rotate(-65deg) scale(.2)'},{opacity:.8,transform:'rotate(-12deg) scale(.72)',offset:.35},{opacity:0,transform:'rotate(38deg) scale(1.1)'}],{duration:820,easing:ease});ring.animate([{opacity:.9,transform:'scale(.2)'},{opacity:0,transform:'scale(1.6)'}],{duration:690,easing:ease});dots.forEach((d,i)=>d.animate([{opacity:.9,transform:'rotate('+i*15+'deg) translateX(3px) scale(1)'},{opacity:0,transform:'rotate('+i*15+'deg) translateX('+(24+i%6*5)+'px) scale(.2)'}],{duration:570+i%3*70,easing:ease}));animation.onfinish=()=>{el.removeAttribute('data-fire')}}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'){inside=false;hide();return}inside=true;if(e.target!==target)setMode(e.target);update(e.clientX,e.clientY)},{passive:true});
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){inside=true;setMode(e.target);update(e.clientX,e.clientY)}},{passive:true});
document.addEventListener('pointerout',e=>{if(!e.relatedTarget){inside=false;hide()}},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&visible&&enabled()){pressed=true;cursor.dataset.pressed='';deformV-=2.3;schedule();if(e.button===0)impact(e.clientX,e.clientY)}},{passive:true});
function release(){if(pressed&&visible){deformV+=2.9;schedule()}pressed=false;cursor.removeAttribute('data-pressed')}
g.addEventListener('pointerup',release,{passive:true});g.addEventListener('pointercancel',release,{passive:true});g.addEventListener('blur',()=>{inside=false;hide()});document.addEventListener('visibilitychange',hide);document.addEventListener('fullscreenchange',hide);reduce.addEventListener('change',hide);fine.addEventListener('change',hide);
let modeFrame=0;function refreshMode(){if(!visible||modeFrame)return;modeFrame=requestAnimationFrame(()=>{modeFrame=0;if(!enabled())hide();else if(inside&&lastX>=0){setMode(document.elementFromPoint(lastX,lastY));update(lastX,lastY)}})}
g.addEventListener('scroll',refreshMode,{passive:true});
let pigmentRoute=root.getAttribute('data-route');
new MutationObserver(()=>{const current=root.getAttribute('data-route');if(current!==pigmentRoute){pigmentRoute=current;clearPigment()}if(!enabled())hide();else if(inside&&lastX>=0){setMode(document.elementFromPoint(lastX,lastY));update(lastX,lastY)}}).observe(root,{attributes:true,attributeFilter:['class','data-route','data-app-pending','data-intro-pending']});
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
