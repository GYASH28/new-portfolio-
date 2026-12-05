/* Field Notes motion system.
 * Slit project photo, Cards that straighten up, Stretching word, Magnetic button,
 * Breathing name footer (https://animorio.com/en/license/).
 * Native scroll, no duplicate Lenis/GSAP scheduler; the approved hero is excluded.
 */
(function(g){
'use strict';
const clamp=(p,a=0,b=1)=>Math.max(a,Math.min(b,p));
const ease=p=>{p=clamp(p);return p*p*(3-2*p)};
const phase=(p,a,b)=>ease((p-a)/(b-a));
const f=n=>Number(n.toFixed(3));
g.FieldAnimorioModel=Object.freeze({phase});
if(!g.document)return;
let details=[],fieldSections=[],root=document.documentElement,main=null,lastY=-1,lastOff=null;
function off(){return root.classList.contains('paused')||matchMedia('(prefers-reduced-motion: reduce)').matches}
function clean(){for(const d of details){d.el.classList.remove('fn-animo-detail');d.el.removeAttribute('data-animo-detail');for(const p of ['--animo-p','--animo-side','--animo-delay'])d.el.style.removeProperty(p)}details=[];fieldSections=[];main=null;lastY=-1;lastOff=null;release()}
function mount(node,route){
 clean();main=node;if(!main)return;
 fieldSections=[...main.querySelectorAll('[data-chapter-film]')].map(el=>({el,stage:el.querySelector('.fn-film-stage'),frames:[...el.querySelectorAll('[data-film-frame]')].map(node=>({node,top:0,last:-1})),ticks:[...el.querySelectorAll('[data-film-tick]')],label:el.querySelector('.fn-film-current'),top:0,travel:1,last:-1,active:-1,pinned:false}));
 for(const item of fieldSections)item.el.setAttribute('data-film-ready','');
 const types=[['slit','.dossier-photo img,.case-hero img,.archive-zone .capture img,.world-case-related img,.experiment-list .capture img'],['straighten','.archive-zone .case-file,.world-collection .case-file,.experiment-list .case-file,.dossier-chapter .point'],['rule','.dossier-chapter h2,.archive-heading h2,.field-log h2,.world-collection-heading h2,.method h2,.section-intro h2,.contact h2'],['focus','.about-photo img,.dossier-visual img,.atlas-diorama img'],['tray','.tray .compartment,.method-track > span,.title-block > div,.sp-exit-links > *'],['trace','.method-track svg .trace-path,.end-trace path']];
 for(const [type,sel] of types)for(const [i,el] of [...main.querySelectorAll(sel)].slice(0,48).entries()){if(el.closest('.hero,[data-chapter-film]')||el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=type;el.style.setProperty('--animo-side',i%2?'1':'-1');el.style.setProperty('--animo-delay',String((i%4)*.045));details.push({el,top:0,h:1,last:-1})}
 measure(true);update(g.scrollY,g.innerHeight,off(),true);
}
function refreshDetails(){if(!main)return;details=details.filter(d=>d.el.isConnected);for(const [i,el] of [...main.querySelectorAll('.archive-zone .case-file,.archive-zone .capture img,.archive-ledger .index-row,.archive-proof img')].entries()){if(el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=el.matches('img')?'slit':el.matches('.index-row')?'ledger':'straighten';el.style.setProperty('--animo-side',i%2?'1':'-1');el.style.setProperty('--animo-delay',String((i%4)*.045));details.push({el,top:0,h:1,last:-1})}}
function measure(){
 refreshDetails();if(!main)return;
 const y=g.scrollY;for(const d of details){const r=d.el.getBoundingClientRect();d.top=r.top+y;d.h=r.height;d.last=-1}
 for(const item of fieldSections){measureFilm(item,y)}
 lastY=-1;
}
function update(y,h,disabled,force=false){
 if(!main||(!force&&lastY===y&&lastOff===disabled))return;lastY=y;lastOff=disabled;
 for(const item of fieldSections)updateFilm(item,y,h,disabled);
 for(const d of details){const p=disabled?1:phase((y+h-d.top)/Math.max(1,h*.68),.06+Number(d.el.style.getPropertyValue('--animo-delay')||0),.88);if(Math.abs(p-d.last)<.003)continue;d.last=p;d.el.style.setProperty('--animo-p',String(f(p)))}
}
 // Magnetic button, adapted from the supplied demos, on actual controls only.
const eligible='main .btn,main .textlink,main .atlas-enter,main .sp-case-link';
let active=null;
function release(){if(!active)return;active.style.removeProperty('--animo-mx');active.style.removeProperty('--animo-my');active.classList.remove('fn-animo-hover');active=null}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||off())return release();const el=e.target.closest(eligible);if(!el||el.closest('.hero'))return release();if(active!==el){release();active=el;el.classList.add('fn-animo-hover');const r=el.getBoundingClientRect();el.dataset.animoDir=e.clientX<r.left+r.width/2?'left':'right'}const r=el.getBoundingClientRect();el.style.setProperty('--animo-mx',f(clamp((e.clientX-r.left-r.width/2)*.12,-5,5))+'px');el.style.setProperty('--animo-my',f(clamp((e.clientY-r.top-r.height/2)*.18,-4,4))+'px')},{passive:true});
document.addEventListener('pointerout',e=>{if(active&&!active.contains(e.relatedTarget))release()});document.addEventListener('visibilitychange',release);
// Animorio "Project list with a hugging brace": one moving indicator for the real ledger.
let brace=null,braceHost=null;
function follow(row){if(!row||off())return;const host=row.closest('.archive-ledger');if(!host)return;
 if(braceHost!==host){brace?.remove();brace=document.createElement('i');brace.className='fn-animo-brace';brace.setAttribute('aria-hidden','true');host.append(brace);braceHost=host}
 const r=row.getBoundingClientRect(),h=host.getBoundingClientRect();brace.style.setProperty('--brace-y',(r.top-h.top+host.scrollTop)+'px');brace.style.setProperty('--brace-h',r.height+'px');brace.classList.add('is-visible');
}
document.addEventListener('pointerover',e=>{const row=e.target.closest('.archive-ledger .index-row');if(row)follow(row)});
document.addEventListener('focusin',e=>{const row=e.target.closest('.archive-ledger .index-row');if(row)follow(row)});
document.addEventListener('pointerout',e=>{if(braceHost&&!braceHost.contains(e.relatedTarget))brace?.classList.remove('is-visible')});
// Real clipboard action owns the confirmation; animate only after app confirms copy.
document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b||off())return;const obs=new MutationObserver(()=>{if(!/COPIED/i.test(b.textContent))return;obs.disconnect();const envelope=b.closest('.contact')?.querySelector('.envelope');envelope?.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 -12px',rotate:'-3deg',offset:.32},{translate:'0 0',rotate:'0deg'}],{duration:650,easing:'cubic-bezier(.2,.8,.2,1)'});b.animate([{scale:1},{scale:.94,offset:.2},{scale:1.035,offset:.65},{scale:1}],{duration:460,easing:'ease-out'})});obs.observe(b,{childList:true,subtree:true,characterData:true});setTimeout(()=>obs.disconnect(),1800)});
// All four chapters use the existing scroll scheduler. No automatic timelines,
// no wheel interception and no duplicate RAF. The scroll position owns the shot.
function measureFilm(item,y){
 item.pinned=getComputedStyle(item.stage).position==='sticky';
 item.top=item.el.getBoundingClientRect().top+y-(item.pinned?(parseFloat(getComputedStyle(item.stage).top)||0):0);
 item.travel=Math.max(1,item.el.offsetHeight-item.stage.offsetHeight);
 item.last=-1;
 for(const f of item.frames){f.top=f.node.getBoundingClientRect().top+y;f.last=-1}
}
function updateFilm(item,y,h,disabled){
 const pinned=!disabled&&g.innerWidth>=901&&g.innerHeight>=650;
 if(pinned!==item.pinned)measureFilm(item,y);
 const staticMode=disabled||!item.pinned;
 if(staticMode){
  item.el.toggleAttribute('data-film-static',disabled);
  item.el.removeAttribute('data-film-progress');item.active=-1;
  for(const f of item.frames){
   f.node.removeAttribute('data-film-active');f.node.removeAttribute('data-film-visible');f.node.removeAttribute('aria-hidden');f.node.inert=false;
   const q=disabled?1:phase((y+h-f.top)/Math.max(1,h*.52),.02,.9);
   if(Math.abs(q-f.last)>.002){f.last=q;f.node.style.setProperty('--film-mobile',String(fix(q)))}
  }
  return;
 }
 item.el.removeAttribute('data-film-static');
 const p=clamp((y-item.top)/item.travel),n=item.frames.length;
 if(Math.abs(p-item.last)<.0003)return;item.last=p;
 // Hold the opening and closing compositions; cross the middle with scroll.
 const t=clamp((p-.055)/.89)*(n-1),active=Math.round(t);
 item.el.dataset.filmProgress=p.toFixed(4);
 for(const [i,frame] of item.frames.entries()){
  const d=t-i,dist=Math.min(1,Math.abs(d)),visibility=dist<.999;
  const alpha=1-phase(dist,.12,.86);
  frame.node.toggleAttribute('data-film-visible',visibility);
  frame.node.toggleAttribute('data-film-active',active===i);
  frame.node.inert=active!==i;
  frame.node.setAttribute('aria-hidden',String(active!==i));
  frame.node.style.setProperty('--film-alpha',String(fix(alpha)));
  frame.node.style.setProperty('--film-offset',String(fix(clamp(d,-1,1))));
  frame.node.style.setProperty('--film-distance',String(fix(dist)));
  frame.node.style.setProperty('--film-entry',String(fix(i===0?phase(p,0,.15):1-phase(Math.max(0,-d),0,1))));
  frame.node.style.zIndex=String(active===i?2:1);
  item.ticks[i].style.setProperty('--tick-fill',String(fix(clamp(t-i+1))));
  item.ticks[i].toggleAttribute('data-tick-active',active===i);
 }
 if(item.active!==active){item.active=active;item.label.textContent=item.frames[active].node.querySelector('.fn-film-eyebrow').textContent}
}
function fix(n){return Number(n.toFixed(3))}
g.FieldAnimorio=Object.freeze({mount,measure,update,clean});
})(globalThis);
