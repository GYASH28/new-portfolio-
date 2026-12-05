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
 fieldSections=[...main.querySelectorAll('.fn-field-process,.fn-field-tools,.fn-field-lab')].map(el=>({el,top:0,last:-1}));
 main.querySelector('.fn-field-process')?.setAttribute('data-active-chapter','0');
 const types=[['slit','.dossier-photo img,.case-hero img,.archive-zone .capture img,.world-case-related img,.experiment-list .capture img'],['straighten','.archive-zone .case-file,.world-collection .case-file,.experiment-list .case-file,.dossier-chapter .point'],['rule','.dossier-chapter h2,.archive-heading h2,.field-log h2,.world-collection-heading h2,.method h2,.section-intro h2,.contact h2'],['focus','.about-photo img,.dossier-visual img,.atlas-diorama img'],['tray','.tray .compartment,.method-track > span,.title-block > div,.sp-exit-links > *'],['trace','.method-track svg .trace-path,.end-trace path']];
 for(const [type,sel] of types)for(const [i,el] of [...main.querySelectorAll(sel)].slice(0,48).entries()){if(el.closest('.hero')||el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=type;el.style.setProperty('--animo-side',i%2?'1':'-1');el.style.setProperty('--animo-delay',String((i%4)*.045));details.push({el,top:0,h:1,last:-1})}
 measure(true);update(g.scrollY,g.innerHeight,off(),true);
}
function refreshDetails(){if(!main)return;details=details.filter(d=>d.el.isConnected);for(const [i,el] of [...main.querySelectorAll('.archive-zone .case-file,.archive-zone .capture img,.archive-ledger .index-row,.archive-proof img')].entries()){if(el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=el.matches('img')?'slit':el.matches('.index-row')?'ledger':'straighten';el.style.setProperty('--animo-side',i%2?'1':'-1');el.style.setProperty('--animo-delay',String((i%4)*.045));details.push({el,top:0,h:1,last:-1})}}
function measure(){
 refreshDetails();if(!main)return;
 const y=g.scrollY;for(const d of details){const r=d.el.getBoundingClientRect();d.top=r.top+y;d.h=r.height;d.last=-1}
 for(const item of fieldSections){item.top=item.el.getBoundingClientRect().top+y;item.last=-1}
 lastY=-1;
}
function update(y,h,disabled,force=false){
 if(!main||(!force&&lastY===y&&lastOff===disabled))return;lastY=y;lastOff=disabled;
 for(const item of fieldSections){const p=disabled?1:phase((y+h-item.top)/Math.max(1,h*.65),.08,.9);if(Math.abs(p-item.last)>.002){item.last=p;item.el.style.setProperty('--field-reveal',String(f(p)))}}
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
// Crop-mark tabs, floor-plan reveals, turning slats and tabbed project folders.
// Real controls retain native keyboard navigation and show actual project captures.
let switchTimer=0;
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-process-tab],[data-tool-tab],[data-lab-tab]');
 if(!button||button.getAttribute('aria-pressed')==='true')return;
 const type=button.hasAttribute('data-process-tab')?'process':button.hasAttribute('data-tool-tab')?'tool':'lab';
 const section=button.closest('.fn-field-process,.fn-field-tools,.fn-field-lab');
 const index=button.getAttribute('data-'+type+'-tab');
 if(!section)return;
 for(const b of section.querySelectorAll('[data-'+type+'-tab]'))b.setAttribute('aria-pressed',String(b===button));
 for(const panel of section.querySelectorAll('[data-'+type+'-panel]'))panel.hidden=panel.getAttribute('data-'+type+'-panel')!==index;
 if(type==='process')section.dataset.activeChapter=index;
 section.classList.remove('fn-field-switching');section.querySelector('.fn-tool-shutter')?.remove();
 if(!off()){
  void section.offsetWidth;section.classList.add('fn-field-switching');
  if(type==='tool'){
   const frame=section.querySelector('[data-tool-panel]:not([hidden]) .fn-tool-preview');
   if(frame){frame.style.position='relative';const shutter=document.createElement('div');shutter.className='fn-tool-shutter';shutter.setAttribute('aria-hidden','true');for(let i=0;i<8;i++){const slat=document.createElement('i');slat.style.setProperty('--slat',String(i));shutter.append(slat)}frame.append(shutter);setTimeout(()=>shutter.remove(),750)}
  }
  setTimeout(()=>section.classList.remove('fn-field-switching'),800);
 }
 measure();update(g.scrollY,g.innerHeight,off(),true);
});
// Split case-study: a restrained, cursor-led border shift lets the viewer inspect the evidence.
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||off()||innerWidth<761)return;
 const stage=e.target.closest('.fn-lab-stage');if(!stage)return;
 const r=stage.getBoundingClientRect(),v=clamp((e.clientX-r.left)/Math.max(1,r.width));
 stage.style.setProperty('--split',(53+v*7).toFixed(2)+'%');
},{passive:true});
document.addEventListener('pointerout',e=>{const stage=e.target.closest('.fn-lab-stage');if(stage&&!stage.contains(e.relatedTarget))stage.style.removeProperty('--split')});

g.FieldAnimorio=Object.freeze({mount,measure,update,clean});
})(globalThis);
