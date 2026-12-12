'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), pad=n=>String(n).padStart(2,'0'), clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)), asset=p=>{const v=ASSETS[p]||p;return typeof v==='string'&&v.startsWith('assets/')?'/'+v:v}, project=s=>PROJECTS.find(p=>p.slug===s), feat=['brace','lernio-ai','circuitforge','brayro-ai','merit-os'].map(project), groupNames={web:'Web & product',education:'Education',engineering:'Engineering',ai:'AI & automation'}, groups=[...new Set(PROJECTS.map(p=>p.archive?.group).filter(Boolean))], mail='yash.k.ganesh@gmail.com', main=$('#main'), root=document.documentElement, reduce=matchMedia('(prefers-reduced-motion: reduce)'), touch=matchMedia('(pointer:coarse)');
const img=(path,alt='',extra='')=>{const src=asset(path),size=globalThis.FIELD_NOTE_IMAGE_SIZES?.[src];const dims=size&&Number.isInteger(size[0])&&Number.isInteger(size[1])?' width="'+size[0]+'" height="'+size[1]+'"':'';return `<img src="${E(src)}" alt="${E(alt)}"${dims} decoding="async" ${extra}>`}, link=p=>`#project/${p.slug}`, safeUrl=s=>typeof s==='string'&&(/^(https:\/\/|mailto:|#project\/)/.test(s))?s:'#projects', stamp=(num,label,side='FIELD NOTES / 2026')=>`<div class="sheet-head mono"><span class="stamp">SHEET ${num} / ${label}</span><span>${side}</span></div>`, title=(a,b)=>`${a} <em>${b}</em>`, noImage=p=>`<div class="no-capture"><strong>${E(p.name.split(' ').slice(0,2).join(' '))}</strong><span>PROJECT RECORD / SOURCE LINKS</span></div>`;
function card(p,i){const im=p.images?.[0];return `<a class="case-file" href="${link(p)}" data-project="${E(p.slug)}" data-probe="VIEW"><span class="file-no" aria-hidden="true">${pad(i+1)}</span><span class="file-tab">FILE ${pad(i+1)} / ${E(p.archive?.group||p.category)}</span><div class="capture">${im?img(im.src,im.label||p.name,'loading="lazy"'):noImage(p)}</div><div class="file-details"><span class="meta">${E(p.category)} · ${E(p.evidence||p.archive?.meta||'Project record')}</span><h3>${E(p.name)}<span aria-hidden="true">↗</span></h3><p>${E(p.tagline||p.desc)}</p></div></a>`}
const heroProjects=()=>['brace','lernio-ai','circuitforge'].map(project);
function heroArt(name,alt=''){
 const fallback='assets/img/hero-'+name+'.png';
 return '<picture style="display:contents"><source type="image/webp" srcset="/src/prints/hero-'+name+'.webp">'+img(fallback,alt,'loading="eager"')+'</picture>';
}

/* Reversible scroll-driven narrative, using the existing shared animation scheduler. */
let heroScrollState=null;
function heroScrollCleanup(){
 root.removeAttribute('data-hero-visible');root.removeAttribute('data-hero-debug');root.removeAttribute('data-nav-compact');const nav=$('.dock nav');if(nav){nav.style.removeProperty('--nav-morph');delete nav.dataset.morph;}
 if(!heroScrollState)return;
 heroScrollState=null;
}
function mountHeroScroll(){
 const pin=$('.hero-pin');if(!pin)return;if(!globalThis.FieldHeroScroll){pin.classList.add('hero-fallback');return;}
 const state={pin,lastP:-1};
 heroScrollState=state;if(new URLSearchParams(location.search).get('debug')==='layout'||(typeof launchQuery!=='undefined'&&launchQuery.get('debug')==='layout'))root.dataset.heroDebug='';
 updateHeroScroll(pin,0,motionOff());
}
function updateHeroScroll(pin,p,off){
 const h=heroScrollState;if(!h||h.pin!==pin)return;
 p=off?0:p;if(p===h.lastP||Math.abs(h.lastP-p)<.0001&&p!==0&&p!==1)return;h.lastP=p;
 const f=FieldHeroScroll.sample(p);
 pin.style.setProperty('--hero-progress',p.toFixed(4));
 pin.style.setProperty('--portrait-settle',FieldHeroScroll.cinema(p).release.toFixed(4));
 const sun=FieldHeroScroll.sun(p);
 for(const [key,value] of Object.entries(sun))pin.style.setProperty('--fn-sun-'+key,value.toFixed(4));
 if(pin.dataset.beat!==f.beat)pin.dataset.beat=f.beat;if(pin.dataset.step!==f.step)pin.dataset.step=f.step;
}
function measureHeroTrace(){}

// Static vector tear: seeded irregular paper fibers, drawn as native DOM SVG.
// No raster tear asset or scroll-driven filter; path is generated once per route.
function heroPaperTear(kind){
 const seam=kind==='seam',w=seam?1600:1000,h=seam?900:230;
 const guide=seam?[[850,-20],[797,34],[763,75],[718,123],[664,166],[608,194],[566,220],[523,262],[508,310],[522,358],[555,400],[574,446],[551,495],[532,545],[521,594],[515,638],[461,684],[400,730],[335,774],[280,819],[229,862],[170,920]]:[[0,248],[90,230],[170,235],[260,218],[340,218],[425,204],[510,194],[590,173],[665,149],[741,112],[810,76],[880,40],[950,25],[1000,11]];
 let seed=seam?1109:617;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const points=[];
 for(let n=0;n<guide.length-1;n++){const a=guide[n],b=guide[n+1],d=Math.hypot(b[0]-a[0],b[1]-a[1]),steps=Math.ceil(d/3.5);for(let k=0;k<steps;k++){const t=k/steps,j=(rand()-.5)*7;points.push([a[0]+(b[0]-a[0])*t+(seam?j:j*.45),a[1]+(b[1]-a[1])*t+(seam?j*.45:j)])}}
 points.push(guide[guide.length-1]);
 const edge=points.map(([x,y],k)=>(k?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
 const lower=points.slice().reverse().map(([x,y],i)=>'L'+x.toFixed(1)+' '+(y+7+Math.sin(i*.19)*2).toFixed(1)).join(' '); const closed=edge+(seam?' L 0 '+(h+30)+' L 0 -30 Z':' '+lower+' Z');
 const fibers=points.filter((_,i)=>i%2===0).map(([x,y])=>{const len=2+rand()*5;return 'M'+x.toFixed(1)+' '+y.toFixed(1)+' l'+(seam?len:(rand()-.5)*6).toFixed(1)+' '+(seam?(rand()-.5)*6:-len).toFixed(1)}).join(' ');
 return '<svg class="vox-native-tear vox-native-'+kind+'" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><pattern id="vox-grain-'+kind+'" width="160" height="160" patternUnits="userSpaceOnUse"><image href="/assets/img/grain.webp" width="160" height="160" opacity=".32"/></pattern></defs>'+(seam?'':'<path d="'+edge+' L 1000 270 L 0 270 Z" fill="#092925"/><path d="'+edge+' L 1000 270 L 0 270 Z" fill="url(#vox-grain-bottom)" opacity=".4"/>')+'<path class="vox-tear-shadow" d="'+edge+'" fill="none" stroke="#122523" stroke-width="12" opacity=".35" transform="'+(seam?'translate(12 3)':'translate(0 8)')+'"/><path d="'+closed+'" fill="#c3b293" transform="'+(seam?'translate(12 1)':'translate(0 -8)')+'"/><path d="'+edge+'" fill="none" stroke="#e6d4b5" stroke-width="6" transform="'+(seam?'translate(5 0)':'translate(0 -4)')+'"/><path class="vox-tear-fill" d="'+closed+'" fill="#f3e8d4"/><path d="'+closed+'" fill="url(#vox-grain-'+kind+')"/><path d="'+edge+'" fill="none" stroke="#fff5e2" stroke-width="2.3" opacity=".92"/><path d="'+fibers+'" fill="none" stroke="#f7ead5" stroke-width=".9" opacity=".8" stroke-linecap="round"/></svg>';
}

/* Seeded paper fibers, generated once on the route, never animated per frame. */
function ideasPaper(front){
 const shapes=front?[
  {p:[[-20,718],[90,760],[190,802],[282,828],[370,846],[490,883],[650,920],[850,940],[-20,950]],c:'#f2e2c6',g:true},
  {p:[[-20,755],[112,797],[212,832],[320,859],[410,888],[525,924],[-20,950]],c:'#e9ad13'},
  {p:[[1660,648],[1550,700],[1450,746],[1340,801],[1240,832],[1120,871],[960,930],[1660,950]],c:'#efdfc3',g:true},
  {p:[[1660,735],[1520,783],[1380,839],[1250,870],[1110,913],[1010,950],[1660,950]],c:'#e6a915'},
  {p:[[-20,872],[150,892],[310,900],[450,929],[750,945],[-20,950]],c:'#103532'},
  {p:[[1660,830],[1500,867],[1370,908],[1170,950],[1660,950]],c:'#103532'}
 ]:[
  {p:[[-20,-20],[120,-20],[92,21],[63,38],[42,66],[16,100],[-20,112]],c:'#f2e2c6'},
  {p:[[1660,80],[1595,119],[1500,156],[1410,190],[1320,223],[1210,248],[1100,270],[1005,280],[1070,219],[1170,196],[1295,164],[1410,124],[1545,73],[1660,43]],c:'#e7d3af',g:true},
  {p:[[-20,475],[140,424],[320,385],[495,343],[630,291],[760,267],[808,295],[701,344],[540,406],[360,448],[180,502],[-20,584]],c:'#e7d3af',g:true},
  {p:[[-20,489],[165,445],[315,412],[480,365],[598,337],[650,360],[507,410],[347,455],[150,501],[-20,548]],c:'#f3e5cd'}
 ];
 const id='ideas-paper-'+(front?'front':'back');
 let seed=front?812:303;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 function torn(points){const out=[];for(let n=0;n<points.length;n++){const a=points[n],b=points[(n+1)%points.length],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1,k=Math.ceil(d/8);for(let i=0;i<k;i++){let t=i/k,j=i===0?0:(rand()-.5)*7;out.push([a[0]+dx*t-dy/d*j,a[1]+dy*t+dx/d*j])}}return out.map((p,i)=>(i?'L':'M')+p.map(v=>v.toFixed(1)).join(' ')).join(' ')+'Z'}
 return '<svg class="ideas-paper '+(front?'front':'back')+'" viewBox="0 0 1648 928" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><pattern id="'+id+'-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0H20V20" fill="none" stroke="#685b46" stroke-width=".75" opacity=".27"/></pattern><pattern id="'+id+'-grain" width="180" height="180" patternUnits="userSpaceOnUse"><image href="/assets/img/grain.webp" width="180" height="180" opacity=".32"/></pattern></defs>'+shapes.map(s=>{const d=torn(s.p);return '<g><path d="'+d+'" fill="#061c19" opacity=".28" transform="translate(0 5)"/><path d="'+d+'" fill="'+s.c+'" stroke="#f5e5c8" stroke-width="1.6" stroke-linejoin="round"/><path d="'+d+'" fill="url(#'+id+'-grain)"/>'+(s.g?'<path d="'+d+'" fill="url(#'+id+'-grid)"/>':'')+'</g>'}).join('')+'</svg>';
}
function ideasGlyphs(word){return Array.from(word,(glyph,i)=>'<i class="ideas-glyph" data-letter="'+E(glyph)+'" style="--glyph:'+i+'">'+E(glyph)+'</i>').join('');}
function hero(){
 const ai=project('brace'),learn=project('lernio-ai'),circuit=project('circuitforge');
 return `<div class="hero-pin" data-scene><section class="hero blueprint fn-ideas-hero" id="hero" data-sheet="01" data-art-direction="ideas-into-systems" aria-labelledby="ideas-heading">
 <div class="ideas-backplate" aria-hidden="true"><div class="ideas-grain"></div></div><div class="ideas-atmosphere" aria-hidden="true"></div><div class="ideas-grid" aria-hidden="true"></div>${ideasPaper(false)}
 <svg class="ideas-orbits" viewBox="0 0 1648 928" preserveAspectRatio="none" fill="none" aria-hidden="true" focusable="false"><g stroke="#f2e2c6" stroke-width="1.2" opacity=".62"><ellipse cx="824" cy="360" rx="327" ry="342"/><ellipse cx="824" cy="480" rx="682" ry="265" transform="rotate(-18 824 480)"/><path d="M824 0V125M812 19H836M200 125v82m-41-41h82M1555 620v56m-28-28h56M40 350h70m-35-35v70"/></g><g stroke="#f4bf16" stroke-width="1.6" opacity=".9"><path d="M215 560C-10 688 332 775 650 719S1410 335 1437 184C1456 67 1195 107 1045 116"/><path d="M175 860C472 618 676 740 832 861S1200 805 1510 755" opacity=".7"/><path d="M1126 498Q1434 481 1605 452" stroke-width="4"/></g><g fill="#f4bf16"><circle cx="215" cy="560" r="6"/><circle cx="1394" cy="139" r="6"/><circle cx="1045" cy="116" r="5"/><circle cx="491" cy="764" r="4"/></g><g fill="#f2e2c6" opacity=".45">${Array.from({length:42},(_,i)=>'<circle cx="'+(47+i%6*13)+'" cy="'+(217+Math.floor(i/6)*13)+'" r="1.2"/>').join('')}${Array.from({length:42},(_,i)=>'<circle cx="'+(1410+i%6*13)+'" cy="'+(678+Math.floor(i/6)*13)+'" r="1.2"/>').join('')}</g></svg>
 <div class="ideas-disc" aria-hidden="true"></div>
 <p class="press-byline"><span>Computer engineering &amp; IoT</span> <span>Pune, India</span></p>
 <figure class="ideas-portrait">${img('assets/img/portrait-lens.webp','Portrait of Yash Ganesh','fetchpriority="high" loading="eager"')}<figcaption class="sr-only">Yash Ganesh</figcaption></figure>
 <h1 class="ideas-heading" id="ideas-heading" tabindex="-1" aria-label="Ideas into systems"><span class="ideas-word left" aria-hidden="true">${ideasGlyphs("IDEAS")}</span><span class="ideas-into" aria-hidden="true">INTO</span><span class="ideas-word right" aria-hidden="true">${ideasGlyphs("SYSTEMS")}</span></h1>
 <div class="ideas-art ideas-brain" aria-hidden="true"><span class="ideas-float">${heroArt('brain')}</span></div>
 <a class="ideas-art ideas-systems" data-plate="${E(circuit.name)} ↗" href="${link(circuit)}" aria-label="AI systems — ${E(circuit.name)}"><span class="ideas-float">${heroArt('systems','Editorial illustration of CircuitForge')}</span></a>
 <a class="ideas-art ideas-learning" data-plate="${E(learn.name)} ↗" href="${link(learn)}" aria-label="Learning tools — ${E(learn.name)}"><span class="ideas-float">${heroArt('learning','Editorial illustration of learning tools')}</span></a>
 <a class="ideas-art ideas-assistant" data-plate="${E(ai.name)} ↗" href="${link(ai)}" aria-label="AI assistant — ${E(ai.name)}"><span class="ideas-float">${heroArt('assistant','Illustration of AI assistant')}<span class="ideas-label">AI assistant</span></span></a>
 <p class="ideas-note">Build what matters.</p>
 <figure class="ideas-building" aria-hidden="true">${img('assets/img/cwit.webp','','loading="eager"')}</figure>
 ${ideasPaper(true)}
 <a class="ideas-cta" href="#projects" aria-label="Explore my work"><span class="ideas-cta-face" aria-hidden="true"><span class="ideas-cta-text"><span class="ideas-cta-index">FIELD NOTES / WORK</span><span class="ideas-cta-title"><span>EXPLORE MY WORK</span><span>EXPLORE MY WORK</span></span></span><span class="ideas-cta-arrow"><svg class="arrow-main" viewBox="0 0 48 48" fill="none" focusable="false"><path d="M10 38 38 10M14 10h24v24" stroke="currentColor" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter"/></svg><svg class="arrow-alt" viewBox="0 0 48 48" fill="none" focusable="false"><path d="M10 38 38 10M14 10h24v24" stroke="currentColor" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter"/></svg></span></span></a>
 <span id="clock" hidden>IST</span></section></div>`;
}


const stages=[['Question','brace','What should an assistant understand?','<circle cx="32" cy="28" r="19"/><path d="M27 21q0-10 10-7t1 14l-5 4v5m0 5v2"/>'],['Sketch','merit-os','Make contribution records visible.','<path d="M5 8h54v42H5zM5 18h54M12 26h17v15H12zM35 26h17m-17 8h17m-17 8h12"/>'],['Build','circuitforge','Turn a circuit description into a builder.','<rect x="19" y="14" width="28" height="28"/><path d="M26 4v10m14-10v10M26 42v10m14-10v10M8 22h11M8 34h11M47 22h11M47 34h11"/>'],['Test','lernio-ai','Connect practice to the learner’s context.','<path d="M4 51h56M9 43l15-18 12 9 20-25m-10 0h10v10"/><circle cx="24" cy="25" r="3"/><circle cx="36" cy="34" r="3"/>']];
function exhibitionShot(p,i){
 const im=p.images?.[0],group=p.archive?.group||'web',w=WORLDS[group];
 const rig='<div class="exhibit-rig"><div class="exhibit-suspension" aria-hidden="true"><svg viewBox="0 0 1000 120" preserveAspectRatio="none"><path class="rig-rod" d="M500 0V39"/><path class="rig-yoke-shadow" d="M150 46H850"/><path class="rig-yoke" d="M150 42H850"/><path class="rig-yoke-highlight" d="M156 39H844"/><path class="rig-brace" d="M500 15L365 42H635Z"/><path class="rig-cable-shadow" d="M150 43V120M850 43V120"/><path class="rig-cable" d="M150 43V120M850 43V120"/><path class="rig-cable-light" d="M152 45V116M852 45V116"/><circle class="rig-joint" cx="500" cy="42" r="5"/><circle class="rig-joint" cx="150" cy="42" r="4"/><circle class="rig-joint" cx="850" cy="42" r="4"/></svg><i></i><b></b></div><a class="exhibit-object" href="'+link(p)+'" aria-label="Explore '+E(p.name)+'" data-probe="OPEN"><span class="exhibit-screen">'+(im?img(im.src,im.label||p.name,'loading="lazy"'):noImage(p))+'</span><span class="exhibit-frame-label"><span class="exhibit-frame-led" aria-hidden="true"></span><span class="exhibit-evidence mono">'+E(p.evidence||p.archive?.meta||'Project record')+'</span><span class="exhibit-corner" aria-hidden="true">↗</span></span></a></div>';
 return '<article class="exhibit-shot" data-exhibit-index="'+i+'" data-world="'+E(group)+'" style="--slide:'+i+';--distance:'+i+'"><div class="exhibit-light" aria-hidden="true"></div><div class="exhibit-gallery-floor" aria-hidden="true"></div><div class="exhibit-copy"><span class="exhibit-category mono">'+pad(i+1)+' &nbsp; / &nbsp; '+E(w?.label||p.category)+'</span><h3>'+E(p.name)+'</h3><p>'+E(p.tagline||p.desc)+'</p><a class="exhibit-link" href="'+link(p)+'">View project <span aria-hidden="true">↗</span></a><button type="button" class="ask-case" data-guide-project="'+E(p.slug)+'">Ask Pip ✦</button></div><div class="exhibit-visual"><div class="exhibit-trolley" aria-hidden="true"><i></i><i></i><b></b></div>'+rig+'<div class="exhibit-floor-shadow" aria-hidden="true"></div></div></article>'
}
function selected(){return '<div class="work-pin exhibit-pin" data-scene style="--gallery-travel:'+Math.max(220,85+(feat.length-1)*94)+'svh"><section class="sheet blueprint exhibit-show" id="selected" tabindex="-1" data-sheet="03" aria-label="Selected project exhibition"><header class="exhibit-header"><h2>Work on <em>the line.</em></h2><a href="#projects" class="exhibit-all">All projects ↗</a></header><div class="exhibit-rail" aria-hidden="true"><i></i></div><div class="feature-window exhibit-window"><div class="feature-layout exhibit-track">'+feat.map(exhibitionShot).join('')+'</div></div><nav class="exhibit-controls" aria-label="Featured project navigation"><span id="film-index" class="exhibit-count mono">01 / '+pad(feat.length)+'</span><div class="exhibit-stops">'+feat.map((p,i)=>'<button type="button" data-exhibit-jump="'+i+'" aria-label="Show '+E(p.name)+'" title="'+E(p.name)+'" aria-pressed="'+(i===0)+'">'+(p.images?.[0]?img(p.images[0].src,'','loading="lazy"'):pad(i+1))+'</button>').join('')+'</div><button class="exhibit-next" type="button" data-exhibit-next aria-label="Next featured project">→</button></nav></section></div>'}
// Near-linear travel with softened entrances/exits, not a full-scene stop/start curve.
function exhibitProgress(p){return FieldPacing.station(p,feat.length,.10,.09)}
function updateExhibition(pin,p,off){
 if(!pin.classList.contains('exhibit-pin'))return;
 const q=off?0:exhibitProgress(p),index=q*Math.max(0,feat.length-1),active=Math.round(index),isolated=!off&&pin._pinTop!==null&&pin._pinTravel>1;
 if(pin._exhibitSlides===undefined){pin._exhibitSlides=$$('.exhibit-shot',pin);pin._exhibitButtons=$$('[data-exhibit-jump]',pin);pin._exhibitNext=$('[data-exhibit-next]',pin);pin._exhibitCount=$('#film-index',pin)}
 for(let j=0;j<pin._exhibitSlides.length;j++){const el=pin._exhibitSlides[j],distance=off?0:j-index,near=!isolated||Math.abs(distance)<1.12;if(el._near!==near){el._near=near;el.toggleAttribute('data-exhibit-culled',!near)}if(!near)continue;const d=clamp(distance,-1.5,1.5).toFixed(4);if(el._exhibitPose===d&&el._isolated===isolated)continue;el._exhibitPose=d;el._isolated=isolated;el.style.transform=isolated?'translate3d('+(distance*100).toFixed(4)+'%,0,0)':'';el.style.setProperty('--distance',d);el.style.setProperty('--rig-bank',(clamp(distance,-1,1)*.65).toFixed(3));el.style.setProperty('--focus',(1-clamp(Math.abs(distance))).toFixed(3))}
 if(!off&&pin._exhibitRequested===active)pin._exhibitRequested=null;
 if(pin._exhibitActive!==active){pin._exhibitActive=active;pin._exhibitButtons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===active)));if(pin._exhibitCount)pin._exhibitCount.textContent=pad(active+1)+' / '+pad(feat.length);if(pin._exhibitNext)pin._exhibitNext.disabled=active>=feat.length-1}
}
function jumpExhibition(pin,i,event){i=clamp(i,0,feat.length-1);const track=$('.exhibit-track',pin),win=$('.exhibit-window',pin);if(!track||!win)return;const changed=i!==(pin._exhibitRequested??pin._exhibitActive??0);if(event?.isTrusted&&changed){pin._exhibitRequested=i;globalThis.FieldAudio?.play('detent',event)}if(motionOff()||pin._pinTop===null||!pin._pinTravel){const target=track.children[i];target?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});return}let x=i/Math.max(1,feat.length-1),lo=0,hi=1;for(let n=0;n<18;n++){const mid=(lo+hi)/2;if(exhibitProgress(mid)<x)lo=mid;else hi=mid}const p=i===0?0:i===feat.length-1?1:(lo+hi)/2;scrollTo({top:pin._top-(pin._pinTop||0)+p*pin._pinTravel,behavior:'smooth'});wake()}
document.addEventListener('click',e=>{const button=e.target.closest?.('[data-exhibit-jump],[data-exhibit-next]');if(!button)return;const pin=button.closest('.exhibit-pin');if(pin)jumpExhibition(pin,button.hasAttribute('data-exhibit-next')?(pin._exhibitActive||0)+1:Number(button.dataset.exhibitJump),e)});
document.addEventListener('focusin',e=>{const el=e.target.closest?.('.exhibit-shot');if(!el||!e.target.matches(':focus-visible'))return;const pin=el.closest('.exhibit-pin');if(pin&&pin._exhibitActive!==Number(el.dataset.exhibitIndex))jumpExhibition(pin,Number(el.dataset.exhibitIndex))});
const tools=[['Frontend',['HTML','CSS','JavaScript','Next.js','React']],['Backend & data',['PostgreSQL','Structured records','Application state']],['AI & automation',['AI assistants','Groq','Circuit descriptions']],['Hardware & IoT',['Microcontrollers','Circuit building','SVG diagrams']],['Design',['Interface design','Systems thinking','Visual storytelling']]];
// A single persistent stage between the exhibition and correspondence.
function story(){
 const names=['circuitforge','lernio-ai','brace'],ps=names.map(project);
 const prints=ps.map((p,i)=>'<figure class="fn-story-print" data-story-print="'+i+'">'+img(p.images[0].src,p.images[0].label||p.name,'loading="lazy" fetchpriority="low"')+'<figcaption>'+E(p.name)+'</figcaption></figure>').join('');
 return '<section class="sheet fn-story-film" id="process" data-sheet="04" data-story-film aria-label="From curiosity to making"><div id="toolbox" class="fn-story-anchor" aria-hidden="true"></div><div class="fn-story-stage"><div class="fn-story-grid" aria-hidden="true"></div><div class="fn-story-light" aria-hidden="true"></div><div class="fn-story-ghost" aria-hidden="true">MAKE.</div><div class="fn-story-rule" aria-hidden="true"></div><div class="fn-story-open" aria-hidden="true"><div class="fn-story-half fn-story-half-top"><span>Ideas into</span><em>systems.</em></div><div class="fn-story-half fn-story-half-bottom"><span>Ideas into</span><em>systems.</em></div></div><div class="fn-story-prints">'+prints+'</div><div class="fn-story-middle"><h2><span>Code.</span> <span>Circuits.</span> <em>AI.</em></h2></div><figure class="fn-story-person">'+img('assets/img/c5cfd12d993793e7.webp','Yash Ganesh, editorial portrait','loading="lazy" fetchpriority="low"')+'</figure><div class="fn-story-close"><h2>Always in<br>the <em>making.</em></h2><p>Computer engineering &amp; IoT · CWIT, Pune</p><a href="#about">More about me ↗</a></div><div class="fn-story-progress" aria-hidden="true"><i></i></div><div class="fn-story-a11y sr-only"><h2>Ideas into systems.</h2><p>Code, circuits and AI: CircuitForge, Lernio AI and B.R.A.C.E. Computer engineering and IoT at CWIT, Pune.</p></div></div></section>';
}
function toolbox(){return `<section class="sheet blueprint" id="toolbox" data-sheet="05">${stamp('05','COMPONENT TRAY','TOOLS / PRACTICES')}<div class="section-intro"><h2>Tools for <em>thinking.</em></h2></div><div class="tray">${tools.map(([name,items],i)=>`<article class="compartment"><span class="mono">COMPARTMENT ${pad(i+1)}</span><h3>${name}</h3><div>${items.map(t=>`<button class="part" data-part="${E(t)}" aria-pressed="false">${E(t)}</button>`).join('')}</div><p class="part-spec" aria-live="polite">${E(name)}</p></article>`).join('')}</div></section>`}
function aboutSpread(){return `<section class="sheet blueprint about-spread" data-sheet="07">${stamp('07','SUBJECT NOTES','YASH GANESH / PUNE')}<figure class="about-photo">${img('assets/img/c5cfd12d993793e7.webp','Yash Ganesh, editorial portrait','loading="lazy"')}<figcaption>FIG. 02 / FIELD PORTRAIT</figcaption></figure><div><h2>Learn by <em>making.</em></h2><p>Computer engineering and IoT at CWIT. I’m interested in the space between useful software, thoughtful interfaces and practical systems.</p><dl class="title-block"><div><dt>LOCATION</dt><dd>Pune, India</dd></div><div><dt>COLLEGE</dt><dd>Cusrow Wadia Institute of Technology</dd></div><div><dt>FOCUS</dt><dd>Software · Design · IoT</dd></div><div><dt>TOOLS</dt><dd>HTML, CSS, JavaScript, microcontrollers</dd></div></dl><a class="textlink" href="#about">More about me ↗</a></div></section>`}
function contact(standalone=false){
 const title=standalone?'h1':'h2';
 return `<section class="sheet paper contact" id="contact" data-sheet="08" data-scene>
 <div class="contact-layout">
  <div class="post-address"><img class="post-plane" loading="lazy" src="/src/courier.svg" alt="">
   <span class="mono">08 &nbsp; / &nbsp; CORRESPONDENCE</span>
   <${title}>Let’s build <em>something.</em></${title}>
   <p>What are you working on? Send me the rough sketch, the question, or the part you’re stuck on.</p>
   <a class="address" href="mailto:${mail}">${mail}</a>
   <div class="contact-actions"><button data-copy data-probe="COPY">Copy email</button><a class="textlink" href="https://github.com/GYASH28" rel="noopener" target="_blank">GitHub ↗</a></div>
  </div>
  <form class="fn-contact-form" data-contact-form data-endpoint="${E(document.querySelector('meta[name=field-notes-contact-endpoint]')?.content||'')}"><div class="post-head"><span class="mono">FIELD NOTES &nbsp; / &nbsp; POST</span>
    <strong>To Yash Ganesh</strong><span class="mono">Pune, India</span></div>
   <label>Your email<input type="email" name="email" required autocomplete="email"></label><label>Subject<input name="subject" required maxlength="100"></label><label>Message<textarea name="message" required maxlength="3000" rows="4"></textarea></label><label class="sr-only" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label><button class="btn" type="submit">Prepare email draft ↗</button><p role="status" data-contact-status>Review and send the draft in your email app.</p></form>
 </div></section>`;
}
let contactRequest=null;
document.addEventListener('submit',async e=>{
 const f=e.target;if(!f.matches('[data-contact-form]'))return;
 e.preventDefault();if(!f.reportValidity()||f.dataset.sending==='true')return;
 const data=new FormData(f),status=f.querySelector('[data-contact-status]');
 const audio=globalThis.FieldAudio, audioVersion=audio?.actionVersion();
 const resultCue=id=>{if(e.isTrusted)audio?.afterAction(id,audioVersion,f)};
 if(data.get('website')){status.textContent='Could not prepare the draft.';resultCue('error');return}
 const body='Reply to: '+data.get('email')+'\n\n'+data.get('message');
 if(!f.dataset.endpoint){
  status.textContent='Opening your email app. Send the draft there; it has not been delivered.';
  audio?.play('activate',e);
  location.href='mailto:'+mail+'?subject='+encodeURIComponent(data.get('subject'))+'&body='+encodeURIComponent(body);
  return;
 }
 let url;try{url=new URL(f.dataset.endpoint,location.origin)}catch{}
 if(url?.origin!==location.origin||!['http:','https:'].includes(url.protocol)){
  status.textContent='Message delivery is unavailable. Use the email link instead.';resultCue('error');return;
 }
 audio?.warm('success','error');
 contactRequest?.abort();const req=new AbortController();contactRequest=req;
 const button=f.querySelector('[type=submit]'),deadline=setTimeout(()=>req.abort(),12000);
 f.dataset.sending='true';button.disabled=true;status.textContent='Sending…';
 try{
  const response=await fetch(url,{method:'POST',body:data,headers:{Accept:'application/json'},signal:req.signal,credentials:'same-origin'});
  if(!response.ok)throw new Error('Contact request rejected');
  const outcome=await response.json();
  if(outcome?.accepted!==true)throw new Error('Delivery was not acknowledged');
  f.reset();status.textContent='Message accepted. Thanks for getting in touch.';resultCue('success');
 }catch{if(f.isConnected){status.textContent='Could not send. Try again, or use the email link.';resultCue('error')}}
 finally{clearTimeout(deadline);delete f.dataset.sending;button.disabled=false;if(contactRequest===req)contactRequest=null;}
});

