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
function shot(p,w,h,i,origin=.72,first=false){
 p=clamp(p);const start=first?.24:i===0?origin:i%2?.24:.76,land=first?.34:i%2?.64:.43;
 const fall=clamp((p-.045)/.255),hit=phase(p,.30,.39),spread=phase(p,.38,.91),settle=phase(p,.91,1);
 const landing=h*(first?.56:.19),r=Math.max(14,Math.min(43,Math.min(w,h)*.037));
 const x=mix(start*w,land*w,ease(fall)),y=mix(first?h*.13:-r*2,landing,fall*fall);
 const far=Math.max(...[[0,0],[w,0],[0,h],[w,h]].map(([a,b])=>Math.hypot(a-land*w,b-landing)));
 const burst=1-Math.pow(1-clamp((p-.30)/.09),4);
 const radius=mix(mix(r*.65,Math.min(w,h)*.087,burst),far*1.22,spread);
 const wet=(1-spread)*(1-settle),amp=(.075+.09/(1+radius/150))*wet;
 return {p,x,y,r,rx:r/Math.sqrt(1+fall*.45),ry:r*(1+fall*.45),drop:p>.045&&p<.30,field:p>=.30&&p<1,spread,settle,radius,wet,
  path:blot(land*w,landing,radius,amp,p),shadow:fall*(1-hit),spatter:1-phase(p,.49,.69),impactX:land*w,impactY:landing}
}
g.FieldAnimorioModel=Object.freeze({curve,blot,shot,phase,luminance,blend});
if(!g.document)return;
let entries=[],details=[],root=document.documentElement,main=null,home=false,origin=.72,theme='',lastY=-1,lastOff=null,nav=0;
const make=(tag,cls,parent)=>{const x=document.createElementNS(ns,tag);if(cls)x.setAttribute('class',cls);parent?.append(x);return x};
function off(){return root.classList.contains('paused')||matchMedia('(prefers-reduced-motion: reduce)').matches}
function surface(leaf,el,i){
 const svg=make('svg','fn-animo-pigment',null);svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('preserveAspectRatio','none');
 const defs=make('defs','',svg),grad=make('radialGradient','',defs);grad.id='fn-wet-ink-'+i;grad.setAttribute('cx','35%');grad.setAttribute('cy','30%');grad.setAttribute('r','72%');const stops=[make('stop','',grad),make('stop','',grad),make('stop','',grad)];[0,.55,1].forEach((x,j)=>stops[j].setAttribute('offset',x));const shadow=make('ellipse','fn-animo-shadow',svg),splashes=Array.from({length:14},()=>make('ellipse','fn-animo-splash',svg)),fill=make('path','fn-animo-field',svg),rim=make('path','fn-animo-edge',svg),drop=make('path','fn-animo-drop',svg),shine=make('ellipse','fn-animo-shine',svg);fill.style.fill='url(#'+grad.id+')';drop.style.fill='url(#'+grad.id+')';
 el.prepend(svg);el.classList.add('fn-animo-surface');return {leaf,el,svg,fill,rim,shadow,drop,shine,splashes,stops,i,top:0,w:1,h:1,target:'#142b2c',start:0,duration:1,last:-1};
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
 // Schedule consecutive chapters in document order. Only one wet field can be active.
 let priorEnd=-Infinity;for(const e of entries){const first=!home&&e.i===0,ideal=first?Math.max(0,e.top-nav):e.top-h*.90;e.start=Math.max(ideal,priorEnd);e.duration=Math.max(1,h*(first?.73:.70));priorEnd=e.start+e.duration;}
 for(const d of details){const r=d.el.getBoundingClientRect();d.top=r.top+y;d.h=r.height;d.last=-1}theme=now;lastY=-1
}
function setEllipse(el,x,y,rx,ry,visible){el.setAttribute('cx',f(x));el.setAttribute('cy',f(y));el.setAttribute('rx',f(Math.max(0,rx)));el.setAttribute('ry',f(Math.max(0,ry)));el.style.visibility=visible?'visible':'hidden'}
function update(y,h,disabled,force=false){
 if(!main||(!force&&lastY===y&&lastOff===disabled))return;lastY=y;lastOff=disabled;
 for(const e of entries){
  const first=!home&&e.i===0;
  const p=disabled?1:clamp((y-e.start)/e.duration);
  if(p===e.last)continue;e.last=p;e.el.dataset.animoProgress=p.toFixed(4);
  if(p===1){e.el.removeAttribute('data-animo-phase');e.svg.style.display='none';continue}
  e.el.dataset.animoPhase=p<.045?'paper':p<.30?'fall':'ink';
  // The exact same tint is used by the drop, wet field and completed underlay.
  // Dark palettes deepen only after the ink has covered every corner.
  const lum=luminance(e.target),palette=['#dc925d','#eeb44c','#a5c0ad','#dfad91'];
  // A visibly coloured, contrast-safe editorial wash, not an intermediate grey.
  const tint=lum<.35?palette[e.i%palette.length]:blend(e.target,palette[e.i%palette.length],.38);
  const bg=p<.91?'#ffffff':blend(tint,e.target,phase(p,.91,1));
  e.el.style.setProperty('--animo-bg',bg);e.el.style.setProperty('--animo-ink',luminance(bg)>.22?'#101e1d':'#ffffff');
  if(p<=.045||p>=.91){e.svg.style.display='none';continue}
  const s=shot(p,e.w,e.h,e.i,origin,first);e.svg.style.display='block';e.svg.style.visibility='visible';
  const color=p<.30?blend(tint,'#bd633f',.22*(1-phase(p,.22,.30))):tint;
  [blend(color,'#ffffff',.14*s.wet),color,blend(color,'#000000',.065*s.wet)].forEach((c,i)=>e.stops[i].setAttribute('stop-color',c));
  e.fill.setAttribute('d',s.path);e.fill.style.visibility=s.field?'visible':'hidden';
  e.rim.setAttribute('d',s.path);e.rim.style.stroke=blend(tint,'#8f4229',.42);e.rim.style.opacity=String(s.wet*.58);e.rim.style.visibility=s.field?'visible':'hidden';
  setEllipse(e.shadow,s.impactX,s.impactY,s.r*(.3+.7*s.shadow),s.r*.17,s.drop);e.shadow.style.opacity=String(s.shadow*.20);
  const r=s.r; e.drop.setAttribute('d','M0 '+(-r*1.8)+' C'+r*.35+' '+(-r*.9)+' '+r+' '+(-r*.35)+' '+r+' 0 A'+r+' '+r+' 0 0 1 '+(-r)+' 0 C'+(-r)+' '+(-r*.35)+' '+(-r*.35)+' '+(-r*.9)+' 0 '+(-r*1.8)+'Z');e.drop.setAttribute('transform','translate('+f(s.x)+' '+f(s.y)+') scale('+f(s.rx/r)+' '+f(s.ry/r)+')');e.drop.style.visibility=s.drop?'visible':'hidden';
  setEllipse(e.shine,s.x-s.rx*.3,s.y-s.ry*.22,s.rx*.14,s.ry*.24,s.drop);
  for(const [i,d] of e.splashes.entries()){const a=i*2.399963+.22*e.i,t=clamp((p-.30)/.39),dist=s.r*(1.1+(3.0+(i%5)*.57)*(1-Math.exp(-4*t))),v=(1-t)*(3.3+(i%4)*1.85);d.style.fill=tint;setEllipse(d,s.impactX+Math.cos(a)*dist,s.impactY+Math.sin(a)*dist*.73,v*1.45,v*.65,p>.30&&p<.69);d.setAttribute('transform','rotate('+f(a*180/Math.PI)+' '+d.getAttribute('cx')+' '+d.getAttribute('cy')+')')}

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
