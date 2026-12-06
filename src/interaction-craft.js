/* Adapted interaction motifs from supplied Animorio portfolio archive.
   Direct pointer hotspot; bounded SVG wake and CSS/WAAPI effects.
   No wheel interception, full-viewport canvas or perpetual animation loop. */
(function(g){
'use strict';
const root=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
// Ink-orb: an exact hotspot, a short time-sampled calligraphic wake and
// bounded, position-anchored click effects. No full-screen drawing surface.
const cursor=document.createElement('div');cursor.className='fn-field-cursor fn-ink-cursor';cursor.setAttribute('aria-hidden','true');
cursor.innerHTML='<svg class="fn-ink-wake" viewBox="-112 -112 224 224" focusable="false"><path class="fn-ink-wash"/><path class="fn-ink-ribbon"/><path class="fn-ink-cream"/><path class="fn-ink-gold"/><path class="fn-ink-rust"/><g class="fn-ink-flecks">'+Array.from({length:6},()=>'<circle r="1"/>').join('')+'</g></svg><span class="fn-ink-halo"><i></i><i></i></span><span class="fn-ink-focus"><i></i><i></i><i></i><i></i></span><span class="fn-ink-body"><span class="fn-ink-seed"></span><span class="fn-ink-glint"></span></span><span class="fn-ink-label"><span class="fn-ink-label-window"><span class="fn-ink-label-text"></span></span><i></i></span>';
document.body.append(cursor);
const tag=cursor.querySelector('.fn-ink-label-text'),wakeSVG=cursor.querySelector('.fn-ink-wake'),body=cursor.querySelector('.fn-ink-body'),paths=[...wakeSVG.querySelectorAll('path')],flecks=[...wakeSVG.querySelectorAll('circle')];
const impacts=Array.from({length:2},()=>{const el=document.createElement('div');el.className='fn-ink-impact';el.setAttribute('aria-hidden','true');el.innerHTML='<svg viewBox="-48 -48 96 96"><path d="M-31 7A32 32 0 0 1 24-22M31-7A32 32 0 0 1-24 22"/><path d="M-23-4A24 24 0 0 1 9-22M23 4A24 24 0 0 1-9 22"/></svg><span class="fn-ink-impact-ring"></span>'+Array.from({length:8},(_,i)=>'<i style="--a:'+i*45+'deg;--n:'+i+'"></i>').join('');document.body.append(el);return el});
let visible=false,inside=false,pressed=false,kind='',target=null,edgeKey='',lastX=-1,lastY=-1,lastInput=-Infinity,raf=0,frameTime=0,speed=0,heading=0,goalHeading=0,impactIndex=0;
const history=[],N=13,life=240,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k;
const pathCache=new Array(5).fill('');let bodyCache='',wakeCache='';
function setPath(i,d){if(pathCache[i]!==d){pathCache[i]=d;paths[i].setAttribute('d',d)}}
function resetTrail(){if(raf)cancelAnimationFrame(raf);raf=0;frameTime=0;history.length=0;speed=0;lastInput=-Infinity;heading=goalHeading=0;for(let i=0;i<paths.length;i++)setPath(i,'');wakeSVG.style.opacity='0';wakeCache='0';body.style.transform='';bodyCache='';cursor.removeAttribute('data-moving');flecks.forEach(el=>el.setAttribute('opacity','0'))}
const enabled=()=>fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!root.hasAttribute('data-app-pending')&&!root.hasAttribute('data-intro-pending')&&!document.hidden&&!document.fullscreenElement&&!document.querySelector('dialog[open],.fn-intro');
function clearImpacts(){for(const el of impacts){el.getAnimations({subtree:true}).forEach(a=>a.cancel());el.removeAttribute('data-fire')}}
function hide(){if(visible){visible=false;resetTrail();cursor.removeAttribute('data-visible');root.classList.remove('fn-cursor-active')}if(pressed){pressed=false;cursor.removeAttribute('data-pressed')}clearImpacts()}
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
 for(let i=history.length-1;i>=0;i--){const h=history[i];if(now-h.t>life)break;const dx=h.x-px,dy=h.y-py,d=Math.hypot(dx,dy);if(d<1.4)continue;const remaining=92-total;if(remaining<=0)break;const f=Math.min(1,remaining/d);px+=dx*f;py+=dy*f;total+=d*f;pts.push({x:px-lastX,y:py-lastY});if(f<1||pts.length>=N)break}
 if(pts.length<2)return [];
 // Equal-distance resampling makes strand thickness independent of mouse polling rate.
 const result=[],count=11;let segment=1,passed=0;let len=Math.hypot(pts[1].x,pts[1].y);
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
 const stretch=Math.min(.55,speed*.28),pose='rotate('+f(heading*180/Math.PI)+'deg) scale('+ (1+stretch).toFixed(3)+','+(1-stretch*.35).toFixed(3)+')';
 if(pose!==bodyCache){bodyCache=pose;body.style.transform=pose}
 const alpha=clamp(1-Math.max(0,age-35)/(life-35),0,1),base=alpha>0?centerline(now):[];
 if(base.length){const amp=2+Math.min(4,speed*1.8);setPath(0,ribbon(base,amp*1.8,.5));setPath(1,ribbon(base,amp,.15));setPath(2,curve(strand(base,amp*1.2,-1.7,1.4)));setPath(3,curve(strand(base,amp*1.6,2.2,2.1)));setPath(4,curve(strand(base,amp*.9,-3.2,3.1)));flecks.forEach((el,i)=>{const p=base[2+i],j=Math.sin(i*2.4+1)*(3+i*.65);el.setAttribute('cx',f(p.x+j));el.setAttribute('cy',f(p.y-j*.6));el.setAttribute('r',i%3===0?'1.1':'.65');el.setAttribute('opacity',(.65*(1-i/8)).toFixed(2))})}
 const op=base.length?alpha.toFixed(3):'0';if(op!==wakeCache){wakeCache=op;wakeSVG.style.opacity=op}
 cursor.toggleAttribute('data-moving',alpha>.06&&base.length>0);
 while(history.length&&now-history[0].t>life)history.shift();
 if(alpha>0||speed>.012||Math.abs(delta)>.02)schedule();else{frameTime=0;speed=0;body.style.transform='rotate('+f(heading*180/Math.PI)+'deg)';bodyCache=body.style.transform}
}
function update(x,y){
 if(!inside||!enabled()||kind==='native')return hide();
 const now=performance.now();
 if(!visible){visible=true;cursor.dataset.visible='';root.classList.add('fn-cursor-active');lastX=x;lastY=y;lastInput=now;history.length=0;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'}
 if(x!==lastX||y!==lastY){const dx=x-lastX,dy=y-lastY,d=Math.hypot(dx,dy);if(now-lastInput>life)history.length=0;else if(d>0){history.push({x:lastX,y:lastY,t:lastInput});if(history.length>32)history.shift();speed=mix(speed,Math.min(2.4,d/Math.max(5,now-lastInput)),.65);goalHeading=Math.atan2(dy,dx)}lastInput=now;lastX=x;lastY=y;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';schedule()}
 const edge=(x>innerWidth-146?'left':'right')+'-'+(y>innerHeight-54?'above':'below');if(edge!==edgeKey){edgeKey=edge;cursor.dataset.edge=edge}
}
function impact(x,y){const el=impacts[impactIndex++%impacts.length];el.getAnimations({subtree:true}).forEach(a=>a.cancel());el.style.transform='translate3d('+x+'px,'+y+'px,0)';el.setAttribute('data-fire','');const [arcs,ring,...dots]=el.children;const ease='cubic-bezier(.16,1,.3,1)';const animation=arcs.animate([{opacity:.95,transform:'rotate(-65deg) scale(.2)'},{opacity:.8,transform:'rotate(-12deg) scale(.72)',offset:.35},{opacity:0,transform:'rotate(38deg) scale(1.1)'}],{duration:610,easing:ease});ring.animate([{opacity:.9,transform:'scale(.2)'},{opacity:0,transform:'scale(1.6)'}],{duration:500,easing:ease});dots.forEach((d,i)=>d.animate([{opacity:.9,transform:'rotate('+i*45+'deg) translateX(3px) scale(1)'},{opacity:0,transform:'rotate('+i*45+'deg) translateX('+(17+i%3*5)+'px) scale(.3)'}],{duration:440+i%3*45,easing:ease}));animation.onfinish=()=>{el.removeAttribute('data-fire')}}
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
