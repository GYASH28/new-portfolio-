// Each joint is animated relative to its attachment on the 320 × 374 drawing.
export function puppet(stage){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let pose='closed',rig,turn=0;
 const still=()=>reduced.matches||document.documentElement.classList.contains('paused');
 function sync(){
  stage.dataset.pose=pose;
  stage.toggleAttribute('data-rest',still()||document.hidden||pose==='closed');
 }
 function set(next){
  pose=next;
  sync();
 }
 async function load(){
  const response=await fetch(new URL('./pip.svg',import.meta.url));
  if(!response.ok)return;
  const svg=new DOMParser().parseFromString(await response.text(),'image/svg+xml').documentElement;
  if(svg.localName!=='svg')return;
  svg.setAttribute('aria-hidden','true');
  rig=stage.appendChild(document.importNode(svg,true));
  sync();
 }
 load().catch(()=>{}); // The static portrait is present even if loading the rig fails.
 reduced.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 const panel=stage.closest('dialog');
 function look(x,y){
  if(!rig||still())return;
  const clamp=n=>Math.max(-1,Math.min(1,n));
  rig.style.setProperty('--pip-turn',clamp(x)*4+'deg');
  rig.style.setProperty('--pip-look',clamp(x)*3+'px');
  rig.style.setProperty('--pip-lift',clamp(y)*2+'px');
 }
 panel.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||turn||still())return;
  turn=requestAnimationFrame(()=>{
   turn=0;
   const r=stage.getBoundingClientRect();
   look((e.clientX-r.left-r.width/2)/145,(e.clientY-r.top-r.height*.4)/125);
  });
 });
 panel.addEventListener('pointerleave',()=>look(0,0));
 sync();
 return set;
}
