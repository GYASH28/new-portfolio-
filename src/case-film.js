/* Case film — native adaptations of Aceternity UI's Container Scroll
 * Animation and Sticky Scroll Reveal, both listed on 21st.dev.
 * Source references in docs/case-motion-sources.md.
 * The existing document scheduler owns time; no nested scroll or runtime.
 */
(function(g){
'use strict';
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const phase=(p,a,b)=>ease((p-a)/(b-a));
function opening(p,group){
 p=clamp(p);const settle=phase(p,0,.65);
 const pitch={web:13,education:8,engineering:18,ai:10}[group]??13;
 const yaw={web:0,education:-3,engineering:4,ai:-5}[group]??0;
 const expand=phase(p,.20,.77),exit=phase(p,.88,1);
 return {pitch:pitch*(1-settle),yaw:yaw*(1-settle),scale:.93+.07*settle,title:phase(p,.28,1),focus:2.5*(1-settle),exit,expand,copy:phase(p,.12,.48),gate:phase(p,.78,1)};
}
function mediaScore(y,h,top,height){const p=clamp((y+h*.82-top)/Math.max(1,h*.64));return phase(p,.03,.95)}
function beat(y,h,top,height){const p=phase((y+h-top)/Math.max(1,h),.08,.67);const read=clamp((y+h*.46-top)/Math.max(1,height));return {p,read}}
g.FieldCaseModel=Object.freeze({opening,beat,mediaScore});
if(!g.document)return;
let mediaListeners=null,dossier=null,hero=null,stage=null,chapters=[],photos=[],beats=[],heroTop=0,travel=1,group='web',last=-1;
function mount(main){
 clean();dossier=main.querySelector('.case-dossier');if(!dossier)return;
 group=dossier.dataset.caseGroup;
 hero=dossier.querySelector('.case-film-opening');stage=hero?.querySelector('.dossier-opening');
 chapters=[...dossier.querySelectorAll('.dossier-chapter')].map(el=>({el,top:0,h:1,last:-1,read:-1}));
 beats=[...dossier.querySelectorAll('.chapter-content > p,.chapter-content > ul,.chapter-content > .fn-diagram,.chapter-content > .fn-decision,.decision-register .point,.flow-stop')].map(el=>({el,top:0,h:1,last:-1}));
 photos=[...dossier.querySelectorAll('.chapter-exhibit,.dossier-gallery .dossier-photo,.dossier-facts,.dossier-next,.world-case-related')].map(el=>({el,top:0,h:1,last:-1}));
 mediaListeners=new AbortController();
 for(const im of dossier.querySelectorAll('.dossier-device img,.dossier-photo img,.next-print img')){
  const sync=()=>{
   const width=im.naturalWidth||Number(im.getAttribute('width'));
   const height=im.naturalHeight||Number(im.getAttribute('height'));
   if(width>0&&height>0){
    const frame=im.closest('.dossier-device,.dossier-photo,.next-print');
    frame?.style.setProperty('--proof-ratio',String(width/height));
   }
  };
  sync();im.addEventListener('load',sync,{signal:mediaListeners.signal});
 }
 dossier.setAttribute('data-case-film-ready','');
}
function measure(){
 if(!dossier)return;
 if(hero&&stage){const copy=stage.querySelector('.dossier-type');stage.removeAttribute('data-case-fit');if(copy&&stage.classList.contains('has-evidence')&&copy.offsetHeight>stage.clientHeight*.73)stage.setAttribute('data-case-fit','natural');const r=hero.getBoundingClientRect();heroTop=r.top+g.scrollY;travel=Math.max(1,hero.offsetHeight-stage.offsetHeight);last=-1}
 for(const t of [...chapters,...photos,...beats]){const r=t.el.getBoundingClientRect();t.top=r.top+g.scrollY;t.h=r.height;t.last=-1;t.read=-1}
}
function update(y,h,off){
 if(!dossier)return;
 if(hero&&stage){
  const p=off?1:clamp((y-heroTop)/travel),q=Math.round(p*1000)/1000;
  if(q!==last){last=q;const s=opening(q,group);for(const [k,v] of Object.entries({p:q,pitch:s.pitch+'deg',yaw:s.yaw+'deg',scale:s.scale,focus:s.focus+'px',title:s.title,exit:s.exit,expand:s.expand,copy:s.copy,gate:s.gate}))stage.style.setProperty('--case-'+k,String(v));stage.querySelector('.dossier-type')?.toggleAttribute('data-copy-hidden',!off&&s.copy>.99)}
 }
 for(const t of chapters){const b=beat(y,h,t.top,t.h),p=off?1:Math.round(b.p*1000)/1000,r=off?1:Math.round(b.read*1000)/1000;
  if(p!==t.last){t.last=p;t.el.style.setProperty('--case-reveal',String(p))}
  if(r!==t.read){t.read=r;t.el.style.setProperty('--case-read',String(r))}
 }
 for(const t of photos){const p=off?1:Math.round(mediaScore(y,h,t.top,t.h)*1000)/1000;if(p!==t.last){t.last=p;t.el.style.setProperty('--case-reveal',String(p))}}
 for(const t of beats){const p=off?1:Math.round(phase((y+h-t.top)/Math.max(1,h),.04,.44)*1000)/1000;if(p!==t.last){t.last=p;t.el.style.setProperty('--case-beat',String(p))}}
}
function clean(){mediaListeners?.abort();mediaListeners=null;dossier?.removeAttribute('data-case-film-ready');dossier=hero=stage=null;chapters=[];photos=[];beats=[];last=-1}
g.FieldCaseFilm=Object.freeze({mount,measure,update,clean});
})(globalThis);
