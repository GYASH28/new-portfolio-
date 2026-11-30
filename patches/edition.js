// Progressive enhancement: no floating control obscuring content (UI-090).
// Original in-page project links, navigation and contact actions remain intact.
const main=document.querySelector('main');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let progress,raf=0;
function update(){
  raf=0;
  if(!progress||document.hidden||reduced.matches)return;
  const max=document.documentElement.scrollHeight-innerHeight;
  const fraction=max>0?Math.max(0,Math.min(1,scrollY/max)):0;
  progress.firstElementChild.style.transform='scaleX('+fraction+')';
}
function schedule(){
  if(!raf&&progress&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(update);
}
function sync(){
  if(!main)return;
  if(reduced.matches){
    if(raf)cancelAnimationFrame(raf);raf=0;
    progress?.remove();progress=null;return;
  }
  if(!progress){
    progress=document.createElement('div');
    progress.className='edition-progress';
    progress.setAttribute('aria-hidden','true');
    progress.append(document.createElement('span'));
    document.body.append(progress);
  }
  schedule();
}
if(main){
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('pageshow',sync);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',sync);
  sync();
}
