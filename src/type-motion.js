/* Field Notes / editorial type score.
 * Eight original reveal treatments, driven by the existing page scheduler.
 * Text stays in the DOM; no cloned accessible labels, no extra RAF or scroll listener.
 */
(function(g){
'use strict';
const clamp=(v)=>Math.max(0,Math.min(1,v));
function progress(y,h,top){const p=clamp((y+h*.95-top)/Math.max(1,h*.45));return p*p*(3-2*p)}
function stagger(p,lag){return clamp((p-lag)/Math.max(.01,1-lag))}
g.FieldTypeModel=Object.freeze({progress,stagger});
if(!g.document)return;
const d=g.document,root=d.documentElement,ns='http://www.w3.org/2000/svg';
let targets=[],filterHost=null,displacement=null,lastScale=-1;
function fragments(el,sliced){
 const walker=d.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 const words=[];
 for(const n of nodes){
  if(!n.textContent.trim()||n.parentElement.closest('[aria-hidden=true],script,style'))continue;
  const fragment=d.createDocumentFragment();
  for(const word of n.textContent.split(/(\s+)/)){
   if(!word)continue;
   if(/^\s+$/.test(word)){fragment.append(word);continue}
   const span=d.createElement('span');span.className='fn-type-word';
   if(sliced){
    const base=d.createElement('span');base.className='fn-type-base';base.textContent=word;span.append(base);
    for(const side of ['left','right']){
     const piece=d.createElement('span');piece.className='fn-type-slice fn-type-'+side;
     piece.setAttribute('aria-hidden','true');piece.dataset.fragment=word;span.append(piece);
    }
   }else span.textContent=word;
   words.push(span);fragment.append(span);
  }
  n.replaceWith(fragment);
 }
 words.forEach((word,i)=>{
  word.style.setProperty('--type-lag',String(i/Math.max(1,words.length-1)*.22));
  word.style.setProperty('--type-side',i%2?'1':'-1');
 });
}
function makeFilter(){
 if(filterHost)return;
 filterHost=d.createElementNS(ns,'svg');filterHost.setAttribute('aria-hidden','true');
 filterHost.setAttribute('focusable','false');filterHost.setAttribute('width','0');filterHost.setAttribute('height','0');filterHost.classList.add('fn-type-filter');
 const defs=d.createElementNS(ns,'defs'),filter=d.createElementNS(ns,'filter');
 filter.id='fn-type-displace';filter.setAttribute('x','-20%');filter.setAttribute('y','-30%');filter.setAttribute('width','140%');filter.setAttribute('height','160%');
 filter.setAttribute('color-interpolation-filters','sRGB');
 const noise=d.createElementNS(ns,'feTurbulence');noise.setAttribute('type','fractalNoise');noise.setAttribute('baseFrequency','.025 .075');noise.setAttribute('numOctaves','1');noise.setAttribute('seed','17');noise.setAttribute('result','grain');
 displacement=d.createElementNS(ns,'feDisplacementMap');displacement.setAttribute('in','SourceGraphic');displacement.setAttribute('in2','grain');displacement.setAttribute('scale','0');displacement.setAttribute('xChannelSelector','R');displacement.setAttribute('yChannelSelector','G');
 filter.append(noise,displacement);defs.append(filter);filterHost.append(defs);d.body.append(filterHost);
}
function mount(main){
 clean();if(!main)return;
 const rules=[
  ['lead','#source-title','source-opening'],
  ['lead','.source-wall-head h2','source-wall-heading'],
  ['lead','.source-wall-item h3','source-wall'],
  ['lead','#atlas-film-title','opening'],
  ['sliced','.dossier-type h1','page'],
  ['sliced','.exhibit-copy h3','gallery'],
  ['letterbox','.fn-story-middle h2,.fn-story-close h2','story'],
  ['ink','.about-title,.about-spread h2','page'],
  ['fog','.atlas-chapter h2','atlas'],
  ['fog','.sp-world-exit h2','page'],
  ['lead','.atlas-film-project h3','film'],
  ['lead','.sp-stage-top h1','station-title'],
  ['focus','.sp-station-name,.sp-station-tag','station'],
  ['distort','.archive-heading h2','page'],
  ['stretch','.end-title','page'],
  ['lead','.exhibit-header h2','arrival'],
  ['lead','.dossier-chapter .chapter-heading h2','case-chapter'],
  ['lead','.chapter-heading h2,.field-log h2,.section-intro h2,.contact h2,.contact h1,.world-collection-heading h2,.method h2','page'],
  ['focus','.exhibit-copy p','gallery'],
  ['focus','.fn-story-close p','story'],
  ['focus','.chapter-content p,.about-opening-copy > p,.about-spread > div > p,.dossier-type > p','page'],
  ['lead','h1,h2,h3','page']
 ];
 for(const [effect,selector,driver] of rules){
  for(const el of main.querySelectorAll(selector)){
   if(el.hasAttribute('data-type-reveal')||el.closest('.hero,.sr-only,[aria-live],form,.sp-object,.archive-results,.archive-ledger,.fn-story-a11y')||!el.textContent.trim())continue;
   el.dataset.typeReveal=effect;el.dataset.typeDriver=driver;
   if((effect==='lead'||effect==='sliced'||effect==='fog')&&!el.closest('.sp-station-info'))fragments(el,effect==='sliced');
   if(effect==='distort')makeFilter();
   if(driver==='page'||driver==='gallery'||driver==='arrival')targets.push({el,effect,driver,top:0,height:0,last:-1});
  }
 }
}
function clean(){
 for(const t of targets){t.el.style.removeProperty('--type-p');t.el.removeAttribute('data-type-active')}
 targets=[];filterHost?.remove();filterHost=displacement=null;lastScale=-1;
}
function measure(){
 for(const t of targets){t.el.style.removeProperty('--type-p');t.el.removeAttribute('data-type-active');t.el.removeAttribute('data-type-distorting')}
 for(const t of targets){const r=t.el.getBoundingClientRect();t.top=r.top+g.scrollY;t.height=r.height;t.last=-1}
}
const wideGallery=g.matchMedia('(min-width:1051px) and (min-height:701px)');
function update(y,h,off){
 for(const t of targets){
  const gallery=t.driver==='gallery'||t.driver==='arrival';
  if(gallery&&wideGallery.matches&&!off)continue;
  const p=off?1:progress(y,h,t.top);
  const q=Math.round(p*1000)/1000;
  if(q===t.last)continue;
  t.last=q;t.el.style.setProperty(gallery?'--type-fallback-p':'--type-p',String(q));
  const active=!off&&q<1;
  if(t.el.hasAttribute('data-type-active')!==active)t.el.toggleAttribute('data-type-active',active);
  if(t.effect==='distort'&&displacement){
   const distorting=active&&q>0;
   if(t.el.hasAttribute('data-type-distorting')!==distorting)t.el.toggleAttribute('data-type-distorting',distorting);
   const scale=q<=0||q>=1||off?0:Math.round(Math.sin(q*Math.PI)*8*10)/10;
   if(scale!==lastScale){lastScale=scale;displacement.setAttribute('scale',String(scale))}
  }
 }
}
g.FieldTypeMotion=Object.freeze({mount,measure,update,clean});
})(globalThis);
