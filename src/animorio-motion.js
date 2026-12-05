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
 fieldSections=[...main.querySelectorAll('[data-story-film]')].map(el=>({el,stage:el.querySelector('.fn-story-stage'),prints:[...el.querySelectorAll('[data-story-print]')],person:el.querySelector('.fn-story-person'),middle:el.querySelector('.fn-story-middle'),close:el.querySelector('.fn-story-close'),top:0,travel:1,w:1,h:1,last:-1,pinned:false}));
 for(const item of fieldSections)item.el.setAttribute('data-story-ready','');
 const types=[['slit','.dossier-photo img,.case-hero img,.archive-zone .capture img,.world-case-related img,.experiment-list .capture img'],['straighten','.archive-zone .case-file,.world-collection .case-file,.experiment-list .case-file,.dossier-chapter .point'],['rule','.dossier-chapter h2,.archive-heading h2,.field-log h2,.world-collection-heading h2,.method h2,.section-intro h2,.contact h2'],['focus','.about-photo img,.dossier-visual img,.atlas-diorama img'],['tray','.tray .compartment,.method-track > span,.title-block > div,.sp-exit-links > *'],['trace','.method-track svg .trace-path,.end-trace path']];
 for(const [type,sel] of types)for(const [i,el] of [...main.querySelectorAll(sel)].slice(0,48).entries()){if(el.closest('.hero,[data-story-film]')||el.classList.contains('fn-animo-detail'))continue;el.classList.add('fn-animo-detail');el.dataset.animoDetail=type;el.style.setProperty('--animo-side',i%2?'1':'-1');el.style.setProperty('--animo-delay',String((i%4)*.045));details.push({el,top:0,h:1,last:-1})}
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
// Story choreography is pure scroll progress. A persistent set of prints
// moves through the same physical stage instead of switching between pages.
const lerp=(a,b,p)=>a+(b-a)*p;
function pose(p,keys){
 if(p<=keys[0][0])return keys[0].slice(1);
 for(let i=1;i<keys.length;i++){const a=keys[i-1],b=keys[i];if(p<=b[0]){const q=ease((p-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>lerp(v,b[j+1],q))}}
 return keys[keys.length-1].slice(1);
}
// Values: x/y as stage fractions, scale, rotation, hinge rotation, opacity, slit.
const prints=[
 [[0,0,0,.82,0,0,0,50],[.075,0,0,.82,0,0,1,49.5],[.235,0,.045,1.05,0,0,1,0],[.32,0,.025,1.02,0,0,1,0],[.48,-.265,.10,.64,-4,17,1,0],[.56,-.265,.085,.64,-2,5,1,0],[.68,-.58,-.07,.64,-21,-72,0,0],[1,-.58,-.07,.64,-21,-72,0,0]],
 [[0,.36,.17,.68,10,-45,0,0],[.255,.31,.17,.70,7,-45,0,0],[.365,.21,.085,.79,3,-28,1,0],[.48,0,.045,.72,0,0,1,0],[.56,0,.045,.72,0,0,1,0],[.69,0,-.35,.64,3,-84,0,0],[1,0,-.35,.64,3,-84,0,0]],
 [[0,.40,.20,.58,17,-64,0,0],[.30,.40,.20,.58,17,-64,0,0],[.41,.34,.14,.64,10,-35,1,0],[.50,.265,.10,.64,4,-17,1,0],[.56,.265,.085,.64,2,-5,1,0],[.70,.59,-.04,.62,24,72,0,0],[1,.59,-.04,.62,24,72,0,0]]
];
function storyState(p,mobile){
 p=clamp(p);
 const opening=phase(p,.045,.23),line=phase(p,.015,.10),titleAlpha=1-phase(p,.17,.28);
 const mid=phase(p,.31,.44)*(1-phase(p,.57,.68)),person=phase(p,.63,.84),close=phase(p,.72,.90);
 return {
 p,line,lineAlpha:1-phase(p,.17,.26),split:opening*100,titleScale:1-opening*.08,openAlpha:titleAlpha,
 middleY:lerp(-.30,mobile?-.30:-.31,phase(p,.31,.44))-.055*(1-phase(p,.31,.44)),middleAlpha:mid,middleScale:lerp(.92,1,phase(p,.31,.45)),
 prints:prints.map((k,i)=>{let [x,y,s,r,t,a,c]=pose(p,k);if(mobile){x*=.54;y+=i===0?0:i===1?-.04:.09;s*=lerp(1,.88,phase(p,.32,.48));r*=.75}return {x,y,s,r,t,a,c,caption:phase(p,.23,.32)*(1-phase(p,.60,.68))}}),
 personX:mobile?0:lerp(.45,.24,person),personY:mobile?lerp(.20,-.19,person):lerp(.14,0,person),personScale:lerp(.84,1,person),personAlpha:person,personCut:lerp(35,0,person),
 closeX:mobile?0:lerp(-.35,-.24,close),closeY:mobile?lerp(.40,.25,close):lerp(.12,0,close),closeAlpha:close
 };
}
function measureFilm(item,y){
 item.pinned=getComputedStyle(item.stage).position==='sticky';
 item.top=item.el.getBoundingClientRect().top+y-(item.pinned?(parseFloat(getComputedStyle(item.stage).top)||0):0);
 item.travel=Math.max(1,item.el.offsetHeight-item.stage.offsetHeight);
 item.w=item.stage.clientWidth;item.h=item.stage.clientHeight;item.last=-1;
}
function prop(el,k,v){el.style.setProperty('--story-'+k,String(v))}
function visible(el,k,a){prop(el,k+'-alpha',f(a));prop(el,k+'-vis',a>.003?'visible':'hidden')}
function updateFilm(item,y,h,disabled){
 const pinned=!disabled&&g.innerHeight>=500;
 if(pinned!==item.pinned)measureFilm(item,y);
 if(disabled||!item.pinned){
  item.el.removeAttribute('data-story-progress');item.middle.removeAttribute('aria-hidden');item.close.removeAttribute('aria-hidden');item.close.inert=false;item.person.removeAttribute('aria-hidden');
  for(const el of item.prints)el.removeAttribute('aria-hidden');
  return;
 }
 const p=clamp((y-item.top)/item.travel);if(Math.abs(p-item.last)<.00025)return;item.last=p;
 const s=storyState(p,item.w<=760),stage=item.stage,w=item.w,H=item.h;
 item.el.dataset.storyProgress=p.toFixed(4);
 for(const [k,v] of Object.entries({p:s.p,line:s.line,'line-alpha':s.lineAlpha,split:s.split,'title-scale':s.titleScale,'open-alpha':s.openAlpha,'middle-y':f(s.middleY*H)+'px','middle-scale':s.middleScale,'person-x':f(s.personX*w)+'px','person-y':f(s.personY*H)+'px','person-scale':s.personScale,'person-cut':f(s.personCut)+'%','close-x':f(s.closeX*w)+'px','close-y':f(s.closeY*H)+'px'}))prop(stage,k,v);
 visible(stage,'middle',s.middleAlpha);visible(stage,'person',s.personAlpha);visible(stage,'close',s.closeAlpha);
 for(const [i,el] of item.prints.entries()){
  const a=s.prints[i];for(const [k,v] of Object.entries({x:f(a.x*w)+'px',y:f(a.y*H)+'px',scale:a.s,r:f(a.r)+'deg',turn:f(a.t)+'deg',alpha:a.a,cut:f(a.c)+'%',caption:a.caption,vis:a.a>.003?'visible':'hidden'}))prop(el,k,v);
  el.setAttribute('aria-hidden',String(a.a<.05));el.style.zIndex=String(i===0?3:2);
 }
 item.middle.setAttribute('aria-hidden',String(s.middleAlpha<.05));item.person.setAttribute('aria-hidden',String(s.personAlpha<.05));item.close.setAttribute('aria-hidden',String(s.closeAlpha<.05));item.close.inert=s.closeAlpha<.05;
}
g.FieldAnimorio=Object.freeze({mount,measure,update,clean});
})(globalThis);