function footer(){return `<footer class="footer end-cover" data-scene><div class="end-grain" aria-hidden="true"></div><div class="foot-top mono"><span><i class="live-dot"></i> FIELD NOTES / LAST PAGE</span><span>PUNE, INDIA · 2026</span></div><div class="end-main"><div class="end-copy"><p class="mono">OPEN FOR CORRESPONDENCE</p><div class="end-title"><span>Say</span><span><em>hello.</em></span></div><a class="end-email" href="mailto:${mail}">${mail}<span aria-hidden="true"><svg width="13" height="13" viewBox="0 0 16 16"><path d="M3 13 13 3M5 3h8v8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></span></a></div><a class="end-return" href="#home" data-top aria-label="Return to top"><svg viewBox="0 0 180 180" aria-hidden="true"><defs><path id="endcircle" d="M90 90m-70 0a70 70 0 1 1 140 0a70 70 0 1 1 -140 0"/></defs><g class="end-rotor"><text><textPath href="#endcircle">RETURN TO TOP</textPath></text><circle cx="90" cy="90" r="57" fill="none" stroke="currentColor" stroke-width=".7" stroke-dasharray="2 6"/></g><path class="end-arrow" d="M90 126V52M65 77l25-25 25 25" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="square"/></svg></a><div class="end-sky" aria-hidden="true">
 <svg viewBox="0 0 600 300" fill="none"><path d="M12 264C257 290 288 96 181 116C71 140 143 299 422 90" stroke="#ffcf71" stroke-width="2" stroke-dasharray="8 8"/><path fill="#ffcc68" d="M60 149l4 12 12 4-12 4-4 12-4-12-12-4 12-4zM308 36l3 11 10 3-10 3-3 11-4-11-11-3 11-3z"/></svg>
 <img loading="lazy" src="/src/courier.svg" alt=""></div></div><div class="end-links"><a href="#home">01 <span>Home</span> ↗</a><a href="#projects">02 <span>Work</span> ↗</a><a href="#about">03 <span>About</span> ↗</a><a href="https://github.com/GYASH28" target="_blank" rel="noopener">04 <span>GitHub</span> ↗</a></div><div class="end-name"><span>YASH</span><span>GANESH.</span></div><div class="foot-bottom mono"><span>DESIGN · ENGINEERING · SYSTEMS</span><button class="fn-replay" type="button" data-intro-replay>↻ &nbsp; Replay intro</button><a class="end-home" href="#home">Back to the cover ↗</a><span>FIELD NOTES / 2026</span></div></footer>`}
