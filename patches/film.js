const scenes=[...document.querySelectorAll('[data-film-scene]')];
const extras=[...document.querySelectorAll('[data-thread-chapter]:not([data-film-scene])')];
const root=document.documentElement;
const toggle=document.querySelector('.film-toggle');
const reduce=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{n=clamp(n);return n*n*(3-2*n)};
let optedOut=false,raf=0,active=null,geometry=[],enabled=false;
try{optedOut=localStorage.getItem('portfolio-film-reduced')==='1'}catch{}
function property(el,name,value){el.style.setProperty(name,value)}
function measure(){
 if(!enabled)return;
 const desktop=innerWidth>960&&innerHeight>650;
 for(const el of scenes)el.classList.toggle('film-sticky',desktop);
 // Short windows and zoomed content must remain fully scrollable.
 for(const el of scenes)if(el.classList.contains('film-sticky')&&el.querySelector('.film-scene').offsetHeight>innerHeight*.86)el.classList.remove('film-sticky');
 geometry=[...scenes,...extras].map(el=>{const r=el.getBoundingClientRect();return {el,top:r.top+scrollY,height:r.height,sticky:el.classList.contains('film-sticky'),film:el.hasAttribute('data-film-scene')}});
 schedule();
}
function render(){
 raf=0;if(!enabled||document.hidden)return;
 const y=scrollY,vh=innerHeight,center=y+vh*.52;
 let closest=null,dist=Infinity;
 for(const g of geometry){
   const {el,top,height,sticky,film}=g;
   const near=top+height>y-vh*.5&&top<y+vh*1.5;
   if(!near){if(top+height<y){property(el,'--thread-progress','1')}else{property(el,'--thread-progress','0')}continue}
   const d=Math.abs(top+height*.42-center);
   if(top+height>y&&top<y+vh&&d<dist){dist=d;closest=el}
   const p=clamp((center-top)/Math.max(1,height));
   property(el,'--thread-progress',p.toFixed(3));
   if(!film)continue;
   // Long entrance, generous readable hold, outgoing handoff. Reversible.
   const t=sticky?clamp((y-(top-vh*.72))/(height+vh*.44)):clamp((y-(top-vh*.85))/(height+vh*.55));
   const intro=ease(t/.37),copy=ease((t-.08)/.30),out=ease((t-.72)/.28);
   const dir=Number(el.dataset.filmScene)%2?-1:1;
   const strength=sticky?1:.36;
   property(el,'--film-x',((dir*(1-intro)*148-dir*out*78)*strength).toFixed(1)+'px');
   property(el,'--film-y',(((1-intro)*100-out*64)*strength).toFixed(1)+'px');
   property(el,'--film-scale',(1-((1-intro)*.25+out*.12)*strength).toFixed(4));
   property(el,'--film-rotate',((dir*(1-intro)*7-dir*out*4)*strength).toFixed(2)+'deg');
   property(el,'--film-wipe',((1-intro)*55).toFixed(2)+'%');
   property(el,'--film-copy-y',(((1-copy)*120-out*66)*strength).toFixed(1)+'px');
   property(el,'--film-copy-opacity',(.15+.85*copy-.5*out).toFixed(3));
   property(el,'--film-media-opacity',(.28+.72*intro-.28*out).toFixed(3));
   property(el,'--film-title-x',((t-.5)*-200*dir).toFixed(1)+'px');
   property(el,'--film-title-y',((t-.5)*-100).toFixed(1)+'px');
   property(el,'--film-art-x',((t-.5)*-160*dir).toFixed(1)+'px');
   property(el,'--film-art-rotate',((t-.5)*-64*dir).toFixed(2)+'deg');
   property(el,'--film-art-scale',(.68+.68*t).toFixed(3));
   property(el,'--film-draw',clamp(t*1.65).toFixed(3));
   property(el,'--film-p',t.toFixed(3));
 }
 if(active!==closest){active?.removeAttribute('data-thread-current');closest?.setAttribute('data-thread-current','');active=closest}
}
function schedule(){if(enabled&&!raf&&!document.hidden)raf=requestAnimationFrame(render)}
function sync(){
 enabled=!reduce.matches&&!optedOut&&scenes.length===7;
 root.classList.toggle('film-on',enabled);
 if(toggle){toggle.hidden=reduce.matches;toggle.textContent=optedOut?'Enable motion':'Reduce motion';toggle.setAttribute('aria-pressed',String(optedOut))}
 if(!enabled){if(raf)cancelAnimationFrame(raf);raf=0;for(const el of [...scenes,...extras]){el.classList.remove('film-sticky');el.removeAttribute('data-thread-current');for(const name of [...el.style])if(name.startsWith('--film-')||name==='--thread-progress')el.style.removeProperty(name)}active=null;return}
 measure();
}
toggle?.addEventListener('click',()=>{optedOut=!optedOut;try{localStorage.setItem('portfolio-film-reduced',optedOut?'1':'0')}catch{}sync()});
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',measure,{passive:true});
addEventListener('pageshow',sync);
addEventListener('load',measure,{once:true});
document.fonts?.ready.then(measure);
document.addEventListener('visibilitychange',schedule);
reduce.addEventListener('change',sync);
sync();
