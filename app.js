'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), pad=n=>String(n).padStart(2,'0'), clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), asset=p=>{const v=ASSETS[p]||p;return typeof v==='string'&&v.startsWith('assets/')?'/'+v:v}, project=s=>PROJECTS.find(p=>p.slug===s), feat=['brace','lernio-ai','circuitforge','brayro-ai','merit-os'].map(project), groupNames={web:'Web & product',education:'Education',engineering:'Engineering',ai:'AI & automation'}, groups=[...new Set(PROJECTS.map(p=>p.archive?.group).filter(Boolean))], mail='yash.k.ganesh@gmail.com', main=$('#main'), root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)'), touch=matchMedia('(pointer:coarse)');
const img=(path,alt='',extra='')=>{const src=asset(path),size=globalThis.FIELD_NOTE_IMAGE_SIZES?.[src];const dims=size&&Number.isInteger(size[0])&&Number.isInteger(size[1])?' width="'+size[0]+'" height="'+size[1]+'"':'';return `<img src="${E(src)}" alt="${E(alt)}"${dims} decoding="async" ${extra}>`}, link=p=>`#project/${p.slug}`, safeUrl=s=>typeof s==='string'&&(/^(https:\/\/|mailto:|#project\/)/.test(s))?s:'#projects', stamp=(num,label,side='FIELD NOTES / 2026')=>`<div class="sheet-head mono"><span class="stamp">SHEET ${num} / ${label}</span><span>${side}</span></div>`, title=(a,b)=>`${a} <em>${b}</em>`, noImage=p=>`<div class="no-capture"><strong>${E(p.name.split(' ').slice(0,2).join(' '))}</strong><span>PROJECT RECORD / SOURCE LINKS</span></div>`;
function card(p,i){const im=p.images?.[0];return `<a class="case-file" href="${link(p)}" data-project="${E(p.slug)}" data-probe="VIEW"><span class="file-no" aria-hidden="true">${pad(i+1)}</span><span class="file-tab">FILE ${pad(i+1)} / ${E(p.archive?.group||p.category)}</span><div class="capture">${im?img(im.src,im.label||p.name,'loading="lazy"'):noImage(p)}</div><div class="file-details"><span class="meta">${E(p.category)} · ${E(p.evidence||p.archive?.meta||'Project record')}</span><h3>${E(p.name)}<span aria-hidden="true">↗</span></h3><p>${E(p.tagline||p.desc)}</p></div></a>`}
const heroProjects=()=>['brace','lernio-ai','circuitforge'].map(project);

/* Reversible scroll-driven narrative, using the existing shared animation scheduler. */
let heroScrollState=null;
function heroScrollCleanup(){
 if(heroScrollState?.lens){heroScrollState.lens.art.classList.remove('hero-lens-active');heroScrollState.lens.displace.setAttribute('scale','0')}
 root.removeAttribute('data-hero-visible');root.removeAttribute('data-hero-debug');
 if(!heroScrollState)return;
 if(heroScrollState.idle!=null){if(heroScrollState.idleKind==='idle')cancelIdleCallback(heroScrollState.idle);else clearTimeout(heroScrollState.idle)}
 heroScrollState=null;
}
function mountHeroScroll(){
 const pin=$('.hero-pin');if(!pin||!globalThis.FieldHeroScroll)return;
 const state={pin,records:heroProjects(),card:$('.cover-project',pin),note:$('.cover-note',pin),rail:$('.hero-beat-name',pin),number:$('.hero-beat-number',pin),lastStep:null,lastProject:-1,lastBeat:null,lastP:-1,loaded:false,lens:null,lensStrength:-1,cameraValues:Object.create(null)};
 heroScrollState=state;if(new URLSearchParams(location.search).get('debug')==='layout'||(typeof launchQuery!=='undefined'&&launchQuery.get('debug')==='layout'))root.dataset.heroDebug='';
 function load(){
  if(heroScrollState!==state||state.loaded)return;state.loaded=true;
  for(const im of $$('img[data-src]',pin)){im.src=im.dataset.src;im.removeAttribute('data-src');const ready=()=>{if(im.isConnected&&im.naturalWidth)im.closest('.hero-card-face')?.classList.add('is-ready')};if(im.complete)ready();else im.decode().then(ready,()=>{});}
 }
 state.load=load;state.lens=mountHeroLens(pin);
 if('requestIdleCallback' in window){state.idleKind='idle';state.idle=requestIdleCallback(load,{timeout:1800})}else{state.idleKind='timeout';state.idle=setTimeout(load,900)}
 updateHeroScroll(pin,0,motionOff());
}

// An SVG displacement filter uses a real two-channel inverse radial field.
// It is confined to the decorative artwork, not links, labels, or navigation.
function mountHeroLens(pin){
 const image=$('.hero-lens-map',pin),displace=$('.hero-lens-displacement',pin),art=$('.hero-optical-art',pin);
 if(!image||!displace||!art||!globalThis.FieldHeroScroll?.lensMap)return null;
 try{
  const size=96,canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const context=canvas.getContext('2d');if(!context)return null;
  const bitmap=context.createImageData(size,size);bitmap.data.set(FieldHeroScroll.lensMap(size));context.putImageData(bitmap,0,0);
  image.setAttribute('href',canvas.toDataURL('image/png'));
  return {displace,art};
 }catch(err){return null}
}
function updateHeroCamera(h,p,off,v,visible){
 const f=FieldHeroScroll.camera(off?0:p,off?0:v);
 const props={'--camera-zoom':f.zoom,'--camera-x':f.panX,'--camera-y':f.panY,'--camera-roll':f.roll,'--camera-card-scale':f.cardScale,'--camera-card-x':f.cardX,'--camera-card-y':f.cardY,'--camera-card-roll':f.cardRoll,'--camera-depth':f.depth,'--camera-fold':f.fold,'--camera-orbit':f.orbit,'--camera-velocity':f.velocity};
 for(const [name,value] of Object.entries(props)){
  const next=value.toFixed(3);if(h.cameraValues[name]!==next){h.cameraValues[name]=next;h.pin.style.setProperty(name,next)}
 }
 if(!h.lens)return;
 const strength=off||!visible?0:f.lens*(innerWidth<=760?.58:1),quantized=Math.round(strength*200)/200;
 if(quantized!==h.lensStrength){
  h.lensStrength=quantized;h.lens.displace.setAttribute('scale',String(quantized));
  h.lens.art.classList.toggle('hero-lens-active',quantized>.005);
  h.pin.style.setProperty('--lens-strength',String(quantized));
 }
}

function updateHeroScroll(pin,p,off,v=0,visible=true){
 const h=heroScrollState;if(!h||h.pin!==pin)return;
 p=off?0:p;updateHeroCamera(h,p,off,v,visible);if(Math.abs(h.lastP-p)<.0001&&p!==0&&p!==1)return;if(h.lastP===p)return;h.lastP=p;
 if(p>.005)h.load();
 const f=FieldHeroScroll.sample(p);
 const props={'--b1':f.b1,'--b2':f.b2,'--b3':f.b3,'--b4':f.b4,'--ink-progress':f.ink,'--card-lift':f.lift,'--flip':f.flip,'--face0':f.weights[0],'--face1':f.weights[1],'--face2':f.weights[2],'--hero-trace-progress':f.trace,'--proj':f.project,'--hero-progress':p};
 for(const [name,v] of Object.entries(props))pin.style.setProperty(name,v.toFixed(4));
 
 if(h.lastStep!==f.step){h.lastStep=f.step;pin.dataset.step=f.step;h.note.textContent=f.note;$('.hero-beat-detail',pin).textContent=f.note;}
 if(h.lastBeat!==f.beat){h.lastBeat=f.beat;pin.dataset.beat=f.beat;const n=['idle','ideas','build','systems','handoff'].indexOf(f.beat);h.rail.textContent=['FIELD NOTES','IDEAS','BUILD','LIVING SYSTEMS','HANDOFF'][n];h.number.textContent=String(n).padStart(2,'0')+' / 04';pin.style.setProperty('--beat',String(n));if(f.beat==='ideas'||f.beat==='systems')flashAt=performance.now();}
 if(h.lastProject!==f.project){const previous=h.lastProject;h.lastProject=f.project;const record=h.records[f.project];if(previous>=0)$('.hero-project-status',pin).textContent='Featured project: '+record.name;pin.dataset.project=record.slug;h.card.dataset.project=record.slug;h.card.href='/project/'+record.slug+'/';h.card.setAttribute('aria-label','Open '+record.name);$('.hero-card-name',h.card).textContent=String(f.project+1).padStart(2,'0')+' / '+record.name;$('.hero-card-evidence',h.card).textContent=record.evidence||'Project record';}
}
function measureHeroTrace(){
 const h=heroScrollState;if(!h)return;const hero=$('.hero',h.pin),trace=$('.hero-trace',hero);if(!hero||!trace)return;
 const box=hero.getBoundingClientRect(),height=Math.max(1,box.height),w=Math.max(1,box.width);
 trace.setAttribute('viewBox','0 0 '+w+' '+height);
 $('.hero-trace path',hero).setAttribute('d','M'+Math.round(w*.79)+' '+Math.round(height*.68)+' V'+Math.round(height*.88)+' H'+Math.round(w*.92)+' V'+Math.round(height));
}

function hero(){const records=heroProjects(),featured=records[0];return `<div class="hero-pin" data-scene><section class="hero blueprint cover" id="hero" data-sheet="01"><div class="cover-paper" aria-hidden="true"></div><canvas class="network" aria-hidden="true"></canvas><div class="hero-top mono"><span>FIELD NOTES / PUNE, INDIA</span><span id="clock" aria-label="Time in Pune">IST</span><span class="status"><i class="live-dot"></i><span aria-hidden="true">LIVE</span></span></div><div class="hero-body"><div class="hero-copy"><div class="cover-kicker mono"><i></i> Developer / Designer / Builder</div><h1 tabindex="-1" aria-label="I build ideas into living systems."><span class="line" style="--n:0"><span>I build ideas</span></span><span class="line" style="--n:1"><span>into <em class="living">${[...'living'].map(c=>`<b aria-hidden="true">${c}</b>`).join('')}</em></span></span><span class="line" style="--n:2"><span>systems.</span></span></h1><p class="hero-subline"><span data-phrase="brace">AI workspaces</span>, <span data-phrase="lernio-ai">learning tools</span> and <span data-phrase="circuitforge">circuits</span>. Built from curiosity, refined through iteration.</p><div class="hero-actions"><a class="btn cover-cta" href="#projects">Explore my work <span>↗</span></a><a class="textlink" href="#about">About me ↗</a></div></div><figure class="portrait-stage"><div class="cover-scene"><svg class="hero-lens-defs" aria-hidden="true" focusable="false" width="0" height="0"><defs><filter id="fn-hero-fisheye" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feImage class="hero-lens-map" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="radialMap"/><feDisplacementMap class="hero-lens-displacement" in="SourceGraphic" in2="radialMap" xChannelSelector="R" yChannelSelector="G" scale="0"/></filter></defs></svg><div class="hero-optical-window"><div class="hero-optical-art"><div class="hero-lens-grid" aria-hidden="true"></div><div class="cover-orbit" aria-hidden="true"><i></i></div><div class="cover-sun" aria-hidden="true"></div><div class="cover-plate" aria-hidden="true">${img('assets/img/32ea0603a25a48ff.webp','','')}<i></i></div><div class="cover-negative" aria-hidden="true"><div> ${img('assets/img/portrait-ink.webp','','')}</div><span>CONTACT / 01</span></div><div class="cover-portrait-shadow" aria-hidden="true">${img('assets/img/portrait-lens.webp','','')}</div><div class="portrait-frame" aria-label="Move pointer to reveal the original photograph">${img('assets/img/portrait-lens.webp','Portrait of Yash Ganesh','class="cover-photo" fetchpriority="high"')}${img('assets/img/portrait-ink.webp','','class="cover-print" aria-hidden="true"')}${img('assets/img/portrait-lens.webp','','class="photo" aria-hidden="true"')}<div class="lens-ring" aria-hidden="true"></div></div></div></div><svg class="cover-annotation" viewBox="0 0 130 100" aria-hidden="true"><path d="M115 9 Q126 45 68 61 T15 88 M15 88 l17 -5 M15 88 l7 -17" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg><div class="cover-note" aria-hidden="true">Always in the making.</div><a class="cover-project" href="${link(featured)}" data-project="${featured.slug}" aria-label="Open ${E(featured.name)}" data-probe="VIEW"><div class="cover-project-image hero-project-stack" aria-hidden="true">${records.map((p,i)=>`<div class="hero-card-face" data-face="${i}">${i===0?img(p.images[0].src,p.images[0].label||p.name,'class="hero-face-image"'): `<img class="hero-face-image" alt="" data-src="${E(asset(p.images[0].src))}" decoding="async"><span class="hero-image-fallback">${E(p.name)}</span>`}</div>`).join('')}</div><span class="mono hero-card-caption"><span class="hero-card-name">01 / B.R.A.C.E.</span><b>↗</b></span><span class="hero-card-evidence">${E(featured.evidence)}</span></a><div class="cover-ruler mono" aria-hidden="true">FIG. 01 <i></i> PUNE / IN</div></div><figcaption class="portrait-caption sr-only">Yash Ganesh, editorial portrait</figcaption></figure></div><svg class="hero-trace" aria-hidden="true" preserveAspectRatio="none"><path pathLength="1" d="M0 0"/></svg><div class="hero-beat-rail" aria-hidden="true"><span class="hero-beat-name">FIELD NOTES</span><span class="hero-beat-meter"><i></i></span><span class="hero-beat-number">00 / 04</span><span class="hero-beat-detail">Always in the making.</span></div><span class="sr-only hero-project-status" aria-live="polite" aria-atomic="true"></span><div class="hero-static-links" aria-label="Explore the projects featured in the hero">${records.map((p,i)=>`<a href="${link(p)}"><span>${['AI workspaces','Learning tools','Circuits'][i]}</span><strong>${E(p.name)} ↗</strong></a>`).join('')}</div><a class="immersive-cue" data-anchor="selected" href="#selected" aria-label="Go to selected projects"><svg viewBox="0 0 18 36" aria-hidden="true"><path d="M9 4V32M5 28l4 4 4-4" stroke="currentColor" fill="none"/><circle cx="9" cy="5" r="3" fill="currentColor"/></svg><span>SCROLL TO EXPLORE · SELECTED WORK ↓</span></a></section></div>`}
const stages=[['Question','brace','What should an assistant understand?','<circle cx="32" cy="28" r="19"/><path d="M27 21q0-10 10-7t1 14l-5 4v5m0 5v2"/>'],['Sketch','merit-os','Make contribution records visible.','<path d="M5 8h54v42H5zM5 18h54M12 26h17v15H12zM35 26h17m-17 8h17m-17 8h12"/>'],['Build','circuitforge','Turn a circuit description into a builder.','<rect x="19" y="14" width="28" height="28"/><path d="M26 4v10m14-10v10M26 42v10m14-10v10M8 22h11M8 34h11M47 22h11M47 34h11"/>'],['Test','lernio-ai','Connect practice to the learner’s context.','<path d="M4 51h56M9 43l15-18 12 9 20-25m-10 0h10v10"/><circle cx="24" cy="25" r="3"/><circle cx="36" cy="34" r="3"/>']];
function story(){return `<div class="story-pin" data-scene><section id="process" data-sheet="02" class="sheet paper story">${stamp('02','SIGNAL PATH','FROM INK TO EXECUTION')}<div class="story-layout"><div class="story-copy"><h2>An idea<br>in <em>motion.</em></h2><p>From question to working system.</p><a class="textlink" href="#projects">Read the project files ↗</a></div><div class="story-map"><svg viewBox="0 0 600 450" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100H150V40H450V300H150V410H600" fill="none" stroke="currentColor" opacity=".22" stroke-width="2"/><path class="trace-path" pathLength="1" d="M0 100H150V40H450V300H150V410H600"/></svg>${stages.map(([t,s,d,svg],i)=>`<a class="stage-node" href="#project/${s}"><span class="mono">0${i+1} <span>↗</span></span><svg viewBox="0 0 64 56" aria-hidden="true">${svg}</svg><strong>${t}</strong><p>${d}</p></a>`).join('')}</div></div></section></div>`}
function exhibitionShot(p,i){
 const im=p.images?.[0],group=p.archive?.group||'web',w=WORLDS[group];
 return '<article class="exhibit-shot" data-exhibit-index="'+i+'" data-world="'+E(group)+'" style="--slide:'+i+';--distance:'+i+'"><div class="exhibit-light" aria-hidden="true"></div><div class="exhibit-ghost" aria-hidden="true">'+pad(i+1)+'</div><div class="exhibit-copy"><span class="exhibit-category mono">'+E(w?.label||p.category)+'</span><h3>'+E(p.name)+'</h3><p>'+E(p.tagline||p.desc)+'</p><a class="exhibit-link" href="'+link(p)+'">View project <span aria-hidden="true">↗</span></a></div><div class="exhibit-visual"><div class="exhibit-suspension" aria-hidden="true"><i></i><b></b><svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M50 0L4 40M50 0L96 40" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke"/></svg></div><a class="exhibit-object" href="'+link(p)+'" aria-label="Explore '+E(p.name)+'" data-probe="OPEN"><span class="exhibit-screen">'+(im?img(im.src,im.label||p.name,'loading="lazy" decoding="async"'):noImage(p))+'</span><span class="exhibit-corner" aria-hidden="true">↗</span></a><div class="exhibit-floor-shadow" aria-hidden="true"></div></div><span class="exhibit-evidence mono">'+E(p.evidence||p.archive?.meta||'Project record')+'</span></article>'
}
function selected(){return '<div class="work-pin exhibit-pin" data-scene><section class="sheet blueprint exhibit-show" id="selected" tabindex="-1" data-sheet="03" aria-label="Selected project exhibition"><header class="exhibit-header"><h2>Selected <em>work.</em></h2><a href="#projects" class="exhibit-all">All projects ↗</a></header><div class="exhibit-rail" aria-hidden="true"><i></i></div><div class="feature-window exhibit-window"><div class="feature-layout exhibit-track">'+feat.map(exhibitionShot).join('')+'</div></div><nav class="exhibit-controls" aria-label="Featured project navigation"><span id="film-index" class="exhibit-count mono">01 / '+pad(feat.length)+'</span><div class="exhibit-stops">'+feat.map((p,i)=>'<button type="button" data-exhibit-jump="'+i+'" aria-label="Show '+E(p.name)+'" title="'+E(p.name)+'" aria-pressed="'+(i===0)+'"><span></span></button>').join('')+'</div><button class="exhibit-next" type="button" data-exhibit-next aria-label="Next featured project">→</button></nav></section></div>'}
function updateExhibition(pin,p,off){
 if(!pin.classList.contains('exhibit-pin'))return;
 const q=off?0:motionPhase(p,.035,.965),index=q*Math.max(0,feat.length-1),active=Math.round(index);
 if(pin._exhibitSlides===undefined){pin._exhibitSlides=$$('.exhibit-shot',pin);pin._exhibitButtons=$$('[data-exhibit-jump]',pin);pin._exhibitNext=$('[data-exhibit-next]',pin);pin._exhibitCount=$('#film-index',pin)}
 for(let j=0;j<pin._exhibitSlides.length;j++){const el=pin._exhibitSlides[j],distance=off?0:j-index;el.style.setProperty('--distance',distance.toFixed(4));el.style.setProperty('--focus',(1-clamp(Math.abs(distance))).toFixed(4))}
 if(pin._exhibitActive!==active){pin._exhibitActive=active;pin._exhibitButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===active)));if(pin._exhibitCount)pin._exhibitCount.textContent=pad(active+1)+' / '+pad(feat.length);if(pin._exhibitNext)pin._exhibitNext.disabled=active>=feat.length-1}
}
function jumpExhibition(pin,i){i=clamp(i,0,feat.length-1);const track=$('.exhibit-track',pin),win=$('.exhibit-window',pin);if(!track||!win)return;if(motionOff()||pin._pinTop===null||!pin._pinTravel){const target=track.children[i];target?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});return}let x=i/Math.max(1,feat.length-1),lo=0,hi=1;for(let n=0;n<18;n++){const mid=(lo+hi)/2;if(motionPhase(mid,.035,.965)<x)lo=mid;else hi=mid}const p=i===0?0:i===feat.length-1?1:(lo+hi)/2;scrollTo({top:pin._top-(pin._pinTop||0)+p*pin._pinTravel,behavior:'smooth'});wake()}
document.addEventListener('click',e=>{const button=e.target.closest?.('[data-exhibit-jump],[data-exhibit-next]');if(!button)return;const pin=button.closest('.exhibit-pin');if(pin)jumpExhibition(pin,button.hasAttribute('data-exhibit-next')?(pin._exhibitActive||0)+1:Number(button.dataset.exhibitJump))});
document.addEventListener('focusin',e=>{const el=e.target.closest?.('.exhibit-shot');if(!el||!e.target.matches(':focus-visible'))return;const pin=el.closest('.exhibit-pin');if(pin&&pin._exhibitActive!==Number(el.dataset.exhibitIndex))jumpExhibition(pin,Number(el.dataset.exhibitIndex))});

