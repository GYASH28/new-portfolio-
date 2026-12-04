/* A timed editorial film, not a loading screen. The existing hero remains interactive. */
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const phone=matchMedia('(max-width: 760px), (pointer: coarse)');
const key='notebook-studio-boot';
const force=new URLSearchParams(location.search).get('intro')==='1';
let active=null,played=false;
const hasRun=()=>{try{return sessionStorage.getItem(key)==='1'}catch{return played}};
function remember(){played=true;try{sessionStorage.setItem(key,'1')}catch{}}
const grid=()=>Array.from({length:15},(_,i)=>'<path d="M'+(80+i*80)+' 0V800 M0 '+(i*60)+'H1280" pathLength="1" style="--line:'+Math.abs(i-7)+'"/>').join('');
const ticks=()=>Array.from({length:13},(_,i)=>'<path d="M'+(160+i*80)+' 32v'+(i%3?8:16)+' M'+(160+i*80)+' 768v-'+(i%3?8:16)+'"/>').join('');
const meter=()=>Array.from({length:21},(_,i)=>'<span>'+String(i*5).padStart(3,'0')+'</span>').join('');
function film(){
 // Only existing hero captures are reused. No invented screenshots and no additional image requests.
 const hero=document.querySelector('.hero');
 const portrait=hero?.querySelector('.cover-print')?.getAttribute('src')||'/assets/img/portrait-ink.webp';
 const capture=hero?.querySelector('.cover-project-image img')?.getAttribute('src')||'/assets/img/2d7257a794d7c361.webp';
 const attr=s=>String(s).replace(/[&"<]/g,c=>({'&':'&amp;','"':'&quot;','<':'&lt;'}[c]));
 return '<div class="fn-intro-image" aria-hidden="true">'+
 '<div class="fn-ignition"><div class="fn-ignition-vignette"></div><svg class="fn-blueprint" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" focusable="false"><g class="fn-blue-grid">'+grid()+'</g><g class="fn-survey" fill="none"><path pathLength="1" d="M640 400H146V132H310 M640 400H1134V668H970 M640 400V92H804 M640 400V708H476"/><circle cx="640" cy="400" r="142" pathLength="1"/><circle cx="640" cy="400" r="212" pathLength="1"/><path d="M640 156v30m0 428v30M396 400h30m428 0h30" pathLength="1"/></g><g class="fn-ruler-ticks">'+ticks()+'</g><g class="fn-origin"><circle cx="640" cy="400" r="5"/><circle cx="640" cy="400" r="25" fill="none" stroke="currentColor"/></g></svg>'+
 '<div class="fn-film-corner fn-corner-tl"><b>FIELD NOTES</b><span>DESIGN / ENGINEERING</span></div><div class="fn-film-corner fn-corner-tr"><b>001 — 2026</b><span>PUNE / INDIA</span></div>'+
 '<div class="fn-ignition-title"><svg viewBox="0 0 160 160" class="fn-hero-mark" focusable="false"><path class="fn-mark-outline" pathLength="1" d="M18 26H56L80 65 104 26H142L96 97V136H64V97Z"/><path class="fn-mark-axis" pathLength="1" d="M80 8v144M6 80h148"/></svg><span class="fn-ignition-label">A PRACTICE IN MAKING</span><div class="fn-maskline"><strong>YASH</strong></div><div class="fn-maskline"><strong>GANESH<span>.</span></strong></div></div>'+
 '<div class="fn-film-coords">18.5° N / 73.8° E <span>ORIGIN / 01</span></div></div>'+
 '<div class="fn-contact-sheet"><div class="fn-paper-grid"></div><div class="fn-paper-layer fn-paper-back"></div><div class="fn-paper-layer fn-paper-middle"></div><div class="fn-sheet-index"><span>SELECTED RECORDS</span><b>02 / 04</b></div>'+
 '<div class="fn-editorial-title"><small>FIELD NOTES / A WORK IN PROGRESS</small><div class="fn-maskline"><strong>Ideas.</strong></div><div class="fn-maskline"><strong>Into <em>systems.</em></strong></div><span class="fn-editorial-rule"></span><p>QUESTION → SKETCH → BUILD → TEST</p></div>'+
 '<figure class="fn-specimen fn-specimen-portrait"><img src="'+attr(portrait)+'" alt="" decoding="async"><figcaption>01 / SUBJECT STUDY</figcaption><i></i></figure>'+
 '<figure class="fn-specimen fn-specimen-project"><img src="'+attr(capture)+'" alt="" decoding="async"><figcaption>02 / B.R.A.C.E. — PROJECT CAPTURE</figcaption><i></i></figure>'+
 '<figure class="fn-specimen fn-specimen-drawing"><svg viewBox="0 0 270 180" fill="none" focusable="false"><rect x="99" y="55" width="72" height="70"/><path d="M0 35h65l34 40M0 145h65l34-40M270 35h-65l-34 40M270 145h-65l-34-40M118 0v55m34-55v55m-34 70v55m34-55v55"/><circle cx="135" cy="90" r="19"/><path d="M135 70v40m-20-20h40"/></svg><figcaption>03 / SCHEMATIC MOTIF</figcaption></figure>'+
 '<div class="fn-paper-stamp"><b>FN</b><span>ARCHIVE / 2026</span></div><div class="fn-paper-bottom">THE WORK IS NEVER STILL <span>↓ CONTINUE TO THE FIELD NOTES</span></div></div>'+
 '<div class="fn-film-progress"><span>OPENING SEQUENCE</span><span class="fn-film-meter"><b></b></span><span class="fn-film-counter"><span>'+meter()+'</span></span><span>/ 100</span></div></div>';
}
function roll({focus=false}={}){
 if(root.dataset.route!=='home'||active||document.hidden)return;
 remember();
 const still=reduced.matches||root.classList.contains('paused');
 const total=still?250:phone.matches?2950:4450;
 const curtain=document.createElement('aside');
 curtain.className='fn-intro'+(still?' fn-intro-still':'')+(phone.matches?' fn-intro-mobile':'')+(!document.fonts?.check('800 32px Display')?' fn-intro-system':'');
 curtain.dataset.testIntro='';
 curtain.style.setProperty('--intro-time',total+'ms');
 curtain.innerHTML=still?'<div class="fn-intro-still-veil" aria-hidden="true"></div>':film()+'<button type="button" class="fn-intro-skip" aria-label="Skip intro">SKIP <span aria-hidden="true">↗</span></button>';
 const abort=new AbortController(),opt={signal:abort.signal};
 let timer=0,frame=0,started=0,finished=false;
 const done=()=>{
  if(finished)return;finished=true;
  const ownedFocus=curtain.contains(document.activeElement);
  clearTimeout(timer);cancelAnimationFrame(frame);abort.abort();observer.disconnect();curtain.remove();root.classList.remove('fn-intro-playing');root.style.removeProperty('--intro-time');active=null;
  if(ownedFocus)document.querySelector('main h1')?.focus({preventScroll:true});
 };
 const observer=new MutationObserver(()=>{if(root.dataset.route!=='home'||(!still&&root.classList.contains('paused')))done()});
 active=done;
 if(!still){root.classList.add('fn-intro-playing');root.style.setProperty('--intro-time',total+'ms')}
 document.body.append(curtain);observer.observe(root,{attributes:true,attributeFilter:['class','data-route']});
 const skip=curtain.querySelector('button');if(focus&&skip)skip.focus({preventScroll:true});
 skip?.addEventListener('click',done,opt);
 document.addEventListener('keydown',done,{...opt,capture:true});
 document.addEventListener('pointerdown',e=>{if(!skip?.contains(e.target))done()},{...opt,capture:true,passive:true});
 document.addEventListener('wheel',done,{...opt,capture:true,passive:true});
 document.addEventListener('touchmove',done,{...opt,capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)done()},opt);
 reduced.addEventListener('change',done,opt);
 for(const im of curtain.querySelectorAll('.fn-specimen img')){const ready=()=>{if(!finished&&(!started||performance.now()-started<total*.32)&&im.naturalWidth>0)im.dataset.ready=''};if(im.complete)ready();else im.decode().then(ready,()=>{});}
 frame=requestAnimationFrame(()=>{if(finished)return;started=performance.now();curtain.dataset.running='';timer=setTimeout(done,total)});
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-intro-replay]')){window.scrollTo({top:0,behavior:'instant'});roll({focus:true})}});
if(root.dataset.route==='home'&&(force||!hasRun()))roll();
