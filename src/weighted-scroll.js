/* Full-distance wheel input with time-based settling. Native document scroll
   remains authoritative; the page surface deforms without changing its layout. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gain=()=>1;
const accumulate=(target,delta,limit)=>clamp(target+delta,0,Math.max(0,limit));
function advance(position,target,dt){const next=position+(target-position)*(1-Math.exp(-Math.min(80,Math.max(1,dt))/180));return Math.abs(target-next)<.65?target:next}
function stretchTarget(velocity){const speed=Math.abs(velocity);return speed<.10?0:clamp(speed/17,0,1)}
function advanceStretch(current,target,dt){
 const next=current+(target-current)*(1-Math.exp(-Math.min(80,Math.max(1,dt))/(target>current?85:170)));
 return target===0&&next<.005?0:next;
}
g.FieldWeightedModel=Object.freeze({gain,advance,accumulate,stretchTarget,advanceStretch});
if(!g.document)return;
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(any-pointer:fine)');
let target=0,position=0,expected=0,active=false,wake=null,max=0;
const enabled=()=>fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!document.hidden&&!document.querySelector('dialog[open],.fn-intro');
function cancel(){active=false;target=position=expected=g.scrollY;resetStretch()}
function connect(callback){wake=callback;cancel()}
function nested(el,dy){for(let n=el;n&&n!==document.body&&n!==root;n=n.parentElement){if(n.matches?.('input,textarea,select,[contenteditable=true],#fn-assistant,dialog'))return true;if(n.scrollHeight>n.clientHeight+2){const s=getComputedStyle(n);if(/auto|scroll|overlay/.test(s.overflowY))return true}}return false}
g.addEventListener('wheel',e=>{
 if(!enabled()||e.defaultPrevented||!e.cancelable||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY||nested(e.target,e.deltaY))return;
 const y=g.scrollY;max=Math.max(0,document.documentElement.scrollHeight-g.innerHeight);
 if(!max)return;
 const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?g.innerHeight:1);
 if(!active||Math.abs(y-expected)>2){position=target=expected=y}
 const next=accumulate(target,dy,max);
 if(next===y&&!active)return;
 e.preventDefault();target=next;active=true;wake?.();
},{passive:false});
function step(dt,limit){
 if(!active)return false;
 if(!enabled()||Math.abs(g.scrollY-expected)>2){cancel();return false}
 target=clamp(target,0,Math.max(0,limit));position=advance(position,target,dt);
 const y=Math.round(position);if(y!==g.scrollY){g.scrollTo({top:y,behavior:'instant'});expected=g.scrollY}
 if(Math.abs(target-position)<.65){active=false;position=target=expected=g.scrollY}
 return active;
}
for(const ev of ['pointerdown','touchstart','keydown','popstate','pagehide','resize'])g.addEventListener(ev,cancel,{passive:true});
document.addEventListener('visibilitychange',cancel);reduce.addEventListener('change',cancel);
// One page-wide composited surface, not selected artwork. Its stable clipping
// wrapper prevents the transformed visual bounds from extending scroll travel.
let surface=null,wrapper=null,elastic=0,origin=0,lastValue='',lastPivot='';
function clearSurface(){
 if(surface&&lastValue){surface.removeAttribute('data-page-stretch');surface.style.removeProperty('--fn-page-elastic');surface.style.removeProperty('--fn-page-pivot')}
 lastValue=lastPivot='';
}
function resetStretch(){elastic=0;clearSurface()}
function measure(){
 clearSurface();
 if(wrapper)origin=wrapper.getBoundingClientRect().top+g.scrollY;
}
function mount(main){
 resetStretch();surface=null;wrapper=null;
 if(!main)return;
 surface=main;wrapper=main.parentElement;
 if(!wrapper.classList.contains('fn-page-scroll-frame')){
  const frame=document.createElement('div');frame.className='fn-page-scroll-frame';
  wrapper.insertBefore(frame,main);frame.append(main);wrapper=frame;
 }
 measure();
}
function stretch(dt,velocity,off){
 if(!surface||off||!fine.matches||reduce.matches){resetStretch();return false}
 // Only real weighted wheel travel drives deformation. Anchor jumps, route
 // restoration, keyboard navigation and scrollbar dragging stay geometrically native.
 const target=active?stretchTarget(velocity):0;
 elastic=advanceStretch(elastic,target,dt);
 if(elastic===0&&target===0){resetStretch();return false}
 if(elastic<.005)return target>0;
 // All sections share the same vertical deformation about the viewport centre.
 const value=elastic.toFixed(3),pivot=(g.scrollY+g.innerHeight*.5-origin).toFixed(1)+'px';
 if(!lastValue)surface.setAttribute('data-page-stretch','');
 if(value!==lastValue){surface.style.setProperty('--fn-page-elastic',value);lastValue=value}
 if(pivot!==lastPivot){surface.style.setProperty('--fn-page-pivot',pivot);lastPivot=pivot}
 return true;
}
g.FieldWeightedScroll=Object.freeze({connect,step,cancel,mount,measure,stretch});
})(globalThis);
