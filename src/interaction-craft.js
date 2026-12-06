/* Adapted interaction motifs from supplied Animorio portfolio archive.
   Direct pointer hotspot; bounded CSS/WAAPI effects, no perpetual RAF.
   No wheel interception, canvas trail, layout polling or new animation loop. */
(function(g){
'use strict';
const root=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const cursor=document.createElement('div');cursor.className='fn-field-cursor';cursor.setAttribute('aria-hidden','true');
cursor.innerHTML='<span class="fn-cursor-burst" aria-hidden="true"><i></i><i></i><i></i></span><span class="fn-dart-motion"><svg class="fn-arrow-pointer" viewBox="0 0 48 54" focusable="false"><path class="fn-dart-offset" d="M2 2 44 23 26 28 20 48 13 33 7 29Z"/><path class="fn-dart-keyline" d="M2 2 42 21 24 26 18 46 11 31 5 27Z"/><path class="fn-dart-main" d="M2 2 42 21 24 26 15 20Z"/><path class="fn-dart-wing" d="M2 2 15 20 18 46 11 31 5 27Z"/><path class="fn-dart-fold" d="M15 20 24 26 18 46Z"/><path class="fn-dart-seam" d="M2 2 15 20 24 26M15 20 18 46"/><path class="fn-dart-glint" d="M8 6.5 33 19"/><path class="fn-dart-mark" d="m8 18 4 2m-3 2 4 2"/></svg></span><span class="fn-arrow-label"><span class="fn-label-notch"></span><span class="fn-label-window"><span class="fn-arrow-label-text"></span></span><span class="fn-arrow-icon" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M4 16 16 4M6 4h10v10"/></svg><svg viewBox="0 0 20 20"><path d="M4 16 16 4M6 4h10v10"/></svg></span></span>';
document.body.append(cursor);
const tag=cursor.querySelector('.fn-arrow-label-text'),icons=[...cursor.querySelectorAll('.fn-arrow-icon svg')],dart=cursor.querySelector('.fn-dart-motion'),burst=[...cursor.querySelectorAll('.fn-cursor-burst i')];
let bend=0,bendGoal=0,leanFrame=0,leanTime=0,lastInput=-Infinity,prevX=0,prevY=0,leanLast='';
function settleDart(now){leanFrame=0;if(!visible)return;const dt=Math.min(32,Math.max(1,now-(leanTime||now-16)));leanTime=now;if(now-lastInput>32)bendGoal=0;bend+=(bendGoal-bend)*(1-Math.exp(-dt/46));if(Math.abs(bend)<.09&&bendGoal===0)bend=0;const value=bend.toFixed(2);if(value!==leanLast){leanLast=value;dart.style.rotate=value+'deg'}if(bendGoal!==0||bend!==0)leanFrame=requestAnimationFrame(settleDart);else leanTime=0}
function flexDart(x,y){const now=performance.now();if(lastInput>-Infinity&&now-lastInput<110){const dx=x-prevX,dy=y-prevY;bendGoal=Math.max(-13,Math.min(13,(dx+dy*.35)*.65));if(!leanFrame)leanFrame=requestAnimationFrame(settleDart)}prevX=x;prevY=y;lastInput=now}
function stopDart(){if(leanFrame)cancelAnimationFrame(leanFrame);leanFrame=0;bend=bendGoal=leanTime=0;lastInput=-Infinity;dart.style.rotate='0deg';leanLast='0.00'}let visible=false,lastX=-1,lastY=-1,kind='',target=null,inside=false,edgeKey='',pressed=false;
const enabled=()=>fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!root.hasAttribute('data-app-pending')&&!root.hasAttribute('data-intro-pending')&&!document.hidden&&!document.querySelector('dialog[open],.fn-intro');
function hide(){if(visible){visible=false;stopDart();cursor.removeAttribute('data-visible');root.classList.remove('fn-cursor-active')}if(pressed){pressed=false;cursor.removeAttribute('data-pressed')}}
function mode(el){
 if(!el?.closest)return ['idle',''];
 if(el.closest('input,textarea,select,[contenteditable=true]'))return ['native',''];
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
function setMode(el){target=el;const [k,word]=mode(el);if(k===kind&&tag.textContent===word)return;kind=k;cursor.dataset.mode=k;tag.textContent=word;cursor.toggleAttribute('data-label',!!word);if(k==='native'){hide();return}if(word&&visible){tag.getAnimations().forEach(a=>a.cancel());tag.animate([{transform:'translateY(115%)',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:320,easing:'cubic-bezier(.16,1,.3,1)'})}}
function update(x,y){
 if(!inside||!enabled()||kind==='native')return hide();
 if(!visible){visible=true;cursor.dataset.visible='';root.classList.add('fn-cursor-active')}
 if(x!==lastX||y!==lastY){lastX=x;lastY=y;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'}
 const edge=(x>innerWidth-146?'left':'right')+'-'+(y>innerHeight-55?'above':'below');
 if(edge!==edgeKey){edgeKey=edge;cursor.dataset.edge=edge}
}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'){inside=false;hide();return}inside=true;if(e.target!==target)setMode(e.target);update(e.clientX,e.clientY);if(visible)flexDart(e.clientX,e.clientY)},{passive:true});
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'){inside=true;setMode(e.target);update(e.clientX,e.clientY)}},{passive:true});
document.addEventListener('pointerout',e=>{if(!e.relatedTarget){inside=false;hide()}},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&visible&&enabled()){pressed=true;cursor.dataset.pressed='';burst.forEach((piece,i)=>{piece.getAnimations().forEach(a=>a.cancel());piece.animate([{opacity:.9,transform:'rotate('+[0,120,240][i]+'deg) translateX(3px) scaleX(.7)'},{opacity:0,transform:'rotate('+[0,120,240][i]+'deg) translateX(23px) scaleX(.25)'}],{duration:340,delay:i*16,easing:'cubic-bezier(.15,.85,.3,1)'})});if(cursor.hasAttribute('data-label')){icons.forEach((icon,i)=>{icon.getAnimations().forEach(a=>a.cancel());icon.animate(i===0?[{transform:'translate(0,0)',opacity:1},{transform:'translate(13px,-13px)',opacity:0}]:[{transform:'translate(-13px,13px)',opacity:0},{transform:'translate(0,0)',opacity:1}],{duration:i===0?170:420,delay:i===0?0:110,easing:i===0?'cubic-bezier(.55,.08,.8,.3)':'cubic-bezier(.16,1.35,.3,1)',fill:'none'})})}}},{passive:true});
function release(){pressed=false;cursor.removeAttribute('data-pressed')}
g.addEventListener('pointerup',release,{passive:true});g.addEventListener('pointercancel',release,{passive:true});
g.addEventListener('blur',()=>{inside=false;hide()});document.addEventListener('visibilitychange',hide);reduce.addEventListener('change',hide);fine.addEventListener('change',hide);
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
