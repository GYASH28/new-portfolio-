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
// Native compositor scrolling. Never intercept wheel events, call scrollTo
// every frame, or scale the entire document. Preserve the public adapter API.
const clear=()=>{const main=g.document.querySelector('#main[data-page-stretch]');if(main){main.removeAttribute('data-page-stretch');main.style.removeProperty('--fn-page-elastic');main.style.removeProperty('--fn-page-pivot')}};
g.FieldWeightedScroll=Object.freeze({connect(){},step(){return false},cancel:clear,mount:clear,measure(){},stretch(){return false}});
})(globalThis);