// A radio group supplies arrow-key navigation and works on prerendered pages.
function departures(current){
 const keys=Object.keys(WORLDS);
 const first=keys[(keys.indexOf(current)+1)%keys.length];
 return `<section class="departures" aria-label="Explore project collections">
  <div class="flight-heading"><span>FIELD NOTES &nbsp; / &nbsp; FLIGHT LOG</span><img src="/src/courier.svg" loading="lazy" alt=""><span>PUNE &nbsp; → &nbsp; 04 DESTINATIONS</span></div>
  <div class="flight-layout">
   <fieldset><legend>Where <em>next?</em></legend>
    ${keys.map(k=>`<label><input type="radio" name="destination" value="${k}" ${first===k?'checked':''} aria-controls="dest-${k}"><small>${WORLDS[k].number}</small>${E(WORLDS[k].label)}<span aria-hidden="true">→</span></label>`).join('')}
   </fieldset>
   <div class="flight-views">${keys.map(k=>{
    const w=WORLDS[k],list=PROJECTS.filter(p=>p.archive?.group===k);
    return `<article id="dest-${k}" style="--stock:${w.paper};--print:${w.ink}">
     <a class="flight-cover" href="${worldHref(k)}"><img src="/src/prints/${k}.webp" loading="lazy" alt=""><strong>${E(w.subtitle)} ↗</strong></a>
     <div class="flight-files">${list.map(p=>`<a href="${link(p)}">${E(p.name)} ↗</a>`).join('')}</div>
    </article>`;
   }).join('')}</div>
  </div>
 </section>`;
}
function home(){return hero()+`<div class="type-band" aria-hidden="true"><span>${Array(3).fill('QUESTION / SKETCH / BUILD / TEST / ').join('')}</span></div>`+selected()+story()+departures()+contact()+footer()}
const exhibitionProjects=['brace','lernio-ai','circuitforge','brayro-ai','merit-os'].map(project).filter(Boolean);
let exhibitionIndex=0,deckGesture=null,deckIgnoreClickUntil=0;
function exhibition(){return `<section class="sheet blueprint panorama" data-sheet="01" aria-label="Featured project exhibition"><header class="panorama-head"><div><p class="mono panorama-kicker">Selected work / ${pad(exhibitionProjects.length)} files</p><h1 tabindex="-1">The <em>works.</em></h1></div><a href="#archive" data-anchor="archive" class="panorama-archive">Explore archive <span>↓</span></a></header><div class="dossier-stage panorama-stage" role="region" aria-roledescription="carousel" aria-label="Featured projects, drag or use arrow keys" tabindex="0" data-probe="DRAG"><div class="panorama-horizon" aria-hidden="true"></div><div class="panorama-track">${exhibitionProjects.map((p,i)=>`<button class="panorama-slide" data-deck-card="${i}" style="--offset:${i};--distance:${i}" type="button" aria-label="${E('Preview '+p.name)}"><span class="panorama-film"><span class="mono">${pad(i+1)} / ${E(p.name)}</span><span aria-hidden="true">+</span></span><span class="panorama-image">${img(p.images[0].src,p.images[0].label||p.name,'draggable="false"')}</span><span class="panorama-film panorama-bottom"><span class="mono">${E(p.evidence||'Project record')}</span><span aria-hidden="true">↗</span></span></button>`).join('')}</div></div><div class="panorama-caption" aria-live="polite" aria-atomic="true"><div class="panorama-index mono"><strong id="deck-number">01</strong><span>/ ${pad(exhibitionProjects.length)}</span></div><div class="dossier-current"><span class="mono" id="deck-category">${E(exhibitionProjects[0].category)}</span><h2 id="deck-name">${E(exhibitionProjects[0].name)}</h2></div><div class="panorama-description"><p id="deck-desc">${E(exhibitionProjects[0].tagline||exhibitionProjects[0].desc)}</p><span id="deck-evidence" class="mono">${E(exhibitionProjects[0].evidence||'Project record')}</span></div><a class="panorama-open" id="deck-open" href="${link(exhibitionProjects[0])}" data-probe="OPEN">Read case study <span>↗</span></a></div><div class="dossier-transport panorama-controls"><div class="panorama-tabs" aria-label="Choose project">${exhibitionProjects.map((p,i)=>`<button type="button" data-deck-select="${i}" aria-pressed="${i===0}"><span>${pad(i+1)}</span><strong>${E(p.name)}</strong></button>`).join('')}</div><div class="panorama-arrows"><button type="button" data-deck-step="-1" aria-label="Previous project">←</button><button type="button" data-deck-step="1" aria-label="Next project">→</button></div></div></section>`}
function updateDeck(index,event){if(route!=='projects'||!$('#deck-name'))return;const n=exhibitionProjects.length,previous=exhibitionIndex;exhibitionIndex=(index%n+n)%n;if(event&&exhibitionIndex!==previous)globalThis.FieldAudio?.play('detent',event);const p=exhibitionProjects[exhibitionIndex];$('#deck-number').textContent=pad(exhibitionIndex+1);$('#deck-category').textContent=p.category;$('#deck-name').textContent=p.name;$('#deck-desc').textContent=p.tagline||p.desc;$('#deck-evidence').textContent=p.evidence||'Project record';$('#deck-open').href=routeHref(link(p));for(const el of $$('[data-deck-card]')){let i=Number(el.dataset.deckCard),d=(i-exhibitionIndex+n)%n;if(d>n/2)d-=n;el.style.setProperty('--offset',d);el.style.setProperty('--distance',Math.abs(d));el.dataset.active=String(d===0);el.setAttribute('aria-label',(d===0?'Open case study: ':'Preview ')+exhibitionProjects[i].name);el.tabIndex=d===0?0:-1;}for(const el of $$('[data-deck-select]'))el.setAttribute('aria-pressed',String(Number(el.dataset.deckSelect)===exhibitionIndex));const cp=$('.panorama-caption');if(!motionOff()&&cp.animate){cp.getAnimations().forEach(a=>a.cancel());cp.animate([{opacity:.55,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)'}],{duration:340,easing:'cubic-bezier(.16,1,.3,1)'})}dirty=true;wake()}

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

function renderProjectWorld(key){const scene=window.FieldWorlds?.world(key,WORLDS,PROJECTS);return scene?scene+departures(key)+footer():worldPage(key)}
function work(){
 return `${window.FieldWorlds?.hub(WORLDS,PROJECTS)||worldHub()}
 <section class="sheet paper archive-zone" id="archive" tabindex="-1" data-sheet="03">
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
 </section>${departures()}${footer()}`
}
function chapterData(p){if(p.caseStudy?.sections?.length){const sections=p.caseStudy.sections;const order=({education:['context','experience','implementation','decisions'],engineering:['context','implementation','experience','decisions'],ai:['context','decisions','implementation','experience']})[p.archive?.group];if(!order)return sections;const rank=id=>{const i=order.indexOf(id);return i<0?order.length:i};return [...sections].sort((a,b)=>rank(a.id)-rank(b.id));}if(p.caseStudy?.blocks?.length)return [{id:'record',title:'Project record',content:p.caseStudy.blocks}];const fallback=[{id:'context',title:'Context & approach',content:[p.context,p.approach].filter(Boolean).map(text=>({type:'p',text}))},{id:'process',title:'Working process',content:(p.steps||[]).map(([a,b])=>({type:'li',text:`${a} — ${b}`}))}].filter(s=>s.content.length);if(!fallback.length)fallback.push({id:'context',title:'Project overview',content:[{type:'p',text:p.desc||p.category}]});return fallback}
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
 case 'decision':out+='<section class="fn-decision"><span class="mono">DECISION RECORD</span><h3>'+E(c.chosen)+'</h3><dl><dt>Problem</dt><dd>'+E(c.problem)+'</dd><dt>Alternatives</dt><dd>'+E(c.options?.join(' / ')||'TODO(content): alternatives not recorded.')+'</dd><dt>Why</dt><dd>'+E(c.why)+'</dd><dt>Tradeoff</dt><dd>'+E(c.tradeoff)+'</dd></dl></section>';break;
 default:out+='<p'+(String(c.text).startsWith('TODO(content)')?' class="fn-content-gap"':'')+'>'+E(c.text)+'</p>';
 }}return out+(list?'</ul>':'')}
document.addEventListener('input',e=>{if(e.target.matches('[data-compare]'))e.target.closest('.fn-compare').style.setProperty('--compare',e.target.value+'%')});
function captureCaption(image,fallback){
 const label=E(image.label||fallback);
 return `<figcaption><strong>${label}</strong>${image.caption?`<span>${E(image.caption)}</span>`:''}</figcaption>`;
}
function captureIndex(project){
 const archive=project.screenArchive||[];
 if(!archive.length)return '';
 const images=[...project.images,...archive];
 return `<details class="case-screen-index"><summary>Browse all ${images.length} screenshots</summary>
 <ul>${images.map(image=>`<li><button type="button" data-image="${E(image.src)}" data-caption="${E(image.label)}" aria-label="Enlarge ${E(image.label)}">
 ${img(image.src,'','loading="lazy"')}<strong>${E(image.label)}</strong>
 ${image.context?`<span class="case-screen-context">${E(image.context)}</span>`:''}</button></li>`).join('')}</ul></details>`;
}
function casePage(p){let i=PROJECTS.indexOf(p),siblings=PROJECTS.filter(x=>x.archive?.group===p.archive?.group),next=siblings[(siblings.indexOf(p)+1)%siblings.length]||p,prev=siblings[(siblings.indexOf(p)+siblings.length-1)%siblings.length]||p,chapters=chapterData(p),images=p.images||[], featuredDetail=images.slice(1).find(im=>im.caption)||images[1], group=p.archive?.group||'web', record=p.caseStudy||{}, hero=record.hero||{}, facts=[...(record.snapshot||[]),...(record.facts||[]),{label:'Role',value:hero.role?.startsWith('TODO(content)')?'':hero.role},{label:'Timeframe',value:hero.timeframe?.startsWith('TODO(content)')?'':hero.timeframe},{label:'Category',value:p.category},{label:'Evidence',value:p.evidence||p.archive?.meta||'Project record'},...(p.focus?[{label:'Focus',value:p.focus}]:[])].filter((item,j,all)=>item.value&&all.findIndex(x=>x.label.toLowerCase()===item.label.toLowerCase())===j), glyph=({web:'Proof sheets',education:'Learning notebook',engineering:'Signal board',ai:'Context console'})[group], links=[...(hero.links||[]),...(record.links||[]),...(p.archive?.links||[]),...(p.url?[{label:'Live site',href:p.url}]:[])].filter(x=>x.href?.startsWith('https://')).filter((x,j,a)=>a.findIndex(y=>y.href===x.href)===j);const factList=()=>`<dl>${facts.map(x=>`<div><dt>${E(x.label)}</dt><dd>${E(x.value)}</dd></div>`).join('')}</dl>`;const photo=im=>`<figure class="dossier-photo"><button data-image="${E(im.src)}" data-caption="${E(im.label||p.name)}" aria-label="Enlarge ${E(im.label||p.name)}">${img(im.src,im.label||p.name,'loading="lazy"')}<span class="photo-expand" aria-hidden="true">↗</span></button>${captureCaption(im,p.name)}</figure>`;const flow=c=>`<div class="case-flow"><div class="flow-trace" aria-hidden="true"><i></i></div>${c.content.map((item,k)=>`<div class="flow-stop" style="--step:${k}"><span class="flow-node mono">${pad(k+1)}</span><p>${E(String(item.text).replace(/^\d{2}\s+/,''))}</p></div>`).join('')}</div>`;const chapter=(c,j)=>`<article class="case-chapter dossier-chapter ${c.id==='experience'?'chapter-flow':c.id==='implementation'?'chapter-technical':''}" id="${E(c.id)}" data-case-beat="${E(c.id)}" data-scene data-sheet="${pad(j+3)}"><div class="chapter-heading"><span class="chapter-ordinal" aria-hidden="true">${pad(j+1)}</span><span class="mono">NOTE / ${pad(j+1)}</span><h2>${E(c.title)}</h2></div><div class="chapter-content">${c.id==='experience'&&c.content.every(x=>x.type==='li')?flow(c):renderContent(c.content)}${(c.points||[]).length?`<div class="decision-register">${c.points.map((q,k)=>`<div class="point"><span class="mono">${pad(k+1)}</span><div><h3>${E(q.title)}</h3><p>${E(q.text)}</p></div></div>`).join('')}</div>`:''}</div></article>`;return `<div class="case-dossier world-case" data-world="${E(group)}" data-case-group="${E(group)}" data-case-layout="${E(group)}" data-case-project="${E(p.slug)}"><div class="case-film-opening"><section class="sheet blueprint dossier-opening ${images.length?'has-evidence':''}" data-sheet="01"><div class="dossier-top mono"><a href="${worldHref(group)}" class="textlink">← ${E(WORLDS[group]?.label||'Work index')}</a><span class="fn-case-file-number">FIELD FILE / ${pad(i+1)}</span><span>${E(p.category)}</span></div><div class="dossier-grid"><div class="dossier-type"><span class="dossier-status mono"><i></i>${E(hero.status||p.evidence||p.archive?.meta||'Project record')}</span><h1 tabindex="-1">${E(p.name)}</h1><p class="dossier-tagline">${E(p.caseStudy?.tagline||p.tagline||p.category)}</p><p class="dossier-desc">${E(p.caseStudy?.hero?.outcome||p.desc)}</p><div class="fn-case-chips">${[hero.role,hero.timeframe,...(hero.stack||[])].filter(x=>x&&!x.startsWith('TODO(content)')).map(x=>`<span>${E(x)}</span>`).join('')}</div><div class="dossier-actions"><a class="textlink" data-anchor="case-context" href="#case-context">Read the file ↓</a><button type="button" class="ask-case" data-guide-project="${E(p.slug)}">Ask Pip ✦</button>${images.length?`<a class="textlink press-captures" data-anchor="case-screens" href="#case-screens">Captures (${images.length}) ↓</a>`: ''}${links.slice(0,1).map(x=>`<a class="textlink" href="${E(safeUrl(x.href))}" target="_blank" rel="noopener">${E(x.label)} ↗</a>`).join('')}</div></div><div class="dossier-visual" data-scene><div class="dossier-gridlines" aria-hidden="true"></div><div class="dossier-graphic" aria-hidden="true"><span>${pad(i+1)}</span>${worldArt(group)}</div>${images.length?`<figure class="dossier-device case-hero" data-case-image><div class="device-top mono"><span><i></i><i></i><i></i></span><span>${E(p.name)} / CAPTURE</span><span>+</span></div><button data-image="${E(images[0].src)}" data-caption="${E(images[0].label||p.name)}" aria-label="Enlarge project capture">${img(images[0].src,images[0].label||p.name,'fetchpriority="high"')}<span class="photo-expand" aria-hidden="true">↗</span></button>${captureCaption(images[0],p.name)}</figure>`:`<div class="dossier-record"><span class="mono">${E(glyph)} / AWAITING CAPTURE</span><strong>${E(p.name)}</strong><p>Original project capture not yet available.</p><span class="mono">${E(p.evidence||p.archive?.meta||p.category)}</span></div>`}<div class="dossier-coordinates mono" aria-hidden="true"><span>+ FIELD NOTES</span><span>${pad(i+1)} / ${pad(PROJECTS.length)} +</span></div></div></div><div class="dossier-bottom mono"><span>CONTEXT / DESIGN / ENGINEERING</span><a data-anchor="case-context" href="#case-context">OPEN THE FILE ↓</a></div></section></div><section class="sheet paper dossier-facts" id="case-context" data-sheet="02"><div class="facts-heading"><span class="mono">PROJECT / SPECIFICATION</span><h2>At a <em>glance.</em></h2></div><div class="case-snapshot-full">${factList()}</div><details class="case-snapshot-mobile"><summary>Open project snapshot</summary>${factList()}</details>${links.length?`<div class="dossier-links">${links.map(x=>`<a class="textlink" href="${E(safeUrl(x.href))}" target="_blank" rel="noopener">${E(x.label)} ↗</a>`).join('')}</div>`:''}</section>${chapters.length||images.length?`<div class="sheet paper dossier-reading"><nav class="case-meta dossier-nav" aria-label="Case sections"><span class="mono case-nav-kicker">${E(glyph)} / ${pad(i+1)}</span>${chapters.map((c,j)=>`<a href="#${E(c.id)}" data-anchor="${E(c.id)}"><span>${pad(j+1)}</span>${E(c.title)}</a>`).join('')}${images.length?'<a href="#case-screens" data-anchor="case-screens"><span>+</span>Interface captures</a>':''}</nav><div class="dossier-chapters">${chapters.map((c,j)=>chapter(c,j)+(j===0&&featuredDetail?`<div class="chapter-exhibit" data-scene>${photo(featuredDetail)}</div>`:'')).join('')}</div></div>${images.length?`<article class="sheet case-chapter dossier-gallery" id="case-screens" tabindex="-1" data-sheet="${pad(chapters.length+3)}"><div class="gallery-heading"><span class="mono">VISUAL EVIDENCE</span><h2>Inside the <em>interface.</em></h2></div><div class="gallery">${images.map(im=>`<div class="case-proof-scene">${photo(im)}</div>`).join('')}</div>${captureIndex(p)}</article>`:''}`:''}<a class="sheet blueprint dossier-next next-case" href="${link(next)}" ><div><span class="mono">NEXT IN ${E(WORLDS[group]?.label||'THE ARCHIVE')} / ${pad(PROJECTS.indexOf(next)+1)}</span><h2>${E(next.name)}<span>↗</span></h2><p>${E(next.tagline||next.category)}</p></div>${next.images?.[0]?`<div class="next-print">${img(next.images[0].src,next.images[0].label||next.name,'loading="lazy"')}</div>`:''}</a><section class="sheet world-case-related"><div class="world-collection-heading"><span class="mono">MORE FROM THIS WORLD</span><h2>Follow the <em>thread.</em></h2></div><a class="textlink fn-previous" href="${link(prev)}">← Previous: ${E(prev.name)}</a><div class="case-related-list">${siblings.filter(x=>x!==p).map(x=>`<a href="${link(x)}">${x.images?.[0]?img(x.images[0].src,'','class="press-thumb" loading="lazy"'):''}<span class="mono">${pad(PROJECTS.indexOf(x)+1)} / ${E(x.category)}</span><strong>${E(x.name)}</strong><span aria-hidden="true">↗</span></a>`).join('')}</div><a class="world-case-link" href="${worldHref(group)}">Return to ${E(WORLDS[group]?.label||'the world')} <span>↗</span></a></section></div>${departures(group)}${footer()}`}
// About editorial: Animorio-inspired leaning letters, rolling full stop,
 // stretching word and fanned sheets. Adapted to the shared Field Notes clock.
const aboutManual=[
 ['01','The software side','My favourite kind of complicated problem is the one that ends with a ridiculously simple interface. The complicated part is my problem, not yours.','brace','See B.R.A.C.E.','CODE','/src/prints/hero-systems.webp','The interface should not need an interface.'],
 ['02','The hardware side','I study computer engineering and IoT at CWIT. Software bugs are annoying; hardware bugs have the audacity to exist in three dimensions.','circuitforge','See CircuitForge','WIRE','/src/prints/hero-brain.webp','Have you tried turning the circuit off and on?'],
 ['03','The learning side','I build learning tools because learning is hard enough without having to learn how to use the learning tool. That sentence is basically the brief.','lernio-ai','See Lernio AI','LEARN','/src/prints/hero-learning.webp','Make the difficult thing easier, not the easy thing difficult.']
];
function aboutLetters(word){return [...word].map((ch,i)=>'<span class="ab-letter" aria-hidden="true" style="--ab-i:'+i+'">'+E(ch)+'</span>').join('')}
function aboutRoll(word){return [...word].map((ch,i)=>'<span class="ab-roll-letter" aria-hidden="true" style="--ab-i:'+i+'"><span>'+E(ch)+'</span><span>'+E(ch)+'</span></span>').join('')}
function about(){return `<div class="ab-editorial ab-volume">
<section class="sheet ab-cover ab-theatre" data-sheet="01" aria-labelledby="ab-title">
 <div class="ab-grid" aria-hidden="true"></div><div class="ab-cover-tag mono">A FIELD GUIDE TO A VERY CURIOUS HUMAN</div><div class="ab-edition mono">ABOUT / VOL. 01</div>
 <div class="ab-hero-orbit" aria-hidden="true"><svg viewBox="0 0 1000 640" preserveAspectRatio="none"><ellipse cx="500" cy="320" rx="460" ry="170" transform="rotate(-16 500 320)"/><ellipse cx="500" cy="320" rx="390" ry="230" transform="rotate(24 500 320)"/><path d="M500 4V636M4 320H996" stroke-dasharray="3 12"/><circle cx="114" cy="380" r="5"/><circle cx="838" cy="195" r="8"/></svg></div>
 <div class="ab-disc ab-halo" aria-hidden="true"></div><h1 id="ab-title" tabindex="-1" data-type-reveal="about-custom" aria-label="What if?"><span class="ab-type-line ab-what">${aboutLetters('WHAT')}</span><span class="ab-type-line ab-accent ab-if">${aboutLetters('IF')}<span class="ab-dot" aria-hidden="true">?</span></span></h1>
 <figure class="ab-portrait"><div class="ab-frame" aria-hidden="true"></div><div class="ab-photo-print"><div class="ab-photo-front">${img('assets/img/portrait-lens.webp','Portrait of Yash Ganesh','loading="eager" fetchpriority="high"')}</div><div class="ab-photo-back" aria-hidden="true"><span class="mono">REVERSE SIDE / 01</span><strong>Human.<br>Not a robot.</strong><p>Although the laptop may disagree.</p><span class="ab-back-stamp">Y.</span></div></div><figcaption><span>YASH GANESH</span><button type="button" data-ab-flip aria-pressed="false" aria-label="Turn the portrait over">Turn over ↻</button></figcaption></figure>
 <div class="ab-cover-copy"><p class="ab-kicker">Hi, I’m Yash.</p><p class="ab-intro">I make software, interfaces and things with wires. Mostly because “what if?” is a terrible question to leave unanswered.</p><a class="ab-link" href="#projects">See what happened <span aria-hidden="true">↗</span></a></div>
 <div class="ab-margin-note"><svg viewBox="0 0 112 66" aria-hidden="true"><path d="M105 7C71 1 66 59 8 48M8 48l17-13M8 48l20 10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>Exhibit A:<br>the person responsible.</span></div>
 <div class="ab-bottom mono"><span>PUNE / CWIT / COMPUTER ENGINEERING &amp; IoT</span><span>THE PLOT THICKENS ↓</span></div>
</section>
<section class="sheet ab-manual ab-brain" data-sheet="02" aria-labelledby="ab-manual-title"><div class="ab-section-label mono">02 / ANATOMY OF A QUESTION</div><div class="ab-manual-intro"><h2 id="ab-manual-title" data-type-reveal="about-custom">Inside my <em>head.</em></h2><p>A three-department operation. Management is questionable.</p></div><div class="ab-manual-layout"><div class="ab-manual-tabs" role="group" aria-label="Choose an interest">${aboutManual.map((v,i)=>`<button type="button" class="ab-tab" data-ab-tab="${i}" aria-pressed="${i===0}" aria-controls="ab-manual-panel"><span class="mono">${v[0]}</span><strong>${E(v[5])}</strong><span aria-hidden="true">↗</span><small>${E(v[1])}</small></button>`).join('')}</div><div id="ab-manual-panel" class="ab-manual-panel" aria-live="polite"><div class="ab-panel-paper" aria-hidden="true"></div><div class="ab-panel-illustration" aria-hidden="true">${img(aboutManual[0][6],'','loading="lazy"')}</div><span class="ab-panel-index mono">01 / SOFTWARE</span><h3 data-type-reveal="about-custom">${E(aboutManual[0][1])}</h3><p>${E(aboutManual[0][2])}</p><aside class="ab-panel-aside">${E(aboutManual[0][7])}</aside><a class="ab-link" href="${link(project(aboutManual[0][3]))}">${E(aboutManual[0][4])} ↗</a></div></div></section>
<section class="sheet ab-thinking ab-press" data-sheet="03"><div class="ab-section-label mono">03 / THE SCIENTIFIC METHOD*</div><div class="ab-stretch-stage"><p class="ab-kicker">First, ask a perfectly innocent question.</p><h2 class="ab-stretch" data-type-reveal="about-custom" aria-label="Why not?"><span class="ab-type-line">${aboutLetters('WHY')}</span> <span class="ab-type-line ab-accent">${aboutLetters('NOT?')}</span></h2><div class="ab-measure" aria-hidden="true"><i></i></div><p>Then make a thing. Break a thing. Fix the thing. Discover that the thing was actually three things in a trench coat.</p><span class="ab-footnote">* Results may include an unreasonable number of browser tabs.</span></div><div class="ab-paper-notes"><div><b>01</b> Question everything.</div><div><b>02</b> Make the idea real.</div><div><b>03</b> Debug the idea, not just the code.</div></div></section>
<section class="sheet ab-type-lab" data-sheet="06" aria-labelledby="ab-lab-title"><div class="ab-section-label mono">04 / A SMALL EXPERIMENT IN TYPE</div><p class="ab-kicker">Somewhere between engineering and design, things get...</p><h2 id="ab-lab-title" data-type-reveal="about-custom" aria-label="Interesting."><button type="button" class="ab-type-play" data-ab-type aria-label="Change the typeface" aria-pressed="false">${aboutRoll('INTERESTING')}<span class="ab-lab-period" aria-hidden="true">.</span></button></h2><p>Go on. Touch the letters. The interface can handle a little curiosity.</p><a class="ab-text-link" href="#projects">Actual experiments live here ↗</a></section>
${aboutSpread()}
<section class="sheet paper field-log ab-work" data-sheet="04"><div><span class="stamp">FIELD LOG</span><h2>From the <em>sketchbook.</em></h2><p>Five projects I kept working on after the first sketch. Pick one to see how it came together.</p></div><div>${feat.map((p,i)=>`<a class="log-entry" href="${link(p)}">${p.images?.[0]?img(p.images[0].src,'','loading="lazy" class="press-thumb"'):''}<span class="mono">${pad(i+1)}</span><div><strong>${E(p.name)} ↗</strong><p>${E(p.tagline||p.desc)}</p></div></a>`).join('')}<a class="textlink" href="#projects">Explore all work ↗</a></div></section>
${toolbox()}${departures()}${contact()}${footer()}</div>`}
let abMotion=null;
function mountAboutMotion(){
 if(route!=='about')return;
 root.setAttribute('data-ab-hero-active','');
 const cover=$('.ab-cover',main),stretch=$('.ab-stretch',main);if(!cover||!stretch)return;
 abMotion={cover,stretch,letters:$$('#ab-title .ab-letter',main).map(el=>({el,x:0,y:0,a:0,last:null})),stretchLetters:$$('.ab-stretch .ab-letter',main),dot:$('.ab-dot',main),ball:0,ballV:0,top:0,coverTop:0,coverEnd:0,stretchTop:0,stretchEnd:0,scale:0,lastScale:null,lastBall:null,settling:false,parX:0,parY:0,parLast:'',scenes:$$('.ab-theatre,.ab-brain,.ab-press,.ab-type-lab',main).map(el=>({el,top:0,height:0,last:null}))};
}
function measureAboutMotion(){if(!abMotion)return;const a=abMotion,y=scrollY;const r=a.cover.getBoundingClientRect(),t=a.stretch.getBoundingClientRect();a.coverTop=r.top+y;a.coverEnd=r.bottom+y;a.stretchTop=t.top+y;a.stretchEnd=t.bottom+y;for(const scene of a.scenes){const b=scene.el.getBoundingClientRect();scene.top=b.top+y;scene.height=b.height;scene.last=null}for(const l of a.letters){const b=l.el.getBoundingClientRect();l.x=b.left+b.width/2;l.y=b.top+y+b.height/2}}
function updateAboutMotion(y,h,dt,off){
 const a=abMotion;if(!a)return false;
 const cover=y+h>a.coverTop&&y<a.coverEnd,stretch=y+h>a.stretchTop&&y<a.stretchEnd,k=1-Math.exp(-dt/95);
 let settling=false;
 const heroActive=y<a.coverEnd-h*.26;if(root.hasAttribute('data-ab-hero-active')!==heroActive)root.toggleAttribute('data-ab-hero-active',heroActive);
 for(const scene of a.scenes){const p=off?1:clamp((y+h-scene.top)/Math.max(1,h*.82)),exit=off?0:clamp((y-scene.top)/Math.max(1,scene.height)),value=p.toFixed(3)+'|'+exit.toFixed(3);if(value!==scene.last){scene.last=value;scene.el.style.setProperty('--ab-enter',p.toFixed(3));scene.el.style.setProperty('--ab-travel',exit.toFixed(3))}}
 if(cover||off){for(const l of a.letters){const dx=pointer.x-l.x,dy=pointer.y-(l.y-y),target=off||!pointer.active||!cover?0:clamp(dx/70,-1,1)*13*Math.exp(-(dx*dx+dy*dy)/22000);l.a=off?0:l.a+(target-l.a)*k;if(Math.abs(l.a-target)<.025)l.a=target;const v=l.a.toFixed(2);if(v!==l.last){l.last=v;l.el.style.transform='rotate('+v+'deg)'}settling||=Math.abs(l.a-target)>.03}
 const desired=off||!pointer.active||!cover?0:clamp((pointer.x-innerWidth*.48)/innerWidth,-.3,.6)*30;a.ballV=off?0:(a.ballV+(desired-a.ball)*.00055*dt)*Math.exp(-dt/100);a.ball=off?0:a.ball+a.ballV*dt;const v=a.ball.toFixed(2);if(v!==a.lastBall){a.lastBall=v;a.dot.style.transform='translate3d('+v+'px,0,0) rotate('+a.ball*4+'deg)'}settling||=Math.abs(desired-a.ball)>.15||Math.abs(a.ballV)>.02}
 if(cover||off){const px=off||!pointer.active?0:clamp(pointer.x/innerWidth-.5,-.5,.5),py=off||!pointer.active?0:clamp(pointer.y/h-.5,-.5,.5);a.parX=off?0:a.parX+(px-a.parX)*k;a.parY=off?0:a.parY+(py-a.parY)*k;const v=a.parX.toFixed(3)+'|'+a.parY.toFixed(3);if(v!==a.parLast){a.parLast=v;a.cover.style.setProperty('--ab-x',a.parX.toFixed(3));a.cover.style.setProperty('--ab-y',a.parY.toFixed(3))}settling||=Math.abs(px-a.parX)+Math.abs(py-a.parY)>.002}if(stretch||off){const target=off?0:Math.min(.18,Math.abs(velocity)*.009);a.scale=off?0:a.scale+(target-a.scale)*k;if(Math.abs(a.scale-target)<.0003)a.scale=target;const v=a.scale.toFixed(4);if(v!==a.lastScale){a.lastScale=v;a.stretch.style.setProperty('--ab-stretch',v)}settling||=Math.abs(a.scale-target)>.0004}
 return !off&&settling;
}
document.addEventListener('pointerdown',e=>{if(route!=='about'||motionOff()||!e.target.closest?.('#ab-title'))return;const letters=abMotion?.letters||[];for(const l of letters){const delay=Math.min(220,Math.abs(e.clientX-l.x)*.25),side=e.clientX<l.x?1:-1;l.el.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 -.075em',rotate:(side*8)+'deg',offset:.32},{translate:'0 .015em',rotate:(-side*2)+'deg',offset:.73},{translate:'0 0',rotate:'0deg'}],{duration:620,delay,easing:'cubic-bezier(.22,.8,.25,1)'})}}, {passive:true});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ab-tab]');if(!b||route!=='about')return;const i=Number(b.dataset.abTab),v=aboutManual[i],panel=$('#ab-manual-panel',main);if(!v||!panel)return;if(b.getAttribute('aria-pressed')!=='true')globalThis.FieldAudio?.play('detent',e);$$('[data-ab-tab]',main).forEach(el=>el.setAttribute('aria-pressed',String(el===b)));$('.ab-panel-index',panel).textContent=v[0]+' / '+v[1].replace('The ','').toUpperCase();$('h3',panel).textContent=v[1];$('p',panel).textContent=v[2];const art=$('.ab-panel-illustration img',panel);if(art)art.src=asset(v[6]);$('.ab-panel-aside',panel).textContent=v[7];const linkEl=$('a',panel);linkEl.setAttribute('href',routeHref(link(project(v[3]))));linkEl.textContent=v[4]+' ↗';if(!motionOff()){panel.getAnimations().forEach(a=>a.cancel());panel.animate([{opacity:.45,transform:'translate3d(18px,14px,0) rotate(2deg)'},{opacity:1,transform:'none'}],{duration:620,easing:'cubic-bezier(.16,1,.3,1)'})}});
document.addEventListener('click',e=>{if(route!=='about')return;const flip=e.target.closest?.('[data-ab-flip]'),type=e.target.closest?.('[data-ab-type]');if(flip){const on=flip.getAttribute('aria-pressed')!=='true';flip.setAttribute('aria-pressed',String(on));globalThis.FieldAudio?.play(on?'paper':'close',e);flip.textContent=on?'Turn back ↻':'Turn over ↻';const fig=flip.closest('.ab-portrait');fig.toggleAttribute('data-ab-flipped',on);$('.ab-photo-back',fig).setAttribute('aria-hidden',String(!on));$('.ab-photo-front',fig).setAttribute('aria-hidden',String(on));}if(type){const on=type.getAttribute('aria-pressed')!=='true';type.setAttribute('aria-pressed',String(on));globalThis.FieldAudio?.play('detent',e);}});
function notFound(){return `<section class="sheet blueprint not-found"><span class="stamp">ERROR / 404</span><h1 tabindex="-1">File <em>missing.</em></h1><p>This note is not in the archive.</p><div><a class="btn" href="#projects">Open the work index ↗</a></div></section>${footer()}`}
let coverDepth={x:0,y:0};
let route='',motionY=null,motionRoute='',navToken=0,transition=null,filter={group:'all',view:'index',query:''},paused=false,sceneEls=[],heroEl=null,frameEl=null,canvas=null,ctx=null,rect=null,paths=[],lastDraw=0,raf=0,lastTime=0,lastY=0,velocity=0,dirty=true,pointer={x:0,y:0,active:false},lens={x:.54,y:.39},flashAt=-1,lastClock='',hoverSlug='',selectedPalette=0,bootAt=0,bootDone=false,scrollMax=1,heroRect=null,navHeight=76,sheetRects=[],chapterRects=[],lastClockTick=0,clockFormat=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false}),preview=$('#hover-preview');
function motionOff(){return paused||reduce.matches}function setStage(){root.classList.toggle('hero-lite',innerHeight<600||(navigator.deviceMemory!==undefined&&navigator.deviceMemory<=2));root.style.setProperty('--stage',`${Math.max(320,innerHeight-parseFloat(getComputedStyle(root).getPropertyValue('--nav')||76))}px`);dirty=true;wake()}let oldWidth=innerWidth,oldHeight=innerHeight;addEventListener('resize',()=>{if(innerWidth!==oldWidth||innerHeight!==oldHeight){oldWidth=innerWidth;oldHeight=innerHeight;setStage()}dirty=true;wake()},{passive:true});
function syncMotion(){window.FieldWeightedScroll?.cancel();if(motionOff()){transition?.complete?.();cancelSwap();stopMicroAnimations();}root.classList.toggle('paused',motionOff());$('#motion').setAttribute('aria-pressed',String(paused));$('#motion').textContent=paused?'▶':'Ⅱ';$('#motion').setAttribute('aria-label',reduce.matches?'Motion reduced by system preference':paused?'Resume motion':'Pause motion');$('#motion').title=reduce.matches?'Motion reduced by system preference':paused?'Resume motion':'Pause motion';if(motionOff()){FieldFrame.cancel(raf);raf=0;$('.hero')?.classList.remove('boot');if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height);$$('[data-scene]').forEach(x=>x.style.setProperty('--p',x.classList.contains('hero-pin')?'0':'1'));}dirty=true;wake()}
function navActive(scrollTarget){const target=scrollTarget||(route.startsWith('project/')||route.startsWith('world/')?'projects':route);const n=$('.dock nav');if(!n)return;const links=[...n.querySelectorAll('a.dock-tab')];const active=links.find(a=>routeHref(a.getAttribute('href'))===routeHref('#'+target));for(const a of links){if(a===active)a.setAttribute('aria-current',route==='home'&&target!=='home'?'location':'page');else a.removeAttribute('aria-current')}if(active){const x=active.offsetLeft+'px',w=active.offsetWidth+'px',line=$('.nav-line',n);if(line){line.style.width=w;line.style.transform='translateX('+x+')'}n.style.setProperty('--nav-active-x',x);n.style.setProperty('--nav-active-w',w);n.dataset.active=target;}}
function updateHomeNav(sy,h,off=false){if(route!=='home')return;const nav=$('.dock nav');if(!nav)return;const hero=sceneEls[0]?.classList.contains('hero-pin')?sceneEls[0]:null,end=hero?hero._top+hero._height:h,start=Math.max(0,end-h*.48),finish=Math.max(start+1,end+h*.04),raw=Math.max(0,Math.min(1,(sy-start)/(finish-start))),compact=raw>=.5,p=off?(compact?1:0):raw*raw*(3-2*raw),value=p.toFixed(4);const compactChanged=root.hasAttribute('data-nav-compact')!==compact;if(compactChanged)root.toggleAttribute('data-nav-compact',compact);if(nav.dataset.morph!==value){nav.dataset.morph=value;nav.style.setProperty('--nav-morph',value)}const contactTop=sheetRects.find(([id])=>id==='08')?.[1]??Infinity,workTop=sheetRects.find(([id])=>id==='03')?.[1]??Infinity;const target=sy+h*.40>=contactTop?'contact':sy+h*.40>=workTop?'projects':'home';if(compactChanged||nav.dataset.active!==target)navActive(target);}
// Adapted from the original MIT Glass Folder Cards by Kedhareswer Naidu:
// separate rear, hinged front, fanSlot-derived sheet positions; no React runtime.
function folderArchive(list){return `<div class="folder-cabinet">${groups.filter(g=>list.some(p=>p.archive?.group===g)).map((g,k)=>{const files=list.filter(p=>p.archive?.group===g),prints=[...files].sort((a,b)=>Number(!!a.images?.length)-Number(!!b.images?.length));return `<article class="field-folder" style="--folder-index:${k}" data-folder="${E(g)}"><div class="folder-object"><div class="folder-back" aria-hidden="true"><span>${pad(k+1)}</span></div><div class="folder-sheets">${prints.map((p,i)=>{let slot=files.length===1?0:2*i/(files.length-1)-1;return `<div class="folder-sheet" style="--i:${i};--slot:${slot}" aria-hidden="true"><span>${pad(PROJECTS.indexOf(p)+1)} / ${E(p.name)}</span>${p.images?.[0]?img(p.images[0].src,'','loading="lazy"'):''}</div>`}).join('')}</div><button class="folder-front" aria-expanded="false" aria-controls="files-${E(g)}" data-folder-toggle="${E(g)}" data-probe="OPEN"><span class="folder-tab">${pad(k+1)} / ARCHIVE</span><span class="folder-title">${E(groupNames[g]||g)}</span><span class="folder-count">${files.length} FILE${files.length===1?'':'S'} <b>↗</b></span></button></div><div class="folder-links" id="files-${E(g)}" hidden>${files.map(p=>`<a href="${link(p)}" data-preview="${p.slug}" data-probe="VIEW"><span class="mono">${pad(PROJECTS.indexOf(p)+1)}</span><strong>${E(p.name)}</strong><span>↗</span></a>`).join('')}</div></article>`}).join('')}</div>`}
const archiveMotion=new Set(),desktopArchive=matchMedia('(min-width:901px)');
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
desktopArchive.addEventListener('change',({matches})=>{
 const row=$('.archive-ledger .index-row');
 if(matches&&row)showArchiveProof(row,false)
});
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
function cleanup(){frameNodes=null;stopAmbientCulling();root.removeAttribute('data-ab-hero-active');abMotion=null;settlingScenes=false;lastMotionMode=null;main._activeChapter=null;clearHeroMist();ideasInkTargets=[];window.FieldCaseFilm?.clean();window.FieldSourceShowcase?.clean();window.FieldTypeMotion?.clean();window.FieldWeightedScroll?.cancel();window.FieldWeightedScroll?.mount(null);window.FieldHeroParticles?.clean();window.FieldAnimorio?.clean();lastHandoff=lastScrollFrame=lastHudY=-1;scrollLeaves=[];heroScrollCleanup();contactRequest?.abort();stopMicroAnimations();window.FieldWorlds?.unmount();FieldFrame.cancel(raf);raf=0;velocity=0;lastTime=0;deckGesture=null;motionY=null;motionRoute='';motionTargets=[];preview.hidden=true;hoverSlug='';ctx=null;canvas=null;frameEl=null;heroEl=null;sceneEls=[];rect=null;heroRect=null;paths=[];lastDraw=0}
// Keep footer clearance tied to the rendered dock and rebind the footer on SPA routes.
const footerIntersection=new IntersectionObserver(([entry])=>{
 if(entry?.target.isConnected)root.toggleAttribute('data-footer-visible',entry.isIntersecting);
});
// Only pause offscreen decorative CSS animation, never hide layout, text or links.
const ambientObserver=new IntersectionObserver(entries=>{for(const e of entries)if(e.target.isConnected)e.target.toggleAttribute('data-fn-ambient-off',!e.isIntersecting)},{rootMargin:'300px 0px 300px 0px'});
function stopAmbientCulling(){ambientObserver.disconnect()}
function watchAmbient(){for(const el of main.querySelectorAll('.hero-pin,.ab-theatre,.ab-cover,.ab-manual,.world-opening,.end-cover,.story-pin,.exhibit-pin'))ambientObserver.observe(el)}
function watchFooter(){
 footerIntersection.disconnect();
 root.removeAttribute('data-footer-visible');
 const footer=$('.end-cover',main);
 if(footer)footerIntersection.observe(footer);
}
const layoutDock=$('.dock'), layoutNav=$('.dock nav');
let dockFrame=0;
function sizeDock(){
 const head=layoutDock.offsetHeight+'px',nav=layoutNav.offsetHeight+'px';
 if(root.style.getPropertyValue('--fn-header-height')!==head)root.style.setProperty('--fn-header-height',head);
 if(root.style.getPropertyValue('--fn-nav-height')!==nav)root.style.setProperty('--fn-nav-height',nav);
}
const dockSizeObserver=new ResizeObserver(()=>{if(!dockFrame)dockFrame=requestAnimationFrame(()=>{dockFrame=0;sizeDock()})});
dockSizeObserver.observe(layoutDock);dockSizeObserver.observe(layoutNav);sizeDock();addEventListener('resize',()=>{if(route)navActive(route==='home'?$('.dock nav')?.dataset.active:undefined)},{passive:true});
/* Native scroll chapter handoffs. No clones, scroll locking, timers or new RAF.
   The outgoing leaf gains a sticky tail; its negative bottom margin makes the
   incoming leaf overlap it without adding any document length. */
