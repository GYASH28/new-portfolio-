const chapters=[...document.querySelectorAll('[data-thread-chapter]')];
const preference=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
const clamp=n=>Math.min(1,Math.max(0,n));
let frame=0,active=null;
const visible=new Set(chapters);
function render(){
 frame=0;if(document.hidden||preference.matches)return;
 const vh=innerHeight,head=vh*.58;
 const measurements=[...visible].map(el=>({el,rect:el.getBoundingClientRect()}));
 let closest=null,distance=Infinity;
 for(const {el,rect} of measurements){
   const d=Math.abs(rect.top+rect.height*.42-head);
   if(rect.bottom>0&&rect.top<vh&&d<distance){closest=el;distance=d;}
 }
 if(active!==closest){active?.removeAttribute('data-thread-current');closest?.setAttribute('data-thread-current','');active=closest}
 for(const {el,rect} of measurements){
   const p=clamp((head-rect.top)/Math.max(1,rect.height));
   const entry=clamp((vh-rect.top)/(vh*.62));
   el.style.setProperty('--thread-progress',p.toFixed(3));
   el.style.setProperty('--thread-ink-progress',Math.max(.64,entry).toFixed(3));
   el.style.setProperty('--thread-shift',((1-entry)*14).toFixed(2)+'px');
   el.style.setProperty('--thread-tilt',((1-entry)*-5).toFixed(2)+'deg');
 }
}
function schedule(){if(!frame&&!document.hidden&&!preference.matches)frame=requestAnimationFrame(render)}
function sync(){
 if(frame)cancelAnimationFrame(frame);frame=0;
 if(preference.matches){active?.removeAttribute('data-thread-current');active=null;for(const el of chapters)for(const p of ['--thread-progress','--thread-ink-progress','--thread-shift','--thread-tilt'])el.style.removeProperty(p);return}
 schedule();
}
if(chapters.length){
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)visible.add(entry.target);else{visible.delete(entry.target);const done=entry.boundingClientRect.bottom<0;entry.target.style.setProperty('--thread-progress',done?'1':'0');entry.target.style.setProperty('--thread-ink-progress','1');entry.target.style.setProperty('--thread-shift','0px');entry.target.style.setProperty('--thread-tilt','0deg');}}schedule()},{rootMargin:'250px 0px'});chapters.forEach(el=>observer.observe(el));}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('pageshow',sync);document.addEventListener('visibilitychange',sync);preference.addEventListener('change',sync);sync();
}