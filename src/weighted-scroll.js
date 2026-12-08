/* Full-distance wheel input with time-based settling. Native document scroll
   remains authoritative; the page surface deforms without changing its layout. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const gain=()=>1;
const accumulate=(target,delta,limit)=>clamp(target+delta,0,Math.max(0,limit));
function advance(position,target,dt){const next=position+(target-position)*(1-Math.exp(-Math.min(80,Math.max(1,dt))/135));return Math.abs(target-next)<.65?target:next}
function stretchTarget(velocity){const speed=Math.abs(velocity);return speed<.10?0:clamp(speed/17,0,1)}
function advanceStretch(current,target,dt){
 const next=current+(target-current)*(1-Math.exp(-Math.min(80,Math.max(1,dt))/(target>current?85:170)));
 return target===0&&next<.005?0:next;
}
g.FieldWeightedModel=Object.freeze({gain,advance,accumulate,stretchTarget,advanceStretch});
if(!g.document)return;
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(any-pointer:fine)');
let target=0,position=0,expected=0,active=false,wake=null,max=0;
const enabled=()=>fine.matches&&!reduce.matches&&!root.classList.contains('paused')&&!document.hidden&&!root.classList.contains('fn-intro-playing');
function cancel(){active=false;target=position=expected=g.scrollY;resetStretch()}
function connect(callback){wake=callback;cancel()}
let nestedCache=new WeakMap();
function nested(el){if(!el||el.nodeType!==1)return false;if(nestedCache.has(el))return nestedCache.get(el);let found=false;for(let n=el;n&&n!==document.body&&n!==root;n=n.parentElement){if(n.matches?.('input,textarea,select,[contenteditable=true],#fn-assistant,dialog')){found=true;break}const style=getComputedStyle(n);if(/auto|scroll|overlay/.test(style.overflowY)&&n.scrollHeight>n.clientHeight+2){found=true;break}}nestedCache.set(el,found);return found}
g.addEventListener('wheel',e=>{
 if(document.querySelector('dialog[open],.fn-intro')||!enabled()||e.defaultPrevented||!e.cancelable||e.ctrlKey||e.metaKey||e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY||nested(e.target,e.deltaY))return;
 const y=g.scrollY;if(!max)max=Math.max(0,document.documentElement.scrollHeight-g.innerHeight);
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
 max=Math.max(0,limit);target=clamp(target,0,max);position=advance(position,target,dt);
 const y=Math.round(position);if(y!==expected){g.scrollTo({top:y,behavior:'instant'});expected=y}
 if(Math.abs(target-position)<.65){active=false;position=target=expected=g.scrollY}
 return active;
}
for(const ev of ['pointerdown','touchstart','keydown','popstate','pagehide','resize'])g.addEventListener(ev,cancel,{passive:true});
document.addEventListener('visibilitychange',cancel);reduce.addEventListener('change',cancel);
// Scene-local elasticity: only the visible artwork layer stretches. The page,
// sticky containers and their scroll geometry are never transformed.
const elasticArtwork='.ideas-portrait img,.ideas-paper,.ideas-art img,.ideas-disc,.ideas-building,.exhibit-shot img,.capture img,.stage-node svg,.case-hero img,.gallery figure img,.about-photo img';
let surface=null,elastic=0,lastValue='',localLayers=[],previous=null;
function releaseLayer(){
 if(!previous)return;
 previous.el.removeAttribute('data-fn-elastic');
 for(const el of previous.artwork)el.style.removeProperty('--fn-local-stretch');
 previous=null;
 lastValue='';
}
function resetStretch(){elastic=0;releaseLayer()}
function measure(){
 nestedCache=new WeakMap();
 max=Math.max(0,document.documentElement.scrollHeight-g.innerHeight);
 if(!surface)return;
 const y=g.scrollY;
 const known=new Map(localLayers.map(layer=>[layer.el,layer]));
 localLayers=[...surface.querySelectorAll('.hero-pin,.exhibit-pin,.sheet,.end-cover')]
  .filter(el=>!el.parentElement.closest('.sheet,.exhibit-pin,.hero-pin'))
  .map(el=>{
   const r=el.getBoundingClientRect();
   const layer=known.get(el)||{el,artwork:null};
   layer.top=r.top+y;layer.end=r.bottom+y;
   return layer;
  });
 if(previous){
  if(!localLayers.includes(previous))releaseLayer();
  else{
   for(const el of previous.artwork)el.style.removeProperty('--fn-local-stretch');
   previous.artwork=[...previous.el.querySelectorAll(elasticArtwork)];
   for(const el of previous.artwork)el.style.setProperty('--fn-local-stretch',lastValue);
  }
 }
}
function mount(main){resetStretch();surface=main;localLayers=[];if(main)measure()}
function stretch(dt,velocity,off){
 if(!surface||off||!fine.matches||reduce.matches){resetStretch();return false}
 const target=active?stretchTarget(velocity):0;
 elastic=advanceStretch(elastic,target,dt);
 if(elastic===0&&target===0){releaseLayer();return false}
 const center=g.scrollY+g.innerHeight*.5;
 const layer=localLayers.find(x=>center>=x.top&&center<x.end)||null;
 if(layer!==previous){
  releaseLayer();
  previous=layer;
  if(layer){
   layer.artwork=[...layer.el.querySelectorAll(elasticArtwork)];
   layer.el.setAttribute('data-fn-elastic','');
  }
 }
 const value=elastic.toFixed(3);
 if(layer&&value!==lastValue){
  for(const el of layer.artwork)el.style.setProperty('--fn-local-stretch',value);
  lastValue=value;
 }
 return true;
}
g.FieldWeightedScroll=Object.freeze({connect,step,cancel,mount,measure,stretch});
})(globalThis);
