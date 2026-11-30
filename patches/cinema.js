const section=document.querySelector('#project-index'),original=section?.querySelector('.edition-wrap');
const cards=[...section?.querySelectorAll('.edition-card')||[]];
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)};
const advance=(a,b,dt)=>Math.abs(a-b)<.00008?b:a+(b-a)*(1-Math.exp(-Math.min(50,Math.max(0,dt))/110));
function sceneAt(t){const index=Math.min(8,Math.floor(t)),phase=clamp(t-index),mix=index===8?0:smooth((phase-.61)/.39);return {index,phase,mix,next:Math.min(8,index+1),incomingPhase:0}}
const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)');
const dark=['#202223','#f3f0e8','#d0d0c7','#d6bd8b','#64635e'],light=['#efede6','#242725','#51564f','#795b31','#c3c1b7'];
const words=['SELECTED','BRACE','LEARN','STUDIO','CIRCUIT','CAMPUS','CRAFT','PRACTICE','BUILD'];
const paths=['M12 52h80M52 12v80M27 27h50v50H27zM40 40h24v24H40z','M10 20h25v22H10zM68 20h25v22H68zM39 59h26v24H39zM35 31h33M52 31v28','M12 25q20-8 40 3 20-11 40-3v48q-20-8-40 3-20-11-40-3zM52 28v48','M14 18h76v60H14zM14 31h76M23 40h30v27H23zM63 42h18m-18 10h18m-18 10h12','M32 30h40v40H32zM44 42h16v16H44zM32 42H8m24 16H8m64-16h24m-24 16h24M44 30V8m16 22V8M44 70v26m16-26v26','M12 32 52 11l40 21zM19 38h66M25 38v32m18-32v32m18-32v32m18-32v32M13 70h78v9H13z','M23 30h58l9 53H14zM38 30V22a14 14 0 0 1 28 0v8M30 55q22-20 44 0-22 20-44 0z','M20 14h64v76H20zM31 34l5 5 12-15m8 10h18M31 54l5 5 12-15m8 10h18M31 74l5 5 12-15m8 10h18','M52 8 91 30v44L52 96 13 74V30zM52 8v44L13 30m39 22 39-22M52 52v44'];
function make(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
function art(i){const a=document.createElementNS('http://www.w3.org/2000/svg','svg');a.setAttribute('class','reel-figure-art');a.setAttribute('viewBox','0 0 104 104');a.setAttribute('aria-hidden','true');a.innerHTML='<circle cx="52" cy="52" r="49" stroke="currentColor" stroke-width=".35" stroke-dasharray="1 3" fill="none"/><path d="M0 52h104M52 0v104" stroke="currentColor" stroke-width=".35" fill="none"/><path class="trace" pathLength="1" d="'+paths[i]+'" stroke="currentColor" stroke-width=".95" stroke-linejoin="round" stroke-linecap="round" fill="none"/>';return a}
if(section&&original&&cards.length===7){
 let opted=false;try{opted=localStorage.getItem('portfolio-reel-static')==='1'}catch{}
 const stage=make('div','reel-stage');stage.hidden=true;stage.setAttribute('aria-label','Selected work showreel');const layers=[];
 for(let i=0;i<9;i++){
  const cover=i===0||i===8,card=cover?null:cards[i-1],reverse=i===2||i===5||i===7;
  const el=make('section','reel-scene'+(cover?' cover':'')+(reverse?' reverse':''));
  const palette=[0,2,6,8].includes(i)?light:dark;['--bg','--fg','--muted','--accent','--line'].forEach((k,j)=>el.style.setProperty(k,palette[j]));
  const decor=make('div','reel-decor');decor.setAttribute('aria-hidden','true');decor.append(make('div','reel-word',words[i]),art(i));el.append(decor);
  const layout=make('div','reel-layout'),copy=make('div','reel-copy');
  const kicker=make('p','reel-kicker',i===0?'A PORTFOLIO IN SEVEN ACTS':i===8?'DESIGN / ENGINEERING / AI':card.querySelector('.edition-meta span')?.textContent.trim());
  const title=make('h2','reel-title');if(cover){title.append(i===0?'Built to be ':'From idea to ',make('em',null,i===0?'used.':'interface.'))}else title.textContent=card.querySelector('h3').textContent.trim();
  const desc=make('p','reel-desc',i===0?'A collection of real projects, from an AI workspace to learning platforms and client work. Scroll to explore.':i===8?'Explore the complete project archive or continue to the methods behind the work.':card.querySelector('.edition-card-copy p').textContent.trim());
  copy.append(kicker,title,desc);
  if(card){const tags=[...card.querySelectorAll('.edition-tags span')].map(n=>n.textContent).join(' / ');if(tags)copy.append(make('p','reel-tags',tags))}
  if(i!==0){const link=make('a','reel-link',i===8?'Explore all projects':'Read case study');link.href=i===8?'/projects/#archive':card.querySelector('.edition-media').getAttribute('href');link.append(make('span',null,'↗'));copy.append(link)}
  layout.append(copy);
  if(card){const media=make('figure','reel-media'),box=make('div','reel-imagebox'),img=card.querySelector('.edition-media img').cloneNode(true);img.removeAttribute('loading');img.decoding='async';media.style.setProperty('--ratio',String((Number(img.getAttribute('width'))||1600)/(Number(img.getAttribute('height'))||1000)));box.append(img);const cap=make('figcaption','reel-caption');cap.append(make('span',null,'Original project capture'),make('span',null,card.querySelector('.edition-meta span:last-child')?.textContent.trim()||'Project preview'));media.append(box,cap);layout.append(media)}
  el.append(layout);el.inert=true;el.setAttribute('aria-hidden','true');stage.append(el);layers.push(el);
 }
 const top=make('div','reel-bar reel-top'),bottom=make('div','reel-bar reel-bottom'),ctrl=make('div','reel-controls');top.append(make('span',null,'YASH GANESH / SELECTED WORK'));
 const list=make('button',null,'List view'),skip=make('a',null,'Skip film ↘');list.type='button';skip.href='#reel-after';ctrl.append(list,skip);top.append(ctrl);
 const now=make('span',null,'00 / 08 — INTRO'),dots=make('div','reel-dots'),prog=make('div','reel-progress');prog.setAttribute('aria-hidden','true');prog.append(make('i'));
 const buttons=layers.map((_,i)=>{const b=make('button');b.type='button';b.setAttribute('aria-label','Jump to '+words[i]);dots.append(b);return b});bottom.append(now,dots,make('span',null,'SCROLL ↕'),prog);stage.append(top,bottom);section.append(stage);
 const after=document.querySelector('.edition-expertise');if(after){after.id='reel-after';after.tabIndex=-1}
 const fallback=make('button','reel-switch','Play full-screen film');fallback.type='button';fallback.hidden=true;original.prepend(fallback);
 let on=false,raf=0,measureRaf=0,start=0,travel=1,h=1,w=1,pos=null,lastFrame=0,lastT=-1,active=-1;
 function set(el,k,v){v=String(v);if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v)}
 function measure(){if(!on)return;h=stage.offsetHeight;w=stage.offsetWidth;if(!h||!w)return;const height=Math.round(h*11.89)+'px';if(section.style.height!==height)section.style.height=height;start=section.getBoundingClientRect().top+scrollY;travel=Math.max(1,section.offsetHeight-h);if(pos===null)pos=clamp((scrollY-start)/travel);lastT=-1;schedule()}
 function requestMeasure(){if(on&&!measureRaf)measureRaf=requestAnimationFrame(()=>{measureRaf=0;measure()})}
 function animate(el,p,entry,opacity,exit=0){const a=1-entry;set(el,'--opacity',opacity.toFixed(3));set(el,'--art',((p-.5)*w*.085).toFixed(1)+'px');set(el,'--draw',smooth(p*1.25+.2).toFixed(3));set(el,'--enter',(a*20-exit*8).toFixed(1)+'px');set(el,'--media-scale',(1-a*.055-exit*.012).toFixed(3));set(el,'--copy',(a*18-exit*12).toFixed(1)+'px');set(el,'--title-shift',(a*12-exit*7).toFixed(1)+'px');set(el,'--text-alpha',(entry*(1-exit)).toFixed(3));set(el,'--media-alpha',(entry*(1-exit*.85)).toFixed(3))}
 function draw(time){raf=0;if(!on||document.hidden)return;const raw=(scrollY-start)/travel,target=clamp(raw),dt=lastFrame?time-lastFrame:16.7;lastFrame=time;pos=pos===null||raw<=0||raw>=1?target:advance(pos,target,dt);const t=pos*8.6,moving=Math.abs(pos-target)>.00008;if(Math.abs(t-lastT)<.00005){if(moving)schedule();else lastFrame=0;return}lastT=t;
  const {index,phase,mix,next}=sceneAt(t),current=mix>.55?next:index;
  for(let i=0;i<layers.length;i++){const el=layers[i],visible=i===index||(i===next&&next!==index&&mix>0);el.classList.toggle('visible',visible);el.classList.toggle('current',i===current);if(active!==current){el.inert=i!==current;if(i===current)el.removeAttribute('aria-hidden');else el.setAttribute('aria-hidden','true')}if(!visible)continue;set(el,'z-index',i===index?1:2);if(i===index)animate(el,phase,1,1,smooth(mix/.65));else animate(el,0,smooth((mix-.12)/.88),mix)}
  if(active!==current){active=current;now.textContent=String(current).padStart(2,'0')+' / 08 — '+words[current];buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===current)))}set(stage,'--progress',pos.toFixed(4));if(moving)schedule();else lastFrame=0;
 }
 function schedule(){if(on&&!raf&&!document.hidden)raf=requestAnimationFrame(draw)}
 function sync(){const play=!reduce.matches&&!opted&&innerHeight>=580&&innerWidth>=320;if(play===on&&play){requestMeasure();return}on=play;root.classList.toggle('reel-on',play);stage.hidden=!play;original.hidden=play;fallback.hidden=reduce.matches||innerHeight<580;if(!play){section.style.removeProperty('height');if(raf)cancelAnimationFrame(raf);if(measureRaf)cancelAnimationFrame(measureRaf);raf=measureRaf=0;pos=null;lastFrame=0;lastT=-1;active=-1;return}measure()}
 function opt(value){opted=value;try{localStorage.setItem('portfolio-reel-static',value?'1':'0')}catch{}sync();section.scrollIntoView({block:'start',behavior:'instant'});(value?fallback:list).focus({preventScroll:true})}
 list.addEventListener('click',()=>opt(true));fallback.addEventListener('click',()=>opt(false));buttons.forEach((b,i)=>b.addEventListener('click',()=>{pos=(i+.18)/8.6;lastT=-1;scrollTo({top:start+travel*pos,behavior:'instant'});schedule()}));
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',sync,{passive:true});addEventListener('pageshow',sync);addEventListener('load',requestMeasure,{once:true});document.fonts?.ready.then(requestMeasure);reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',()=>{lastT=-1;lastFrame=0;pos=null;if(!document.hidden)requestMeasure()});if('ResizeObserver'in window)new ResizeObserver(requestMeasure).observe(stage);sync();
}
