/* Restrained wheel motion: native document position, no transformed scroll
   wrapper, no second RAF, no snap. Touch, keyboard and scrollbars stay native. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gain=d=>Math.abs(d)<40?.82:.62;
function advance(position,target,dt){const next=position+(target-position)*(1-Math.exp(-Math.min(80,Math.max(1,dt))/105));return Math.abs(target-next)<.65?target:next}
g.FieldWeightedModel=Object.freeze({gain,advance});
if(!g.document)return;
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(any-pointer:fine)');
let target=0,position=0,expected=0,active=false,wake=null,max=0;
const enabled=()=>fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!document.hidden&&!document.querySelector('dialog[open],.fn-intro');
function cancel(){active=false;target=position=expected=g.scrollY}
function connect(callback){wake=callback;cancel()}
function nested(el,dy){for(let n=el;n&&n!==document.body&&n!==root;n=n.parentElement){if(n.matches?.('input,textarea,select,[contenteditable=true],#fn-assistant,dialog'))return true;if(n.scrollHeight>n.clientHeight+2){const s=getComputedStyle(n);if(/auto|scroll|overlay/.test(s.overflowY))return true}}return false}
g.addEventListener('wheel',e=>{
 if(!enabled()||e.defaultPrevented||!e.cancelable||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY||nested(e.target,e.deltaY))return;
 const y=g.scrollY;max=Math.max(0,document.documentElement.scrollHeight-g.innerHeight);
 if(!max)return;
 const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?g.innerHeight:1);
 if(!active||Math.abs(y-expected)>2){position=target=expected=y}
 const next=clamp(target+clamp(dy,-g.innerHeight*.65,g.innerHeight*.65)*gain(dy),Math.max(0,y-g.innerHeight*.65),Math.min(max,y+g.innerHeight*.65));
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
// Small elastic deformation on visible artwork only. A single observer
// scopes the effect; no document-scale transforms or per-frame layout reads.
let observer=null,surfaces=new Set(),elastic=0,applied=new Map();
function clearSurface(el){el.style.removeProperty('--elastic');applied.delete(el)}
function mount(main){observer?.disconnect();for(const el of applied.keys())clearSurface(el);surfaces.clear();elastic=0;
 if(!main)return;
 observer=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting)surfaces.add(e.target);else{surfaces.delete(e.target);clearSurface(e.target)}}},{rootMargin:'0px'});
 for(const el of main.querySelectorAll('.exhibit-pin,.fn-story-film,.atlas-chapter,.sp-travel,.dossier-chapter,.about-opening'))observer.observe(el);
}
function stretch(dt,velocity,off){
 const target=off||!fine.matches?0:clamp(Math.abs(velocity)/18,0,1);
 elastic+= (target-elastic)*(1-Math.exp(-Math.min(dt,80)/(target>elastic?85:155)));
 if(off||elastic<.005&&target===0)elastic=0;
 const value=elastic.toFixed(3);
 for(const el of surfaces){if(applied.get(el)!==value){if(elastic===0)clearSurface(el);else{el.style.setProperty('--elastic',value);applied.set(el,value)}}}
 return elastic>.005;
}
g.FieldWeightedScroll=Object.freeze({connect,step,cancel,mount,stretch});
})(globalThis);
