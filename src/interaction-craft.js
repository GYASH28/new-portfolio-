/* Adapted interaction motifs from supplied Animorio portfolio archive.
   Direct pointer hotspot; bounded page pigment and CSS/WAAPI effects.
   No wheel interception, full-viewport canvas or perpetual animation loop. */
(function(g){
'use strict';
const root=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
// Ink-orb: an exact hotspot, a diffuse page-bound watercolor trail and
// bounded, position-anchored click effects. No full-screen drawing surface.
const cursor=document.createElement('div');cursor.className='fn-field-cursor fn-ink-cursor';cursor.setAttribute('aria-hidden','true');
cursor.innerHTML='<canvas class="fn-ink-particles" width="360" height="360"></canvas><span class="fn-ink-halo"><i></i><i></i><i></i></span><span class="fn-ink-satellites"><i style="--orbit:0deg;--delay:0s;--radius:15px"></i><i style="--orbit:45deg;--delay:-0.23s;--radius:19px"></i><i style="--orbit:90deg;--delay:-0.46s;--radius:23px"></i><i style="--orbit:135deg;--delay:-0.6900000000000001s;--radius:15px"></i><i style="--orbit:180deg;--delay:-0.92s;--radius:19px"></i><i style="--orbit:225deg;--delay:-1.1500000000000001s;--radius:23px"></i><i style="--orbit:270deg;--delay:-1.3800000000000001s;--radius:15px"></i><i style="--orbit:315deg;--delay:-1.61s;--radius:19px"></i></span><span class="fn-ink-focus"><i></i><i></i><i></i><i></i></span><span class="fn-ink-body"><span class="fn-ink-seed"></span><span class="fn-ink-glint"></span></span><span class="fn-ink-label"><span class="fn-ink-label-window"><span class="fn-ink-label-text"></span></span><i></i></span>';
document.body.append(cursor);
const tag=cursor.querySelector('.fn-ink-label-text'),body=cursor.querySelector('.fn-ink-body');
const impacts=Array.from({length:2},()=>{const el=document.createElement('div');el.className='fn-ink-impact';el.setAttribute('aria-hidden','true');el.innerHTML='<svg viewBox="-48 -48 96 96"><path d="M-31 7A32 32 0 0 1 24-22M31-7A32 32 0 0 1-24 22"/><path d="M-23-4A24 24 0 0 1 9-22M23 4A24 24 0 0 1-9 22"/></svg><span class="fn-ink-impact-ring"></span>'+Array.from({length:24},(_,i)=>'<i style="--a:'+i*15+'deg;--n:'+i+'"></i>').join('');document.body.append(el);return el});
let visible=false,inside=false,pressed=false,kind='',target=null,edgeKey='',lastX=-1,lastY=-1,lastInput=-Infinity,raf=0,frameTime=0,speed=0,heading=0,goalHeading=0,impactIndex=0;
const life=480,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
let bodyCache='';
// A fixed, local particle field. Particles live in world coordinates, so
// they drift off the brush rather than sticking to the cursor silhouette.
// Bounded pool, pre-rendered glints, no per-particle DOM updates.
const field=cursor.querySelector('.fn-ink-particles'),ctx=field.getContext('2d',{alpha:true});
const SIZE=360,HALF=180,MAX_PARTICLES=120,DPR=Math.min(1.75,g.devicePixelRatio||1);
field.width=Math.round(SIZE*DPR);field.height=Math.round(SIZE*DPR);
const particles=Array.from({length:MAX_PARTICLES},()=>({born:-Infinity,x:0,y:0,vx:0,vy:0,life:0,r:1,c:0,phase:0}));
const colors=['#f8d68a','#fef0c8','#40aa98','#1b3a30','#ce6241'];
let particleIndex=0,particleActive=false,lastParticlePaint=0,emissionCarry=0,particleSerial=0;
const sprites=colors.map((color,i)=>{const c=document.createElement('canvas');c.width=c.height=24;const p=c.getContext('2d');if(!p)return c;const glow=p.createRadialGradient(12,12,0,12,12,12);glow.addColorStop(0,color);glow.addColorStop(.22,color);glow.addColorStop(.5,i<3?'#edbd5840':'#d1b67b20');glow.addColorStop(1,'#00000000');p.fillStyle=glow;p.fillRect(0,0,24,24);p.beginPath();p.arc(12,12,2.6,0,Math.PI*2);p.fillStyle=color;p.fill();p.strokeStyle=i===3?'#f3ddb1':'#182c25';p.lineWidth=.65;p.stroke();return c});
function emitParticles(x0,y0,x1,y1,now){
 const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy);if(d<.6||!ctx)return;
 const nx=-dy/d,ny=dx/d,ux=dx/d,uy=dy/d;
 emissionCarry+=d;const count=Math.min(18,Math.floor(emissionCarry/2.1));if(count<1)return;emissionCarry%=2.1;
 for(let i=0;i<count;i++){const p=particles[particleIndex++%MAX_PARTICLES],j=particleSerial++,t=(i+.5)/count,wave=Math.sin(j*2.399963),spread=(3+Math.min(10,speed*5))*wave,drift=Math.cos(j*1.713)*.018;
 p.x=x0+dx*t+nx*spread;p.y=y0+dy*t+ny*spread;p.vx=-ux*(.012+.025*(j%5)/4)+nx*drift;p.vy=-uy*(.012+.025*(j%5)/4)+ny*drift-.008;p.born=now;p.life=420+(j%7)*52;p.r=.75+(j%6)*.24;p.c=j%5;p.phase=j*1.37}
 particleActive=true;
}
function clearParticles(){for(const p of particles)p.born=-Infinity;particleActive=false;lastParticlePaint=0;emissionCarry=0;if(ctx){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,field.width,field.height)}field.style.opacity='0'}
function paintParticles(now){
 if(!ctx||!particleActive)return false;
 if(now-lastParticlePaint<8)return true;
 lastParticlePaint=now;ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,SIZE,SIZE);let alive=false;
 for(const p of particles){const age=now-p.born;if(age<0||age>=p.life)continue;const t=age/p.life,x=HALF+p.x-lastX+p.vx*age+Math.sin(t*5+p.phase)*t*4,y=HALF+p.y-lastY+p.vy*age+Math.cos(t*4+p.phase)*t*3;if(x<0||x>SIZE||y<0||y>SIZE){p.born=-Infinity;continue}alive=true;const alpha=Math.min(1,age/20)*Math.pow(1-t,.85),size=p.r*(1-.35*t)*5.6;ctx.globalAlpha=alpha*.95;ctx.drawImage(sprites[p.c],x-size/2,y-size/2,size,size)}
 ctx.globalAlpha=1;particleActive=alive;const opacity=alive?'1':'0';if(field.style.opacity!==opacity)field.style.opacity=opacity;return alive;
}
// Page-surface watercolor: non-directional, diffuse deposits in document
// coordinates. A fixed clipping viewport holds only active raster tiles;
// scrolling shifts those tiles with the page rather than with the mouse.
const TILE=256,TILE_LIMIT=12,MARK_LIMIT=100,PIGMENT_LIFE=1500,STAMP=128;
const tileDpr=Math.min(1.25,g.devicePixelRatio||1),tiles=[],tileMap=new Map();
let pigmentSerial=0,pigmentCarry=0,pigmentLastPaint=0,pigmentActive=false,pigmentLayer=null;
const palette=['#319b87','#e4ad43','#c75a40','#79b99d','#d6c28a'];
function makePigmentStamp(color){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=STAMP;const p=canvas.getContext('2d');if(!p)return canvas;
 // Soft watercolor granulation, no directional stroke, point or tail.
 const grad=p.createRadialGradient(64,64,0,64,64,63);
 grad.addColorStop(0,color+'70');grad.addColorStop(.28,color+'58');grad.addColorStop(.57,color+'27');grad.addColorStop(.82,color+'0b');grad.addColorStop(1,color+'00');p.fillStyle=grad;p.fillRect(0,0,STAMP,STAMP);
 for(let i=0;i<145;i++){const q=Math.sin(i*92.17+color.charCodeAt(2))*43758.5453,u=q-Math.floor(q),v=Math.sin(i*17.19+9)*43758.5453,w=v-Math.floor(v);const x=(u-.5)*126,y=(w-.5)*126,d=Math.hypot(x,y)/63;if(d>=1)continue;p.globalAlpha=(1-d)*(.06+i%4*.025);p.fillStyle=color;p.beginPath();p.arc(64+x,64+y,.35+(i%5)*.24,0,Math.PI*2);p.fill()}p.globalAlpha=1;return canvas;
}
const pigmentStamps=palette.map(makePigmentStamp);
function releaseTile(tile){if(tile.key!==null)tileMap.delete(tile.key);tile.key=null;tile.marks.length=0;tile.el.style.display='none'}
function positionTile(tile){const pose='translate3d('+(tile.x-g.scrollX)+'px,'+(tile.y-g.scrollY)+'px,0)';if(tile.pose!==pose){tile.pose=pose;tile.el.style.transform=pose}}
function positionPigment(){if(pigmentActive)for(const tile of tiles)if(tile.key!==null)positionTile(tile)}
function getTile(tx,ty,now){
 const key=tx+','+ty;let tile=tileMap.get(key);if(tile)return tile;
 tile=tiles.find(t=>t.key===null);
 if(!tile&&tiles.length<TILE_LIMIT){const el=document.createElement('canvas');el.className='fn-ink-pigment-tile';el.setAttribute('aria-hidden','true');el.width=el.height=Math.round(TILE*tileDpr);if(!pigmentLayer){pigmentLayer=document.createElement('div');pigmentLayer.className='fn-ink-pigment-layer';pigmentLayer.setAttribute('aria-hidden','true');document.body.append(pigmentLayer)}pigmentLayer.append(el);tile={el,ctx:el.getContext('2d'),key:null,marks:[],last:0,x:0,y:0,pose:''};tiles.push(tile)}
 if(!tile){tile=tiles.reduce((a,b)=>a.last<b.last?a:b);releaseTile(tile)}
 if(!tile.ctx)return null;
 tile.key=key;tile.x=tx*TILE;tile.y=ty*TILE;tile.last=now;positionTile(tile);tile.el.style.display='block';tile.ctx.setTransform(tileDpr,0,0,tileDpr,0,0);tile.ctx.clearRect(0,0,TILE,TILE);tileMap.set(key,tile);return tile;
}
function depositPigment(x0,y0,x1,y1,now){
 const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy);if(d<.5)return;
 const distance=Math.min(d,240),start=1-distance/d,spacing=9,sx=g.scrollX,sy=g.scrollY;
 pigmentCarry+=distance;const count=Math.min(28,Math.floor(pigmentCarry/spacing));if(!count)return;pigmentCarry%=spacing;
 for(let i=0;i<count;i++){const t=start+(1-start)*(i+1)/count,x=x0+dx*t+sx,y=y0+dy*t+sy,j=pigmentSerial++,variant=Math.floor(j/12)%palette.length,next=(variant+1)%palette.length,blend=(j%12)/12,size=92+Math.min(52,speed*21),half=size*.68;
 const mark={x,y,born:now,variant,next,blend,size};
 for(let ty=Math.floor((y-half)/TILE);ty<=Math.floor((y+half)/TILE);ty++)for(let tx=Math.floor((x-half)/TILE);tx<=Math.floor((x+half)/TILE);tx++){if(tx*TILE>=sx+innerWidth||ty*TILE>=sy+innerHeight||(tx+1)*TILE<=sx||(ty+1)*TILE<=sy)continue;const tile=getTile(tx,ty,now);if(!tile)continue;tile.last=now;tile.marks.push(mark);if(tile.marks.length>MARK_LIMIT)tile.marks.shift()}}
 pigmentActive=true;
}
function clearPigment(){for(const t of tiles)releaseTile(t);pigmentActive=false;pigmentCarry=0;pigmentLastPaint=0}
function paintPigment(now){
 if(!pigmentActive)return false;if(now-pigmentLastPaint<25)return true;pigmentLastPaint=now;
 let active=false;
 for(const tile of tiles){if(tile.key===null)continue;positionTile(tile);const p=tile.ctx;let keep=0;for(const mark of tile.marks)if(now-mark.born<PIGMENT_LIFE)tile.marks[keep++]=mark;tile.marks.length=keep;if(!tile.marks.length){releaseTile(tile);continue}active=true;p.clearRect(0,0,TILE,TILE);
 for(const m of tile.marks){const t=clamp((now-m.born)/PIGMENT_LIFE,0,1),alpha=Math.pow(1-t,1.7)*.52,size=m.size*(1+.3*t),half=size/2,x=m.x-tile.x-half,y=m.y-tile.y-half;p.globalAlpha=alpha*(1-m.blend);p.drawImage(pigmentStamps[m.variant],x,y,size,size);if(m.blend>0){p.globalAlpha=alpha*m.blend;p.drawImage(pigmentStamps[m.next],x,y,size,size)}}p.globalAlpha=1}
 pigmentActive=active;return active;
}
function resetTrail(){clearPigment();clearParticles();if(raf)cancelAnimationFrame(raf);raf=0;frameTime=0;speed=0;lastInput=-Infinity;heading=goalHeading=0;body.style.transform='';bodyCache='';cursor.removeAttribute('data-moving')}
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
 const stretch=Math.min(.24,speed*.11),pose='rotate('+heading.toFixed(3)+'rad) scale('+(1+stretch).toFixed(3)+','+(1-stretch*.4).toFixed(3)+')';
 if(pose!==bodyCache){bodyCache=pose;body.style.transform=pose}
 const particlesAlive=paintParticles(now),pigmentAlive=paintPigment(now),moving=age<150&&speed>.025;
 if(cursor.hasAttribute('data-moving')!==moving)cursor.toggleAttribute('data-moving',moving);
 if(particlesAlive||pigmentAlive||speed>.012||Math.abs(delta)>.02)schedule();else{frameTime=0;speed=0;body.style.transform='';bodyCache=''}
}
function update(x,y){
 if(!inside||!enabled()||kind==='native')return hide();
 const now=performance.now();
 if(!visible){visible=true;cursor.dataset.visible='';root.classList.add('fn-cursor-active');lastX=x;lastY=y;lastInput=now;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'}
 if(x!==lastX||y!==lastY){const dx=x-lastX,dy=y-lastY,d=Math.hypot(dx,dy);const gap=now-lastInput;if(d>0){speed=mix(speed,Math.min(2.4,d/Math.max(5,Math.min(gap,32))),.65);goalHeading=Math.atan2(dy,dx);emitParticles(lastX,lastY,x,y,now);depositPigment(lastX,lastY,x,y,now)}lastInput=now;lastX=x;lastY=y;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';schedule()}
 const edge=(x>innerWidth-165?'left':'right')+'-'+(y>innerHeight-68?'above':'below');if(edge!==edgeKey){edgeKey=edge;cursor.dataset.edge=edge}
}
function impact(x,y){const el=impacts[impactIndex++%impacts.length];el.getAnimations({subtree:true}).forEach(a=>a.cancel());el.style.transform='translate3d('+x+'px,'+y+'px,0)';el.setAttribute('data-fire','');const [arcs,ring,...dots]=el.children;const ease='cubic-bezier(.16,1,.3,1)';const animation=arcs.animate([{opacity:.95,transform:'rotate(-65deg) scale(.2)'},{opacity:.8,transform:'rotate(-12deg) scale(.72)',offset:.35},{opacity:0,transform:'rotate(38deg) scale(1.1)'}],{duration:820,easing:ease});ring.animate([{opacity:.9,transform:'scale(.2)'},{opacity:0,transform:'scale(1.6)'}],{duration:690,easing:ease});dots.forEach((d,i)=>d.animate([{opacity:.9,transform:'rotate('+i*15+'deg) translateX(3px) scale(1)'},{opacity:0,transform:'rotate('+i*15+'deg) translateX('+(24+i%6*5)+'px) scale(.2)'}],{duration:570+i%3*70,easing:ease}));animation.onfinish=()=>{el.removeAttribute('data-fire')}}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'){inside=false;hide();return}inside=true;if(e.target!==target)setMode(e.target);update(e.clientX,e.clientY)},{passive:true});
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){inside=true;setMode(e.target);update(e.clientX,e.clientY)}},{passive:true});
document.addEventListener('pointerout',e=>{if(!e.relatedTarget){inside=false;hide()}},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&visible&&enabled()){pressed=true;cursor.dataset.pressed='';if(e.button===0)impact(e.clientX,e.clientY)}},{passive:true});
function release(){pressed=false;cursor.removeAttribute('data-pressed')}
g.addEventListener('pointerup',release,{passive:true});g.addEventListener('pointercancel',release,{passive:true});g.addEventListener('blur',()=>{inside=false;hide()});document.addEventListener('visibilitychange',hide);document.addEventListener('fullscreenchange',hide);reduce.addEventListener('change',hide);fine.addEventListener('change',hide);
let modeFrame=0;function refreshMode(){if(!visible||modeFrame)return;modeFrame=requestAnimationFrame(()=>{modeFrame=0;if(!enabled())hide();else if(inside&&lastX>=0){setMode(document.elementFromPoint(lastX,lastY));update(lastX,lastY)}})}
g.addEventListener('scroll',()=>{positionPigment();refreshMode()},{passive:true});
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