function toolbox(){
 const practices=[
  ['Desktop applications','brace'],
  ['Web and data','lernio-ai'],
  ['Circuit design','circuitforge'],
  ['Client websites','fakhri-mart']
 ];
 return `<section class="sheet blueprint practice" id="toolbox" data-sheet="05">
  <div class="practice-intro">
   <h2>Tools in <em>use.</em></h2>
   <p>The technologies behind four of the projects.</p>
  </div>
  <ul class="practice-list">
   ${practices.map(([name,slug])=>{
    const p=project(slug);
    const stack=p.caseStudy?.facts?.find(f=>/technology|stack/i.test(f.label))?.value;
    return `<li><a href="${link(p)}">
     <span class="practice-field">${E(name)}</span>
     <span class="practice-tech">${E(stack?.split(' / ').join(' · ')||'')}</span>
     <span class="practice-project">${E(p.name)} <span aria-hidden="true">↗</span></span>
    </a></li>`
   }).join('')}
  </ul>
 </section>`
}
function aboutSpread(){return `<section class="sheet blueprint about-spread" data-sheet="07">${stamp('07','SUBJECT NOTES','YASH GANESH / PUNE')}<figure class="about-photo">${img('assets/img/c5cfd12d993793e7.webp','Yash Ganesh, editorial portrait','loading="lazy"')}<figcaption>FIG. 02 / FIELD PORTRAIT</figcaption></figure><div><h2>Learn by <em>making.</em></h2><p>Computer engineering and IoT at CWIT. I’m interested in the space between useful software, thoughtful interfaces and practical systems.</p><dl class="title-block"><div><dt>LOCATION</dt><dd>Pune, India</dd></div><div><dt>COLLEGE</dt><dd>Cusrow Wadia Institute of Technology</dd></div><div><dt>FOCUS</dt><dd>Software · Design · IoT</dd></div><div><dt>TOOLS</dt><dd>HTML, CSS, JavaScript, microcontrollers</dd></div></dl><a class="textlink" href="#about">More about me ↗</a></div></section>`}
function contact(standalone=false){
 const heading=standalone?'h1':'h2';
 const endpoint=document.querySelector('meta[name=field-notes-contact-endpoint]')?.content||'';
 return `<section class="sheet paper contact correspondence" id="contact" data-sheet="08" data-scene>
  <div class="correspondence-intro">
   <p class="mono correspondence-kicker">Contact <span>Pune, India</span></p>
   <${heading} tabindex="-1">Let’s make <em>something.</em></${heading}>
   <p class="correspondence-lead">Tell me what you’re working on and where you could use a hand.</p>
   <div class="correspondence-address">
    <a class="address" href="mailto:${mail}">${mail}</a>
    <button type="button" data-copy>Copy email</button>
   </div>
   <a class="textlink" href="https://github.com/GYASH28" rel="noopener" target="_blank">Find me on GitHub <span aria-hidden="true">↗</span></a>
  </div>
  <form class="fn-contact-form correspondence-sheet" data-contact-form data-endpoint="${E(endpoint)}">
   <h2>${endpoint?'Write a message':'Start an email draft'}</h2>
   <label>Reply-to email<input type="email" name="email" required autocomplete="email"></label>
   <label>Subject<input name="subject" required maxlength="100"></label>
   <label>Message<textarea name="message" required maxlength="3000" rows="4"></textarea></label>
   <label class="sr-only" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label>
   <div class="correspondence-send">
    <button class="btn" type="submit">${endpoint?'Send message':'Open email draft'} <span aria-hidden="true">↗</span></button>
    <p role="status" data-contact-status>${endpoint?'':'Review and send the draft in your email app.'}</p>
   </div>
  </form>
 </section>`
}
let contactRequest=null;
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f.matches('[data-contact-form]'))return;
 e.preventDefault();if(!f.reportValidity()||f.dataset.sending==='true')return;
 const data=new FormData(f),status=f.querySelector('[data-contact-status]');
 if(data.get('website')){status.textContent='Could not prepare the draft.';return}
 const body='Reply to: '+data.get('email')+'\n\n'+data.get('message');
 if(!f.dataset.endpoint){
  const draft='mailto:'+mail+'?subject='+encodeURIComponent(data.get('subject'))+'&body='+encodeURIComponent(body);
  const retry=document.createElement('a');retry.href=draft;retry.textContent='Open the prepared draft again';
  status.replaceChildren('Draft ready. Review it in your email app. ',retry);
  location.href=draft;
  return;
 }
 let url;try{url=new URL(f.dataset.endpoint,location.origin)}catch{}
 if(url?.origin!==location.origin||!['http:','https:'].includes(url.protocol)){
  status.textContent='Message delivery is unavailable. Use the email link instead.';return;
 }
 contactRequest?.abort();const req=new AbortController();contactRequest=req;
 const button=f.querySelector('[type=submit]'),deadline=setTimeout(()=>req.abort(),12000);
 f.dataset.sending='true';button.disabled=true;status.textContent='Sending…';
 try{
  const response=await fetch(url,{method:'POST',body:data,headers:{Accept:'application/json'},signal:req.signal,credentials:'same-origin'});
  if(!response.ok)throw new Error('Contact request rejected');
  const outcome=await response.json();
  if(outcome?.accepted!==true)throw new Error('Delivery was not acknowledged');
  f.reset();status.textContent='Message accepted. Thanks for getting in touch.';
 }catch{if(f.isConnected)status.textContent='Could not send. Try again, or use the email link.';}
 finally{clearTimeout(deadline);delete f.dataset.sending;button.disabled=false;if(contactRequest===req)contactRequest=null;}
});

