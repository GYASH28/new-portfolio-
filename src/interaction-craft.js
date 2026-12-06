/* Adapted interaction motifs from supplied Animorio portfolio archive.
   Direct pointer hotspot; bounded SVG wake and CSS/WAAPI effects.
   No wheel interception, full-viewport canvas or perpetual animation loop. */
(function(g){
'use strict';
const root=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
// Ink-orb: an exact hotspot, a short time-sampled calligraphic wake and
// bounded, position-anchored click effects. No full-screen drawing surface.
const cursor=document.createElement('div');cursor.className='fn-field-cursor fn-ink-cursor';cursor.setAttribute('aria-hidden','true');
cursor.innerHTML='<canvas class="fn-ink-particles" width="360" height="360"></canvas><svg class="fn-ink-wake" viewBox="-168 -168 336 336" focusable="false"><path class="fn-ink-wash"/><path class="fn-ink-ribbon"/><path class="fn-ink-cream"/><path class="fn-ink-gold"/><path class="fn-ink-rust"/><path class="fn-ink-fine"/><path class="fn-ink-silk"/><path class="fn-ink-echo"/><g class="fn-ink-flecks">'+Array.from({length:6},()=>'<circle r="1"/>').join('')+'</g></svg><svg class="fn-ink-rest" viewBox="-36 -36 72 72"><path d="M-2 2Q-11 8 -20 4T-33 13"/><path d="M-2 2Q-15 2 -22 10T-35 17"/><path d="M-2 2Q-12 11 -23 15T-31 22"/></svg><span class="fn-ink-halo"><i></i><i></i><i></i></span><span class="fn-ink-satellites"><i style="--orbit:0deg;--delay:0s;--radius:15px"></i><i style="--orbit:45deg;--delay:-0.23s;--radius:19px"></i><i style="--orbit:90deg;--delay:-0.46s;--radius:23px"></i><i style="--orbit:135deg;--delay:-0.6900000000000001s;--radius:15px"></i><i style="--orbit:180deg;--delay:-0.92s;--radius:19px"></i><i style="--orbit:225deg;--delay:-1.1500000000000001s;--radius:23px"></i><i style="--orbit:270deg;--delay:-1.3800000000000001s;--radius:15px"></i><i style="--orbit:315deg;--delay:-1.61s;--radius:19px"></i></span><span class="fn-ink-focus"><i></i><i></i><i></i><i></i></span><span class="fn-ink-body"><span class="fn-ink-seed"></span><span class="fn-ink-glint"></span></span><span class="fn-ink-label"><span class="fn-ink-label-window"><span class="fn-ink-label-text"></span></span><i></i></span>';
document.body.append(cursor);
const rest=cursor.querySelector('.fn-ink-rest'),tag=cursor.querySelector('.fn-ink-label-text'),wakeSVG=cursor.querySelector('.fn-ink-wake'),body=cursor.querySelector('.fn-ink-body'),paths=[...wakeSVG.querySelectorAll('path')],flecks=[...wakeSVG.querySelectorAll('circle')];
const impacts=Array.from({length:2},()=>{const el=document.createElement('div');el.className='fn-ink-impact';el.setAttribute('aria-hidden','true');el.innerHTML='<svg viewBox="-48 -48 96 96"><path d="M-31 7A32 32 0 0 1 24-22M31-7A32 32 0 0 1-24 22"/><path d="M-23-4A24 24 0 0 1 9-22M23 4A24 24 0 0 1-9 22"/></svg><span class="fn-ink-impact-ring"></span>'+Array.from({length:24},(_,i)=>'<i style="--a:'+i*15+'deg;--n:'+i+'"></i>').join('');document.body.append(el);return el});
let visible=false,inside=false,pressed=false,kind='',target=null,edgeKey='',lastX=-1,lastY=-1,lastInput=-Infinity,raf=0,frameTime=0,speed=0,heading=0,goalHeading=0,impactIndex=0;
const history=[],N=20,life=420,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const pathCache=new Array(paths.length).fill('');let bodyCache='',wakeCache='';
// A fixed, local particle field. Particles live in world coordinates, so
// they drift off the brush rather than sticking to the cursor silhouette.
// Bounded pool, pre-rendered glints, no per-particle DOM updates.
const field=cursor.querySelector('.fn-ink-particles'),ctx=field.getContext('2d',{alpha:true});
const SIZE=360,HALF=180,MAX_PARTICLES=96,DPR=Math.min(1.75,g.devicePixelRatio||1);
field.width=Math.round(SIZE*DPR);field.height=Math.round(SIZE*DPR);
const particles=Array.from({length:MAX_PARTICLES},()=>({born:-Infinity,x:0,y:0,vx:0,vy:0,life:0,r:1,c:0,phase:0}));
const colors=['#f8d68a','#fef0c8','#d6a341','#1b3a30','#b65236'];
let particleIndex=0,particleActive=false,lastParticlePaint=0,emissionCarry=0,particleSerial=0;
const sprites=colors.map((color,i)=>{const c=document.createElement('canvas');c.width=c.height=24;const p=c.getContext('2d');if(!p)return c;const glow=p.createRadialGradient(12,12,0,12,12,12);glow.addColorStop(0,color);glow.addColorStop(.22,color);glow.addColorStop(.5,i<3?'#edbd5840':'#d1b67b20');glow.addColorStop(1,'#00000000');p.fillStyle=glow;p.fillRect(0,0,24,24);p.beginPath();p.arc(12,12,2.6,0,Math.PI*2);p.fillStyle=color;p.fill();p.strokeStyle=i===3?'#f3ddb1':'#182c25';p.lineWidth=.65;p.stroke();return c});
function emitParticles(x0,y0,x1,y1,now){
 const dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy);if(d<.6||!ctx)return;
 const nx=-dy/d,ny=dx/d,ux=dx/d,uy=dy/d;
 emissionCarry+=d;const count=Math.min(18,Math.floor(emissionCarry/2.7));if(count<1)return;emissionCarry%=2.7;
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
function setPath(i,d){if(pathCache[i]!==d){pathCache[i]=d;paths[i].setAttribute('d',d)}}
function resetTrail(){clearParticles();if(raf)cancelAnimationFrame(raf);raf=0;frameTime=0;history.length=0;speed=0;lastInput=-Infinity;heading=goalHeading=0;for(let i=0;i<paths.length;i++)setPath(i,'');wakeSVG.style.opacity='0';wakeCache='0';body.style.transform='';bodyCache='';cursor.removeAttribute('data-moving');flecks.forEach(el=>el.setAttribute('opacity','0'))}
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
// Convert actual pointer history into a smooth bounded curve, preserving
// direction changes instead of rotating a decorative stock tail.
function centerline(now){
 const pts=[{x:0,y:0}];let total=0,px=lastX,py=lastY;
 for(let i=history.length-1;i>=0;i--){const h=history[i];if(now-h.t>life)break;const dx=h.x-px,dy=h.y-py,d=Math.hypot(dx,dy);if(d<1.4)continue;const remaining=146-total;if(remaining<=0)break;const f=Math.min(1,remaining/d);px+=dx*f;py+=dy*f;total+=d*f;pts.push({x:px-lastX,y:py-lastY});if(f<1||pts.length>=N)break}
 if(pts.length<2)return [];
 // Equal-distance resampling makes strand thickness independent of mouse polling rate.
 const result=[],count=17;let segment=1,passed=0;let len=Math.hypot(pts[1].x,pts[1].y);
 for(let i=0;i<count;i++){const distance=total*i/(count-1);while(segment<pts.length-1&&passed+len<distance){passed+=len;segment++;len=Math.hypot(pts[segment].x-pts[segment-1].x,pts[segment].y-pts[segment-1].y)}const q=clamp((distance-passed)/Math.max(.01,len),0,1),a=pts[segment-1],b=pts[segment];result.push({x:mix(a.x,b.x,q),y:mix(a.y,b.y,q)})}
 return result;
}
const f=n=>n.toFixed(1),xy=p=>f(p.x)+' '+f(p.y);
function curve(points){if(points.length<2)return '';let d='M'+xy(points[0]);for(let i=1;i<points.length-1;i++){const p=points[i],q=points[i+1];d+='Q'+xy(p)+' '+xy({x:(p.x+q.x)/2,y:(p.y+q.y)/2})}return d+'L'+xy(points[points.length-1])}
function strand(base,width,offset,phase){return base.map((p,i)=>{const t=i/(base.length-1),a=base[Math.max(0,i-1)],b=base[Math.min(base.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,m=Math.max(.001,Math.hypot(dx,dy)),w=Math.sin(Math.PI*t)*Math.sin(t*5+phase)*width+offset*Math.sin(Math.PI*t);return{x:p.x-dy/m*w,y:p.y+dx/m*w}})}
function ribbon(base,width,phase){const line=strand(base,width*.75,0,phase),left=[],right=[];line.forEach((p,i)=>{const t=i/(line.length-1),a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,m=Math.max(.001,Math.hypot(dx,dy)),w=width*Math.pow(1-t,1.4)*(.55+.45*Math.sin(t*Math.PI));left.push({x:p.x-dy/m*w,y:p.y+dx/m*w});right.push({x:p.x+dy/m*w,y:p.y-dx/m*w})});return curve(left)+'L'+xy(right[right.length-1])+curve(right.reverse()).replace(/^M[^QL]+/,'')+'Z'}
function paint(now){
 raf=0;if(!visible)return;const dt=clamp(now-(frameTime||now-16),1,32);frameTime=now;
 const age=now-lastInput;speed=mix(speed,0,1-Math.exp(-dt/95));const delta=Math.atan2(Math.sin(goalHeading-heading),Math.cos(goalHeading-heading));heading+=delta*(1-Math.exp(-dt/52));
 const stretch=Math.min(.95,speed*.43),pose='rotate('+f(heading*180/Math.PI)+'deg) scale('+ (1+stretch).toFixed(3)+','+(1-stretch*.35).toFixed(3)+')';
 if(pose!==bodyCache){bodyCache=pose;body.style.transform=pose;rest.style.rotate=f(heading*180/Math.PI)+'deg'}
 const alpha=clamp(1-Math.max(0,age-35)/(life-35),0,1),base=alpha>0?centerline(now):[];
 if(base.length){const amp=3.2+Math.min(6.2,speed*2.7),phase=now*.008;
 setPath(0,ribbon(base,amp*2.0,.5+phase));setPath(1,ribbon(base,amp*1.2,.15+phase));setPath(2,curve(strand(base,amp*1.55,-2.2,1.4+phase)));setPath(3,curve(strand(base,amp*1.85,3.1,2.1+phase)));setPath(4,curve(strand(base,amp*1.1,-5,3.1+phase)));setPath(5,curve(strand(base,amp*2.1,5.3,.4+phase*.7)));setPath(6,curve(strand(base,amp*1.55,-6.8,2.4+phase*.8)));setPath(7,ribbon(strand(base,amp*.9,-4,.7+phase),amp*.45,phase));
 flecks.forEach((el,i)=>{const p=base[2+i],j=Math.sin(i*2.4+phase)*(4+i*.9);el.setAttribute('cx',f(p.x+j));el.setAttribute('cy',f(p.y-j*.6));el.setAttribute('r',i%3===0?'1.55':'.9');el.setAttribute('opacity',(.85*(1-i/8)).toFixed(2))})}
 const particlesAlive=paintParticles(now);
 const op=base.length?alpha.toFixed(3):'0';if(op!==wakeCache){wakeCache=op;wakeSVG.style.opacity=op}
 const moving=alpha>.06&&base.length>0;if(cursor.hasAttribute('data-moving')!==moving)cursor.toggleAttribute('data-moving',moving);
 while(history.length&&now-history[0].t>life)history.shift();
 if(alpha>0||particlesAlive||speed>.012||Math.abs(delta)>.02)schedule();else{frameTime=0;speed=0;body.style.transform='rotate('+f(heading*180/Math.PI)+'deg)';bodyCache=body.style.transform}
}
function update(x,y){
 if(!inside||!enabled()||kind==='native')return hide();
 const now=performance.now();
 if(!visible){visible=true;cursor.dataset.visible='';root.classList.add('fn-cursor-active');lastX=x;lastY=y;lastInput=now;history.length=0;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'}
 if(x!==lastX||y!==lastY){const dx=x-lastX,dy=y-lastY,d=Math.hypot(dx,dy);const gap=now-lastInput;if(gap>life)history.length=0;if(d>0){history.push({x:lastX,y:lastY,t:gap>life?now-16:lastInput});if(history.length>64)history.shift();speed=mix(speed,Math.min(2.4,d/Math.max(5,Math.min(gap,32))),.65);goalHeading=Math.atan2(dy,dx);emitParticles(lastX,lastY,x,y,now)}lastInput=now;lastX=x;lastY=y;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';schedule()}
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
g.addEventListener('scroll',refreshMode,{passive:true});
new MutationObserver(()=>{if(!enabled())hide();else if(inside&&lastX>=0){setMode(document.elementFromPoint(lastX,lastY));update(lastX,lastY)}}).observe(root,{attributes:true,attributeFilter:['class','data-route','data-app-pending','data-intro-pending']});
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
