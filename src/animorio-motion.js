/* Field Notes motion system.
 * Adapted for this portfolio from Animorio's Curved background, Ink drop transition,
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
const f=n=>Number(n.toFixed(2));
function color(c){const s=String(c).trim();if(/^#[0-9a-f]{6}$/i.test(s))return [1,3,5].map(i=>parseInt(s.slice(i,i+2),16));if(/^#[0-9a-f]{3}$/i.test(s))return [...s.slice(1)].map(x=>parseInt(x+x,16));const v=s.match(/\d+(?:\.\d+)?/g);return v&&v.length>=3?v.slice(0,3).map(Number):[20,43,44]}
function blend(a,b,t){a=color(a);b=color(b);return 'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')+')'}
function luminance(c){return color(c).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0)}
// Animorio curved-background: the sides lead the centre and flatten on arrival.
// Invert vertically for a descending sheet; use it as the actual page mask.
function curve(t,w,h,depth=.30){t=clamp(t);const y=x=>h*(1-(-depth+(1+depth)*t+Math.pow(x/w*2-1,2)*depth*(1-t)));
const pts=Array.from({length:41},(_,i)=>[f(i*w/40),f(y(i*w/40))]);return 'M'+pts.map(p=>p.join(' ')).join('L')+'L'+w+' '+h+'L0 '+h+'Z'}
 // Animorio ink drop: sample harmonic lobes and join their midpoints with quadratics.
function blot(cx,cy,r,amp,p){const n=72,pts=Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,k=1+amp*(.58*Math.sin(a*3+p*2)+.28*Math.sin(a*7-p*2.8)+.14*Math.cos(a*11+p));return [cx+Math.cos(a)*r*k,cy+Math.sin(a)*r*k]});
const mid=(a,b)=>[f((a[0]+b[0])/2),f((a[1]+b[1])/2)].join(' ');let d='M'+mid(pts[n-1],pts[0]);for(let i=0;i<n;i++)d+='Q'+pts[i].map(f).join(' ')+' '+mid(pts[i],pts[(i+1)%n]);return d+'Z'}
function shot(p,w,h,i,origin=.72){
 p=clamp(p);const start=i===0?origin:i%2?.23:.77,land=i%2?.58:.43;
 const fall=clamp((p-.07)/.23),hit=phase(p,.29,.36),spread=phase(p,.35,.87),settle=phase(p,.87,1);
 const landing=i%3===1?h*.88:h*.40;
 const x=mix(start*w,land*w,ease(fall)),y=mix(-.10*h,landing,fall*fall);
 const r=Math.max(16,Math.min(48,w*.036));
 const far=Math.max(...[[0,0],[w,0],[0,h],[w,h]].map(([a,b])=>Math.hypot(a-land*w,b-landing)));
 const radius=mix(r*.8,far*1.10,spread);
 return {p,x,y,r,rx:r*(1-.25*Math.sin(fall*Math.PI)+.40*hit),ry:r*(1+.52*Math.sin(fall*Math.PI)-.38*hit),drop:p>.07&&p<.36,field:p>=.35&&p<1,spread,settle,
  path:i%3===1?curve(spread,w,h):blot(land*w,landing,radius,.16*(1-spread),p),
  shadow:fall*(1-hit),spatter:Math.sin(Math.PI*phase(p,.30,.56)),impactX:land*w,impactY:landing}
}
g.FieldAnimorioModel=Object.freeze({curve,blot,shot,phase,luminance,blend});
if(!g.document)return;
let entries=[],details=[],root=document.documentElement,main=null,home=false,origin=.72,theme='',lastY=-1,lastOff=null;
const make=(tag,cls,parent)=>{const x=document.createElementNS(ns,tag);if(cls)x.setAttribute('class',cls);parent?.append(x);return x};
function off(){return root.classList.contains('paused')||matchMedia('(prefers-reduced-motion: reduce)').matches}
function surface(leaf,el,i){
 const svg=make('svg','fn-animo-pigment',null);svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('preserveAspectRatio','none');
 const fill=make('path','fn-animo-field',svg),rim=make('path','fn-animo-edge',svg),shadow=make('ellipse','fn-animo-shadow',svg),drop=make('ellipse','fn-animo-drop',svg),shine=make('ellipse','fn-animo-shine',svg),splashes=Array.from({length:7},()=>make('ellipse','fn-animo-splash',svg));
 el.prepend(svg);el.classList.add('fn-animo-surface');return {leaf,el,svg,fill,rim,shadow,drop,shine,splashes,i,top:0,w:1,h:1,target:'#142b2c',last:-1};
}
function clean(){for(const e of entries){e.svg.remove();e.el.classList.remove('fn-animo-surface');e.el.removeAttribute('data-animo-phase');e.el.style.removeProperty('--animo-bg');e.el.style.removeProperty('--animo-ink')}for(const d of details){d.el.classList.remove('fn-animo-detail');d.el.style.removeProperty('--animo-p');d.el.style.removeProperty('--animo-side')}entries=[];details=[];main=null;lastY=-1;lastOff=null;release()}
function mount(node,route){
 clean();main=node;home=route==='home';if(!main)return;
 const selectors=home?':scope > .exhibit-pin,:scope > .sheet,:scope > .end-cover':':scope > .sheet,:scope > .end-cover,:scope > .atlas-hub > .atlas-chapter,:scope > .sp-world > .sp-travel,:scope > .sp-world > .sheet,:scope > .world-page > .sheet,:scope > .case-dossier > .sheet';
 const nodes=[...main.querySelectorAll(selectors)];
 for(const [i,leaf] of nodes.entries()){const el=leaf.matches('.exhibit-pin,.sp-travel')?leaf.firstElementChild:leaf;if(el)entries.push(surface(leaf,el,i))}
 const types=[['slit','.dossier-photo img,.dossier-visual img,.case-hero img,.archive-zone .capture img,.world-case-related img'],['straighten','.archive-zone .case-file,.world-collection .case-file,.dossier-chapter .point'],['rule','.dossier-chapter h2,.archive-heading h2,.field-log h2,.world-collection-heading h2']];
 for(const [type,sel] of types)for(const [i,el] of [...main.querySelectorAll(sel)].slice(0,48).entries()){if(el.closest('.hero')||el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=type;el.style.setProperty('--animo-side',i%2?'1':'-1');details.push({el,top:0,h:1,last:-1})}
 measure(true);update(g.scrollY,g.innerHeight,off(),true);
}
function measure(force=false){
 if(!main)return;const w=main.clientWidth,h=g.innerHeight,y=g.scrollY,now=root.dataset.theme||'';
 const sun=home&&main.querySelector('.cover-sun');if(sun&&force){const r=sun.getBoundingClientRect();origin=clamp((r.left+r.width/2-main.getBoundingClientRect().left)/Math.max(1,w),.2,.85)}
 for(const e of entries){
  if(force||theme!==now){const active=e.el.getAttribute('data-animo-phase');e.el.removeAttribute('data-animo-phase');const cs=getComputedStyle(e.el),auth=cs.getPropertyValue('--fn-chapter-pigment').trim(),bg=cs.backgroundColor;e.target=auth||(bg==='rgba(0, 0, 0, 0)'?(cs.getPropertyValue('--world-paper').trim()||cs.getPropertyValue('--base').trim()||'#f0e6d0'):bg);if(active)e.el.setAttribute('data-animo-phase',active)}
  e.top=e.leaf.getBoundingClientRect().top+y;e.w=Math.max(1,e.el.clientWidth||w);e.h=Math.max(1,Math.min(e.el.clientHeight||h,h));e.svg.setAttribute('viewBox','0 0 '+e.w+' '+e.h);e.svg.style.height=e.h+'px';e.last=-1
 }
 for(const d of details){const r=d.el.getBoundingClientRect();d.top=r.top+y;d.h=r.height;d.last=-1}theme=now;lastY=-1
}
function setEllipse(el,x,y,rx,ry,visible){el.setAttribute('cx',f(x));el.setAttribute('cy',f(y));el.setAttribute('rx',f(Math.max(0,rx)));el.setAttribute('ry',f(Math.max(0,ry)));el.style.visibility=visible?'visible':'hidden'}
function update(y,h,disabled,force=false){
 if(!main||(!force&&lastY===y&&lastOff===disabled))return;lastY=y;lastOff=disabled;
 const nav=Number.parseFloat(getComputedStyle(root).getPropertyValue('--nav'))||0;
 for(const e of entries){
  const start=!home&&e.i===0?Math.max(0,e.top-nav):e.top-h*.83;
  const p=disabled?1:clamp((y-start)/Math.max(1,h*.76));
  if(p===e.last)continue;e.last=p;
  if(p===1){e.el.removeAttribute('data-animo-phase');e.svg.style.visibility='hidden';continue}
  e.el.dataset.animoPhase=p<.07?'paper':p<.35?'fall':'ink';
  // Keep text readable while two fields coexist. Saturation deepens only after coverage.
  const tint=luminance(e.target)<.35?blend('#ffffff',e.target,.25):blend('#ffffff',e.target,.77);
  const bg=p<.87?'#ffffff':blend(tint,e.target,phase(p,.87,1));
  e.el.style.setProperty('--animo-bg',bg);e.el.style.setProperty('--animo-ink',luminance(bg)>.179?'#142b2c':'#ffffff');
  if(p<=.07){e.svg.style.visibility='hidden';continue}
  const s=shot(p,e.w,e.h,e.i,origin);e.svg.style.visibility='visible';
  e.fill.setAttribute('d',s.path);e.fill.style.fill=tint;e.fill.style.visibility=s.field&&p<.87?'visible':'hidden';
  e.rim.setAttribute('d',s.path);e.rim.style.stroke=blend(tint,'#bd633f',.45);e.rim.style.opacity=String((1-s.spread)*.65);e.rim.style.visibility=s.field&&p<.87?'visible':'hidden';
  setEllipse(e.shadow,s.impactX,s.impactY,s.r*.7*(.5+s.shadow),s.r*.13,s.drop);e.shadow.style.opacity=String(s.shadow*.22);
  setEllipse(e.drop,s.x,s.y,s.rx,s.ry,s.drop);setEllipse(e.shine,s.x-s.rx*.3,s.y-s.ry*.3,s.rx*.19,s.ry*.21,s.drop);
  for(const [i,d] of e.splashes.entries()){const a=i/7*Math.PI*2,r=s.r*(1.3+phase(p,.30,.56)*3.2),v=s.spatter*(3+i%3);setEllipse(d,s.impactX+Math.cos(a)*r,s.impactY+Math.sin(a)*r,v,v*.62,p>.30&&p<.56)}
 }
 for(const d of details){const p=disabled?1:phase((y+h-d.top)/Math.max(1,h*.60),.06,.85);if(Math.abs(p-d.last)<.003)continue;d.last=p;d.el.style.setProperty('--animo-p',String(f(p)))}
}
 // Magnetic button and directional ink, adapted from the supplied demos, on actual controls only.
const eligible='main .btn,main .textlink,main .atlas-enter,main .sp-case-link';
let active=null;
function release(){if(!active)return;active.style.removeProperty('--animo-mx');active.style.removeProperty('--animo-my');active.classList.remove('fn-animo-hover');active=null}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||off())return release();const el=e.target.closest(eligible);if(!el||el.closest('.hero'))return release();if(active!==el){release();active=el;el.classList.add('fn-animo-hover');const r=el.getBoundingClientRect();el.dataset.animoDir=e.clientX<r.left+r.width/2?'left':'right'}const r=el.getBoundingClientRect();el.style.setProperty('--animo-mx',f(clamp((e.clientX-r.left-r.width/2)*.12,-5,5))+'px');el.style.setProperty('--animo-my',f(clamp((e.clientY-r.top-r.height/2)*.18,-4,4))+'px')},{passive:true});
document.addEventListener('pointerout',e=>{if(active&&!active.contains(e.relatedTarget))release()});document.addEventListener('visibilitychange',release);
g.FieldAnimorio=Object.freeze({mount,measure,update,clean});
})(globalThis);