let scrollLeaves=[],heroMist=null,mistLast='',mistLayers=null;
function clearHeroMist(){
 for(const animation of heroMist?._timelineAnimations||[])animation.cancel();
 heroMist?.remove();
 heroMist=null;mistLayers=null;mistLast='';
}
function mountHeroMist(){
 clearHeroMist();
 if(!main.querySelector('.fn-ideas-hero'))return;
 const layer=document.createElement('div');layer.className='fn-hero-mist';layer.setAttribute('aria-hidden','true');
 // Actual image elements are mounted immediately, not conditional CSS backgrounds.
 // Their decoding status is diagnostic only; a missed idle callback cannot hide the artwork.
 const art={core:'cirrus',horizon:'horizon',bank:'bank',birds:'birds',ribbon:'ribbon',linger:'mist'};
 mistLayers={};
 for(const [name,file] of Object.entries(art)){
  const plane=document.createElement('i');plane.className=name==='core'?'mist-core':'mist-bank '+name;
  const image=document.createElement('img');image.alt='';image.width=2172;image.height=724;image.decoding='async';image.loading='eager';image.draggable=false;
  image.fetchPriority=name==='core'||name==='bank'?'auto':'low';
  image.addEventListener('load',()=>plane.setAttribute('data-art-ready',''),{once:true});
  image.src='/src/sky/'+file+'.webp';plane.append(image);layer.append(plane);mistLayers[name]=plane;
  if(image.complete&&image.naturalWidth)plane.setAttribute('data-art-ready','');
 }
 document.body.append(layer);heroMist=layer;
}
// The first chapter boundary is cached by measureScrollLeaves. No independent
// scroll listener, wheel interception, layout read, timeout or animation loop.
// Signed travel relative to the first visible pixel of the next chapter.
// A cinematic sky passage: distant sky and terrain, independent cloud
// banks, a crossing flock, then a low mist reveal. Deterministic both ways.
function heroCloudPose(entry){
 // An actual establishing shot: early depth, then a sustained landscape,
 // then a fast foreground sweep and a slow atmospheric release.
 const cover=motionPhase(entry,-.73,-.12);
 const lift=motionPhase(entry,.24,1.12);
 const dissolve=motionPhase(entry,.42,1.36);
 const terrainIn=motionPhase(entry,-.65,-.10),terrainLift=motionPhase(entry,.30,1.10);
 const bankIn=motionPhase(entry,-.57,-.08),bankLift=motionPhase(entry,.20,.95);
 const ribbonIn=motionPhase(entry,-.42,.10),ribbonLift=motionPhase(entry,.38,1.12);
 const flight=motionPhase(entry,-.53,1.04);
 const core=cover*(1-motionPhase(entry,.38,1.16));
 const horizon=terrainIn*(1-motionPhase(entry,.68,1.16));
 const bank=bankIn*(1-motionPhase(entry,.58,1.04));
 const birds=motionPhase(entry,-.42,-.14)*(1-motionPhase(entry,.70,1.12));
 const ribbon=ribbonIn*(1-motionPhase(entry,.68,1.16));
 const linger=.58*motionPhase(entry,.28,.72)*(1-motionPhase(entry,.90,1.36));
 return {cover,lift,dissolve,terrainIn,terrainLift,bankIn,bankLift,ribbonIn,ribbonLift,flight,core,horizon,bank,birds,ribbon,linger,coreY:(1-cover)*66-lift*105};
}
// Native and fallback share all six independent depth curves.
const mistStart=-.73,mistEnd=1.36;
function mistLayerPoses(p){
 return {
  core:[p.core,0,p.coreY],
  horizon:[p.horizon,-4+7*p.terrainLift,24*(1-p.terrainIn)-45*p.terrainLift],
  bank:[p.bank,-17+10*p.bankIn-19*p.bankLift,38*(1-p.bankIn)-107*p.bankLift],
  birds:[p.birds,-29+94*p.flight,12-28*p.flight,' scale('+(0.80+0.36*p.flight).toFixed(4)+')'],
  ribbon:[p.ribbon,17-9*p.ribbonIn+22*p.ribbonLift,33*(1-p.ribbonIn)-123*p.ribbonLift],
  linger:[p.linger,-7+14*p.dissolve,12-35*p.dissolve],
 };
}
function mistTransform(x,y,extra='',unit='vh'){
 return 'translate3d('+x.toFixed(3)+'vw,'+y.toFixed(3)+unit+',0)'+extra;
}

