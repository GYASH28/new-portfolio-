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
function off(){return root.classList.contains('paused')||reducedMotion.matches}
function clean(){for(const d of details){d.el.classList.remove('fn-animo-detail');d.el.removeAttribute('data-animo-detail');for(const p of ['--animo-p','--animo-side','--animo-delay'])d.el.style.removeProperty(p)}details=[];fieldSections=[];main=null;lastY=-1;lastOff=null;release()}
function mount(node,route){
 clean();main=node;if(!main)return;
 fieldSections=[...main.querySelectorAll('[data-story-film]')].map(el=>({el,stage:el.querySelector('.fn-story-stage'),prints:[...el.querySelectorAll('[data-story-print]')],person:el.querySelector('.fn-story-person'),middle:el.querySelector('.fn-story-middle'),close:el.querySelector('.fn-story-close'),top:0,travel:1,w:1,h:1,last:-1,pinned:false}));
 for(const item of fieldSections)item.el.setAttribute('data-story-ready','');
 const types=[['slit','.dossier-photo img,.case-hero img,.archive-zone .capture img,.world-case-related img,.experiment-list .capture img'],['straighten','.archive-zone .case-file,.world-collection .case-file,.experiment-list .case-file,.dossier-chapter .point'],['rule','.dossier-chapter h2,.archive-heading h2,.field-log h2,.world-collection-heading h2,.method h2,.section-intro h2,.contact h2'],['focus','.about-photo img,.dossier-visual img,.atlas-diorama img'],['tray','.tray .compartment,.method-track > span,.title-block > div,.sp-exit-links > *'],['trace','.method-track svg .trace-path,.end-trace path']];
 for(const [type,sel] of types)for(const [i,el] of [...main.querySelectorAll(sel)].slice(0,48).entries()){if(el.closest('.hero,[data-story-film]')||el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=type;el.style.setProperty('--animo-side',i%2?'1':'-1');el.style.setProperty('--animo-delay',String((i%4)*.045));details.push({el,top:0,h:1,last:-1,delay:(i%4)*.045})}
 measure(true);update(g.scrollY,g.innerHeight,off(),true);
}
function refreshDetails(){if(!main)return;details=details.filter(d=>d.el.isConnected);for(const [i,el] of [...main.querySelectorAll('.archive-zone .case-file,.archive-zone .capture img,.archive-ledger .index-row,.archive-proof img')].entries()){if(el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=el.matches('img')?'slit':el.matches('.index-row')?'ledger':'straighten';el.style.setProperty('--animo-side',i%2?'1':'-1');el.style.setProperty('--animo-delay',String((i%4)*.045));details.push({el,top:0,h:1,last:-1,delay:(i%4)*.045})}}
function measure(){
 refreshDetails();if(!main)return;
 const y=g.scrollY;for(const d of details){const r=d.el.getBoundingClientRect();d.top=r.top+y;d.h=r.height;d.last=-1}
 for(const item of fieldSections){measureFilm(item,y)}
 lastY=-1;
}
function update(y,h,disabled,force=false,rawY=y){
 if(!main||(!force&&lastY===y&&lastOff===disabled&&fieldSections.every(item=>item.rawY===rawY)))return;lastY=y;lastOff=disabled;
 for(const item of fieldSections){item.rawY=rawY;updateFilm(item,rawY,h,disabled)}
 for(const d of details){if(!disabled&&((d.last===1&&y>d.top+d.h+h*.25)||(d.last===0&&y+h<d.top-h*.2)))continue;const p=disabled?1:phase((y+h-d.top)/Math.max(1,h*.58),.06+(d.delay||0),.88);if(Math.abs(p-d.last)<.003)continue;d.last=p;d.el.style.setProperty('--animo-p',String(f(p)))}
}
 // Magnetic button, adapted from the supplied demos, on actual controls only.
const eligible='main .btn,main .textlink,main .atlas-enter,main .sp-case-link';
let active=null,hoverFrame=0,hoverWrite=0,hoverEvent=null,hoverRect=null,hoverX='',hoverY='',needsEntry=false;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function release(){if(hoverFrame){FieldFrame.cancel(hoverFrame);hoverFrame=0}if(hoverWrite){FieldFrame.cancel(hoverWrite);hoverWrite=0}hoverEvent=hoverRect=null;hoverX=hoverY='';needsEntry=false;if(!active)return;active.style.removeProperty('--animo-mx');active.style.removeProperty('--animo-my');active.classList.remove('fn-animo-hover');active=null}
function paintMagnet(){hoverFrame=0;const e=hoverEvent,el=active;if(!e||!el||off()||!el.isConnected){release();return}const r=hoverRect||(hoverRect=el.getBoundingClientRect()),enter=needsEntry,dir=e.x<r.left+r.width/2?'left':'right',x=f(clamp((e.x-r.left-r.width/2)*.12,-5,5))+'px',y=f(clamp((e.y-r.top-r.height/2)*.18,-4,4))+'px';
 if(hoverWrite)FieldFrame.cancel(hoverWrite);
 hoverWrite=FieldFrame.update(()=>{hoverWrite=0;if(active!==el)return;if(enter){needsEntry=false;el.dataset.animoDir=dir;el.classList.add('fn-animo-hover')}if(hoverX!==x){hoverX=x;el.style.setProperty('--animo-mx',x)}if(hoverY!==y){hoverY=y;el.style.setProperty('--animo-my',y)}})}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||off())return release();const el=e.target.closest(eligible);if(!el||el.closest('.hero'))return release();if(active!==el){release();active=el;needsEntry=true}hoverEvent={x:e.clientX,y:e.clientY};if(!hoverFrame)hoverFrame=FieldFrame.read(paintMagnet)},{passive:true});
