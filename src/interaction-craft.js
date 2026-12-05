/* Adapted interaction motifs from supplied Animorio portfolio archive.
   One existing app scheduler for cursor position; CSS handles bounded hover effects.
   No wheel interception, canvas trail, layout polling or new animation loop. */
(function(g){
'use strict';
const root=document.documentElement,fine=matchMedia('(hover:hover) and (pointer:fine)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const cursor=document.createElement('div');cursor.className='fn-field-cursor';cursor.setAttribute('aria-hidden','true');cursor.innerHTML='<div class="fn-cursor-ring"><i></i><i></i><i></i><i></i><b class="fn-cursor-core"></b><span class="fn-cursor-action"></span></div><span class="fn-cursor-tag"></span>';document.body.append(cursor);
const tag=cursor.querySelector('.fn-cursor-tag'),action=cursor.querySelector('.fn-cursor-action');let visible=false,lastX=-1,lastY=-1,kind='',target=null,down=false,inside=false;
const enabled=()=>fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!document.hidden&&!document.querySelector('dialog[open],.fn-intro');
function hide(){if(!visible)return;visible=false;cursor.removeAttribute('data-visible');root.classList.remove('fn-cursor-active')}
function mode(el){
 if(el?.closest('input,textarea,select,[contenteditable=true]'))return ['text','',''];
 if(el?.closest('.portrait-frame'))return ['inspect','INSPECT','+'];
 if(el?.closest('[data-exhibit-next],[data-lightbox-step]'))return ['next','NEXT','→'];
 if(el?.closest('[data-image],[data-lightbox],.gallery img,.dossier-photo img'))return ['inspect','VIEW','+'];
 if(el?.closest('.exhibit-object,.case-file a,.atlas-enter,.sp-case-link'))return ['open','EXPLORE','↗'];
 if(el?.closest('a[target=_blank]'))return ['open','VISIT','↗'];
 if(el?.closest('[data-copy]'))return ['action','COPY','⧉'];
 if(el?.closest('#search-open'))return ['action','FIND','/'];
 if(el?.closest('#motion'))return ['action','MOTION','Ⅱ'];
 if(el?.closest('button,a,[role=button],summary'))return ['action','OPEN','↗'];
 return ['idle','',''];
}
function setMode(el){target=el;const [k,label,symbol]=mode(el);if(k===kind)return;kind=k;cursor.dataset.mode=k;tag.textContent=label;action.textContent=symbol;if(k==='text')hide()}
function update(x,y){if(!inside||!enabled()||kind==='text')return hide();if(!visible){visible=true;cursor.dataset.visible='';root.classList.add('fn-cursor-active')}if(x!==lastX||y!==lastY){lastX=x;lastY=y;cursor.style.transform='translate3d('+x+'px,'+y+'px,0)'}}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;inside=true;if(e.target!==target)setMode(e.target);if(!enabled())hide()},{passive:true});
document.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')setMode(e.target)},{passive:true});
document.addEventListener('pointerout',e=>{if(!e.relatedTarget){inside=false;hide()}},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&enabled()){down=true;cursor.dataset.pressed=''}},{passive:true});
g.addEventListener('pointerup',()=>{down=false;cursor.removeAttribute('data-pressed')},{passive:true});
g.addEventListener('blur',()=>{inside=false;hide()});document.addEventListener('visibilitychange',hide);reduce.addEventListener('change',hide);fine.addEventListener('change',hide);
new MutationObserver(()=>{if(!enabled())hide()}).observe(root,{attributes:true,attributeFilter:['class','data-route']});
/* Animorio: layered button, reading line, mat card, ticker, weight-under-finger,
   visit-live-site, developing instant photo, cursor gallery and split proof.
   The motifs act on existing real links, never create false actions or metrics. */
const selectors=[['layered','main .atlas-enter,main .dossier-next a,main .exhibit-all'],['line','main .textlink,main .exhibit-link,main .fn-story-close a'],['mat','main .exhibit-object,main .archive-zone .case-file'],['lift','main .dossier-photo,main .gallery figure'],['launch','main a[target="_blank"]'],['press','main button,.dock button'],['step','.dock .dock-tab'],['folder','main .field-folder'],['proof','main .dossier-device,main .dossier-chapter .point'],['signal','main .part,main .exhibit-stops button']];
function decorate(){for(const [name,sel] of selectors)for(const el of document.querySelectorAll(sel)){if(el.closest('.hero,#contact,.end-cover,#fn-assistant'))continue;el.classList.add('fn-craft-'+name)}}
let decorateQueued=false;function queueDecorate(){if(decorateQueued)return;decorateQueued=true;queueMicrotask(()=>{decorateQueued=false;decorate()})}
const main=document.querySelector('main');if(main)new MutationObserver(queueDecorate).observe(main,{childList:true,subtree:true});decorate();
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