let mistTracks;
function buildMistTracks(){
 const samples=192;
 const layers=Object.fromEntries(Object.keys(mistLayers).map(name=>[name,[]]));
 for(let i=0;i<=samples;i++){
  const entry=mistStart+(mistEnd-mistStart)*i/samples;
  const poses=mistLayerPoses(heroCloudPose(entry));
  for(const [name,[opacity,x,y,extra,unit]] of Object.entries(poses)){
   layers[name].push({opacity,transform:mistTransform(x,y,extra,unit)});
  }
 }
 return Object.entries(layers).map(([name,frames])=>{
  // Keep a zero-opacity keyframe on either end. Outside its own range a
  // bank is static and transparent, so it does not need an active layer.
  const first=Math.max(0,frames.findIndex(frame=>frame.opacity>0)-1);
  const last=Math.min(samples,frames.findLastIndex(frame=>frame.opacity>0)+1);
  return {name,from:first/samples,to:last/samples,frames:frames.slice(first,last+1)};
 });
}
function prepareMistTimeline(){
 if(!heroMist||heroMist._timelineFailed||typeof ScrollTimeline!=='function'||typeof Animation!=='function'||
    !('rangeStart' in Animation.prototype)||!document.scrollingElement)return;
 const boundary=scrollLeaves[1]?.top,height=innerHeight;
 if(!Number.isFinite(boundary)||!height)return;
 const start=boundary-scrollLeaves[0].height+mistStart*height;
 const length=(mistEnd-mistStart)*height;
 const range=start.toFixed(3)+'/'+length.toFixed(3);
 if(heroMist._timelineRange===range)return;
 const animations=[];
 try{
  mistTracks||=buildMistTracks();
  const timeline=heroMist._scrollTimeline||new ScrollTimeline({source:document.scrollingElement,axis:'block'});
  for(const [i,{name,from,to,frames}] of mistTracks.entries()){
   const rangeStart=(start+length*from).toFixed(3)+'px';
   const rangeEnd=(start+length*to).toFixed(3)+'px';
   const existing=heroMist._timelineAnimations?.[i];
   if(existing){
    existing.rangeStart=rangeStart;
    existing.rangeEnd=rangeEnd;
    animations.push(existing);
   }else{
    animations.push(mistLayers[name].animate(frames,{timeline,rangeStart,rangeEnd,fill:'none'}));
   }
  }
  heroMist._timelineAnimations=animations;
  heroMist._scrollTimeline=timeline;
  heroMist._timelineRange=range;
  heroMist.setAttribute('data-native-mist','');
 }catch{
  for(const animation of new Set([...animations,...(heroMist._timelineAnimations||[])]))animation.cancel();
  heroMist._timelineAnimations=null;
  heroMist._timelineFailed=true;
  heroMist.removeAttribute('data-native-mist');
  mistLast='';
 }
}
function updateHeroMist(y,h,off){
 if(!heroMist)return;
 const boundary=scrollLeaves[1]?.top,heroHeight=scrollLeaves[0]?.height||h;
 const disabled=off||root.classList.contains('hero-lite')||!Number.isFinite(boundary)||h<1;
 const entry=disabled?-1:(y-(boundary-heroHeight))/h;
 globalThis.FieldAudio?.cloudBeat(disabled?NaN:entry);
 if(heroMist._timelineAnimations)return;
 const active=!disabled&&entry>mistStart&&entry<mistEnd;
 if(!active){if(mistLast!=='off'){mistLast='off';heroMist.removeAttribute('data-active')}return}
 const key=entry.toFixed(5);
 if(key===mistLast)return;
 mistLast=key;if(!heroMist.hasAttribute('data-active'))heroMist.setAttribute('data-active','');
 const poses=mistLayerPoses(heroCloudPose(entry));
 for(const [name,[alpha,x,dy,extra,unit]] of Object.entries(poses)){
  const el=mistLayers[name],o=alpha.toFixed(4),t=mistTransform(x,dy,extra,unit);
  if(el._fogOpacity!==o){el._fogOpacity=o;el.style.opacity=o}
  const visible=alpha>.0001;
  if(el._fogVisible!==visible){el._fogVisible=visible;el.toggleAttribute('data-fog-visible',visible)}
  if(visible&&el._fogTransform!==t){el._fogTransform=t;el.style.transform=t}
 }
}
function mountScrollLeaves(){
 scrollLeaves=[];
 if(route!=='home'||!globalThis.FieldScrollSeams)return;
 const children=[...main.children].filter(el=>el.matches('.hero-pin,.exhibit-pin,.sheet,.end-cover'));
 $('.type-band',main)?.remove();
 for(const [index,stage] of children.entries()){
  const pin=stage.matches('.hero-pin,.exhibit-pin'),visual=pin?stage.firstElementChild:stage;
  stage.classList.add('fn-scroll-leaf');stage.dataset.seamIndex=String(index);
  visual.classList.add('fn-scroll-face');
  let curtain=null;
  if(index>0){curtain=document.createElement('div');curtain.className='fn-chapter-curtain';curtain.setAttribute('aria-hidden','true');visual.append(curtain);}
  scrollLeaves.push({leaf:stage,visual,curtain,pin,index,top:0,height:0,hold:0});
 }
 mountHeroMist();
}
function measureScrollLeaves(){const y=scrollY;for(const o of scrollLeaves){o.top=o.leaf.getBoundingClientRect().top+y;o.height=o.visual.offsetHeight;o.hold=0;o.lastReveal=-1}prepareMistTimeline()}
function updateChapterCurtains(y,h,off){for(const o of scrollLeaves){if(!o.curtain)continue;if(!off&&(o.lastReveal===0&&y+h<o.top||o.lastReveal===1&&y>o.top+h))continue;const p=off?1:motionPhase((y+h-o.top)/Math.max(1,h),.12,.98);const q=Math.round(p*500)/500;if(q!==o.lastReveal){o.lastReveal=q;o.curtain.style.setProperty('--fn-chapter-reveal',String(q));}}}
function leafNaturalTop(el){
 const o=scrollLeaves.find(o=>o.visual===el);
 return o?o.top:el.getBoundingClientRect().top+scrollY;
}