document.addEventListener('pointerout',e=>{if(active&&!active.contains(e.relatedTarget))release()});document.addEventListener('visibilitychange',release);
g.addEventListener('scroll',()=>{hoverRect=null},{passive:true});g.addEventListener('resize',()=>{hoverRect=null},{passive:true});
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
// Story choreography is pure scroll progress. A persistent set of prints
// moves through the same physical stage instead of switching between pages.
const lerp=(a,b,p)=>a+(b-a)*p;
// Shape-preserving cubic interpolation: retain velocity across consecutive
// moving poses, ease only at a genuine hold or direction reversal.
function pose(p,keys){
 if(p<=keys[0][0])return keys[0].slice(1);
 for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(p>b[0])continue;
  const dt=b[0]-a[0],t=clamp((p-a[0])/dt),t2=t*t,t3=t2*t;
  const tangent=(u,v)=>u*v>0?2*u*v/(u+v):0;
  return a.slice(1).map((v,j)=>{const k=j+1,delta=(b[k]-v)/dt;
   const prev=i>1?(v-keys[i-2][k])/(a[0]-keys[i-2][0]):0;
   const next=i+1<keys.length?(keys[i+1][k]-b[k])/(keys[i+1][0]-b[0]):0;
   const s=(2*t3-3*t2+1)*v+(t3-2*t2+t)*dt*tangent(prev,delta)+(-2*t3+3*t2)*b[k]+(t3-t2)*dt*tangent(delta,next);
   return clamp(s,Math.min(v,b[k]),Math.max(v,b[k]));
  });
 }
 return keys[keys.length-1].slice(1);
}
// x/y as viewport fractions; scale, roll, yaw, opacity, slit, depth.
// The cylinder opens into an editorial contact sheet rather than a stack of cards.
const prints=[
 [[0,0,0,.84,0,0,0,50,-.09],[.065,0,0,.84,0,0,1,49.5,-.09],[.21,0,.015,1.13,0,0,1,0,0],[.30,-.025,.015,1.02,-1,0,1,0,0],[.45,-.295,.095,.51,-5,18,1,0,-.08],[.56,-.295,.08,.53,-3,8,1,0,-.04],[.66,-.52,.03,.58,-9,48,1,0,-.12],[.75,-.79,-.12,.47,-14,80,0,0,-.20],[1,-.79,-.12,.47,-14,80,0,0,-.20]],
 [[0,.45,.12,.63,8,-60,0,0,-.24],[.245,.45,.12,.63,8,-60,0,0,-.24],[.35,.24,.12,.70,3,-31,1,0,-.10],[.45,0,.035,.58,0,0,1,0,.06],[.56,0,.045,.58,0,0,1,0,.04],[.67,0,-.06,.66,2,-44,1,0,-.10],[.75,0,-.75,.54,5,-84,0,0,-.20],[1,0,-.75,.54,5,-84,0,0,-.20]],
 [[0,.64,.18,.48,14,-72,0,0,-.25],[.30,.64,.18,.48,14,-72,0,0,-.25],[.41,.39,.12,.55,6,-39,1,0,-.13],[.48,.295,.095,.51,5,-18,1,0,-.08],[.56,.295,.08,.53,3,-8,1,0,-.04],[.67,.53,.03,.58,9,-48,1,0,-.12],[.75,.79,-.12,.47,14,-80,0,0,-.20],[1,.79,-.12,.47,14,-80,0,0,-.20]]
];
// Mobile keeps each print large. The same objects pass through the frame
// horizontally, as on a rotating cylinder, rather than becoming tiny cards.
const mobilePrints=[
 [[0,0,0,.92,0,0,0,50,0],[.065,0,0,.92,0,0,1,49.5,0],[.22,0,.045,1,0,0,1,0,0],[.30,0,.075,1,0,0,1,0,0],[.43,-1.05,.10,.87,-6,38,0,0,-.08],[1,-1.05,.10,.87,-6,38,0,0,-.08]],
 [[0,1.05,.10,.87,6,-38,0,0,-.08],[.30,1.05,.10,.87,6,-38,0,0,-.08],[.43,0,.075,1,0,0,1,0,0],[.48,0,.075,1,0,0,1,0,0],[.59,-1.05,.10,.87,-6,38,0,0,-.08],[1,-1.05,.10,.87,-6,38,0,0,-.08]],
 [[0,1.05,.10,.87,6,-38,0,0,-.08],[.48,1.05,.10,.87,6,-38,0,0,-.08],[.59,0,.075,1,0,0,1,0,0],[.65,0,.075,1,0,0,1,0,0],[.76,0,-.65,.86,0,-70,0,0,-.1],[1,0,-.65,.86,0,-70,0,0,-.1]]
];
function storyState(p,mobile){
 p=clamp(p);
 const opening=phase(p,.035,.205),line=phase(p,.005,.09),titleAlpha=1-phase(p,.15,.245);
 const mid=phase(p,.29,.40)*(1-phase(p,.61,.74)),person=phase(p,.62,.85),close=phase(p,.72,.90);
 return {
 p,line,lineAlpha:1-phase(p,.15,.235),split:opening*100,titleScale:1-opening*.09,openAlpha:titleAlpha,
 openFocus:6*phase(p,.035,.195),middleFocus:3.5*(1-phase(p,.29,.42))+3*phase(p,.63,.74),closeFocus:4*(1-phase(p,.72,.91)),
 middleY:lerp(-.35,mobile?-.245:-.32,phase(p,.30,.44)),middleAlpha:mid,middleScale:lerp(.95,1,phase(p,.31,.45)),
 ghostAlpha:phase(p,.15,.31)*(1-phase(p,.64,.84))*.20,ghostX:lerp(-.06,.08,p),light:phase(p,.12,.7),
 prints:(mobile?mobilePrints:prints).map((k,i)=>{const [x,y,s,r,t,a,c,z]=pose(p,k);return {x,y,s,r,t,a,c,z,caption:phase(p,.19,.29)*(1-phase(p,.68,.76))}}),
 personX:mobile?0:lerp(.44,.245,person),personY:mobile?lerp(.13,-.19,person):lerp(.12,0,person),personScale:lerp(1.10,1,person),personAlpha:person,personCut:lerp(28,0,person),personFocus:3.5*(1-person),
 closeX:mobile?0:lerp(-.35,-.245,close),closeY:mobile?lerp(.39,.27,close):lerp(.08,0,close),closeAlpha:close
 };
}
function measureFilm(item,y){
 item.pinned=getComputedStyle(item.stage).position==='sticky';
 item.top=item.el.getBoundingClientRect().top+y-(item.pinned?(parseFloat(getComputedStyle(item.stage).top)||0):0);
 item.travel=Math.max(1,item.el.offsetHeight-item.stage.offsetHeight);
 item.w=item.stage.clientWidth;item.h=item.stage.clientHeight;item.last=-1;
}
function prop(el,k,v){const value=String(v),cache=el._storyValues||(el._storyValues=Object.create(null));if(cache[k]===value)return;cache[k]=value;el.style.setProperty('--story-'+k,value)}
function attr(el,key,value){const v=String(value);if(el.getAttribute(key)!==v)el.setAttribute(key,v)}
function visible(el,k,a){prop(el,k+'-alpha',f(a));prop(el,k+'-vis',a>.003?'visible':'hidden')}
function updateFilm(item,y,h,disabled){
 const pinned=!disabled&&g.innerHeight>=500;
 if(pinned!==item.pinned)measureFilm(item,y);
 if(disabled||!item.pinned){
  item.el.removeAttribute('data-story-progress');item.middle.removeAttribute('aria-hidden');item.close.removeAttribute('aria-hidden');item.close.inert=false;item.person.removeAttribute('aria-hidden');
  for(const el of item.prints){el.removeAttribute('aria-hidden');el.style.removeProperty('transform');el.style.removeProperty('opacity');el._filmTransform=null}
  return;
 }
 const entry=phase((y+h*.65-item.top)/Math.max(1,h*.65),0,1);
 prop(item.stage,'entry-focus',f((1-entry)*5)+'px');
 prop(item.stage,'entry-split',f((1-entry)*22)+'px');
 const p=Math.round(clamp((y-item.top)/item.travel)*10000)/10000;if(p===item.last)return;item.last=p;
 const s=storyState(FieldPacing.story(p),item.w<=760),stage=item.stage,w=item.w,H=item.h;
 item.el.dataset.storyProgress=p.toFixed(4);
 for(const [k,v] of Object.entries({p:s.p,line:s.line,'line-alpha':s.lineAlpha,split:s.split,'title-scale':s.titleScale,'open-alpha':s.openAlpha,'open-focus':f(s.openFocus)+'px','middle-focus':f(s.middleFocus)+'px','close-focus':f(s.closeFocus)+'px','middle-y':f(s.middleY*H)+'px','middle-scale':s.middleScale,'ghost-alpha':s.ghostAlpha,'ghost-x':f(s.ghostX*w)+'px',light:s.light,'person-focus':f(s.personFocus)+'px','person-x':f(s.personX*w)+'px','person-y':f(s.personY*H)+'px','person-scale':s.personScale,'person-cut':f(s.personCut)+'%','close-x':f(s.closeX*w)+'px','close-y':f(s.closeY*H)+'px'}))prop(stage,k,v);
 visible(stage,'middle',s.middleAlpha);visible(stage,'person',s.personAlpha);visible(stage,'close',s.closeAlpha);
 for(const [i,el] of item.prints.entries()){
  const a=s.prints[i],shown=a.a>.003;prop(el,'vis',shown?'visible':'hidden');
  // Deterministic geometry even while a print is outside the visible stage.
  // Its hidden layer does not paint; caching avoids redundant style mutation.
  const transform='translate3d(calc(-50% + '+f(a.x*w)+'px),calc(-50% + '+f(a.y*H)+'px),'+f(a.z*Math.min(w,H))+'px) rotateZ('+f(a.r)+'deg) rotateY('+f(a.t)+'deg) scale('+f(a.s)+')';
  if(el._filmTransform!==transform){el._filmTransform=transform;el.style.transform=transform}
  const alpha=String(f(a.a));if(el.style.opacity!==alpha)el.style.opacity=alpha;prop(el,'cut',f(a.c)+'%');prop(el,'caption',f(a.caption));
  attr(el,'aria-hidden',a.a<.05);const z=String(10+Math.round((a.z+1)*100));if(el.style.zIndex!==z)el.style.zIndex=z;
 }
 attr(item.middle,'aria-hidden',s.middleAlpha<.05);attr(item.person,'aria-hidden',s.personAlpha<.05);attr(item.close,'aria-hidden',s.closeAlpha<.05);if(item.close.inert!==(s.closeAlpha<.05))item.close.inert=s.closeAlpha<.05;
}
g.FieldAnimorio=Object.freeze({mount,measure,update,clean});
})(globalThis);
