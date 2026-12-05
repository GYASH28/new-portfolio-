/* Field Notes motion system.
 * Geometric colour-dot traversal with scroll-owned circular masks;
 * Slit project photo, Cards that straighten up, Stretching word, Magnetic button,
 * Ink on the button, and Breathing name footer (https://animorio.com/en/license/).
 * Native scroll, no duplicate Lenis/GSAP scheduler; the approved hero is excluded.
 */
(function(g){
'use strict';
const clamp=(p,a=0,b=1)=>Math.max(a,Math.min(b,p)),mix=(a,b,p)=>a+(b-a)*p;
const ease=p=>{p=clamp(p);return p*p*(3-2*p)};
const phase=(p,a,b)=>ease((p-a)/(b-a));
const ns='http://www.w3.org/2000/svg';
const f=n=>Number(n.toFixed(3));
function color(c){const s=String(c).trim();if(/^#[0-9a-f]{6}$/i.test(s))return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16));if(/^#[0-9a-f]{3}$/i.test(s))return [...s.slice(1)].map(x=>parseInt(x+x,16));const v=s.match(/\d+(?:\.\d+)?/g);return v&&v.length>=3?v.slice(0,3).map(Number):[20,43,44]}
function blend(a,b,t){a=color(a);b=color(b);return 'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')+')'}
function luminance(c){return color(c).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0)}
// A single solid circle. No liquid paths, gradients, particles or impact effects.
function shot(p,w,h,i,origin=.72,first=false){
 p=clamp(p);w=Math.max(1,w);h=Math.max(1,h);
 const r=Math.max(19,Math.min(48,Math.min(w,h)*.055));
 const from=first?.74:i===0?origin:i%2?.24:.76;
 const to=first?.56:i%2?.68:.32;
 const travel=phase(p,.055,.36),spread=phase(p,.36,.86),settle=phase(p,.86,1);
 // Keep the motif round and travel along a single restrained arc.
 const x=mix(from,to,travel)*w+Math.sin(Math.PI*travel)*(i%2?-.045:.045)*w;
 const y=mix(first?h*.24:-r,h*(first?.48:.28),travel);
 const cx=to*w,cy=h*(first?.48:.28);
 const cover=Math.max(...[[0,0],[w,0],[0,h],[w,h]].map(([a,b])=>Math.hypot(a-cx,b-cy)))+2;
 const radius=mix(r,cover,spread);
 return {p,x,y,r:radius,seed:r,cover,travel,spread,settle,visible:p>.055&&p<.86,stage:p<=.055?'paper':p<.36?'travel':p<.86?'expand':'resolve'};
}
g.FieldAnimorioModel=Object.freeze({shot,phase,luminance,blend});
if(!g.document)return;
let entries=[],details=[],root=document.documentElement,main=null,home=false,origin=.72,theme='',lastY=-1,lastOff=null,nav=0;
const make=(tag,cls,parent)=>{const x=document.createElementNS(ns,tag);if(cls)x.setAttribute('class',cls);parent?.append(x);return x};
function off(){return root.classList.contains('paused')||matchMedia('(prefers-reduced-motion: reduce)').matches}
function surface(leaf,el,i){
 const svg=make('svg','fn-animo-pigment',null);svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('preserveAspectRatio','none');
 const circle=make('circle','fn-animo-circle',svg);circle.setAttribute('r','0');
 el.prepend(svg);el.classList.add('fn-animo-surface');return {leaf,el,svg,circle,i,top:0,w:1,h:1,target:'#142b2c',start:0,duration:1,last:-1};
}
function clean(){for(const e of entries){e.svg.remove();e.el.classList.remove('fn-animo-surface');e.el.removeAttribute('data-animo-phase');e.el.removeAttribute('data-animo-progress');e.el.style.removeProperty('--animo-bg');e.el.style.removeProperty('--animo-ink')}for(const d of details){d.el.classList.remove('fn-animo-detail');d.el.style.removeProperty('--animo-p');d.el.style.removeProperty('--animo-side')}entries=[];details=[];main=null;lastY=-1;lastOff=null;release()}
function mount(node,route){
 clean();main=node;home=route==='home';if(!main)return;
 const selectors=home?':scope > .exhibit-pin,:scope > .sheet,:scope > .end-cover':':scope > .sheet,:scope > .end-cover,:scope > .atlas-hub > .atlas-chapter,:scope > .sp-world > .sp-travel,:scope > .sp-world > .sheet,:scope > .world-page > .sheet,:scope > .case-dossier > .sheet';
 const nodes=[...main.querySelectorAll(selectors)];
 for(const [i,leaf] of nodes.entries()){const el=leaf.matches('.exhibit-pin,.sp-travel')?leaf.firstElementChild:leaf;if(el)entries.push(surface(leaf,el,i))}
 const types=[['slit','.dossier-photo img,.case-hero img,.archive-zone .capture img,.world-case-related img,.experiment-list .capture img'],['straighten','.archive-zone .case-file,.world-collection .case-file,.experiment-list .case-file,.dossier-chapter .point'],['rule','.dossier-chapter h2,.archive-heading h2,.field-log h2,.world-collection-heading h2,.method h2,.section-intro h2,.contact h2'],['paint','.about-spread p,.about-opening-copy p,.dossier-chapter p,.method > p,.experiment-copy p'],['focus','.about-photo img,.dossier-visual img,.atlas-diorama img'],['tray','.tray .compartment,.method-track > span,.title-block > div,.sp-exit-links > *'],['trace','.method-track svg .trace-path,.end-trace path']];
 for(const [type,sel] of types)for(const [i,el] of [...main.querySelectorAll(sel)].slice(0,48).entries()){if(el.closest('.hero')||el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=type;el.style.setProperty('--animo-side',i%2?'1':'-1');el.style.setProperty('--animo-delay',String((i%4)*.045));details.push({el,top:0,h:1,last:-1})}
 measure(true);update(g.scrollY,g.innerHeight,off(),true);
}
function refreshDetails(){if(!main)return;details=details.filter(d=>d.el.isConnected);for(const [i,el] of [...main.querySelectorAll('.archive-zone .case-file,.archive-zone .capture img,.archive-ledger .index-row,.archive-proof img')].entries()){if(el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=el.matches('img')?'slit':el.matches('.index-row')?'ledger':'straighten';el.style.setProperty('--animo-side',i%2?'1':'-1');el.style.setProperty('--animo-delay',String((i%4)*.045));details.push({el,top:0,h:1,last:-1})}}
function measure(force=false){
 refreshDetails();
 if(!main)return;const w=main.clientWidth,h=g.innerHeight,y=g.scrollY,now=root.dataset.theme||'';nav=Number.parseFloat(getComputedStyle(root).getPropertyValue('--nav'))||0;
 const sun=home&&main.querySelector('.cover-sun');if(sun&&force){const r=sun.getBoundingClientRect();origin=clamp((r.left+r.width/2-main.getBoundingClientRect().left)/Math.max(1,w),.2,.85)}
 for(const e of entries){
  if(force||theme!==now){const active=e.el.getAttribute('data-animo-phase');e.el.removeAttribute('data-animo-phase');const cs=getComputedStyle(e.el),auth=cs.getPropertyValue('--fn-chapter-pigment').trim(),bg=cs.backgroundColor;e.target=auth||(bg==='rgba(0, 0, 0, 0)'?(cs.getPropertyValue('--world-paper').trim()||cs.getPropertyValue('--base').trim()||'#f0e6d0'):bg);if(active)e.el.setAttribute('data-animo-phase',active)}
  e.top=e.leaf.getBoundingClientRect().top+y;e.w=Math.max(1,e.el.clientWidth||w);e.h=Math.max(1,Math.min(e.el.clientHeight||h,h));e.svg.setAttribute('viewBox','0 0 '+e.w+' '+e.h);e.svg.style.height=e.h+'px';e.last=-1
 }
 // Schedule consecutive chapters in document order. Only one circle can be active.
 let priorEnd=-Infinity;for(const e of entries){const first=!home&&e.i===0,ideal=first?Math.max(0,e.top-nav):e.top-h*.90;e.start=Math.max(ideal,priorEnd);e.duration=Math.max(1,h*(first?.73:.70));priorEnd=e.start+e.duration;}
 for(const d of details){const r=d.el.getBoundingClientRect();d.top=r.top+y;d.h=r.height;d.last=-1}theme=now;lastY=-1
}
function update(y,h,disabled,force=false){
 if(!main||(!force&&lastY===y&&lastOff===disabled))return;lastY=y;lastOff=disabled;
 for(const e of entries){
  const first=!home&&e.i===0,p=disabled?1:clamp((y-e.start)/e.duration);
  if(p===e.last)continue;e.last=p;e.el.dataset.animoProgress=p.toFixed(4);
  if(p===1){e.el.removeAttribute('data-animo-phase');e.svg.style.display='none';continue}
  const s=shot(p,e.w,e.h,e.i,origin,first);
  e.el.dataset.animoPhase=s.stage;
  // The travelling dot and growing disc are literally the same SVG circle.
  // A rich light editorial tone ensures text stays readable through the wipe.
  // Once the disc covers the frame, the background takes exactly its colour,
  // before settling into the original chapter palette.
  const palette=['#eeb44c','#e4a984','#b6cfb6','#b9d0dd','#edd4a3'];
  const accent=palette[e.i%palette.length],lum=luminance(e.target);
  let tint=home&&e.i===0?'#bd633f':lum<.35?accent:blend(e.target,accent,.44);
  if(luminance(tint)<.179)tint=blend(tint,'#ffffff',.28);
  const bg=p<.86?'#ffffff':blend(tint,e.target,s.settle);
  e.el.style.setProperty('--animo-bg',bg);e.el.style.setProperty('--animo-resolve',String(s.settle));
  e.el.style.setProperty('--animo-ink',luminance(bg)>=.179?'#000000':'#ffffff');
  e.circle.setAttribute('cx',f(s.x));e.circle.setAttribute('cy',f(s.y));e.circle.setAttribute('r',f(first&&p<.13?s.r*phase(p,.055,.13):s.r));e.circle.style.fill=tint;
  e.svg.style.display=s.visible?'block':'none';e.svg.style.visibility=s.visible?'visible':'hidden';
 }
 for(const d of details){const p=disabled?1:phase((y+h-d.top)/Math.max(1,h*.68),.06+Number(d.el.style.getPropertyValue('--animo-delay')||0),.88);if(Math.abs(p-d.last)<.003)continue;d.last=p;d.el.style.setProperty('--animo-p',String(f(p)))}
}
 // Magnetic button and directional ink, adapted from the supplied demos, on actual controls only.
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
g.FieldAnimorio=Object.freeze({mount,measure,update,clean});
})(globalThis);