function render(r,anchor='',focus=true){cleanup();route=r;root.dataset.route=r.startsWith('project/')?'case':r.startsWith('world/')?'world':r;filter={group:'all',view:'index',query:''};let p=r.startsWith('project/')?project(r.slice(8)):null;main.innerHTML=r==='home'?home():r==='projects'?work():r.startsWith('world/')?renderProjectWorld(r.slice(6)):r==='about'?about():r==='contact'?contact(true)+footer():p?casePage(p):notFound();if(r==='home')mountScrollLeaves();watchFooter();watchAmbient();document.title=`${p?p.name:r==='projects'?'Project worlds':r.startsWith('world/')?(WORLDS[r.slice(6)]?.label||'World'):r==='about'?'About':r==='contact'?'Contact':r==='home'?'Yash Ganesh':'File missing'} — Field Notes`;$('#routeStatus').textContent=document.title;normalizeRouteLinks(document);navActive();if(r==='projects'){drawArchive();if($('#deck-name'))updateDeck(0);window.FieldWorlds?.mountAtlas()}heroEl=$('.hero');if(heroEl?.matches('.fn-ideas-hero'))document.fonts?.ready.then(()=>{if(heroEl?.matches('.fn-ideas-hero')){dirty=true;wake()}});if(!heroEl?.matches('.fn-ideas-hero'))window.FieldHeroParticles?.mount(heroEl);canvas=$('.network');frameEl=$('.portrait-frame');ctx=canvas?.getContext('2d')||null;sceneEls=$$('[data-scene]');if(r==='home'){try{mountHeroScroll()}catch(err){console.error('Hero initialization:',err);heroScrollCleanup();$('.hero-pin')?.classList.add('hero-fallback')}}window.FieldAnimorio?.mount(main,r);window.FieldWeightedScroll?.mount(main);window.FieldSourceShowcase?.mount(main);window.FieldCaseFilm?.mount(main);window.FieldTypeMotion?.mount(main);prepareTypography();mountAboutMotion();if(!motionOff()&&r!=='home')$('h1',main)?.classList.add('route-heading');window.scrollTo(0,0);if(anchor){const el=document.getElementById(anchor);if(el){const leaf=el.closest('.fn-scroll-leaf');if(leaf)scrollTo({top:leaf.getBoundingClientRect().top+scrollY,behavior:'instant'});else el.scrollIntoView({block:'start'});if(anchor==='main')el.focus({preventScroll:true})}}else if(focus)$('h1',main)?.focus({preventScroll:true});dirty=true;lastY=scrollY;wake();if(r.startsWith('world/')){try{window.FieldWorlds?.mount(r.slice(6),PROJECTS)}catch(e){console.error('World scene initialization',e)}}}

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
 if(!path&&['process','selected','toolbox'].includes(fragment))return ['home',fragment];
 const r=path==='work'?'projects':path.startsWith('work/')?'project/'+path.slice(5):path||'home';
 return [r,fragment];
}
const nativeProgress=CSS.supports('animation-timeline: scroll(root block)');
root.toggleAttribute('data-native-progress',nativeProgress);
const launchQuery=new URLSearchParams(location.search);
const slowmo=launchQuery.get('slowmo')==='1';
root.style.setProperty('--fn-debug-factor',slowmo?'4':'1');
function canonical(r,a='',initial=false){
 const q=new URLSearchParams();
 for(const k of ['slowmo','perf','debug'])if(launchQuery.has(k))q.set(k,launchQuery.get(k));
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
 delete root.dataset.swap;delete root.dataset.swapDirection;delete root.dataset.routeStudy;
}
function navigate(r,a='',source=null,animate=true,mode='push',restore=0,point=null,back=false,event){
 cancelSwap();clearTimeout(scrollTimer);
 const token=navToken,previous=route,url=canonical(r,a),same=r===previous;
 const audio=globalThis.FieldAudio;
 const movingRoute=!same&&animate&&!motionOff()&&!document.hidden&&window.FieldScrollSeams?.transition;
 const worldChange=r.startsWith('world/')||previous?.startsWith('world/');
 const canSound=event?.isTrusted&&(!same||a||scrollY>0);
 if(mode!=='replace')audio?.beginRoute();
 const playRouteCue=id=>{if(canSound&&token===navToken)audio?.play(id,event,{group:'route'})};
 let committed=false;
 const commit=()=>{
  if(token!==navToken||committed)return;committed=true;
  if(mode==='push'){savePosition();history.pushState({fieldY:0,fieldIndex:++historyIndex},'',url)}
  else if(mode==='replace')history.replaceState(history.state,'',url);
  if(mode==='pop')historyIndex=Number(history.state?.fieldIndex)||0;
  handledUrl=location.href;
  if(!same){render(r,a);const heading=$('h1',main);if(heading){heading.tabIndex=-1;if(!a)heading.focus({preventScroll:true})}}
  else if(a){const el=document.getElementById(a);if(el){const leaf=el.closest('.fn-scroll-leaf');if(leaf)scrollTo({top:leaf.getBoundingClientRect().top+scrollY,behavior:'instant'});else el.scrollIntoView({behavior:'instant'})}}
  else scrollTo(0,0);
  if(mode==='pop'&&!a)scrollTo({top:restore,behavior:'instant'});
 };
 if(!movingRoute){commit();playRouteCue('navigate');return}
 const effect=window.FieldRouteStudies?.choose(previous,r,back)||'ribbon';
 root.dataset.swap='study';root.dataset.swapDirection=back?'back':'forward';root.dataset.routeStudy=effect;
 try{
  const opts={effect,reverse:back,paper:root.dataset.theme==='paper',slow:slowmo};
  const job=window.FieldRouteStudies?.transition(commit,opts)||window.FieldScrollSeams.transition(commit,opts);
  if(job){
   transition=job;
   if(canSound){
    const cue=worldChange?'worldRoute':'route';
    if(job.ready)job.ready.then(()=>playRouteCue(cue),()=>{});
    else playRouteCue(cue);
   }
   Promise.resolve(job.finished).catch(err=>console.warn('Route transition fallback:',err)).finally(()=>{if(token===navToken){try{if(!committed)commit()}finally{cancelSwap()}}});
   return;
  }
 }catch{}
 commit();playRouteCue('navigate');cancelSwap();
}
// Warm the actual next page's lead image on deliberate navigation intent.
const routeWarmCache=new Map();let routeWarmTimer=0;
function warmRoute(r){if(!r.startsWith('project/')||navigator.connection?.saveData||/^(slow-2g|2g)$/.test(navigator.connection?.effectiveType||''))return;const p=project(r.slice(8)),src=p?.images?.[0]?.src;if(!src||routeWarmCache.has(r))return;const image=new Image();image.decoding='async';image.fetchPriority='low';image.src=asset(src);routeWarmCache.set(r,image);if(routeWarmCache.size>4)routeWarmCache.delete(routeWarmCache.keys().next().value);image.decode?.().catch(()=>{});if(route.startsWith('project/'))window.FieldRouteStudies?.prepare?.('reconstruct')}
function warmLink(e){const el=e.target.closest?.('a[href]');if(!el)return;const [r]=parseHash(routeHref(el.getAttribute('href')));if(el.origin===location.origin)globalThis.FieldAudio?.warm(r.startsWith('world/')||route?.startsWith('world/')?'worldRoute':'route');if(!r.startsWith('project/'))return;clearTimeout(routeWarmTimer);routeWarmTimer=setTimeout(()=>{if(el.isConnected)warmRoute(r)},90)}
document.addEventListener('pointerover',warmLink,{passive:true});document.addEventListener('focusin',warmLink);document.addEventListener('pointerout',e=>{const el=e.target.closest?.('a[href]');if(el&&!el.contains(e.relatedTarget))clearTimeout(routeWarmTimer)},{passive:true});
function openRoute(h,source,point,event){const [r,a]=parseHash(routeHref(h));navigate(r,a,source,true,'push',0,point,false,event)}
function historyRoute(){
 if(location.href===handledUrl)return;
 const [r,a]=parseHash(),nextIndex=Number(history.state?.fieldIndex)||0;
 navigate(r,a,null,true,'pop',routeScroll.get(location.href)??history.state?.fieldY??0,null,nextIndex<historyIndex);
}
addEventListener('popstate',historyRoute);addEventListener('hashchange',historyRoute);document.addEventListener('visibilitychange',()=>{if(document.hidden)transition?.complete?.()});
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest?.('a[href]');if(!a||a.hasAttribute('download')||a.target&&a.target!=='_self'||a.hasAttribute('data-anchor')||a.hasAttribute('data-top'))return;
 const u=new URL(routeHref(a.getAttribute('href')),location.href);if(u.origin!==location.origin||!/^\/(?:projects\/?|work\/?|about\/?|contact\/?|(?:project|world|work)\/[a-z0-9-]+\/?|)$/.test(u.pathname))return;
 if(a.getAttribute('href').startsWith('#')&&!/^#(?:home|projects|about|contact|project\/|world\/|process|selected|toolbox)/.test(a.getAttribute('href')))return;
 e.preventDefault();if($('#palette').open){rememberPalette(a.getAttribute('href'));$('#palette').close()}openRoute(u.href,a,e.detail?{x:e.clientX,y:e.clientY}:null,e);
});
let galleryItems=[],galleryIndex=0,galleryTrigger=null,swipeStart=null;
function showGallery(){const d=$('#lightbox'),item=galleryItems[galleryIndex];if(!item)return;$('img',d).src=asset(item.src);$('img',d).alt=item.caption||'Project capture';$('p',d).textContent=(item.caption||'Project capture')+' · '+(galleryIndex+1)+' / '+galleryItems.length;$$('[data-lightbox-step]',d).forEach(b=>b.disabled=galleryItems.length<2)}
function openGallery(t,event){galleryTrigger=t;const photos=$$('.dossier-gallery [data-image]',main);galleryItems=[...new Map((photos.length?photos:$$('[data-image]',main)).map(b=>[b.dataset.image,{src:b.dataset.image,caption:b.dataset.caption}])).values()];galleryIndex=Math.max(0,galleryItems.findIndex(x=>x.src===t.dataset.image));showGallery();$('#lightbox').showModal();$('#lightbox [data-close]').focus();globalThis.FieldAudio?.play('open',event);globalThis.FieldAudio?.warm('close','detent')}
function stepGallery(d,event){if(galleryItems.length){const previous=galleryIndex;galleryIndex=(galleryIndex+d+galleryItems.length)%galleryItems.length;showGallery();if(galleryIndex!==previous)globalThis.FieldAudio?.play('detent',event)}}
$('#lightbox').addEventListener('click',e=>{const b=e.target.closest('[data-lightbox-step]');if(b)stepGallery(Number(b.dataset.lightboxStep),e)});
$('#lightbox').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stepGallery(e.key==='ArrowLeft'?-1:1,e)}});
$('#lightbox img').addEventListener('touchstart',e=>{swipeStart=e.changedTouches[0].clientX},{passive:true});
$('#lightbox img').addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-swipeStart;if(swipeStart!==null&&Math.abs(delta)>45)stepGallery(delta<0?1:-1,e);swipeStart=null},{passive:true});
$('#lightbox').addEventListener('close',()=>{if(galleryTrigger?.isConnected)galleryTrigger.focus({preventScroll:true});galleryTrigger=null});
let paletteTrigger=null;
$('#palette').addEventListener('cancel',e=>globalThis.FieldAudio?.play('close',e));
$('#palette').addEventListener('close',()=>{if(paletteTrigger?.isConnected)paletteTrigger.focus({preventScroll:true});paletteTrigger=null});
function previewNote(item){
 const preview=$('#finder-preview');
 if(!item||!matchMedia('(min-width:701px) and (min-height:601px)').matches){preview.replaceChildren();return}
 const record=PROJECTS.find(p=>link(p)===item.href);
 const key=Object.keys(WORLDS).find(k=>worldHref(k)===item.href);
 const art=record?.images?.[0]?.src||(key?'/src/prints/'+key+'.webp':'assets/img/cwit.webp');
 const summary=record?.tagline||record?.desc||(key?PROJECTS.filter(p=>p.archive?.group===key).map(p=>p.name).join(' · '):'Yash Ganesh · Field Notes');
 preview.innerHTML=img(art)+`<strong>${E(item.name)}</strong><p>${E(summary)}</p>`;
}
function paletteSelection(){const items=$$('#palette-results a');items.forEach((a,i)=>{a.setAttribute('aria-selected',String(i===selectedPalette));a.classList.toggle('chosen',i===selectedPalette)});if(items.length)$('#palette-input').setAttribute('aria-activedescendant','palette-option-'+selectedPalette);else $('#palette-input').removeAttribute('aria-activedescendant');
 const href=items[selectedPalette]?.getAttribute('href');
 previewNote(paletteItems().find(item=>item.href===href));
}
$('#palette-results').addEventListener('pointermove',e=>{
 const option=e.target.closest('[role=option]');
 if(!option||e.pointerType!=='mouse')return;
 const index=Number(option.id.split('-').pop());
 if(index!==selectedPalette){selectedPalette=index;paletteSelection()}
});
function paletteItems(){return [...Object.keys(WORLDS).map(k=>({name:WORLDS[k].label,category:'Project world',href:worldHref(k)})),{name:'Home',category:'Page',href:'#home'},{name:'Work',category:'Page',href:'#projects'},{name:'About',category:'Page',href:'#about'},{name:'Contact',category:'Section',href:'#contact'},{name:'Toolbox',category:'Section',href:'#toolbox'},...PROJECTS.map(p=>({name:p.name,category:p.category,href:link(p),keywords:[p.tagline,...(p.caseStudy?.hero?.stack||[])].join(' ')}))]}
const recentPalette=(()=>{try{const stored=JSON.parse(sessionStorage.getItem('fn-palette-recent')||'[]');return Array.isArray(stored)?stored.filter(x=>typeof x==='string').slice(0,5):[]}catch{return []}})();
function rememberPalette(href){
 const value=routeHref(href),index=recentPalette.indexOf(value);
 if(index>=0)recentPalette.splice(index,1);recentPalette.unshift(value);recentPalette.length=Math.min(5,recentPalette.length);
 try{sessionStorage.setItem('fn-palette-recent',JSON.stringify(recentPalette))}catch{}
}
function paletteRank(item,q){
 if(!q){const position=recentPalette.indexOf(routeHref(item.href));return position===-1?0:100-position}
 const n=item.name.toLowerCase(),c=item.category.toLowerCase();
 if(n===q)return 100;if(n.startsWith(q))return 88;if(n.includes(q))return 72;if(c.includes(q))return 48;if(item.keywords?.toLowerCase().includes(q))return 40;
 if(q.length<2)return -1;let j=0,first=-1,last=-1;
 for(let i=0;i<n.length&&j<q.length;i++)if(n[i]===q[j]){if(first<0)first=i;last=i;j++}
 return j===q.length?30-(last-first-j)*.65-first*.2:-1;
}
function paletteDraw(){
 const q=$('#palette-input').value.toLowerCase().trim(),items=paletteItems().map(p=>({p,rank:paletteRank(p,q)})).filter(x=>x.rank>=0).sort((a,b)=>b.rank-a.rank).map(x=>x.p);
 selectedPalette=0;
 $('#palette-results').scrollTop=0;
 $('#palette-results').innerHTML=items.length?items.map((p,i)=>`<a id="palette-option-${i}" role="option" aria-selected="${i===0}" href="${E(p.href)}" class="${i===0?'chosen':''}"><span>${E(p.name)}</span><small>${!q&&recentPalette.includes(routeHref(p.href))?'Recent · ':''}${E(p.category)}</small></a>`).join(''):'<p style="padding:20px">No matching notes.</p>';
 paletteSelection();
}
function openPalette(event){if($('#palette').open)return;paletteTrigger=document.activeElement;$('#palette').showModal();$('#palette-input').value='';paletteDraw();$('#palette-input').focus();globalThis.FieldAudio?.play('open',event);globalThis.FieldAudio?.warm('close')}
function skipBoot(){if(heroEl?.classList.contains('boot')){heroEl.classList.remove('boot');bootDone=true}}
document.addEventListener('keydown',e=>{skipBoot();if(e.key==='Escape'&&$('#lightbox').open){e.preventDefault();$('#lightbox').close();globalThis.FieldAudio?.play('close',e);return}if((e.key==='/'&&!e.target.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])')||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!$('#lightbox').open){e.preventDefault();openPalette(e);return}if($('#palette').open&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){let a=$$('#palette-results a');if(!a.length)return;e.preventDefault();if(e.key==='Enter'){let href=a[selectedPalette]?.getAttribute('href');$('#palette').close();if(href){rememberPalette(href);openRoute(href,null,null,e)}return}selectedPalette=(selectedPalette+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;paletteSelection();a[selectedPalette].scrollIntoView({block:'nearest'})}});
document.addEventListener('click',e=>{skipBoot();const t=e.target.closest('button,a');const audio=globalThis.FieldAudio;if(!t){if(heroEl&&e.target.closest('.hero')){flashAt=performance.now();wake()}return}if(t.id==='theme'){let paper=root.dataset.theme!=='paper';root.dataset.theme=paper?'paper':'blueprint';$('#theme-label').textContent=paper?'Paper':'Blueprint';t.setAttribute('aria-pressed',String(paper));audio?.toggle(paper,e);dirty=true;wake();return}if(t.id==='motion'){paused=!paused;try{sessionStorage.setItem('fn-motion-paused',paused?'1':'0')}catch{}syncMotion();audio?.toggle(paused,e);return}if(t.id==='search-open'){openPalette(e);return}if(t.hasAttribute('data-close')){const dialog=t.closest('dialog');if(dialog?.open){dialog.close();audio?.play('close',e)}return}if(t.dataset.folderToggle){let f=t.closest('.field-folder'),open=t.getAttribute('aria-expanded')!=='true';t.setAttribute('aria-expanded',String(open));f.classList.toggle('is-open',open);$('.folder-links',f).hidden=!open;audio?.play(open?'open':'close',e);dirty=true;wake();return}if(t.dataset.group){const changed=filter.group!==t.dataset.group;filter.group=t.dataset.group;drawArchive();if(changed)audio?.play('detent',e);return}if(t.dataset.view){const changed=filter.view!==t.dataset.view;filter.view=t.dataset.view;drawArchive();if(changed)audio?.play('detent',e);return}if(t.hasAttribute('data-reset')){if(filter.group!=='all'||filter.query)audio?.play('activate',e);filter.group='all';filter.query='';$('#archive-search').value='';drawArchive();return}if(t.dataset.part){const c=t.closest('.compartment');if(t.getAttribute('aria-pressed')!=='true')audio?.play('detent',e);$$('.part',c).forEach(b=>b.setAttribute('aria-pressed',String(b===t)));$('.part-spec',c).textContent=`${t.dataset.part} / ${$('h3',c).textContent}`;return}if(t.hasAttribute('data-copy')){const version=audio?.actionVersion();audio?.warm('success','error');const cue=id=>{if(e.isTrusted)audio?.afterAction(id,version,t)};const done=()=>{cue('success');t.textContent='COPIED ✓';setTimeout(()=>{if(t.isConnected)t.textContent='Copy email'},1700)};if(navigator.clipboard?.writeText)navigator.clipboard.writeText(mail).then(done,()=>fallbackCopy(t,done,()=>cue('error')));else fallbackCopy(t,done,()=>cue('error'));return}if(t.dataset.image){openGallery(t,e);return}if(!e.defaultPrevented&&t.matches('a[href^="#"]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){let h=t.getAttribute('href');e.preventDefault();if(t.dataset.anchor){if(t.closest('.atlas-index')&&!t.matches('.atlas-all'))return;const dest=document.getElementById(t.dataset.anchor);if(dest){audio?.resetCloud();audio?.play('navigate',e)}if(t.matches('.immersive-cue')&&dest){dest.focus({preventScroll:true});const pin=dest.closest('.exhibit-pin');if(pin)scrollTo({top:pin.getBoundingClientRect().top+scrollY,behavior:motionOff()?'instant':'smooth'});else dest.scrollIntoView({block:'start',behavior:motionOff()?'instant':'smooth'}); }else{dest?.scrollIntoView();if(dest?.hasAttribute('tabindex'))dest.focus({preventScroll:true})}return}if(t.hasAttribute('data-top')&&route==='home'){audio?.resetCloud();if(scrollY)audio?.play('navigate',e);scrollTo(0,0);return}if($('#palette').open)$('#palette').close();openRoute(h,t,null,e);return}if(!e.defaultPrevented&&t.matches('a[href]')&&(t.target==='_blank'||t.protocol==='mailto:'))audio?.play('activate',e)});
function fallbackCopy(t,done,failed){const a=document.createElement('textarea');a.value=mail;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();if(ok)done();else{t.textContent='Select email above';failed()}}
document.addEventListener('input',e=>{if(e.target.id==='archive-search'){filter.query=e.target.value;drawArchive()}if(e.target.id==='palette-input')paletteDraw()});
let lastPointerInput=-Infinity,settlingScenes=false,lastMotionMode=null,frameNodes=null;
function wake(){if(!raf&&!document.hidden)raf=FieldFrame.update(tick)}
addEventListener('scroll',wake,{passive:true});addEventListener('pointermove',e=>{pointer.x=e.clientX;pointer.y=e.clientY;pointer.active=e.pointerType==='mouse';lastPointerInput=performance.now();wake()},{passive:true});document.addEventListener('pointerleave',()=>{pointer.active=false;lastPointerInput=performance.now();wake()},{passive:true});document.addEventListener('pointerover',e=>{const a=e.target.closest('[data-preview]');if(a&&!touch.matches&&!motionOff()){const p=project(a.dataset.preview);if(p?.images?.length){hoverSlug=p.slug;preview.hidden=false;$('img',preview).src=asset(p.images[0].src);$('span',preview).textContent=p.name;wake()}}if(!root.classList.contains('fn-cursor-active')){const probe=e.target.closest('[data-probe],button,a'),label=$('#probe span'),value=probe?.dataset.probe||(probe?'OPEN':'PROBE');if(label&&label.textContent!==value)label.textContent=value}});document.addEventListener('pointerout',e=>{let a=e.target.closest('[data-preview]');if(a&&!a.contains(e.relatedTarget)){preview.hidden=true;hoverSlug=''}});document.addEventListener('visibilitychange',()=>{if(document.hidden){FieldFrame.cancel(raf);raf=0;lastTime=0;velocity=0}else{lastY=scrollY;dirty=true;wake()}});reduce.addEventListener('change',syncMotion);
const obs=new ResizeObserver(()=>{dirty=true;wake()});obs.observe(main);document.fonts.ready.then(()=>{dirty=true;navActive(route==='home'?$('.dock nav')?.dataset.active:undefined);wake()});
let ideasInkTargets=[],heroDepthTargets=[],inkSettling=false,depthSettling=false;
const perfEnabled=launchQuery.has('perf');
function measureIdeasInk(){
 ideasInkTargets=[];heroDepthTargets=[];inkSettling=false;depthSettling=false;
 if(!heroEl?.matches('.fn-ideas-hero')||!heroRect)return;
 heroDepthTargets=$$('.ideas-float,.ideas-word,.ideas-into,.ideas-portrait,.ideas-disc',heroEl);
 for(const [i,el] of [...heroEl.querySelectorAll('.ideas-glyph')].entries()){
  const r=el.getBoundingClientRect();
  ideasInkTargets.push({el,i,x:r.left+r.width/2-heroRect.left,y:r.top+r.height/2-heroRect.top,v:0,dir:1,last:-1,lastDir:0});
 }
}
function updateIdeasInk(t,dt,y,off){
 if(!ideasInkTargets.length)return false;
 let unsettled=false;
 const leaf=scrollLeaves[0],scene=sceneEls[0];
 const heroTop=leaf&&scene?Math.max(leaf.top-y,Math.min(0,leaf.top+scene._height-leaf.height-y)):0;
 const enabled=!off&&!touch.matches&&pointer.active&&heroRect;
 const radius=Math.max(76,Math.min(170,innerWidth*.105));
 const k=1-Math.exp(-dt/68);
 for(const g of ideasInkTargets){
  const dx=enabled?pointer.x-(heroRect.left+g.x):0,dy=enabled?pointer.y-(heroTop+g.y):0;
  const distance=enabled?Math.hypot(dx,dy):Infinity;
  const proximity=clamp(1-distance/radius);
  const target=off?0:proximity*proximity*(3-2*proximity);
  if(target>.02)g.dir=dx>=0?-1:1;
  g.v=off?0:g.v+(target-g.v)*k;
  if(Math.abs(g.v-target)<.004)g.v=target;else unsettled=true;
  if(Math.abs(g.v-g.last)>.006||g.v===0&&g.last!==0){
   g.last=g.v;g.el.style.setProperty('--ink',g.v.toFixed(3));
  }
  if(g.dir!==g.lastDir){g.lastDir=g.dir;g.el.style.setProperty('--ink-dir',String(g.dir))}
 }
 return unsettled;
}
function fitIdeasHeadline(){const stage=heroEl?.matches('.fn-ideas-hero')?heroEl:null;if(!stage)return;const w=stage.clientWidth;if(!w)return;const mobile=w<=900;for(const word of stage.querySelectorAll('.ideas-word')){const n=word.offsetWidth;if(!n)continue;const right=word.classList.contains('right');const target=w*(mobile?(right?.35:.30):(right?.30:.285));word.style.setProperty('--word-scale',String(Math.min(1.2,target/n)));}}
function readLayout(){fitIdeasHeadline();window.FieldWeightedScroll?.measure();navHeight=$(".dock").offsetHeight;navActive(route==='home'?$('.dock nav')?.dataset.active:undefined);window.FieldAnimorio?.measure();measureScrollLeaves();sheetRects=$$("[data-sheet]").map(s=>[s.dataset.sheet,leafNaturalTop(s)]);chapterRects=$$('.case-chapter').map(s=>[s.id,s.getBoundingClientRect().top+scrollY]);scrollMax=Math.max(1,document.documentElement.scrollHeight-innerHeight);heroMeasureY=scrollY;heroRect=heroEl?.getBoundingClientRect()||null;measureIdeasInk();window.FieldHeroParticles?.measure(heroRect);rect=frameEl?.getBoundingClientRect()||null;for(const e of sceneEls){const r=e.getBoundingClientRect();e._top=leafNaturalTop(e);e._height=r.height;const child=e.firstElementChild;const cs=child?getComputedStyle(child):null;e._pinTop=cs&&cs.position==='sticky'?parseFloat(cs.top)||0:null;e._pinTravel=e._pinTop===null?0:Math.max(0,r.height-child.offsetHeight-(scrollLeaves.find(o=>o.leaf===e)?.hold||0));if(e.classList.contains('work-pin')){let win=$('.feature-window',e),track=$('.feature-layout',e);e.style.setProperty('--fn-gallery-width',win.clientWidth+'px');e._travel=e.classList.contains('exhibit-pin')?win.clientWidth*Math.max(0,feat.length-1):Math.max(0,track.scrollWidth-win.clientWidth);if(e.classList.contains('exhibit-pin')){e._p=undefined;for(const slide of e._exhibitSlides||[]){slide._exhibitPose=null;slide._near=null}}}}if(canvas&&ctx&&heroRect){let dpr=Math.min(1.5,devicePixelRatio||1);const w=Math.round(heroRect.width*dpr),h=Math.round(heroRect.height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;ctx.setTransform(dpr,0,0,dpr,0,0);const W=heroRect.width,H=heroRect.height;paths=[[[.57,.16],[.64,.16],[.68,.22],[.91,.22],[.96,.17]],[[.56,.79],[.67,.79],[.72,.70],[.93,.70],[.97,.76]],[[.64,.12],[.75,.12],[.78,.08],[.93,.08]],[[.61,.57],[.64,.57],[.67,.63],[.96,.63]],[[.57,.92],[.82,.92],[.86,.86],[.99,.86]]].map(q=>q.map(([x,y])=>[x*W,y*H]));lastDraw=0}}measureTypography();measureAboutMotion();window.FieldCaseFilm?.measure();window.FieldSourceShowcase?.measure();window.FieldTypeMotion?.measure();measureHeroTrace();dirty=false}
function drawNetwork(t,progress){if(!ctx||!heroRect||t-lastDraw<33)return;lastDraw=t;let w=heroRect.width,h=heroRect.height;ctx.clearRect(0,0,w,h);let paper=root.dataset.theme==='paper';ctx.lineWidth=1;ctx.strokeStyle=paper?'#142b2c55':'#eeb44c68';ctx.fillStyle=paper?'#2859b8':'#eeb44c';ctx.font='9px monospace';for(let j=0;j<paths.length;j++){let p=paths[j];ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.globalAlpha=.22+.78*clamp(progress*2.8-j*.16);ctx.stroke();ctx.globalAlpha=1;let end=p[p.length-1];ctx.beginPath();ctx.arc(...end,3,0,Math.PI*2);ctx.fill();if(w>780){ctx.textAlign='right';/* Hero process has its own labels; avoid collision with canvas text. */}let pos=((t/1700+j*.23)%1)*(p.length-1),i=Math.floor(pos),f=pos-i;let a=p[i],b=p[i+1]||a;ctx.beginPath();ctx.arc(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,2.8,0,Math.PI*2);ctx.fill()} }
const motionPhase=(p,a,b)=>{const x=clamp((p-a)/(b-a));return x*x*(3-2*x)};
let lastPerfLabel=0,lastHandoff=-1,lastLensPaint=0,lastScrollFrame=-1,lastHudY=-1,heroMeasureY=0,lastAmbientPaint=0;const timingSamples=[];
function tick(t){const tickStart=perfEnabled?performance.now():0;raf=0;if(document.hidden)return;let dt=clamp(t-(lastTime||t-16.67),1,80);lastTime=t;const wheelMoving=window.FieldWeightedScroll?.step(dt,scrollMax)||false;const sy=scrollY, h=innerHeight, off=motionOff();if(dirty){readLayout();lastScrollFrame=-1;lastHandoff=-1;}const dtSafe=Math.max(1,dt||16.67);if(motionY===null||motionRoute!==route||off||Math.abs(sy-motionY)>h*2.5){motionY=sy;motionRoute=route}motionY=off?sy:motionY+(sy-motionY)*(1-Math.exp(-dtSafe/28));if(Math.abs(sy-motionY)<.12)motionY=sy;const vy=motionY;const scrollChanged=sy!==lastY||Math.abs(vy-lastScrollFrame)>.12||vy===sy&&vy!==lastScrollFrame||lastMotionMode!==off;if(scrollChanged){lastMotionMode=off;lastScrollFrame=vy;window.FieldAnimorio?.update(vy,h,off,false,sy);updateTypography(vy,h,off);window.FieldCaseFilm?.update(vy,h,off);window.FieldSourceShowcase?.update(vy,h,off);window.FieldTypeMotion?.update(vy,h,off)}let ydelta=(sy-lastY)*16.67/dtSafe;velocity+=(ydelta-velocity)*(1-Math.exp(-dtSafe/115));lastY=sy;const elasticMoving=window.FieldWeightedScroll?.stretch(dtSafe,velocity,off)||false;const moving=!off&&(wheelMoving||Math.abs(velocity)>.65||Math.abs(sy-motionY)>1.2);let isHero=heroEl&&sy<(sceneEls[0]?._height||h),heroOff=off||root.classList.contains('hero-lite');if(root.hasAttribute('data-hero-visible')!==!!isHero)root.toggleAttribute('data-hero-visible',!!isHero);if(scrollChanged){updateHomeNav(sy,h,off);if(route==='home'){updateChapterCurtains(vy,h,off);updateHeroMist(sy,h,off);}}if(route==='home'&&isHero&&(!moving||heroOff)&&(inkSettling||t-lastPointerInput<180||heroOff)&&t-lastAmbientPaint>=8){inkSettling=updateIdeasInk(t,Math.min(80,t-lastAmbientPaint),sy,heroOff);lastAmbientPaint=t;}const aboutMoving=updateAboutMotion(sy,h,dtSafe,off);let navH=navHeight; // cached read phase
if(!frameNodes)frameNodes={ruler:$('#ruler-fill'),progress:$('#dock-progress'),sheet:$('#sheet-no'),band:$('.type-band span'),perf:$('#perf'),chapters:$$('.case-meta [data-anchor]')};
const gallery=route==='home'?scrollLeaves.find(o=>o.leaf.classList.contains('exhibit-pin'))?.leaf:null;
const handoffBusy=!!(gallery&&!off&&sy+h>=gallery._top-h*.3&&sy<=gallery._top+gallery._height&&Math.abs(velocity)>.8);
if(root.hasAttribute('data-gallery-travel')!==handoffBusy)root.toggleAttribute('data-gallery-travel',handoffBusy);
if(gallery&&(off||vy+h>=gallery._top-h*.3&&vy<=gallery._top+gallery._height+h*.3||lastHandoff<0)){const q=off?1:motionPhase((vy+h-gallery._top)/Math.max(1,h*.72),0,1);const v=Number(q.toFixed(4));if(v!==lastHandoff){lastHandoff=v;gallery.style.setProperty('--arrival',String(v))}}
if(scrollChanged||elasticMoving||Math.abs(velocity)>.08||settlingScenes){
let updates=sceneEls.map(e=>{const pinned=e._pinTop!==null&&e._pinTravel>1;let p=pinned?clamp(((e.classList.contains('exhibit-pin')?sy:vy)-e._top+e._pinTop)/e._pinTravel):clamp((vy+h-e._top)/(e._height+h));if(e.classList.contains('hero-pin')&&!pinned)p=0;return [e,p]});let sectionCurrent='01';for(const [name,top] of sheetRects){if(top-sy<h*.48)sectionCurrent=name} // layout reads cached
if(sy!==lastHudY){lastHudY=sy;if(!nativeProgress&&frameNodes.ruler)frameNodes.ruler.style.transform=`scaleY(${clamp(sy/scrollMax)})`;const progress=frameNodes.progress;if(!nativeProgress&&progress)progress.style.transform='scaleX('+clamp(sy/Math.max(1,scrollMax))+')';}if(frameNodes.sheet&&frameNodes.sheet.textContent!==sectionCurrent)frameNodes.sheet.textContent=sectionCurrent;if(chapterRects.length){let active=chapterRects[0][0];for(const [id,top] of chapterRects)if(top-sy<h*.45)active=id;if(main._activeChapter!==active){main._activeChapter=active;frameNodes.chapters.forEach(a=>{if(a.dataset.anchor===active){if(a.getAttribute('aria-current')!=='true')a.setAttribute('aria-current','true')}else if(a.hasAttribute('aria-current'))a.removeAttribute('aria-current')})}}
for(const [e,p] of updates){if(e.classList.contains('work-pin')&&sy+h>=e._top-h*.25&&sy<=e._top+e._height+h*.25){const swing=(off?0:clamp(velocity/55,-.48,.48)).toFixed(3);if(e._swing!==swing){e._swing=swing;e.style.setProperty('--hang-swing',swing)}}const value=off?(e.classList.contains('hero-pin')?0:1):p;if(e.classList.contains('hero-pin'))continue;if(!off&&e._p!==undefined&&(sy+h<e._top-h*.4&&e._p===0||sy>e._top+e._height+h*.4&&e._p===1))continue;if(e._p===undefined||Math.abs(e._p-value)>(e.classList.contains('exhibit-pin')?.00001:.0004)||value===0&&e._p!==0||value===1&&e._p!==1){e.style.setProperty('--p',value.toFixed(4));e._p=value;if(e.classList.contains('exhibit-pin')){updateExhibition(e,p,off)}else if(e.classList.contains('work-pin'))e.style.setProperty('--film-x',`${(off?0:exhibitProgress(p))*(e._travel||0)}px`);if(e.classList.contains('story-pin')){let k=Math.min(3,Math.floor(value*4));$$('.stage-node',e).forEach((n,i)=>n.classList.toggle('active',i===k))}}}const band=frameNodes.band;if(band&&!off){const bt=band.parentElement._motionTop??(band.parentElement._motionTop=band.parentElement.getBoundingClientRect().top+sy);if(vy+h>=bt-h*.1&&vy<bt+h*.22){const shift=Math.max(0,Math.min(420,(vy-bt+h)*.17)).toFixed(2),skew=clamp(velocity/8,-6,6).toFixed(2);if(band._shift!==shift){band._shift=shift;band.style.setProperty('--shift',shift)}if(band._skew!==skew){band._skew=skew;band.style.setProperty('--skew',skew)}}}
settlingScenes=Math.abs(velocity)>.08||elasticMoving;}
if(isHero&&heroEl){const scrolling=Math.abs(velocity)>1.2||Math.abs(sy-motionY)>2;const offset=sy-heroMeasureY,viewRect=heroRect?{left:heroRect.left,right:heroRect.right,top:heroRect.top-offset,bottom:heroRect.bottom-offset}:null;if(!heroEl.matches('.fn-ideas-hero')&&(!scrolling||off)&&sy<h*.92)window.FieldHeroParticles?.paint(t,dtSafe,pointer,viewRect,off,root.dataset.theme,true,false);if(!heroOff&&!scrolling&&(depthSettling||t-lastPointerInput<180)&&t-lastLensPaint>=8){const px=pointer.active?clamp(pointer.x/Math.max(1,innerWidth),0,1)-.5:0,py=pointer.active?clamp(pointer.y/Math.max(1,innerHeight),0,1)-.5:0;const blend=1-Math.exp(-Math.min(80,t-lastLensPaint)/110);coverDepth.x+=(px-coverDepth.x)*blend;coverDepth.y+=(py-coverDepth.y)*blend;depthSettling=Math.abs(px-coverDepth.x)+Math.abs(py-coverDepth.y)>.001;if(!depthSettling){coverDepth.x=px;coverDepth.y=py}const mx=coverDepth.x.toFixed(3),my=coverDepth.y.toFixed(3);if(heroEl.matches('.fn-ideas-hero')){for(const el of heroDepthTargets){if(el._mx!==mx){el._mx=mx;el.style.setProperty('--mx',mx)}if(el._my!==my){el._my=my;el.style.setProperty('--my',my)}}}else{if(heroEl._mx!==mx){heroEl._mx=mx;heroEl.style.setProperty('--mx',mx)}if(heroEl._my!==my){heroEl._my=my;heroEl.style.setProperty('--my',my)}}lastLensPaint=t}if(!heroEl.matches('.fn-ideas-hero')&&(t-lastClockTick>1000||!lastClock)){lastClockTick=t;let time=clockFormat.format(new Date())+' IST';if(time!==lastClock||$('#clock').textContent==='IST'){$('#clock').textContent=time;lastClock=time}}if(!heroOff&&!scrolling&&frameEl&&rect&&rect.width>0&&rect.height>0&&t-lastLensPaint>=24){lastLensPaint=t;let tx=pointer.active?clamp((pointer.x-rect.left)/rect.width):.53+Math.sin(t/1800)*.21,ty=pointer.active?clamp((pointer.y-rect.top+offset)/rect.height):.43+Math.cos(t/2300)*.16;let k=1-Math.exp(-dt/85);lens.x+=(tx-lens.x)*k;lens.y+=(ty-lens.y)*k;frameEl.style.setProperty('--lx',`${lens.x*100}%`);frameEl.style.setProperty('--ly',`${lens.y*100}%`);frameEl.style.setProperty('--lens-r',`${Math.min(84,rect.width*.22)}px`);if(Math.abs(velocity)<3)drawNetwork(t,0);heroEl.style.setProperty('--cue',(t%1600)/1600);if(flashAt>0){$$('.living b').forEach((b,i)=>b.classList.toggle('flash',t-flashAt>i*60&&t-flashAt<i*60+180));if(t-flashAt>1000)flashAt=-1}}if(!bootDone&&bootAt&&t-bootAt>1800)skipBoot()}
if(pointer.active&&!off&&!touch.matches){if(hoverSlug&&!preview.hidden)preview.style.transform=`translate3d(${clamp(pointer.x+20,0,innerWidth-240)}px,${clamp(pointer.y+22,0,innerHeight-180)}px,0)`}else window.FieldCursor?.hide();if(frameNodes.perf&&!frameNodes.perf.hidden&&t-lastPerfLabel>250){lastPerfLabel=t;frameNodes.perf.textContent=`${Math.round(1000/Math.max(1,dt))} FPS / ${dt.toFixed(1)} ms | ${off?'MOTION OFF':'MOTION ON'} | reduced=${reduce.matches} | y=${Math.round(sy)} | scenes=${sceneEls.map(e=>Number(e._p||0).toFixed(2)).join('/')}`}if(perfEnabled){timingSamples.push(performance.now()-tickStart);if(timingSamples.length>600)timingSamples.shift();window.FieldScrollTiming=timingSamples}if(!off&&(aboutMoving||wheelMoving||elasticMoving||Math.abs(sy-motionY)>.12||(isHero&&(!heroEl.matches('.fn-ideas-hero')||t-lastPointerInput<360||inkSettling||depthSettling))||Math.abs(velocity)>.08||visibleAmbient(sy,h)))wake()}
// Shared scheduler: cached typography positions.
let motionTargets=[];
function prepareTypography(){motionTargets=[];for(const el of $$('h1:not(.hero h1), h2, .case-file, .stage-node, .compartment, .about-photo, .case-hero, .gallery figure, .folder-cabinet, .log-entry',main)){if(el.closest('[data-story-film],.exhibit-pin')||el.hasAttribute('data-type-reveal'))continue;let isTitle=/^H[12]$/.test(el.tagName);if(isTitle){const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);let j=0;for(const n of nodes){if(!n.textContent.trim())continue;let f=document.createDocumentFragment();for(const word of n.textContent.split(/(\s+)/)){if(!word)continue;if(/^\s+$/.test(word)){f.append(word);continue}let m=document.createElement('span');m.className='motion-word';m.style.setProperty('--word',j++);m.textContent=word;f.append(m)}n.replaceWith(f)}const words=$$('.motion-word',el);words.forEach((word,i)=>word.style.setProperty('--lag',(i/Math.max(1,words.length-1)*.25).toFixed(3)))}el.classList.add(isTitle?'motion-title':'motion-object');motionTargets.push({el,title:isTitle,driftable:!isTitle&&el.matches('.case-file,.case-hero,.about-photo,.gallery figure'),top:0,height:0,last:-1})}}
function measureTypography(){const y=scrollY,corrections=new Map();for(const leaf of scrollLeaves){if(!leaf.pin)corrections.set(leaf.leaf,leaf.top-(leaf.visual.getBoundingClientRect().top+y))}for(const o of motionTargets){const r=o.el.getBoundingClientRect();const leaf=o.el.closest('.fn-scroll-leaf');const correction=corrections.get(leaf)||0;o.top=r.top+y+correction-(o.title?0:(1-Math.max(0,o.last))*14);o.height=r.height;o.pinned=!!o.el.closest('.hero-pin,.story-pin,.work-pin')}}
function updateTypography(y,h,off){for(const o of motionTargets){if(!off&&o.last===1&&y>o.top+o.height+h*.3)continue;if(!off&&o.last===0&&y+h<o.top-h*.25)continue;let p=off?1:FieldPacing.reveal(y,h,o.top);if(o.pinned&&y+h*.78>o.top)p=1;if(Math.abs(p-o.last)>.002){o.last=p;o.el.style.setProperty('--reveal',p.toFixed(3))}if(!o.title&&o.driftable&&y+h>o.top&&y<o.top+o.height){let drift=(off?0:clamp((y+h*.5-o.top-o.height*.5)/h,-.7,.7)).toFixed(3);if(o.lastDrift!==drift){o.lastDrift=drift;o.el.style.setProperty('--drift',drift)}}}}
function visibleAmbient(y,h){return route==='home'&&y<scrollMax&&Math.abs(velocity)>.05}
// Panoramic inverted-perspective carousel; native implementation.
document.addEventListener('click',e=>{const b=e.target.closest('[data-deck-card],[data-deck-select],[data-deck-step]');if(!b)return;if(performance.now()<deckIgnoreClickUntil&&b.hasAttribute('data-deck-card'))return;if(b.hasAttribute('data-deck-step'))updateDeck(exhibitionIndex+Number(b.dataset.deckStep),e);else if(b.hasAttribute('data-deck-select'))updateDeck(Number(b.dataset.deckSelect),e);else{const i=Number(b.dataset.deckCard);if(i===exhibitionIndex)openRoute(link(exhibitionProjects[i]),b,null,e);else updateDeck(i,e)}});
document.addEventListener('keydown',e=>{if(!e.target.closest?.('.dossier-stage,.dossier-transport')||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();updateDeck(e.key==='Home'?0:e.key==='End'?exhibitionProjects.length-1:exhibitionIndex+(e.key==='ArrowLeft'?-1:1),e)});
document.addEventListener('pointerdown',e=>{const stage=e.target.closest('.dossier-stage');if(!stage||e.button!==0)return;deckGesture={x:e.clientX,y:e.clientY,id:e.pointerId,stage};});
document.addEventListener('pointermove',e=>{if(!deckGesture||e.pointerId!==deckGesture.id||motionOff())return;const dx=e.clientX-deckGesture.x,dy=e.clientY-deckGesture.y;if(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>6){deckGesture.stage.classList.add('dragging');deckGesture.stage.style.setProperty('--drag',Math.max(-135,Math.min(135,dx))+'px')}},{passive:true});
document.addEventListener('pointerup',e=>{if(!deckGesture||e.pointerId!==deckGesture.id)return;const d=deckGesture;deckGesture=null;d.stage.classList.remove('dragging');d.stage.style.removeProperty('--drag');const dx=e.clientX-d.x,dy=e.clientY-d.y;if(d.stage.isConnected&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.15){deckIgnoreClickUntil=performance.now()+250;updateDeck(exhibitionIndex+(dx<0?1:-1),e)}});
document.addEventListener('pointercancel',()=>{if(deckGesture){deckGesture.stage.classList.remove('dragging');deckGesture.stage.style.removeProperty('--drag')}deckGesture=null});
document.addEventListener('dragstart',e=>{if(e.target.closest('.dossier-stage'))e.preventDefault()});
document.addEventListener('focusin',e=>{const card=e.target.closest?.('.work-pin .case-file');if(!card||motionOff()||innerWidth<1051||innerHeight<700||!card.matches(':focus-visible'))return;let pin=card.closest('.work-pin'),win=$('.feature-window',pin),track=$('.feature-layout',pin);if(!pin._travel)return;let left=card.offsetLeft,right=left+card.offsetWidth,x=(pin._p||0)*pin._travel;if(left<x||right>x+win.clientWidth){let x=clamp((left-16)/pin._travel),lo=0,hi=1;for(let i=0;i<16;i++){let mid=(lo+hi)/2;if(exhibitProgress(mid)<x)lo=mid;else hi=mid}scrollTo(0,pin._top-(pin._pinTop??navHeight)+(lo+hi)/2*Math.max(1,pin._pinTravel||0));wake()}});document.addEventListener('pointerleave',()=>{pointer.active=false;wake()});
window.FieldWeightedScroll?.connect(wake);if(new URLSearchParams(location.search).has('perf'))$('#perf').hidden=false;root.dataset.theme='blueprint';try{paused=sessionStorage.getItem('fn-motion-paused')==='1'}catch{}setStage();let [initial,anchor]=parseHash();history.replaceState({...history.state,fieldY:0,fieldIndex:historyIndex},'',canonical(initial,anchor,true));handledUrl=location.href;try{render(initial,anchor,false);syncMotion();window.FieldAppBoot?.ready()}catch(error){window.FieldAppBoot?.fail();console.error('Field Notes initialization failed',error);throw error}

