const section=document.querySelector('#project-index');
const original=section?.querySelector('.edition-wrap');
const cards=[...section?.querySelectorAll('.thread-chapter')||[]];
const preference=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
// A shared, continuous timeline: incoming art reaches phase zero exactly at the cut.
function sceneAt(t){const index=Math.min(8,Math.floor(t)),phase=clamp(t-index),mix=index===8?0:smooth((phase-.48)/.52);return {index,phase,mix,next:Math.min(8,index+1),incomingPhase:0};}
function advance(current,target,dt){return Math.abs(current-target)<.00008?target:current+(target-current)*(1-Math.exp(-Math.min(50,Math.max(0,dt))/105));}
const root=document.documentElement;
const palette=[
 ['#e9e8dd','#191f18','#73845b','#4b5945','#818d73'],
 ['#171e24','#f2eee3','#a3c2d2','#c6d2d4','#536879'],
 ['#dfe5d2','#17231b','#637b45','#42563b','#8d9e7a'],
 ['#eee1cb','#292419','#a2683b','#71513b','#ad8965'],
 ['#192b29','#ebeee1','#9fcbb5','#bdcdc1','#62837a'],
 ['#e8e6d7','#20261d','#657e54','#4d6144','#9aa58d'],
 ['#272423','#f2e7d8','#d7a38a','#d8c4b5','#806e62'],
 ['#dedee9','#242537','#7475ab','#4e5179','#999bb9'],
 ['#181d17','#f1eee3','#b1c991','#c1c9b8','#657451']
];
const words=['WORK','B.R.A.C.E.','LERNIO','BRAYRO','CIRCUIT','CAMPUS','FAKHRI','QUIZ','BUILD'];
const artwork='M52 8 91 30v44L52 92 13 74V30zM52 8v44L13 30m39 22 39-22M52 52v40M27 24l50 29m-50 13 50-29M8 52h88M52 2v98';
function make(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n}
function diagram(card){
 const a=card?.querySelector('.thread-art');
 if(a){const copy=a.cloneNode(true);copy.setAttribute('class','reel-diagram');return copy}
 const node=document.createElementNS('http://www.w3.org/2000/svg','svg');node.setAttribute('class','reel-diagram');node.setAttribute('viewBox','0 0 104 104');node.setAttribute('aria-hidden','true');node.innerHTML='<circle cx="52" cy="52" r="50" fill="none" stroke="currentColor" stroke-width=".65"/><path class="thread-drawing" pathLength="1" d="'+artwork+'" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>';return node
}
if(section&&original&&cards.length===7){
 let opted=false;try{opted=localStorage.getItem('portfolio-reel-static')==='1'}catch{}
 const stage=make('div','reel-stage');stage.hidden=true;stage.setAttribute('aria-label','Scroll-driven selected work showreel');
 const layers=[];
 function createLayer(i,card){
   const open=i===0,close=i===8,layer=make('section','reel-layer '+(open?'reel-opening':close?'reel-closing':'reel-variant-'+(i-1)));
   ['--bg','--fg','--ink','--muted','--hair'].forEach((p,k)=>layer.style.setProperty(p,palette[i][k]));
   const field=make('div','reel-field');field.setAttribute('aria-hidden','true');field.append(make('div','reel-giant',words[i]),make('div','reel-rings'),diagram(card));
   layer.append(field,make('span','reel-number',String(i).padStart(2,'0')+' / 08'));
   const copy=make('div','reel-copy');
   const kicker=make('p','reel-kicker',open?'SELECTED WORK / 2026':close?'DESIGN × ENGINEERING':card.querySelector('.edition-meta')?.textContent.trim().replace(/\s+/g,' ')||'SELECTED PROJECT');
   const title=make('h2','reel-title');
   if(open){title.append('Built to be ',make('em',null,'used.'))}else if(close){title.append('From idea to ',make('em',null,'interface.'))}else title.textContent=card.querySelector('h3')?.textContent.trim();
   const description=make('p','reel-description',open?'Seven projects. One continuous story of designing and building useful technology. Scroll to advance the film.':close?'Product design, AI systems and full-stack engineering. See the complete archive or start a conversation.':card.querySelector('.edition-card-copy p')?.textContent.trim());
   copy.append(kicker,title,description);
   if(card){const image=make('figure','reel-image');const img=card.querySelector('.edition-media img').cloneNode(true);img.removeAttribute('loading');img.decoding='async';image.append(img);layer.append(image);const tags=make('p','reel-tags',[...card.querySelectorAll('.edition-tags span')].map(n=>n.textContent).join(' / '));if(tags.textContent)copy.append(tags)}
   if(!open){const link=make('a','reel-link',close?'Explore all projects':'Read case study');link.href=close?'/projects/#archive':card.querySelector('.edition-media').getAttribute('href');const arrow=make('span',null,'↗');arrow.setAttribute('aria-hidden','true');link.append(arrow);copy.append(link)}
   layer.append(copy);layer.inert=true;layer.setAttribute('aria-hidden','true');stage.append(layer);layers.push(layer);
 }
 createLayer(0);cards.forEach((card,i)=>createLayer(i+1,card));createLayer(8);
 const ui=make('div','reel-ui');const top=make('div','reel-ui-top'),bottom=make('div','reel-ui-bottom');
 top.append(make('span',null,'YASH GANESH / SELECTED WORK'));
 const controls=make('div','reel-ui-controls');
 const list=make('button',null,'List view');list.type='button';
 const skip=make('a',null,'Skip film ↘');skip.href='#reel-after';
 controls.append(list,skip);top.append(controls);
 const now=make('span',null,'00 / 08 — INTRO');
 const dots=make('div','reel-ui-dots');dots.setAttribute('aria-label','Jump to scene');
 const dotButtons=layers.map((_,i)=>{const b=make('button');b.type='button';b.setAttribute('aria-label','Jump to '+(i===0?'introduction':i===8?'conclusion':words[i]));dots.append(b);return b});
 const progress=make('div','reel-ui-progress');progress.setAttribute('aria-hidden','true');progress.append(make('i'));
 bottom.append(now,dots,make('span',null,'SCROLL ↕'),progress);ui.append(top,bottom);stage.append(ui);
 section.append(stage);
 const after=document.querySelector('.edition-expertise');if(after){after.id='reel-after';after.tabIndex=-1;after.classList.add('reel-static-anchor')}
 const fallback=make('button','reel-fallback-switch','Play full-screen project film');fallback.type='button';fallback.hidden=true;original.insertBefore(fallback,original.firstChild);
 let enabled=false,raf=0,topY=0,travel=1,active=-1,viewHeight=1,viewportWidth=1,lastTime=-1,displayPos=null,lastFrame=0,measureRaf=0;
 const stageStyle=stage.style;
 function set(el,key,v){if(el.style.getPropertyValue(key)!==v)el.style.setProperty(key,v)}
 function measure(){
   if(!enabled)return;
   const height=stage.offsetHeight,width=stage.offsetWidth;
   if(!height||!width)return;
   viewHeight=height;viewportWidth=width;
   // Stable small-viewport height, slightly longer transitions, no per-scroll layout writes.
   const total=Math.round(viewHeight*(1+8*1.28+0.65))+'px';
   if(section.style.height!==total)section.style.height=total;
   topY=section.getBoundingClientRect().top+scrollY;
   travel=Math.max(1,section.offsetHeight-viewHeight);
   if(displayPos===null)displayPos=clamp((scrollY-topY)/travel);
   lastTime=-1;schedule();
 }
 function requestMeasure(){if(!enabled||measureRaf)return;measureRaf=requestAnimationFrame(()=>{measureRaf=0;measure()})}
 function animateLayer(i,p,entry,exit,mask,side){
   const el=layers[i],dir=i%2?1:-1,mobile=viewportWidth<=900;
   const a=1-entry,b=exit;
   const v=mobile?.48:1;
   set(el,'--mask',side==='right'?mask.toFixed(2)+'%':'0%');
   set(el,'--mask-left',side==='left'?mask.toFixed(2)+'%':'0%');
   set(el,'--image-x',(dir*(a*viewHeight*.35-b*viewHeight*.16)*v).toFixed(1)+'px');
   set(el,'--image-y',((a*viewHeight*.22-b*viewHeight*.12)*v).toFixed(1)+'px');
   set(el,'--image-rot',(dir*(a*14-b*7)*v).toFixed(2)+'deg');
   set(el,'--image-scale',(1-a*.32-b*.16).toFixed(3));
   set(el,'--photo-wipe',(a*30).toFixed(2)+'%');
   set(el,'--copy-y',((a*viewHeight*.13-b*viewHeight*.08)*v).toFixed(1)+'px');
   set(el,'--copy-alpha',(.12+.88*entry-.35*exit).toFixed(3));
   set(el,'--type-x',(dir*(a*96-b*42)*v).toFixed(1)+'px');
   set(el,'--type-y',((a*90-b*36)*v).toFixed(1)+'px');
   set(el,'--big-x',((p-.5)*viewportWidth*.22*dir).toFixed(1)+'px');
   set(el,'--big-y',((.5-p)*viewHeight*.23).toFixed(1)+'px');
   set(el,'--big-scale',(.90+.21*p).toFixed(3));
   set(el,'--art-x',((.5-p)*viewportWidth*.20*dir).toFixed(1)+'px');
   set(el,'--art-y',((p-.5)*viewHeight*.18).toFixed(1)+'px');
   set(el,'--art-rotate',((p-.5)*102*dir).toFixed(2)+'deg');
   set(el,'--art-scale',(.72+.58*p).toFixed(3));
   set(el,'--trace',smooth(p*1.8+.10).toFixed(3));
 }
 function draw(nowTime){
   raf=0;if(!enabled||document.hidden)return;
   const raw=(scrollY-topY)/travel,target=clamp(raw);
   const dt=lastFrame?nowTime-lastFrame:16.7;lastFrame=nowTime;
   // Preserve native scrolling; only the animation playhead is damped. Never lag outside the pinned section.
   if(displayPos===null||raw<=0||raw>=1)displayPos=target;
   else displayPos=advance(displayPos,target,dt);
   const pos=displayPos,t=pos*8.6;
   const moving=Math.abs(displayPos-target)>.00008;
   if(Math.abs(t-lastTime)<.00005){if(moving)schedule();else lastFrame=0;return}
   lastTime=t;
   const {index:idx,phase:f,mix:blend,next,incomingPhase}=sceneAt(t);
   const current=blend>.52?next:idx;
   for(let i=0;i<layers.length;i++){
     const el=layers[i],visible=i===idx||(i===next&&next!==idx&&blend>0);
     el.classList.toggle('is-visible',visible);el.classList.toggle('is-current',i===current);
     if(active!==current){if(i===current){el.inert=false;el.removeAttribute('aria-hidden')}else{el.inert=true;el.setAttribute('aria-hidden','true')}}
     if(!visible)continue;
     el.style.zIndex=i===next&&next!==idx?'2':'1';
     if(i===idx){animateLayer(i,f,1,blend,0,'right')}
     else{animateLayer(i,incomingPhase, smooth(blend*1.35),0,(1-blend)*100,i%2?'right':'left')}
   }
   if(active!==current){active=current;now.textContent=String(current).padStart(2,'0')+' / 08 — '+(current===0?'INTRO':words[current]);dotButtons.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)))}
   stageStyle.setProperty('--reel-progress',pos.toFixed(4));
   if(moving)schedule();else lastFrame=0;
 }
 function schedule(){if(enabled&&!raf&&!document.hidden)raf=requestAnimationFrame(draw)}
 function canPlay(){return !preference.matches&&!opted&&innerHeight>=540&&innerWidth>=320}
 function sync(){
   const play=canPlay();
   if(play===enabled&&play){requestMeasure();return}
   enabled=play;root.classList.toggle('reel-on',play);stage.hidden=!play;original.hidden=play;fallback.hidden=preference.matches||innerHeight<540;
   if(!play){section.style.removeProperty('height');if(raf)cancelAnimationFrame(raf);if(measureRaf)cancelAnimationFrame(measureRaf);raf=measureRaf=0;displayPos=null;lastFrame=0;lastTime=-1;layers.forEach(el=>{el.classList.remove('is-visible','is-current');el.inert=true;el.setAttribute('aria-hidden','true')});active=-1;return}
   measure();
 }
 function setOpt(value){opted=value;try{localStorage.setItem('portfolio-reel-static',value?'1':'0')}catch{}sync();section.scrollIntoView({block:'start',behavior:'instant'});(value?fallback:list).focus({preventScroll:true})}
 list.addEventListener('click',()=>setOpt(true));fallback.addEventListener('click',()=>setOpt(false));
 dotButtons.forEach((b,i)=>b.addEventListener('click',()=>{const t=i===8?8.18:i+.18;displayPos=t/8.6;lastTime=-1;scrollTo({top:topY+travel*displayPos,behavior:'instant'});schedule()}));
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',sync,{passive:true});addEventListener('pageshow',sync);addEventListener('load',requestMeasure,{once:true});document.fonts?.ready.then(requestMeasure);preference.addEventListener('change',sync);document.addEventListener('visibilitychange',()=>{lastTime=-1;lastFrame=0;displayPos=null;if(!document.hidden){displayPos=clamp((scrollY-topY)/travel);requestMeasure()}});
 if('ResizeObserver' in window){const ro=new ResizeObserver(requestMeasure);ro.observe(stage)}
 sync();
}