function signature(){
 let i=0;
 return ['YASH','GANESH.'].map(word=>`<span>${[...word].map(letter=>`<i style="--letter:${i++}">${letter}</i>`).join('')}</span>`).join(' ')
}
let signatureFrame=0,signatureWord=null;
main.addEventListener('pointermove',event=>{
 if(event.pointerType!=='mouse'||motionOff())return;
 const word=event.target.closest('.end-name');
 if(!word)return;
 signatureWord=word;
 if(signatureFrame)cancelAnimationFrame(signatureFrame);
 signatureFrame=requestAnimationFrame(()=>{
  signatureFrame=0;
  const letters=$$('i',word);
  let nearest=0,distance=Infinity;
  for(const [i,letter] of letters.entries()){
   const box=letter.getBoundingClientRect();
   const gap=Math.hypot(event.clientX-box.x-box.width/2,event.clientY-box.y-box.height/2);
   if(gap<distance){nearest=i;distance=gap}
  }
  word.style.setProperty('--signature-index',nearest);
  word.classList.add('signature-active');
 });
},{passive:true});
main.addEventListener('pointerout',event=>{
 if(!signatureWord||signatureWord.contains(event.relatedTarget))return;
 cancelAnimationFrame(signatureFrame);signatureFrame=0;
 signatureWord.classList.remove('signature-active');signatureWord=null;
});
function footer(){return `<footer class="footer end-cover" data-scene><div class="end-grain" aria-hidden="true"></div><div class="foot-top mono"><span><i class="live-dot"></i> FIELD NOTES / END OF FILE</span><span>PUNE, INDIA · 2026</span></div><div class="end-main"><div class="end-copy"><div class="end-title"><span>Let’s</span><span><em>talk.</em></span></div><a class="end-email" href="mailto:${mail}">${mail}<span aria-hidden="true"><svg width="13" height="13" viewBox="0 0 16 16"><path d="M3 13 13 3M5 3h8v8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></span></a></div><a class="end-return" href="#home" data-top aria-label="Return to top"><svg viewBox="0 0 180 180" aria-hidden="true"><defs><path id="endcircle" d="M90 90m-70 0a70 70 0 1 1 140 0a70 70 0 1 1 -140 0"/></defs><g class="end-rotor"><text><textPath href="#endcircle">RETURN TO TOP</textPath></text><circle cx="90" cy="90" r="57" fill="none" stroke="currentColor" stroke-width=".7" stroke-dasharray="2 6"/></g><path class="end-arrow" d="M90 126V52M65 77l25-25 25 25" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square"/></svg></a><svg class="end-trace" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 180 H160 L220 120 H380 L440 60 H600"/><circle cx="160" cy="180" r="4"/><circle cx="440" cy="60" r="4"/></svg></div><div class="end-links"><a href="#home">01 <span>Home</span> ↗</a><a href="#projects">02 <span>Work</span> ↗</a><a href="#about">03 <span>About</span> ↗</a><a href="https://github.com/GYASH28" target="_blank" rel="noopener">04 <span>GitHub</span> ↗</a></div><div class="end-name" aria-label="Yash Ganesh">${signature()}</div><div class="foot-bottom mono"><span>DESIGN · ENGINEERING · SYSTEMS</span>${route==='home'?'<button class="fn-replay" type="button" data-intro-replay>Replay intro</button>':''}<span>FIELD NOTES / 2026</span></div></footer>`}
function home(){
 return hero()+`<nav class="field-contents" aria-label="On this page">
  <a href="#selected" data-anchor="selected">Selected projects <span aria-hidden="true">↓</span></a>
  <a href="#process" data-anchor="process">Process <span aria-hidden="true">↓</span></a>
  <a href="#toolbox" data-anchor="toolbox">Tools <span aria-hidden="true">↓</span></a>
 </nav>`+selected()+story()+toolbox()+aboutSpread()+contact()+footer()
}
const exhibitionProjects=['brace','lernio-ai','circuitforge','brayro-ai','merit-os'].map(project).filter(Boolean);
let exhibitionIndex=0,deckGesture=null,deckIgnoreClickUntil=0;
function exhibition(){return `<section class="sheet blueprint panorama" data-sheet="01" aria-label="Featured project exhibition"><header class="panorama-head"><div><p class="mono panorama-kicker">Selected work / ${pad(exhibitionProjects.length)} files</p><h1 tabindex="-1">The <em>works.</em></h1></div><a href="#archive" data-anchor="archive" class="panorama-archive">Explore archive <span>↓</span></a></header><div class="dossier-stage panorama-stage" role="region" aria-roledescription="carousel" aria-label="Featured projects, drag or use arrow keys" tabindex="0" data-probe="DRAG"><div class="panorama-horizon" aria-hidden="true"></div><div class="panorama-track">${exhibitionProjects.map((p,i)=>`<button class="panorama-slide" data-deck-card="${i}" style="--offset:${i};--distance:${i}" type="button" aria-label="${E('Preview '+p.name)}"><span class="panorama-film"><span class="mono">${pad(i+1)} / ${E(p.name)}</span><span aria-hidden="true">+</span></span><span class="panorama-image">${img(p.images[0].src,p.images[0].label||p.name,'draggable="false"')}</span><span class="panorama-film panorama-bottom"><span class="mono">${E(p.evidence||'Project record')}</span><span aria-hidden="true">↗</span></span></button>`).join('')}</div></div><div class="panorama-caption" aria-live="polite" aria-atomic="true"><div class="panorama-index mono"><strong id="deck-number">01</strong><span>/ ${pad(exhibitionProjects.length)}</span></div><div class="dossier-current"><span class="mono" id="deck-category">${E(exhibitionProjects[0].category)}</span><h2 id="deck-name">${E(exhibitionProjects[0].name)}</h2></div><div class="panorama-description"><p id="deck-desc">${E(exhibitionProjects[0].tagline||exhibitionProjects[0].desc)}</p><span id="deck-evidence" class="mono">${E(exhibitionProjects[0].evidence||'Project record')}</span></div><a class="panorama-open" id="deck-open" href="${link(exhibitionProjects[0])}" data-probe="OPEN">Read case study <span>↗</span></a></div><div class="dossier-transport panorama-controls"><div class="panorama-tabs" aria-label="Choose project">${exhibitionProjects.map((p,i)=>`<button type="button" data-deck-select="${i}" aria-pressed="${i===0}"><span>${pad(i+1)}</span><strong>${E(p.name)}</strong></button>`).join('')}</div><div class="panorama-arrows"><button type="button" data-deck-step="-1" aria-label="Previous project">←</button><button type="button" data-deck-step="1" aria-label="Next project">→</button></div></div></section>`}
function updateDeck(index){if(route!=='projects'||!$('#deck-name'))return;const n=exhibitionProjects.length;exhibitionIndex=(index%n+n)%n;const p=exhibitionProjects[exhibitionIndex];$('#deck-number').textContent=pad(exhibitionIndex+1);$('#deck-category').textContent=p.category;$('#deck-name').textContent=p.name;$('#deck-desc').textContent=p.tagline||p.desc;$('#deck-evidence').textContent=p.evidence||'Project record';$('#deck-open').href=routeHref(link(p));for(const el of $$('[data-deck-card]')){let i=Number(el.dataset.deckCard),d=(i-exhibitionIndex+n)%n;if(d>n/2)d-=n;el.style.setProperty('--offset',d);el.style.setProperty('--distance',Math.abs(d));el.dataset.active=String(d===0);el.setAttribute('aria-label',(d===0?'Open case study: ':'Preview ')+exhibitionProjects[i].name);el.tabIndex=d===0?0:-1;}for(const el of $$('[data-deck-select]'))el.setAttribute('aria-pressed',String(Number(el.dataset.deckSelect)===exhibitionIndex));const cp=$('.panorama-caption');if(!motionOff()&&cp.animate){cp.getAnimations().forEach(a=>a.cancel());cp.animate([{opacity:.55,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:340,easing:'cubic-bezier(.16,1,.3,1)'})}dirty=true;wake()}

const WORLDS={
web:{number:'01',label:'Digital products',title:'Interfaces with intent.',subtitle:'The design studio',description:'Websites, client experiences and product systems built around a clear purpose.',motif:'Layout / hierarchy / identity',color:'#a8492e',ink:'#241d19',paper:'#f0dfc7',accent:'#a8492e'},
education:{number:'02',label:'Learning systems',title:'Make learning click.',subtitle:'The learning lab',description:'Academic workspaces, revision tools and experiments that organize the learning experience.',motif:'Knowledge / practice / progress',color:'#2b694f',ink:'#17372c',paper:'#e0e8cf',accent:'#2b694f'},
engineering:{number:'03',label:'Engineering',title:'From idea to circuit.',subtitle:'The workshop',description:'Practical systems, circuit-building experiments and code that turns concepts into working prototypes.',motif:'Signal / logic / assembly',color:'#9a581f',ink:'#32271a',paper:'#efe0b7',accent:'#9a581f'},
ai:{number:'04',label:'AI systems',title:'Intelligence, assembled.',subtitle:'The machine room',description:'Assistant interfaces and experimental AI workspaces, with a focus on useful interaction and system design.',motif:'Context / orchestration / agents',color:'#426779',ink:'#19313d',paper:'#dce5e9',accent:'#426779'}
};
function worldArt(k){const shapes={
web:'<rect x="62" y="70" width="295" height="208" rx="3"/><path d="M62 100h295M85 125h106v129H85zM210 125h124v47H210zM210 190h124v64H210z"/><rect x="290" y="230" width="140" height="115" rx="3"/><path d="M307 252h106M307 269h80M307 286h106"/>',
education:'<path d="M45 274H410M88 274V179H184V274M184 274V131H280V274M280 274V82H376V274"/><path d="M78 114c40-32 78-20 110 5s64 20 100-24l75-45"/><circle cx="78" cy="114" r="8"/><circle cx="363" cy="50" r="8"/><path d="M88 300h288"/>',
engineering:'<rect x="136" y="118" width="190" height="152" rx="4"/><rect x="184" y="157" width="94" height="74" rx="3"/><path d="M184 178h-80V64H45M184 207H76v100H45M278 178h90V64h64M278 207h90v100h64M205 157V78M255 157V78M205 231v90M255 231v90"/><circle cx="45" cy="64" r="5"/><circle cx="432" cy="307" r="5"/>',
ai:'<circle cx="240" cy="193" r="121" stroke-dasharray="4 8"/><circle cx="240" cy="193" r="77"/><circle cx="240" cy="193" r="26"/><path d="M240 72V166M361 193H266M240 314V219M119 193h95M154 107l67 67M326 107l-67 67M154 279l67-67M326 279l-67-67"/><circle cx="240" cy="72" r="10"/><circle cx="361" cy="193" r="10"/><circle cx="240" cy="314" r="10"/><circle cx="119" cy="193" r="10"/>'};return '<svg class="world-diagram" viewBox="0 0 480 370" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><g class="world-art-grid" opacity=".19"><path d="M0 60h480M0 180h480M0 300h480M60 0v370M180 0v370M300 0v370M420 0v370"/></g><g class="world-art-main">'+shapes[k]+'</g><path d="M12 20h30M27 5v30M438 350h30M453 335v30" opacity=".6"/></svg>'}
const worldHref=k=>'/world/'+k+'/';
function worldCard(k){const w=WORLDS[k],list=PROJECTS.filter(p=>p.archive?.group===k),p=list.find(p=>p.images?.length);return '<a href="'+worldHref(k)+'" class="world-portal" data-world="'+k+'" data-probe="ENTER"><div class="world-portal-top mono"><span>WORLD / '+w.number+'</span><span>'+pad(list.length)+' PROJECTS</span></div><div class="world-portal-art">'+worldArt(k)+'<span class="world-art-label mono">'+E(w.motif)+'</span>'+(p?'<div class="world-portal-print">'+img(p.images[0].src,'','loading="lazy"')+'</div>':'')+'</div><div class="world-portal-copy"><div><p class="mono">'+E(w.subtitle)+'</p><h2>'+E(w.label)+'</h2></div><span class="world-enter" aria-hidden="true">↗</span></div><p class="world-portal-desc">'+E(w.description)+'</p></a>'}
function worldHub(){return '<section class="sheet world-hub" data-sheet="01"><div class="world-hub-heading"><div><span class="mono world-kicker">FIELD NOTES / COLLECTION 2026</span><h1 tabindex="-1">Four worlds.<br><em>One practice.</em></h1></div><div class="world-hub-aside"><p>Explore the work by discipline. Each world has its own visual language, its own projects and a path into the details.</p><a class="textlink" href="#archive" data-anchor="archive">Full archive ↓</a></div></div><div class="world-portals">'+Object.keys(WORLDS).map(worldCard).join('')+'</div></section>'}
function worldProject(p,i,k){const w=WORLDS[k],im=p.images?.[0];return '<article class="world-project" data-scene><a class="world-project-art" href="'+link(p)+'" data-probe="OPEN"><span class="mono world-project-index">FILE '+pad(i+1)+' / '+w.number+'</span>'+ (im?'<figure>'+img(im.src,im.label||p.name,'loading="lazy"')+'</figure>':'<div class="world-record-art">'+worldArt(k)+'<span>'+E(p.name)+'</span></div>')+'<span class="mono world-evidence">'+E(p.evidence||p.archive?.meta||'Project record')+'</span></a><div class="world-project-copy"><span class="mono">'+E(p.category)+'</span><h2><a href="'+link(p)+'">'+E(p.name)+'</a></h2><p>'+E(p.tagline||p.desc)+'</p><p class="world-description">'+E(p.desc)+'</p><a class="world-case-link" href="'+link(p)+'">Explore case study <span>↗</span></a></div></article>'}
function worldPage(k){const w=WORLDS[k];if(!w)return notFound();const list=PROJECTS.filter(p=>p.archive?.group===k);return '<div class="world-page" data-world="'+k+'"><section class="sheet world-opening" data-sheet="01" data-scene><div class="world-top mono"><a href="/projects/">← ALL WORLDS</a><span>WORLD '+w.number+' / 04</span><span>'+pad(list.length)+' FILES</span></div><div class="world-opening-grid"><div><span class="mono world-kicker">'+E(w.subtitle)+'</span><h1 tabindex="-1">'+E(w.title)+'</h1><p>'+E(w.description)+'</p><a href="#world-files" data-anchor="world-files" class="world-case-link">Enter the collection <span>↓</span></a></div><div class="world-opening-art">'+worldArt(k)+'<span class="world-big-number" aria-hidden="true">'+w.number+'</span><span class="mono world-art-label">'+E(w.motif)+'</span></div></div><div class="world-top mono"><span>FIELD NOTES / '+E(w.label)+'</span><span>SCROLL TO EXPLORE ↓</span></div></section><section id="world-files" class="sheet world-collection" data-sheet="02"><div class="world-collection-heading"><span class="mono">SELECTED RECORDS / '+pad(list.length)+'</span><h2>Inside the <em>world.</em></h2></div><div class="world-projects">'+list.map((p,i)=>worldProject(p,i,k)).join('')+'</div></section><section class="sheet world-other"><span class="mono">CONTINUE EXPLORING</span><h2>Other <em>worlds.</em></h2><div class="world-other-grid">'+Object.keys(WORLDS).filter(x=>x!==k).map(worldCard).join('')+'</div></section></div>'+footer()}

function work(){
 return `${window.FieldWorlds?.hub(WORLDS,PROJECTS)||worldHub()}
 <section class="sheet paper archive-zone" id="archive" data-sheet="03">
  <div class="archive-heading">
   <h2>Project <em>index.</em></h2>
   <p id="result-count" role="status" aria-live="polite" class="mono"></p>
  </div>
  <div class="filterbar" aria-label="Archive controls">
   <label class="archive-search"><span>Search projects</span><input id="archive-search" type="search" placeholder="Name, tool, or topic" autocomplete="off"></label>
   <div class="archive-filters" role="group" aria-label="Filter by discipline">
    <button data-group="all" aria-pressed="true">All</button>
    ${groups.map(g=>`<button data-group="${E(g)}" aria-pressed="false">${E(groupNames[g]||g)}</button>`).join('')}
   </div>
   <div class="archive-views" role="group" aria-label="Project view">
    <button data-view="index" aria-pressed="true">Index</button>
    <button data-view="folders" aria-pressed="false">Folders</button>
    <button data-view="grid" aria-pressed="false">Gallery</button>
   </div>
  </div>
  <div id="archive-results"></div>
 </section>${footer()}`
}
function renderWorld(key){
 const scene=window.FieldWorlds?.world(key,WORLDS,PROJECTS);
 return scene?scene+footer():worldPage(key)
}
function chapterData(p){if(p.caseStudy?.sections?.length){const sections=p.caseStudy.sections;const order=({education:['context','experience','implementation','decisions'],engineering:['context','implementation','experience','decisions'],ai:['context','decisions','implementation','experience']})[p.archive?.group];if(!order)return sections;const rank=id=>{const i=order.indexOf(id);return i<0?order.length:i};return [...sections].sort((a,b)=>rank(a.id)-rank(b.id));}if(p.caseStudy?.blocks?.length)return [{id:'record',title:'Project record',content:p.caseStudy.blocks}];const fallback=[{id:'context',title:'Context & approach',content:[p.context,p.approach].filter(Boolean).map(text=>({type:'p',text}))},{id:'process',title:'Working process',content:(p.steps||[]).map(([a,b])=>({type:'li',text:`${a} — ${b}`}))}].filter(s=>s.content.length);if(!fallback.length)fallback.push({id:'context',title:'Project overview',content:[{type:'p',text:p.desc||p.category}]});return fallback}
const recorded=value=>typeof value==='string'&&value.trim()&&!/^TODO\(content\)/i.test(value.trim());
function renderContent(items=[]){let out='',list=false;const media=(v)=>typeof v==='string'&&/^assets\/[a-zA-Z0-9_./-]+$/.test(v)&&!v.includes('..')?asset(v):null;
 for(const c of items){if(c.type==='li'){if(!list){out+='<ul>';list=true}out+='<li>'+E(String(c.text).replace(/^\d{2}\s+/,''))+'</li>';continue}if(list){out+='</ul>';list=false}
 switch(c.type){
 case 'h3':out+='<h3>'+E(c.text)+'</h3>';break;
 case 'list':out+='<ul>'+ (c.items||[]).map(x=>'<li>'+E(x)+'</li>').join('')+'</ul>';break;
 case 'quote':out+='<blockquote>'+E(c.text)+(c.source?'<cite>'+E(c.source)+'</cite>':'')+'</blockquote>';break;
 case 'metric':if(c.value!=null&&c.source)out+='<figure class="fn-metric"><strong>'+E(c.value)+'</strong><figcaption>'+E(c.label)+' · '+E(c.source)+'</figcaption></figure>';break;
 case 'figure':if(media(c.src))out+='<figure class="fn-evidence"><img decoding="async" src="'+E(media(c.src))+'" alt="'+E(c.alt||c.caption||'Project evidence')+'" loading="lazy"><figcaption>'+E(c.caption)+'</figcaption></figure>';break;
 case 'compare':if(media(c.before)&&media(c.after))out+='<figure class="fn-compare" style="--compare:50%"><div><img src="'+E(media(c.before))+'" alt="'+E(c.beforeAlt||'Before')+'" loading="lazy" decoding="async"><img src="'+E(media(c.after))+'" alt="'+E(c.afterAlt||'After')+'" loading="lazy" decoding="async"></div><label><span>Before / After</span><input aria-label="Reveal before and after captures" type="range" min="0" max="100" value="50" data-compare></label><figcaption>'+E(c.caption)+'</figcaption></figure>';break;
 case 'diagram':{const nodes=(c.nodes||[]).slice(0,8);out+='<figure class="fn-diagram" data-scene><svg viewBox="0 0 600 '+(nodes.length*84+20)+'" role="img" aria-label="'+E(c.label)+'">'+nodes.map((n,k)=>'<g><rect x="20" y="'+(k*84+10)+'" width="560" height="60" rx="4" fill="none" stroke="currentColor" opacity=".55"/><text x="38" y="'+(k*84+47)+'" fill="currentColor" font-size="23">'+E(n.label)+'</text>'+(k<nodes.length-1?'<path class="fn-diagram-trace" d="M300 '+(k*84+70)+'v24" fill="none" stroke="currentColor" stroke-width="2" pathLength="1"/>':'')+'</g>').join('')+'</svg><figcaption>'+E(c.label)+'</figcaption><ol>'+nodes.map(n=>'<li><strong>'+E(n.label)+'</strong> — '+E(n.description)+'</li>').join('')+'</ol></figure>';break}
 case 'code':out+='<pre><code>'+E(c.code||c.text)+'</code></pre>';break;
 case 'timeline':out+='<ol class="fn-timeline">'+(c.items||[]).map(n=>'<li>'+E(n.label)+' — '+E(n.text)+'</li>').join('')+'</ol>';break;
 case 'decision':{
  const rows=[['Problem',c.problem],['Alternatives',c.options?.filter(recorded).join(' / ')],['Why',c.why],['Tradeoff',c.tradeoff]]
    .filter(([,value])=>recorded(value));
  if(recorded(c.chosen))out+='<section class="fn-decision"><h3>'+E(c.chosen)+'</h3>'+ (rows.length?'<dl>'+rows.map(([key,value])=>'<dt>'+key+'</dt><dd>'+E(value)+'</dd>').join('')+'</dl>':'')+'</section>';
  break;
 }
 default:if(recorded(c.text))out+='<p>'+E(c.text)+'</p>';
 }}return out+(list?'</ul>':'')}
document.addEventListener('input',e=>{if(e.target.matches('[data-compare]'))e.target.closest('.fn-compare').style.setProperty('--compare',e.target.value+'%')});
function casePage(p){let i=PROJECTS.indexOf(p),siblings=PROJECTS.filter(x=>x.archive?.group===p.archive?.group),next=siblings[(siblings.indexOf(p)+1)%siblings.length]||p,prev=siblings[(siblings.indexOf(p)+siblings.length-1)%siblings.length]||p,chapters=chapterData(p),images=p.images||[], group=p.archive?.group||'web', record=p.caseStudy||{}, hero=record.hero||{}, facts=[...(record.snapshot||[]),...(record.facts||[]),{label:'Category',value:p.category},{label:'Evidence',value:p.evidence||p.archive?.meta||'Project record'},...(p.focus?[{label:'Focus',value:p.focus}]:[])].filter((item,j,all)=>recorded(item.value)&&all.findIndex(x=>recorded(x.value)&&x.label.toLowerCase()===item.label.toLowerCase())===j), glyph=({web:'Proof sheets',education:'Learning notebook',engineering:'Signal board',ai:'Context console'})[group], links=[...(hero.links||[]),...(record.links||[]),...(p.archive?.links||[]),...(p.url?[{label:'Live site',href:p.url}]:[])].filter(x=>x.href?.startsWith('https://')).filter((x,j,a)=>a.findIndex(y=>y.href===x.href)===j);const factList=()=>`<dl>${facts.map(x=>`<div><dt>${E(x.label)}</dt><dd>${E(x.value)}</dd></div>`).join('')}</dl>`;const photo=(im,j,cls='')=>`<figure class="dossier-photo ${cls}"><button data-image="${E(im.src)}" data-caption="${E(im.label||p.name)}" aria-label="Enlarge ${E(im.label||p.name)}">${img(im.src,im.label||p.name,'loading="lazy"')}<span class="photo-expand" aria-hidden="true">↗</span></button><figcaption><span>FIG. ${pad(j+1)} / ${E(im.label||p.name)}</span><span>+</span></figcaption></figure>`;const flow=c=>`<div class="case-flow"><div class="flow-trace" aria-hidden="true"><i></i></div>${c.content.map((item,k)=>`<div class="flow-stop" style="--step:${k}"><span class="flow-node mono">${pad(k+1)}</span><p>${E(String(item.text).replace(/^\d{2}\s+/,''))}</p></div>`).join('')}</div>`;const chapter=(c,j)=>`<article class="case-chapter dossier-chapter ${c.id==='experience'?'chapter-flow':c.id==='implementation'?'chapter-technical':''}" id="${E(c.id)}" data-scene data-sheet="${pad(j+3)}"><div class="chapter-heading"><span class="chapter-ordinal" aria-hidden="true">${pad(j+1)}</span><span class="mono">NOTE / ${pad(j+1)}</span><h2>${E(c.title)}</h2></div><div class="chapter-content">${c.id==='experience'&&c.content.every(x=>x.type==='li')?flow(c):renderContent(c.content)}${(c.points||[]).length?`<div class="decision-register">${c.points.map((q,k)=>`<div class="point"><span class="mono">${pad(k+1)}</span><div><h3>${E(q.title)}</h3><p>${E(q.text)}</p></div></div>`).join('')}</div>`:''}</div></article>`;return `<div class="case-dossier world-case" data-world="${E(group)}" data-case-group="${E(group)}" data-case-layout="${E(group)}"><section class="sheet blueprint dossier-opening ${images.length?'has-evidence':''}" data-sheet="01"><div class="dossier-top mono"><a href="${worldHref(group)}" class="textlink">← ${E(WORLDS[group]?.label||'Work index')}</a><span class="fn-case-file-number">FIELD FILE / ${pad(i+1)}</span><span>${E(p.category)}</span></div><div class="dossier-grid"><div class="dossier-type"><span class="dossier-status mono"><i></i>${E(recorded(hero.status)?hero.status:p.evidence||p.archive?.meta||'Project record')}</span><h1 tabindex="-1">${E(p.name)}</h1><p class="dossier-tagline">${E(p.caseStudy?.tagline||p.tagline||p.category)}</p><p class="dossier-desc">${E(recorded(hero.outcome)?hero.outcome:p.desc)}</p><div class="fn-case-chips">${[hero.role,hero.timeframe,...(hero.stack||[])] .filter(recorded).map(x=>`<span>${E(x)}</span>`).join('')}</div><div class="dossier-actions"><a class="textlink" data-anchor="case-context" href="#case-context">Read the file ↓</a>${links.slice(0,1).map(x=>`<a class="textlink" href="${E(safeUrl(x.href))}" target="_blank" rel="noopener">${E(x.label)} ↗</a>`).join('')}</div></div><div class="dossier-visual" data-scene><div class="dossier-gridlines" aria-hidden="true"></div><div class="dossier-graphic" aria-hidden="true"><span>${pad(i+1)}</span>${worldArt(group)}</div>${images.length?`<figure class="dossier-device case-hero" data-case-image><div class="device-top mono"><span><i></i><i></i><i></i></span><span>${E(p.name)} / CAPTURE</span><span>+</span></div><button data-image="${E(images[0].src)}" data-caption="${E(images[0].label||p.name)}" aria-label="Enlarge project capture">${img(images[0].src,images[0].label||p.name,'fetchpriority="high"')}</button><figcaption>FIG. 01 / ${E(images[0].label||p.name)}</figcaption></figure>`:`<div class="dossier-record"><span class="mono">${E(glyph)}</span><strong>${E(p.name)}</strong><p>Interface captures aren’t in this record.</p><span class="mono">${E(p.evidence||p.archive?.meta||p.category)}</span></div>`}<div class="dossier-coordinates mono" aria-hidden="true"><span>+ FIELD NOTES</span><span>${pad(i+1)} / ${pad(PROJECTS.length)} +</span></div></div></div><div class="dossier-bottom mono"><span>CONTEXT / DESIGN / ENGINEERING</span><a data-anchor="case-context" href="#case-context">OPEN THE FILE ↓</a></div></section><section class="sheet paper dossier-facts" id="case-context" data-sheet="02"><div class="facts-heading"><span class="mono">PROJECT / SPECIFICATION</span><h2>At a <em>glance.</em></h2></div><div class="case-snapshot-full">${factList()}</div><details class="case-snapshot-mobile"><summary>Open project snapshot</summary>${factList()}</details>${links.length?`<div class="dossier-links">${links.map(x=>`<a class="textlink" href="${E(safeUrl(x.href))}" target="_blank" rel="noopener">${E(x.label)} ↗</a>`).join('')}</div>`:''}</section>${chapters.length||images.length?`<div class="sheet paper dossier-reading"><nav class="case-meta dossier-nav" aria-label="Case sections"><span class="mono case-nav-kicker">${E(glyph)} / ${pad(i+1)}</span>${chapters.map((c,j)=>`<a href="#${E(c.id)}" data-anchor="${E(c.id)}"><span>${pad(j+1)}</span>${E(c.title)}</a>`).join('')}${images.length?'<a href="#case-screens" data-anchor="case-screens"><span>+</span>Interface captures</a>':''}</nav><div class="dossier-chapters">${chapters.map((c,j)=>chapter(c,j)+(j===0&&images.length>1?`<div class="chapter-exhibit" data-scene>${photo(images[1],1)}</div>`:'')).join('')}${images.length?`<article class="case-chapter dossier-gallery" id="case-screens" data-sheet="${pad(chapters.length+3)}"><div class="gallery-heading"><span class="mono">VISUAL EVIDENCE</span><h2>Inside the <em>interface.</em></h2></div><div class="gallery">${images.map((im,j)=>photo(im,j)).join('')}</div></article>`:''}</div></div>`:''}<a class="sheet blueprint dossier-next next-case" href="${link(next)}" data-probe="OPEN"><div><span class="mono">NEXT IN ${E(WORLDS[group]?.label||'THE ARCHIVE')} / ${pad(PROJECTS.indexOf(next)+1)}</span><h2>${E(next.name)}<span>↗</span></h2><p>${E(next.tagline||next.category)}</p></div>${next.images?.[0]?`<div class="next-print">${img(next.images[0].src,next.images[0].label||next.name,'loading="lazy"')}</div>`:''}</a><section class="sheet world-case-related"><div class="world-collection-heading"><span class="mono">MORE FROM THIS WORLD</span><h2>Follow the <em>thread.</em></h2></div><a class="textlink fn-previous" href="${link(prev)}">← Previous: ${E(prev.name)}</a><div class="case-related-list">${siblings.filter(x=>x!==p).map(x=>`<a href="${link(x)}"><span class="mono">${pad(PROJECTS.indexOf(x)+1)} / ${E(x.category)}</span><strong>${E(x.name)}</strong><span aria-hidden="true">↗</span></a>`).join('')}</div><a class="world-case-link" href="${worldHref(group)}">Return to ${E(WORLDS[group]?.label||'the world')} <span>↗</span></a></section></div>${footer()}`}
function about(){
 return `<section class="sheet paper profile-opening" data-sheet="01">
  <div class="profile-copy">
   <p class="mono profile-kicker">About <span>Pune, India</span></p>
   <h1 tabindex="-1">Yash <em>Ganesh.</em></h1>
   <p class="profile-lead">I study computer engineering and IoT at Cusrow Wadia Institute of Technology in Pune.</p>
   <p>I work on AI workspaces, learning tools and circuits. I’m drawn to projects where a clearer interface makes a complicated system easier to use.</p>
   <a class="btn" href="#projects">Explore my work <span aria-hidden="true">↗</span></a>
  </div>
  <figure class="profile-portrait">
   ${img('assets/img/c5cfd12d993793e7.webp','Yash Ganesh seated in a sunlit room','fetchpriority="high"')}
   <figcaption><span>YASH GANESH</span><span>PUNE, INDIA</span></figcaption>
  </figure>
 </section>
 <section class="sheet paper field-log profile-work" data-sheet="02">
  <div><h2>Work in <em>practice.</em></h2><a class="textlink" href="#projects">All projects <span aria-hidden="true">↗</span></a></div>
  <div>${feat.map((p,i)=>`<a class="log-entry" href="${link(p)}"><span class="mono">${pad(i+1)}</span><div><strong>${E(p.name)}</strong><p>${E(p.tagline||p.desc)}</p></div><span aria-hidden="true">↗</span></a>`).join('')}</div>
 </section>${toolbox()}${footer()}`
}
function notFound(){return `<section class="sheet blueprint not-found"><span class="stamp">ERROR / 404</span><h1 tabindex="-1">File <em>missing.</em></h1><p>This note is not in the archive.</p><div><a class="btn" href="#projects">Open the work index ↗</a></div></section>${footer()}`}
let coverDepth={x:0,y:0};
let route='',motionY=null,motionRoute='',navToken=0,transition=null,filter={group:'all',view:'index',query:''},paused=false,sceneEls=[],heroEl=null,frameEl=null,canvas=null,ctx=null,rect=null,paths=[],lastDraw=0,raf=0,lastTime=0,lastY=0,velocity=0,dirty=true,pointer={x:0,y:0,active:false},lens={x:.54,y:.39},flashAt=-1,lastClock='',hoverSlug='',selectedPalette=0,bootAt=0,bootDone=false,visible=true,scrollMax=1,heroRect=null,navHeight=76,sheetRects=[],chapterRects=[],lastClockTick=0,clockFormat=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}),preview=$('#hover-preview');
function motionOff(){return paused||reduce.matches}function setStage(){root.classList.toggle('hero-lite',innerHeight<600);root.style.setProperty('--stage',`${Math.max(320,innerHeight-parseFloat(getComputedStyle(root).getPropertyValue('--nav')||76))}px`);dirty=true;wake()}let oldWidth=innerWidth,oldHeight=innerHeight;addEventListener('resize',()=>{if(innerWidth!==oldWidth||innerHeight!==oldHeight){oldWidth=innerWidth;oldHeight=innerHeight;setStage()}trailSize();dirty=true;wake()},{passive:true});
function syncMotion(){if(motionOff()){cancelSwap();stopMicroAnimations()}root.classList.toggle('paused',motionOff());$('#motion').setAttribute('aria-pressed',String(paused));$('#motion').textContent=paused?'▶':'Ⅱ';$('#motion').setAttribute('aria-label',reduce.matches?'Motion reduced by system preference':paused?'Resume motion':'Pause motion');$('#motion').title=reduce.matches?'Motion reduced by system preference':paused?'Resume motion':'Pause motion';if(motionOff()){trail.length=0;clearTrail();cancelAnimationFrame(raf);raf=0;$('.hero')?.classList.remove('boot');if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height);$$('[data-scene]').forEach(x=>x.style.setProperty('--p','1'));}dirty=true;wake()}
function navActive(){let target=route.startsWith('project/')||route.startsWith('world/')?'projects':route;$$('.dock nav a').forEach(a=>{const yes=routeHref(a.getAttribute('href'))===routeHref('#'+target);if(yes)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});let a=$('.dock nav a[aria-current]');if(a){$('.nav-line').style.width=a.offsetWidth+'px';$('.nav-line').style.transform=`translateX(${a.offsetLeft}px)`}}
// Adapted from the original MIT Glass Folder Cards by Kedhareswer Naidu:
// separate rear, hinged front, fanSlot-derived sheet positions; no React runtime.
function folderArchive(list){return `<div class="folder-cabinet">${groups.filter(g=>list.some(p=>p.archive?.group===g)).map((g,k)=>{const files=list.filter(p=>p.archive?.group===g),prints=[...files].sort((a,b)=>Number(!!a.images?.length)-Number(!!b.images?.length));return `<article class="field-folder" style="--folder-index:${k}" data-folder="${E(g)}"><div class="folder-object"><div class="folder-back" aria-hidden="true"><span>${pad(k+1)}</span></div><div class="folder-sheets">${prints.map((p,i)=>{let slot=files.length===1?0:2*i/(files.length-1)-1;return `<div class="folder-sheet" style="--i:${i};--slot:${slot}" aria-hidden="true"><span>${pad(PROJECTS.indexOf(p)+1)} / ${E(p.name)}</span>${p.images?.[0]?img(p.images[0].src,'','loading="lazy"'):''}</div>`}).join('')}</div><button class="folder-front" aria-expanded="false" aria-controls="files-${E(g)}" data-folder-toggle="${E(g)}" data-probe="OPEN"><span class="folder-tab">${pad(k+1)} / ARCHIVE</span><span class="folder-title">${E(groupNames[g]||g)}</span><span class="folder-count">${files.length} FILE${files.length===1?'':'S'} <b>↗</b></span></button></div><div class="folder-links" id="files-${E(g)}" hidden>${files.map(p=>`<a href="${link(p)}" data-preview="${p.slug}" data-probe="VIEW"><span class="mono">${pad(PROJECTS.indexOf(p)+1)}</span><strong>${E(p.name)}</strong><span>↗</span></a>`).join('')}</div></article>`}).join('')}</div>`}
const archiveMotion=new Set(),desktopArchive=matchMedia('(min-width:901px)');
desktopArchive.addEventListener('change',({matches})=>{
 const row=$('.archive-ledger .index-row');
 if(matches&&row)showArchiveProof(row,false)
});
function stopMicroAnimations(){for(const animation of archiveMotion)animation.cancel();archiveMotion.clear()}
function archiveBoxes(scope){
 return new Map($$('[data-folder],.case-file[data-project],.index-row[data-project]',scope)
  .map(el=>[el.dataset.folder?'folder:'+el.dataset.folder:'project:'+el.dataset.project,el.getBoundingClientRect()]));
}
function archiveShift(scope,before){
 for(const [i,el] of $$('[data-folder],.case-file[data-project],.index-row[data-project]',scope).entries()){
  const key=el.dataset.folder?'folder:'+el.dataset.folder:'project:'+el.dataset.project;
  const was=before.get(key),now=el.getBoundingClientRect();
  const x=was?was.left-now.left:0,y=was?was.top-now.top:9;
  if((!x&&!y)||now.bottom<0||now.top>innerHeight+60)continue;
  const animation=el.animate([{transform:'translate('+x+'px,'+y+'px)',opacity:was?1:.65},{transform:'translate(0px,0px)',opacity:1}],{duration:240,delay:was?0:Math.min(i,6)*14,easing:'cubic-bezier(.22,.75,.2,1)'});
  archiveMotion.add(animation);animation.finished.catch(()=>{}).finally(()=>archiveMotion.delete(animation));
 }
}
function archiveIndex(list){
 return `<div class="archive-ledger">
  <div class="archive-rows">
   ${list.map(p=>`<a class="index-row" href="${link(p)}" data-project="${E(p.slug)}" data-probe="OPEN">
    <span class="index-no mono">${pad(PROJECTS.indexOf(p)+1)}</span>
    <span class="index-record"><strong>${E(p.name)}</strong><small>${E(p.category)}</small></span>
    <span class="row-evidence mono">${E(p.evidence||p.archive?.meta||'Project record')}</span>
    <span class="arrow" aria-hidden="true">↗</span>
   </a>`).join('')}
  </div>
  <aside class="archive-proof" aria-label="Selected project preview"></aside>
 </div>`
}
function showArchiveProof(row,animate=true){
 const ledger=row.closest('.archive-ledger'),proof=$('.archive-proof',ledger),p=project(row.dataset.project);
 if(!proof||!p||proof.dataset.project===p.slug||!desktopArchive.matches)return;
 $('.index-row[data-active]',ledger)?.removeAttribute('data-active');
 row.setAttribute('data-active','');
 const previous=proof.dataset.project;
 proof.dataset.project=p.slug;
 const im=p.images?.[0],direction=PROJECTS.indexOf(p)>PROJECTS.indexOf(project(previous))?1:-1;
 proof.innerHTML=`<figure>
  <div class="archive-proof-image">${im?img(im.src,im.label||p.name):noImage(p)}</div>
  <figcaption>
   <span class="mono">${E(p.evidence||p.archive?.meta||p.category)}</span>
   <strong>${E(p.name)}</strong>
   <p>${E(p.tagline||p.desc)}</p>
  </figcaption>
 </figure>`;
 if(animate&&previous&&!motionOff()){
  const from=direction>0?'inset(0 0 0 22%)':'inset(0 22% 0 0)';
  $('.archive-proof-image',proof).animate([{opacity:.25,clipPath:from},{opacity:1,clipPath:'inset(0)'}],
   {duration:340,easing:'cubic-bezier(.2,.75,.25,1)'});
 }
}
for(const event of ['pointerover','focusin'])main.addEventListener(event,e=>{
 if(e.type==='pointerover'&&e.pointerType!=='mouse')return;
 const row=e.target.closest?.('.archive-ledger .index-row');
 if(row)showArchiveProof(row);
});
function drawArchive(){
 const dest=$('#archive-results');if(!dest)return;
 const oldProof=$('.archive-proof',dest)?.dataset.project;
 stopMicroAnimations();
 const before=!motionOff()&&dest.children.length?archiveBoxes(dest):null;
 const terms=filter.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
 const list=PROJECTS.filter(p=>{
  if(filter.group!=='all'&&p.archive?.group!==filter.group)return false;
  const text=[p.name,p.category,p.desc,p.focus,p.archive?.search,
   ...(p.caseStudy?.facts||[]).map(f=>f.value)].filter(Boolean).join(' ').toLowerCase();
  return terms.every(word=>text.includes(word))
 });
 $('#result-count').textContent=`${list.length} of ${PROJECTS.length} projects`;
 $$('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===filter.group)));
 $$('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===filter.view)));
 dest.innerHTML=list.length?filter.view==='folders'?folderArchive(list):filter.view==='grid'?
  `<div class="archive-grid">${list.map(p=>card(p,PROJECTS.indexOf(p))).join('')}</div>`:archiveIndex(list):
  '<div class="empty"><h3>No matching projects</h3><p>Try another term or browse the complete index.</p><button data-reset>Reset search and filters</button></div>';
 normalizeRouteLinks(dest);
 const rows=$$('.archive-ledger .index-row',dest);
 const active=rows.find(row=>row.dataset.project===oldProof)||rows[0];
 if(active)showArchiveProof(active,false);
 if(before)archiveShift(dest,before);
 dirty=true;wake()
}
function cleanup(){heroScrollCleanup();contactRequest?.abort();cancelAnimationFrame(signatureFrame);signatureFrame=0;signatureWord=null;stopMicroAnimations();window.FieldWorlds?.unmount();cancelAnimationFrame(raf);raf=0;velocity=0;lastTime=0;deckGesture=null;motionY=null;motionRoute='';motionTargets=[];trail.length=0;clearTrail();trailPrev=null;preview.hidden=true;hoverSlug='';ctx=null;canvas=null;frameEl=null;heroEl=null;sceneEls=[];rect=null;heroRect=null;paths=[];lastDraw=0}
// Keep footer clearance tied to the rendered dock and rebind the footer on SPA routes.
const footerIntersection=new IntersectionObserver(([entry])=>{
 if(entry?.target.isConnected)root.toggleAttribute('data-footer-visible',entry.isIntersecting);
});
function watchFooter(){
 footerIntersection.disconnect();
 root.removeAttribute('data-footer-visible');
 const footer=$('.end-cover',main);
 if(footer)footerIntersection.observe(footer);
}
const layoutDock=$('.dock'), layoutNav=$('.dock nav');
function sizeDock(){
 root.style.setProperty('--fn-header-height',layoutDock.offsetHeight+'px');
 root.style.setProperty('--fn-nav-height',layoutNav.offsetHeight+'px');
}
const dockSizeObserver=new ResizeObserver(sizeDock);
dockSizeObserver.observe(layoutDock);dockSizeObserver.observe(layoutNav);sizeDock();
function scrollToAnchor(anchor,animate=false){
 const target=document.getElementById(anchor);
 if(!target)return;
 const pin=target.closest('.story-pin,.exhibit-pin');
 const sticky=pin&&getComputedStyle(target).position==='sticky';
 const clearance=sticky?0:layoutDock.offsetHeight+12;
 const top=(pin||target).getBoundingClientRect().top+scrollY-clearance;
 scrollTo({top,behavior:animate&&!motionOff()?'smooth':'instant'});
}
function render(r,anchor='',focus=true){cleanup();route=r;root.dataset.route=r.startsWith('project/')?'case':r.startsWith('world/')?'world':r;filter={group:'all',view:'index',query:''};let p=r.startsWith('project/')?project(r.slice(8)):null;main.innerHTML=r==='home'?home():r==='projects'?work():r.startsWith('world/')?renderWorld(r.slice(6)):r==='about'?about():r==='contact'?contact(true)+footer():p?casePage(p):notFound();watchFooter();document.title=`${p?p.name:r==='projects'?'Project worlds':r.startsWith('world/')?(WORLDS[r.slice(6)]?.label||'World'):r==='about'?'About':r==='contact'?'Contact':r==='home'?'Yash Ganesh':'File missing'} — Field Notes`;$('#routeStatus').textContent=document.title;normalizeRouteLinks(document);navActive();if(r==='projects'){drawArchive();if($('#deck-name'))updateDeck(0);window.FieldWorlds?.mountAtlas()}heroEl=$('.hero');canvas=$('.network');frameEl=$('.portrait-frame');ctx=canvas?.getContext('2d')||null;sceneEls=$$('[data-scene]');if(r==='home'){try{mountHeroScroll()}catch(err){console.error('Hero initialization',err);heroScrollCleanup()}}prepareTypography();if(!motionOff()&&r!=='home')$('h1',main)?.classList.add('route-heading');window.scrollTo(0,0);if(anchor){scrollToAnchor(anchor);if(anchor==='main')main.focus({preventScroll:true})}else if(focus)$('h1',main)?.focus({preventScroll:true});dirty=true;lastY=scrollY;wake();if(r.startsWith('world/')){try{window.FieldWorlds?.mount(r.slice(6),PROJECTS)}catch(e){console.error('World scene initialization',e)}}}

function routeHref(h){
 if(typeof h!=='string')return '/';
 if(h==='#home')return '/';
 if(h==='#projects')return '/projects/';
 if(h==='#about')return '/about/';
 if(h==='#contact')return '/contact/';
 if(/^#project\/[a-z0-9-]+$/.test(h))return '/'+h.slice(1)+'/';
 return h;
}
function normalizeRouteLinks(scope){for(const a of scope.querySelectorAll('a[href^="#"]')){if(a.hasAttribute('data-anchor')||a.hasAttribute('data-top'))continue;const h=a.getAttribute('href'),u=routeHref(h);if(h!==u)a.setAttribute('href',u)}}
function parseHash(h=location.href){
 const u=new URL(h,location.href),fragment=u.hash.slice(1),path=u.pathname.replace(/^\/+|\/+$/g,'');
 if(['home','projects','about','contact'].includes(fragment)||/^(project|world)\/[a-z0-9-]+$/.test(fragment))return [fragment,''];
 if(['process','selected','toolbox'].includes(fragment))return ['home',fragment];
 const r=path==='work'?'projects':path.startsWith('work/')?'project/'+path.slice(5):path||'home';
 return [r,fragment];
}
const launchQuery=new URLSearchParams(location.search);
const slowmo=launchQuery.get('slowmo')==='1';
root.style.setProperty('--fn-debug-factor',slowmo?'4':'1');
function canonical(r,a='',initial=false){
 const q=new URLSearchParams();
 for(const k of ['slowmo','perf'])if(launchQuery.has(k))q.set(k,launchQuery.get(k));
 if(initial&&launchQuery.get('intro')==='1')q.set('intro','1');
 const path=r==='home'?'/':'/'+r+'/';
 return path+(q.size?'?'+q:'')+(a?'#'+encodeURIComponent(a):'');
}
history.scrollRestoration='manual';
let handledUrl='',scrollTimer=0,historyIndex=Number(history.state?.fieldIndex)||0;
const routeScroll=new Map();
function rememberPosition(url=handledUrl,y=scrollY){
 if(!url)return;
 routeScroll.set(url,y);
 // Keep an upper bound for long archive sessions.
 if(routeScroll.size>64)routeScroll.delete(routeScroll.keys().next().value);
}
function savePosition(){
 if(location.href===handledUrl){rememberPosition();history.replaceState({...history.state,fieldY:scrollY},'',location.href)}
}
addEventListener('scroll',()=>{if(location.href!==handledUrl)return;rememberPosition();clearTimeout(scrollTimer);scrollTimer=setTimeout(savePosition,100)},{passive:true});
function cancelSwap(){
 navToken++;
 transition?.skipTransition?.();transition?.cancel?.();transition=null;
 for(const el of $$('[data-fn-shared]')){el.style.removeProperty('view-transition-name');delete el.dataset.fnShared}
 delete root.dataset.swap;delete root.dataset.swapDirection;
}
function shared(el,name){
 if(el?.getClientRects().length){el.style.viewTransitionName=name;el.dataset.fnShared=''}
}
function caseHero(slug){
 return [
  [$('.case-hero img',main),'fn-image-'+slug],
  [$('h1',main),'fn-title-'+slug],
  [$('.fn-case-file-number',main),'fn-number-'+slug]
 ];
}
function caseSource(link,slug){
 return [
  [link?.querySelector('img'),'fn-image-'+slug],
  [link?.querySelector('h2,h3,.sp-object-name,strong,.exhibit-name'),'fn-title-'+slug],
  [link?.querySelector('.file-no,.file-tab,.exhibit-number,.sp-object-no'),'fn-number-'+slug]
 ];
}
function findCaseSource(slug){
 const href='/project/'+slug+'/';
 return $$('a[href]',main).find(el=>routeHref(el.getAttribute('href'))===href&&el.querySelector('img')&&el.getBoundingClientRect().bottom>0&&el.getBoundingClientRect().top<innerHeight);
}
function clickOrigin(source,point){
 if(point)return point;
 const rect=source?.getBoundingClientRect();
 return rect?.width&&rect?.height?{x:clamp(rect.left+rect.width/2,0,innerWidth),y:clamp(rect.top+rect.height/2,0,innerHeight)}:{x:innerWidth/2,y:innerHeight/2};
}
function navigate(r,a='',source=null,animate=true,mode='push',restore=0,point=null,back=false){
 cancelSwap();clearTimeout(scrollTimer);
 const token=navToken,previous=route,url=canonical(r,a),same=r===previous;
 const prevSlug=previous.startsWith('project/')?previous.slice(8):null;
 const nextSlug=r.startsWith('project/')?r.slice(8):null;
 const reverseCase=back&&prevSlug&&!nextSlug;
 const exhibitImage=previous==='projects'&&r.startsWith('world/')
  ? source?.closest('.atlas-chapter')?.querySelector('.atlas-diorama')
  : null;
 const kind=(r==='projects'&&previous==='home'||back&&r==='home'&&previous==='projects')?'radial':
   nextSlug&&prevSlug?'wipe':nextSlug||reverseCase?'case':r==='about'||r==='contact'||back&&['about','contact'].includes(previous)?'sheet':'fade';
 const native=animate&&!motionOff()&&typeof document.startViewTransition==='function';
 const commit=()=>{
  if(token!==navToken)return;
  if(mode==='push'){savePosition();history.pushState({fieldY:0,fieldIndex:++historyIndex},'',url)}
  else if(mode==='replace')history.replaceState(history.state,'',url);
  if(mode==='pop')historyIndex=Number(history.state?.fieldIndex)||0;
  handledUrl=location.href;
  if(!same){render(r,a);const heading=$('h1',main);if(heading){heading.tabIndex=-1;if(!a)heading.focus({preventScroll:true})}}
  else if(a)scrollToAnchor(a);
  else scrollTo(0,0);
  if(mode==='pop'&&!a)scrollTo({top:restore,behavior:'instant'});
  if(native&&exhibitImage)shared($('.atlas-world-set .atlas-diorama',main),'fn-world-arrival');
  if(native&&source&&nextSlug)for(const [el,n] of caseHero(nextSlug))shared(el,n);
  if(native&&reverseCase)for(const [el,n] of caseSource(findCaseSource(prevSlug),prevSlug))shared(el,n);
  document.dispatchEvent(new CustomEvent('field:route',{detail:{route:r,anchor:a}}));
 };
 if(same){commit();return}
 const o=clickOrigin(source,point);
 root.dataset.swap=kind;root.dataset.swapDirection=back?'back':'forward';
 root.style.setProperty('--swap-x',o.x+'px');root.style.setProperty('--swap-y',o.y+'px');
 const run=()=>{
  if(token!==navToken)return;
  if(native){
   if(exhibitImage)shared(exhibitImage,'fn-world-arrival');
   if(source&&nextSlug)for(const [el,n] of caseSource(source,nextSlug))shared(el,n);
   if(reverseCase)for(const [el,n] of caseHero(prevSlug))shared(el,n);
   try{const vt=document.startViewTransition(commit);transition=vt;
    vt.ready.catch(()=>{});vt.updateCallbackDone.catch(()=>{if(token===navToken)cancelSwap()});
    vt.finished.catch(()=>{}).finally(()=>{if(token===navToken)cancelSwap()});return;
   }catch{}
  }
  commit();
  if(animate&&main.animate){
   const anim=main.animate([{opacity:.84},{opacity:1}],{duration:motionOff()?120:200*(slowmo?4:1),easing:'ease-out'});
   transition=anim;anim.finished.catch(()=>{}).finally(()=>{if(token===navToken)cancelSwap()});
  }else cancelSwap();
 };
 const capture=source&&nextSlug?project(nextSlug)?.images?.[0]:null;
 if(capture&&native){
  const im=new Image();im.src=asset(capture.src);
  let decodeTimer;Promise.race([im.decode().catch(()=>{}),new Promise(resolve=>{decodeTimer=setTimeout(resolve,200)})]).finally(()=>{clearTimeout(decodeTimer);run()});
 }else run();
}
function openRoute(h,source,point){const [r,a]=parseHash(routeHref(h));navigate(r,a,source,true,'push',0,point)}
function historyRoute(){
 if(location.href===handledUrl)return;
 const [r,a]=parseHash(),nextIndex=Number(history.state?.fieldIndex)||0;
 navigate(r,a,null,true,'pop',routeScroll.get(location.href)??history.state?.fieldY??0,null,nextIndex<historyIndex);
}
addEventListener('popstate',historyRoute);addEventListener('hashchange',historyRoute);
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest?.('a[href]');if(!a||a.hasAttribute('download')||a.target&&a.target!=='_self'||a.hasAttribute('data-anchor')||a.hasAttribute('data-top'))return;
 const u=new URL(routeHref(a.getAttribute('href')),location.href);if(u.origin!==location.origin||!/^\/(?:projects\/?|work\/?|about\/?|contact\/?|(?:project|world|work)\/[a-z0-9-]+\/?|)$/.test(u.pathname))return;
 if(a.getAttribute('href').startsWith('#')&&!/^#(?:home|projects|about|contact|project\/|world\/|process|selected|toolbox)/.test(a.getAttribute('href')))return;
 e.preventDefault();if($('#palette').open){rememberPalette(a.getAttribute('href'));$('#palette').close()}openRoute(u.href,a,e.detail?{x:e.clientX,y:e.clientY}:null);
});
let galleryItems=[],galleryIndex=0,galleryTrigger=null,swipeStart=null;
function showGallery(){const d=$('#lightbox'),item=galleryItems[galleryIndex];if(!item)return;$('img',d).src=asset(item.src);$('img',d).alt=item.caption||'Project capture';$('p',d).textContent=(item.caption||'Project capture')+' · '+(galleryIndex+1)+' / '+galleryItems.length;$$('[data-lightbox-step]',d).forEach(b=>b.disabled=galleryItems.length<2)}
function openGallery(t){galleryTrigger=t;galleryItems=[...new Map($$('[data-image]',main).map(b=>[b.dataset.image,{src:b.dataset.image,caption:b.dataset.caption}])).values()];galleryIndex=Math.max(0,galleryItems.findIndex(x=>x.src===t.dataset.image));showGallery();$('#lightbox').showModal();$('#lightbox [data-close]').focus()}
function stepGallery(d){if(galleryItems.length){galleryIndex=(galleryIndex+d+galleryItems.length)%galleryItems.length;showGallery()}}
$('#lightbox').addEventListener('click',e=>{const b=e.target.closest('[data-lightbox-step]');if(b)stepGallery(Number(b.dataset.lightboxStep))});
$('#lightbox').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stepGallery(e.key==='ArrowLeft'?-1:1)}});
$('#lightbox img').addEventListener('touchstart',e=>{swipeStart=e.changedTouches[0].clientX},{passive:true});
$('#lightbox img').addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-swipeStart;if(swipeStart!==null&&Math.abs(delta)>45)stepGallery(delta<0?1:-1);swipeStart=null},{passive:true});
$('#lightbox').addEventListener('close',()=>{if(galleryTrigger?.isConnected)galleryTrigger.focus({preventScroll:true});galleryTrigger=null});
let paletteTrigger=null;
$('#palette').addEventListener('close',()=>{if(paletteTrigger?.isConnected)paletteTrigger.focus({preventScroll:true});paletteTrigger=null});
function paletteSelection(){const items=$$('#palette-results a');items.forEach((a,i)=>{a.setAttribute('aria-selected',String(i===selectedPalette));a.classList.toggle('chosen',i===selectedPalette)});if(items.length)$('#palette-input').setAttribute('aria-activedescendant','palette-option-'+selectedPalette);else $('#palette-input').removeAttribute('aria-activedescendant')}
function paletteItems(){return [...Object.keys(WORLDS).map(k=>({name:WORLDS[k].label,category:'Project world',href:worldHref(k)})),{name:'Home',category:'Page',href:'#home'},{name:'Work',category:'Page',href:'#projects'},{name:'About',category:'Page',href:'#about'},{name:'Contact',category:'Section',href:'#contact'},{name:'Toolbox',category:'Section',href:'#toolbox'},...PROJECTS.map(p=>({name:p.name,category:p.category,href:link(p)}))]}
const recentPalette=(()=>{try{return JSON.parse(sessionStorage.getItem('fn-palette-recent')||'[]').slice(0,5)}catch{return []}})();
function rememberPalette(href){
 const value=routeHref(href),index=recentPalette.indexOf(value);
 if(index>=0)recentPalette.splice(index,1);recentPalette.unshift(value);recentPalette.length=Math.min(5,recentPalette.length);
 try{sessionStorage.setItem('fn-palette-recent',JSON.stringify(recentPalette))}catch{}
}
function paletteRank(item,q){
 if(!q){const position=recentPalette.indexOf(routeHref(item.href));return position===-1?0:100-position}
 const n=item.name.toLowerCase(),c=item.category.toLowerCase();
 if(n===q)return 100;if(n.startsWith(q))return 88;if(n.includes(q))return 72;if(c.includes(q))return 48;
 if(q.length<2)return -1;let j=0,first=-1,last=-1;
 for(let i=0;i<n.length&&j<q.length;i++)if(n[i]===q[j]){if(first<0)first=i;last=i;j++}
 return j===q.length?30-(last-first-j)*.65-first*.2:-1;
}
function paletteDraw(){
 const query=$('#palette-input').value.trim(),q=query.toLowerCase(),items=paletteItems().map(p=>({p,rank:paletteRank(p,q)})).filter(x=>x.rank>=0).sort((a,b)=>b.rank-a.rank).map(x=>x.p);
 if(q&&!items.length&&window.FieldNotesGuide)items.push({name:'Ask the guide: '+query,category:'Portfolio guide',href:'#ask-guide'});
 selectedPalette=0;
 $('#palette-results').innerHTML=items.length?items.map((p,i)=>`<a id="palette-option-${i}" role="option" aria-selected="${i===0}" href="${E(p.href)}" class="${i===0?'chosen':''}"><span>${E(p.name)}</span><small>${!q&&recentPalette.includes(routeHref(p.href))?'Recent · ':''}${E(p.category)}</small></a>`).join(''):'<p style="padding:20px">No matching notes.</p>';
 paletteSelection();
}
function openPalette(query=''){if($('#palette').open)return;paletteTrigger=document.activeElement;$('#palette').showModal();$('#palette-input').value=query;paletteDraw();$('#palette-input').focus()}
function askFromPalette(){
 const query=$('#palette-input').value.trim();
 $('#palette').close();
 window.FieldNotesGuide?.ask(query);
}
$('#palette-results').addEventListener('click',e=>{
 if(e.target.closest('a[href="#ask-guide"]')){e.preventDefault();askFromPalette()}
});
window.FieldNotesGuideSite={
 email:mail,
 goto(href){
  const destination=new URL(href,location.href);
  if(destination.origin!==location.origin)return Promise.resolve(false);
  const [expected,anchor]=parseHash(destination.href);
  return new Promise(resolve=>{
   const cleanup=()=>{clearTimeout(timer);document.removeEventListener('field:route',arrive)};
   const arrive=e=>{cleanup();resolve(e.detail.route===expected&&e.detail.anchor===anchor)};
   const timer=setTimeout(()=>{cleanup();resolve(false)},1800);
   document.addEventListener('field:route',arrive);
   openRoute(destination.href);
  })
 },
 capture(index){
  const images=[...new Map($$('[data-image]',main).map(el=>[el.dataset.image,el])).values()];
  if(!images[index])return false;
  openGallery(images[index]);return true;
 },
 station(index){
  const station=main.querySelectorAll('[data-sp-jump]')[index];
  if(!station||!station.getClientRects().length)return false;
  station.click();return true;
 },
 palette:openPalette
};
function skipBoot(){if(heroEl?.classList.contains('boot')){heroEl.classList.remove('boot');bootDone=true}}
document.addEventListener('keydown',e=>{skipBoot();if((e.key==='/'&&!/INPUT|TEXTAREA/.test(e.target.tagName)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!$('#lightbox').open){e.preventDefault();openPalette();return}if($('#palette').open&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){let a=$$('#palette-results a');if(!a.length)return;e.preventDefault();if(e.key==='Enter'){let href=a[selectedPalette]?.getAttribute('href');if(href==='#ask-guide'){askFromPalette();return}$('#palette').close();if(href){rememberPalette(href);openRoute(href)}return}selectedPalette=(selectedPalette+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;paletteSelection();a[selectedPalette].scrollIntoView({block:'nearest'})}});
document.addEventListener('click',e=>{skipBoot();const t=e.target.closest('button,a');if(!t){if(heroEl&&e.target.closest('.hero')){flashAt=performance.now();wake()}return}if(t.id==='theme'){let paper=root.dataset.theme!=='paper';root.dataset.theme=paper?'paper':'blueprint';$('#theme-label').textContent=paper?'Paper':'Blueprint';t.setAttribute('aria-pressed',String(paper));dirty=true;wake();return}if(t.id==='motion'){paused=!paused;try{sessionStorage.setItem('fn-motion-paused',paused?'1':'0')}catch{}syncMotion();return}if(t.id==='search-open'){openPalette();return}if(t.hasAttribute('data-close')){t.closest('dialog').close();return}if(t.dataset.folderToggle){let f=t.closest('.field-folder'),open=t.getAttribute('aria-expanded')!=='true';t.setAttribute('aria-expanded',String(open));f.classList.toggle('is-open',open);$('.folder-links',f).hidden=!open;dirty=true;wake();return}if(t.dataset.group){filter.group=t.dataset.group;drawArchive();return}if(t.dataset.view){filter.view=t.dataset.view;drawArchive();return}if(t.hasAttribute('data-reset')){filter.group='all';filter.query='';$('#archive-search').value='';drawArchive();return}if(t.hasAttribute('data-copy')){const done=()=>{t.textContent='COPIED ✓';setTimeout(()=>{if(t.isConnected)t.textContent='Copy email'},1700)};if(navigator.clipboard?.writeText)navigator.clipboard.writeText(mail).then(done,()=>fallbackCopy(t,done));else fallbackCopy(t,done);return}if(t.dataset.image){openGallery(t);return}if(!e.defaultPrevented&&t.matches('a[href^="#"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){let h=t.getAttribute('href');e.preventDefault();if(t.dataset.anchor){if(t.matches('.immersive-cue'))document.getElementById(t.dataset.anchor)?.focus({preventScroll:true});scrollToAnchor(t.dataset.anchor,true);return}if(t.hasAttribute('data-top')){scrollTo({top:0,behavior:motionOff()?'instant':'smooth'});$('main h1')?.focus({preventScroll:true});return}if($('#palette').open)$('#palette').close();openRoute(h,t)}});
function fallbackCopy(t,done){const a=document.createElement('textarea');a.value=mail;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();if(ok)done();else{t.textContent='Select email above'}}
document.addEventListener('input',e=>{if(e.target.id==='archive-search'){filter.query=e.target.value;drawArchive()}if(e.target.id==='palette-input')paletteDraw()});
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
addEventListener('scroll',wake,{passive:true});addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;pointer.active=e.pointerType==='mouse';if(pointer.active&&!motionOff())addTrail(e.clientX,e.clientY);wake()},{passive:true});document.addEventListener('pointerover',e=>{const a=e.target.closest('[data-preview]');if(a&&!touch.matches&&!motionOff()){const p=project(a.dataset.preview);if(p?.images?.length){hoverSlug=p.slug;preview.hidden=false;$('img',preview).src=asset(p.images[0].src);$('span',preview).textContent=p.name;wake()}}const probe=e.target.closest('[data-probe],button,a');$('#probe span').textContent=probe?.dataset.probe|| (probe?'OPEN':'PROBE')});document.addEventListener('pointerout',e=>{let a=e.target.closest('[data-preview]');if(a&&!a.contains(e.relatedTarget)){preview.hidden=true;hoverSlug=''}});document.addEventListener('visibilitychange',()=>{if(document.hidden){trail.length=0;clearTrail();cancelAnimationFrame(raf);raf=0}else{dirty=true;wake()}});reduce.addEventListener('change',syncMotion);
const obs=new ResizeObserver(()=>{dirty=true;wake()});obs.observe(main);document.fonts.ready.then(()=>{dirty=true;navActive();wake()});
function readLayout(){navHeight=$(".dock").offsetHeight;sheetRects=$$("[data-sheet]").map(s=>[s.dataset.sheet,s.getBoundingClientRect().top+scrollY]);chapterRects=$$('.case-chapter').map(s=>[s.id,s.getBoundingClientRect().top+scrollY]);scrollMax=Math.max(1,document.documentElement.scrollHeight-innerHeight);heroRect=heroEl?.getBoundingClientRect()||null;rect=frameEl?.getBoundingClientRect()||null;for(const e of sceneEls){const r=e.getBoundingClientRect();e._top=r.top+scrollY;e._height=r.height;const child=e.firstElementChild;const cs=child?getComputedStyle(child):null;e._pinTop=cs&&cs.position==='sticky'?parseFloat(cs.top)||0:null;e._pinTravel=e._pinTop===null?0:Math.max(0,r.height-child.offsetHeight);if(e.classList.contains('work-pin')){let win=$('.feature-window',e),track=$('.feature-layout',e);e._travel=Math.max(0,track.scrollWidth-win.clientWidth)}}if(canvas&&heroRect){let dpr=Math.min(1.5,devicePixelRatio||1);const w=Math.round(heroRect.width*dpr),h=Math.round(heroRect.height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;ctx.setTransform(dpr,0,0,dpr,0,0);const W=heroRect.width,H=heroRect.height;paths=[[[.57,.16],[.64,.16],[.68,.22],[.91,.22],[.96,.17]],[[.56,.79],[.67,.79],[.72,.70],[.93,.70],[.97,.76]],[[.64,.12],[.75,.12],[.78,.08],[.93,.08]],[[.61,.57],[.64,.57],[.67,.63],[.96,.63]],[[.57,.92],[.82,.92],[.86,.86],[.99,.86]]].map(q=>q.map(([x,y])=>[x*W,y*H]));lastDraw=0}}measureTypography();measureHeroTrace();dirty=false}
function drawNetwork(t,progress){if(!ctx||!heroRect||t-lastDraw<33)return;lastDraw=t;let w=heroRect.width,h=heroRect.height;ctx.clearRect(0,0,w,h);let paper=root.dataset.theme==='paper';ctx.lineWidth=1;ctx.strokeStyle=paper?'#142b2c55':'#eeb44c68';ctx.fillStyle=paper?'#2859b8':'#eeb44c';let labels=['MICROCONTROLLERS','AI ASSISTANTS','INTERFACE DESIGN','HTML / CSS / JS','CIRCUIT BUILDER'];ctx.font='9px monospace';for(let j=0;j<paths.length;j++){let p=paths[j];ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.globalAlpha=.22+.78*clamp(progress*2.8-j*.16);ctx.stroke();ctx.globalAlpha=1;let end=p[p.length-1];ctx.beginPath();ctx.arc(...end,3,0,Math.PI*2);ctx.fill();if(w>780){ctx.textAlign='right';if(j===0)ctx.fillText(labels[j],Math.min(w-80,end[0]-10),Math.min(h-100,end[1]+18))}let pos=((t/1700+j*.23)%1)*(p.length-1),i=Math.floor(pos),f=pos-i;let a=p[i],b=p[i+1]||a;ctx.beginPath();ctx.arc(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,2.8,0,Math.PI*2);ctx.fill()} }
const motionPhase=(p,a,b)=>{const x=clamp((p-a)/(b-a));return x*x*(3-2*x)};
function tick(t){raf=0;if(document.hidden)return;let dt=clamp(t-(lastTime||t),0,33);lastTime=t;const sy=scrollY, h=innerHeight, off=motionOff();if(dirty)readLayout();const dtSafe=Math.max(1,dt||16.67);if(motionY===null||motionRoute!==route||off||Math.abs(sy-motionY)>h*2.5){motionY=sy;motionRoute=route}motionY=globalThis.FieldHeroScroll?.smooth(motionY,sy,dtSafe)??(motionY+(sy-motionY)*(1-Math.exp(-dtSafe/85)));if(Math.abs(sy-motionY)<.35)motionY=sy;const vy=motionY;updateTypography(vy,h,off);let ydelta=(sy-lastY)*16.67/dtSafe;velocity+=(ydelta-velocity)*(1-Math.exp(-dtSafe/115));lastY=sy;let isHero=heroEl&&sy<(sceneEls[0]?._height||h);let navH=navHeight; // cached read phase
let updates=sceneEls.map(e=>{const pinned=e._pinTop!==null&&e._pinTravel>1;let p=pinned?clamp((vy-e._top+e._pinTop)/e._pinTravel):clamp((vy+h-e._top)/(e._height+h));if(e.classList.contains('hero-pin')&&!pinned)p=0;return [e,p]});let sectionCurrent='01';for(const [name,top] of sheetRects){if(top-sy<h*.48)sectionCurrent=name} // layout reads cached
$('#ruler-fill').style.transform=`scaleY(${clamp(sy/scrollMax)})`;const progress=$('#dock-progress');if(progress)progress.style.transform='scaleX('+clamp(sy/Math.max(1,scrollMax))+')';if($('#sheet-no').textContent!==sectionCurrent)$('#sheet-no').textContent=sectionCurrent;if(chapterRects.length){let active=chapterRects[0][0];for(const [id,top] of chapterRects)if(top-sy<h*.45)active=id;$$('.case-meta [data-anchor]').forEach(a=>{if(a.dataset.anchor===active){if(a.getAttribute('aria-current')!=='true')a.setAttribute('aria-current','true')}else if(a.hasAttribute('aria-current'))a.removeAttribute('aria-current')})}
for(const [e,p] of updates){if(e.classList.contains('work-pin'))e.style.setProperty('--hang-swing',String(off?0:clamp(velocity/25,-1.15,1.15)));const value=off?(e.classList.contains('hero-pin')?0:1):p;if(e.classList.contains('hero-pin')){try{updateHeroScroll(e,value,off||root.classList.contains('hero-lite'),clamp(velocity/34,-1,1),isHero)}catch(err){if(heroScrollState){console.error('Hero timeline disabled after error',err);heroScrollCleanup()}}}if(e._p!==value){e.style.setProperty('--p',value.toFixed(4));e._p=value;if(e.classList.contains('work-pin')){e.style.setProperty('--film-x',`${(off?0:motionPhase(p,.035,.965))*(e._travel||0)}px`);updateExhibition(e,p,off)}if(e.classList.contains('story-pin')){let k=Math.min(3,Math.floor(value*4));$$('.stage-node',e).forEach((n,i)=>n.classList.toggle('active',i===k))}}}
if(isHero&&heroEl){if(!off){const px=pointer.active?clamp(pointer.x/Math.max(1,innerWidth),0,1)-.5:Math.sin(t/3500)*.12,py=pointer.active?clamp(pointer.y/Math.max(1,innerHeight),0,1)-.5:Math.cos(t/4200)*.1;coverDepth.x+=(px-coverDepth.x)*(1-Math.exp(-dt/110));coverDepth.y+=(py-coverDepth.y)*(1-Math.exp(-dt/110));heroEl.style.setProperty('--mx',coverDepth.x.toFixed(3));heroEl.style.setProperty('--my',coverDepth.y.toFixed(3))}if(t-lastClockTick>800||!lastClock){lastClockTick=t;let time=clockFormat.format(new Date())+' IST';if(time!==lastClock||$('#clock').textContent==='IST'){$('#clock').textContent=time;lastClock=time}}if(!off&&frameEl&&rect){let tx=pointer.active?clamp((pointer.x-rect.left)/rect.width):.53+Math.sin(t/1800)*.21,ty=pointer.active?clamp((pointer.y-rect.top)/rect.height):.43+Math.cos(t/2300)*.16;let k=1-Math.exp(-dt/85);lens.x+=(tx-lens.x)*k;lens.y+=(ty-lens.y)*k;frameEl.style.setProperty('--lx',`${lens.x*100}%`);frameEl.style.setProperty('--ly',`${lens.y*100}%`);frameEl.style.setProperty('--lens-r',`${Math.min(84,rect.width*.22)*(1-(sceneEls[0]?._p||0)*.2)}px`);drawNetwork(t,sceneEls[0]?._p||0);heroEl.style.setProperty('--cue',(t%1600)/1600);$$('.living b').forEach((b,i)=>b.classList.toggle('flash',flashAt>0&&t-flashAt>i*60&&t-flashAt<i*60+180));if(!bootDone&&bootAt&&t-bootAt>1800)skipBoot()}}
if(pointer.active&&!off&&!touch.matches){let p=$('#probe');p.style.display='flex';p.style.transform=`translate3d(${pointer.x+12}px,${pointer.y+12}px,0)`;if(hoverSlug&&!preview.hidden)preview.style.transform=`translate3d(${clamp(pointer.x+20,0,innerWidth-240)}px,${clamp(pointer.y+22,0,innerHeight-180)}px,0)`}else $('#probe').style.display='none';if(!$('#perf').hidden)$('#perf').textContent=`${Math.round(1000/Math.max(1,dt))} FPS / ${dt.toFixed(1)} ms | ${off?'MOTION OFF':'MOTION ON'} | reduced=${reduce.matches} | y=${Math.round(sy)} | scenes=${sceneEls.map(e=>Number(e._p||0).toFixed(2)).join('/')}`;updateTrail(t,off);if((!off&&(isHero||Math.abs(sy-motionY)>.35||Math.abs(velocity)>.08||trail.length||visibleAmbient(sy,h))))wake()}
// Shared scheduler: cached typography positions and route-specific ink trails.
let motionTargets=[],trail=[],trailPrev=null,trailDraw=0,bootPlayed=false,trailPainted=false;
const motionCanvas=$('#motion-trail'),trailCtx=motionCanvas.getContext('2d');
function prepareTypography(){motionTargets=[];for(const el of $$('h1:not(.hero h1), h2, .case-file, .stage-node, .compartment, .about-photo, .case-hero, .gallery figure, .folder-cabinet, .log-entry',main)){let isTitle=/^H[12]$/.test(el.tagName);if(isTitle){const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);let j=0;for(const n of nodes){if(!n.textContent.trim())continue;let f=document.createDocumentFragment();for(const word of n.textContent.split(/(\s+)/)){if(!word)continue;if(/^\s+$/.test(word)){f.append(word);continue}let m=document.createElement('span');m.className='motion-word';m.style.setProperty('--word',j++);m.textContent=word;f.append(m)}n.replaceWith(f)}const words=$$('.motion-word',el);words.forEach((word,i)=>word.style.setProperty('--lag',(i/Math.max(1,words.length-1)*.25).toFixed(3)))}el.classList.add(isTitle?'motion-title':'motion-object');motionTargets.push({el,title:isTitle,top:0,height:0,last:-1})}}
function measureTypography(){for(const o of motionTargets){const r=o.el.getBoundingClientRect();o.top=r.top+scrollY-(o.title?0:(1-Math.max(0,o.last))*14);o.height=r.height;o.pinned=!!o.el.closest('.hero-pin,.story-pin,.work-pin')}}
function updateTypography(y,h,off){for(const o of motionTargets){let p=off?1:motionPhase((y+h-o.top)/Math.min(h*.48,Math.max(170,o.height*.8)),.02,.95);if(o.pinned&&y+h*.78>o.top)p=1;if(Math.abs(p-o.last)>.002){o.last=p;o.el.style.setProperty('--reveal',p.toFixed(3))}if(!o.title&&o.el.matches('.case-file,.case-hero,.about-photo,.gallery figure')&&y+h>o.top&&y<o.top+o.height){let drift=off?0:clamp((y+h*.5-o.top-o.height*.5)/h,-.7,.7);o.el.style.setProperty('--drift',drift.toFixed(3))}}}
function visibleAmbient(y,h){return route==='home'&&y<scrollMax&&Math.abs(velocity)>.05}
function trailSize(){for(const c of [motionCanvas]){c.width=innerWidth;c.height=innerHeight}trail.length=0}
function clearTrail(){if(trailPainted){trailCtx?.clearRect(0,0,motionCanvas.width,motionCanvas.height);trailPainted=false}}
function addTrail(x,y){let n=performance.now();if(trailPrev&&Math.hypot(x-trailPrev.x,y-trailPrev.y)<8)return;trailPrev={x,y};trail.push({x,y,t:n});if(trail.length>28)trail.shift()}
function updateTrail(t,off){if(!trailCtx||t-trailDraw<24)return;trailDraw=t;clearTrail();if(off||touch.matches){trail.length=0;return}trail=trail.filter(p=>t-p.t<420);if(!trail.length)return;trailPainted=true;let g=trailCtx,kind=root.dataset.route,col=root.dataset.theme==='paper'?'#2859b8':'#eeb44c';g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.25;for(let i=0;i<trail.length;i++){let p=trail[i],q=trail[i-1],a=clamp(1-(t-p.t)/420);g.globalAlpha=a*.65;if(kind==='home'&&q){g.beginPath();g.moveTo(q.x,q.y);g.lineTo(p.x,q.y);g.lineTo(p.x,p.y);g.stroke();if(i%3===0)g.fillRect(p.x-2,p.y-2,4,4)}else if(kind==='projects'){let z=3+a*7;g.save();g.translate(p.x,p.y);g.rotate(i*.23);g.fillRect(-z/2,-z/2,z,z);g.restore()}else if(kind==='about'){g.beginPath();g.arc(p.x,p.y,3+a*7,0,Math.PI*1.45);g.stroke()}else{g.beginPath();g.moveTo(p.x-4,p.y);g.lineTo(p.x+4,p.y);g.moveTo(p.x,p.y-4);g.lineTo(p.x,p.y+4);g.stroke()}}g.globalAlpha=1}
// Panoramic inverted-perspective carousel; native implementation.
document.addEventListener('click',e=>{const b=e.target.closest('[data-deck-card],[data-deck-select],[data-deck-step]');if(!b)return;if(performance.now()<deckIgnoreClickUntil&&b.hasAttribute('data-deck-card'))return;if(b.hasAttribute('data-deck-step'))updateDeck(exhibitionIndex+Number(b.dataset.deckStep));else if(b.hasAttribute('data-deck-select'))updateDeck(Number(b.dataset.deckSelect));else{const i=Number(b.dataset.deckCard);if(i===exhibitionIndex)openRoute(link(exhibitionProjects[i]),b);else updateDeck(i)}});
document.addEventListener('keydown',e=>{if(!e.target.closest?.('.dossier-stage,.dossier-transport')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();updateDeck(e.key==='Home'?0:e.key==='End'?exhibitionProjects.length-1:exhibitionIndex+(e.key==='ArrowLeft'?-1:1))});
document.addEventListener('pointerdown',e=>{const stage=e.target.closest('.dossier-stage');if(!stage||e.button!==0)return;deckGesture={x:e.clientX,y:e.clientY,id:e.pointerId,stage};});
document.addEventListener('pointermove',e=>{if(!deckGesture||e.pointerId!==deckGesture.id||motionOff())return;const dx=e.clientX-deckGesture.x,dy=e.clientY-deckGesture.y;if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>6){deckGesture.stage.classList.add('dragging');deckGesture.stage.style.setProperty('--drag',Math.max(-135,Math.min(135,dx))+'px')}},{passive:true});
document.addEventListener('pointerup',e=>{if(!deckGesture||e.pointerId!==deckGesture.id)return;const d=deckGesture;deckGesture=null;d.stage.classList.remove('dragging');d.stage.style.removeProperty('--drag');const dx=e.clientX-d.x,dy=e.clientY-d.y;if(d.stage.isConnected&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.15){deckIgnoreClickUntil=performance.now()+250;updateDeck(exhibitionIndex+(dx<0?1:-1))}});
document.addEventListener('pointercancel',()=>{if(deckGesture){deckGesture.stage.classList.remove('dragging');deckGesture.stage.style.removeProperty('--drag')}deckGesture=null});
document.addEventListener('dragstart',e=>{if(e.target.closest('.dossier-stage'))e.preventDefault()});
trailSize();document.addEventListener('focusin',e=>{const card=e.target.closest?.('.work-pin .case-file');if(!card||motionOff()||innerWidth<1051||innerHeight<700||!card.matches(':focus-visible'))return;let pin=card.closest('.work-pin'),win=$('.feature-window',pin),track=$('.feature-layout',pin);if(!pin._travel)return;let left=card.offsetLeft,right=left+card.offsetWidth,x=(pin._p||0)*pin._travel;if(left<x||right>x+win.clientWidth){let x=clamp((left-16)/pin._travel),lo=0,hi=1;for(let i=0;i<16;i++){let mid=(lo+hi)/2;if(motionPhase(mid,.035,.965)<x)lo=mid;else hi=mid}scrollTo(0,pin._top-(pin._pinTop??navHeight)+(lo+hi)/2*Math.max(1,pin._pinTravel||0));wake()}});document.addEventListener('pointerleave',()=>{pointer.active=false;trailPrev=null;wake()});
if(new URLSearchParams(location.search).has('perf'))$('#perf').hidden=false;root.dataset.theme='blueprint';try{paused=sessionStorage.getItem('fn-motion-paused')==='1'}catch{}setStage();let [initial,anchor]=parseHash();history.replaceState({...history.state,fieldY:0,fieldIndex:historyIndex},'',canonical(initial,anchor,true));handledUrl=location.href;render(initial,anchor,false);syncMotion();

