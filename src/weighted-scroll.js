/* Native document scrolling drives this decoration. It never handles wheel input. */
(function(g){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function stretchTarget(velocity){const speed=Math.abs(velocity);return speed<.10?0:clamp(speed/17,0,1)}
function advanceStretch(current,target,dt){
 const next=current+(target-current)*(1-Math.exp(-Math.min(80,Math.max(1,dt))/(target>current?85:170)));
 return target===0&&next<.005?0:next;
}
g.FieldScrollSurfaceModel=Object.freeze({stretchTarget,advanceStretch});
if(!g.document)return;
const fine=matchMedia('(any-pointer:fine)');
let lastWheel=-Infinity;
g.addEventListener('wheel',event=>{
 if(event.isTrusted&&!event.defaultPrevented&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey
    &&Math.abs(event.deltaY)>Math.abs(event.deltaX)
    &&!event.target.closest?.('dialog,#fn-assistant,input,textarea,select,[contenteditable=true]')){
  lastWheel=event.timeStamp;
 }
},{passive:true});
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
function resetStretch(){lastWheel=-Infinity;elastic=0;releaseLayer()}
function measure(){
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
function stretch(dt,velocity,y,off){
 if(!surface||off||!fine.matches){resetStretch();return false}
 const target=performance.now()-lastWheel<200?stretchTarget(velocity):0;
 elastic=advanceStretch(elastic,target,dt);
 if(elastic===0&&target===0){releaseLayer();return false}
 const center=y+g.innerHeight*.5;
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
g.FieldScrollSurface=Object.freeze({reset:resetStretch,mount,measure,stretch});
})(globalThis);
