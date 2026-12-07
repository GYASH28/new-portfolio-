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
let visible=false,inside=false,pressed=false,kind='',target=null,marked=null,edgeKey='',x=-1,y=-1,lastInput=0,raf=0,frameTime=0,speed=0,angle=0,goalAngle=0,annotationKey='',annotationLayout='',markPose='';
let surfaceCandidate=null,selectedSurface=null,surface=null,host=null,tear=null,tearPaths=null,decor=null,decorOriginal='',decorX=0,decorY=0,localRect=null,localDirty=true;
const points=[],MAX=18,LIFE=380,REACH=112;
let pendingDeposit=null,lastTearPaint=-Infinity,lastDecorPose='';
const surfaces='.fn-ideas-hero,.ab-theatre,.sheet,.end-cover,.atlas-opening-stage,.atlas-frame,.fn-story-stage';
function enabled(){return fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!root.hasAttribute('data-app-pending')&&!root.hasAttribute('data-intro-pending')&&!document.hidden&&!document.fullscreenElement&&!document.querySelector('dialog[open],.fn-intro')}
function clearField(){pendingDeposit=null;lastTearPaint=-Infinity;lastDecorPose='';if(tear)tear.remove();if(decor){decor.style.translate=decorOriginal;decor.removeAttribute('data-editor-displaced')}surface=host=tear=tearPaths=decor=localRect=null;decorOriginal='';decorX=decorY=0;points.length=0;localDirty=true}
function chooseSurface(s){while(s){const cs=getComputedStyle(s);if(cs.display!=='contents'&&cs.position!=='static'&&(s.matches('.fn-ideas-hero,.ab-theatre,.end-cover')||cs.isolation==='isolate'||cs.zIndex!=='auto'||cs.transform!=='none'||cs.position==='sticky'))return s;s=s.parentElement?.closest(surfaces)}return null}
function attachField(s){clearField();if(!s)return;surface=s;host=s.matches('.fn-ideas-hero')?s.querySelector('.ideas-atmosphere')||s:s;
 tear=document.createElementNS(NS,'svg');tear.setAttribute('class','fn-paper-tear');tear.setAttribute('aria-hidden','true');tear.setAttribute('viewBox','-136 -136 272 272');
 tear.dataset.plane=host!==surface?'hero':'sheet';tear.dataset.paper=String(s.matches('.ab-theatre,.paper,.ab-manual,.ab-thinking,.ab-type-lab'));
 tear.innerHTML='<defs><pattern id="fn-tear-grain" width="74" height="74" patternUnits="userSpaceOnUse"><image href="/assets/img/grain.webp" width="74" height="74" opacity=".38"/></pattern></defs><path class="fn-tear-shadow"/><path class="fn-tear-under"/><path class="fn-tear-grain"/><path class="fn-tear-lip-a"/><path class="fn-tear-lip-b"/><path class="fn-tear-fibre-a"/><path class="fn-tear-fibre-b"/>';
 tearPaths=[...tear.querySelectorAll(':scope > path')];host.append(tear);
 decor=s.querySelector('.ideas-grid,.ab-grid,.end-grain');if(decor){decorOriginal=decor.style.translate;decor.dataset.editorDisplaced='';if(decorOriginal&&decorOriginal!=='none'){decor.removeAttribute('data-editor-displaced');decor=null}}
 localDirty=true;
}
function readDeposit(){
 if(!pendingDeposit)return null;
 const candidate=target?.closest?.(surfaces)||null;
 if(surfaceCandidate!==candidate||selectedSurface&&!selectedSurface.isConnected){
  surfaceCandidate=candidate;
  selectedSurface=chooseSurface(candidate);
 }
 const next=selectedSurface;
 if(!next)return {next};
 const nextHost=next===surface?host:next.matches('.fn-ideas-hero')?next.querySelector('.ideas-atmosphere')||next:next;
 if(!nextHost?.isConnected)return {next:null};
 let box=localRect;
 if(localDirty||!box||next!==surface){
  const r=nextHost.getBoundingClientRect();
  box={left:r.left,top:r.top,sx:nextHost.offsetWidth/Math.max(1,r.width),sy:nextHost.offsetHeight/Math.max(1,r.height)};
 }
 return {next,box};
}
function deposit(now,oldX,oldY,{next,box}){
 if(next!==surface)attachField(next);
 if(!box)return;
 localRect=box;
 localDirty=false;
 const point={x:(x-box.left)*box.sx,y:(y-box.top)*box.sy,t:now};
 if(!points.length&&Math.hypot(x-oldX,y-oldY)<REACH*1.5){
  points.push({x:(oldX-box.left)*box.sx,y:(oldY-box.top)*box.sy,t:now-8});
 }
 points.push(point);
 if(points.length>MAX)points.shift();
}
const xy=p=>p.x.toFixed(1)+' '+p.y.toFixed(1);
function line(pts){return 'M'+pts.map(xy).join('L')}
function closed(a,b){return line(a)+'L'+b.slice().reverse().map(xy).join('L')+'Z'}
function paintField(now,dt,geometry){if(pendingDeposit&&geometry){const p=pendingDeposit;pendingDeposit=null;deposit(p.now,p.ox,p.oy,geometry)}if(!host?.isConnected){if(host)clearField();return false}while(points.length&&now-points[0].t>LIFE)points.shift();const end=points[points.length-1];let live=false;if(end&&points.length>1){const age=now-end.t,fade=clamp(1-age/LIFE,0,1),lengthCap=REACH;let len=0;const center=[{x:0,y:0}];let px=end.x,py=end.y;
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
function drawAnnotation(r){if(!marked?.isConnected||!visible){annotation.removeAttribute('data-active');annotationKey='';return}r??=marked.getBoundingClientRect();if(r.width<4||r.height<4||r.width>460||r.height>240||r.bottom<0||r.top>innerHeight){annotation.removeAttribute('data-active');annotationKey='';return}const pad=kind==='line'?5:8,w=r.width+pad*2,h=kind==='line'?11:r.height+pad*2,left=r.left-pad,top=kind==='line'?r.bottom-4:r.top-pad;
 const pose='translate3d('+left.toFixed(1)+'px,'+top.toFixed(1)+'px,0)';
 const layout=[w,h,pose,kind].join('|');
 if(layout!==annotationLayout){
  annotationLayout=layout;
  annotation.style.width=w+'px';annotation.style.height=h+'px';
  annotation.style.transform=pose;annotation.dataset.kind=kind;
 }
 const key=kind+':'+Math.round(w)+':'+Math.round(h);if(key!==annotationKey){annotationKey=key;const paths=annotation.querySelectorAll('path');if(kind==='line'){paths[0].setAttribute('d','M1 43Q22 18 49 48T99 35');paths[1].setAttribute('d','M16 70Q48 57 81 62')}else if(kind==='inspect'||kind==='drag'){paths[0].setAttribute('d','M25 8Q4 11 4 35M4 65Q3 91 25 93M75 7Q96 5 96 31M96 65Q98 91 75 93');paths[1].setAttribute('d','M12 15L18 6M87 93L93 85')}else{paths[0].setAttribute('d','M15 13C40-4 88 3 96 36S80 96 46 97 2 78 3 46 9 22 15 13');paths[1].setAttribute('d','M70 94Q91 89 97 68')}}
 if(!annotation.hasAttribute('data-active')){annotation.dataset.active='';annotation.querySelectorAll('path').forEach((p,i)=>{p.getAnimations().forEach(a=>a.cancel());p.animate([{strokeDashoffset:100,opacity:0},{strokeDashoffset:0,opacity:i?.52:.95}],{duration:330+i*80,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'})})}}
function setMode(el,choice=mode(el),rect){target=el;const [k,label,m]=choice;if(k===kind&&m===marked&&word.textContent===label)return false;kind=k;marked=m;cursor.dataset.mode=k;word.textContent=label;cursor.toggleAttribute('data-label',!!label);annotation.removeAttribute('data-active');annotationKey='';if(k==='native'){hide();return true}if(label&&visible){word.getAnimations().forEach(a=>a.cancel());word.animate([{transform:'translateY(110%)',opacity:0},{transform:'none',opacity:1}],{duration:230,easing:'cubic-bezier(.16,1,.3,1)'})}drawAnnotation(rect);return true}
function schedule(){
 if(raf||!visible)return;
 raf=FieldFrame.read(()=>{
  // Resolve the tear's host and geometry before either scene or cursor styles are written.
  const geometry=readDeposit();
  raf=FieldFrame.update(now=>paint(now,geometry));
 });
}
function paint(now,geometry){raf=0;if(!visible)return;const dt=clamp((now-(frameTime||now-16))/1000,.001,.032);frameTime=now;speed*=Math.exp(-dt*10);const d=Math.atan2(Math.sin(goalAngle-angle),Math.cos(goalAngle-angle));angle+=d*(1-Math.exp(-dt*17));const pose='rotate('+angle.toFixed(3)+'rad) scale('+(1+Math.min(.24,speed*.08)).toFixed(3)+')';if(pose!==markPose){markPose=pose;nib.style.transform=pose}const active=paintField(now,dt,geometry);if(pendingDeposit||active||speed>.02||Math.abs(d)>.015)schedule();else{frameTime=0;nib.style.transform='';markPose=''}}
function hide(){if(!visible&&!pressed)return;visible=pressed=false;if(raf)FieldFrame.cancel(raf);raf=0;frameTime=0;speed=0;surfaceCandidate=selectedSurface=null;clearField();cursor.removeAttribute('data-visible');cursor.removeAttribute('data-pressed');annotation.removeAttribute('data-active');annotationKey='';stamp.getAnimations().forEach(a=>a.cancel());stamp.removeAttribute('data-fire');root.classList.remove('fn-cursor-active')}
function update(nx,ny){if(!inside||!enabled()||kind==='native')return hide();const now=performance.now();if(!visible){visible=true;cursor.dataset.visible='';root.classList.add('fn-cursor-active');x=nx;y=ny;lastInput=now;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';drawAnnotation()}if(nx!==x||ny!==y){const ox=x,oy=y,dx=nx-x,dy=ny-y,dist=Math.hypot(dx,dy);speed=speed*.3+Math.min(2.8,dist/Math.max(5,Math.min(32,now-lastInput)))*.7;goalAngle=Math.atan2(dy,dx);x=nx;y=ny;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)';lastInput=now;if(!pendingDeposit)pendingDeposit={now,ox,oy};else pendingDeposit.now=now;schedule()}const edge=(x>innerWidth-130?'left':'right')+'-'+(y>innerHeight-42?'above':'below');if(edge!==edgeKey){edgeKey=edge;cursor.dataset.edge=edge}}
function clickStamp(cx,cy){stamp.getAnimations().forEach(a=>a.cancel());stamp.style.transform='translate3d('+cx+'px,'+cy+'px,0)';stamp.dataset.fire='';const anim=stamp.animate([{opacity:1,scale:.55},{opacity:.82,scale:1.05,offset:.3},{opacity:0,scale:1.35}],{duration:430,easing:'cubic-bezier(.16,1,.3,1)'});anim.onfinish=()=>stamp.removeAttribute('data-fire')}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'){inside=false;hide();return}inside=true;if(e.target!==target)setMode(e.target);update(e.clientX,e.clientY)},{passive:true});
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){inside=true;setMode(e.target);update(e.clientX,e.clientY)}},{passive:true});
document.addEventListener('pointerout',e=>{if(!e.relatedTarget){inside=false;hide()}},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&visible&&enabled()&&e.button===0){pressed=true;cursor.dataset.pressed='';clickStamp(e.clientX,e.clientY)}},{passive:true});
function release(){pressed=false;cursor.removeAttribute('data-pressed')}
g.addEventListener('pointerup',release,{passive:true});g.addEventListener('pointercancel',release,{passive:true});g.addEventListener('blur',()=>{inside=false;hide()});document.addEventListener('visibilitychange',hide);document.addEventListener('fullscreenchange',hide);reduce.addEventListener('change',hide);fine.addEventListener('change',hide);
let modeFrame=0,annotationFrame=0;
function refreshMode(){
 localDirty=true;
 if(!visible||!inside||x<0||modeFrame)return;
 modeFrame=FieldFrame.read(()=>{
  if(!enabled()){modeFrame=FieldFrame.update(()=>{modeFrame=0;hide()});return}
  const hit=document.elementFromPoint(x,y);
  const choice=mode(hit);
  const rect=choice[2]?.getBoundingClientRect();
  modeFrame=FieldFrame.update(()=>{
   modeFrame=0;
   if(!visible||!inside)return;
   if(!setMode(hit,choice,rect))drawAnnotation(rect);
  });
 });
}
function trackScroll(){
 localDirty=true;
 // Pointer boundary events resolve new targets. During travel, keep the
 // existing annotation aligned without hit-testing the entire painted page.
 const anchor=marked;
 if(!visible||!anchor?.isConnected||annotationFrame)return;
 annotationFrame=FieldFrame.read(()=>{
  const rect=anchor.getBoundingClientRect();
  annotationFrame=FieldFrame.update(()=>{
   annotationFrame=0;
   if(anchor===marked)drawAnnotation(rect);
  });
 });
}
g.addEventListener('scroll',trackScroll,{passive:true});
g.addEventListener('scrollend',refreshMode,{passive:true});
g.addEventListener('resize',refreshMode,{passive:true});
let route=root.getAttribute('data-route');
new MutationObserver(()=>{
 const next=root.getAttribute('data-route');
 if(next!==route){
  route=next;
  surfaceCandidate=selectedSurface=null;
  clearField();marked=null;annotation.removeAttribute('data-active');
 }
 if(!enabled())hide();else refreshMode();
}).observe(root,{attributes:true,attributeFilter:['class','data-route','data-app-pending','data-intro-pending']});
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
 full.addEventListener('click',async event=>{
  const audio=g.FieldAudio, version=audio?.actionVersion(), entering=document.fullscreenElement!==viewer;
  audio?.warm('error');
  try{
   if(entering)await viewer.requestFullscreen();else await document.exitFullscreen();
   if(event.isTrusted)audio?.afterAction(entering?'toggleOn':'toggleOff',version,full);
  }catch{full.querySelector('span').textContent='Fullscreen unavailable';if(event.isTrusted)audio?.afterAction('error',version,full)}
 });
 document.addEventListener('fullscreenchange',refresh);viewer.addEventListener('close',()=>{if(document.fullscreenElement===viewer)document.exitFullscreen().catch(()=>{})});
}
g.FieldCursor=Object.freeze({update,hide});
})(globalThis);
