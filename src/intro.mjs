/* A timed editorial film, not a loading screen. The existing hero remains interactive. */
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const phone=matchMedia('(max-width: 760px), (pointer: coarse)');
const key='notebook-studio-boot';
const force=new URLSearchParams(location.search).get('intro')==='1';
let active=null,played=false;
function releaseCover(){clearTimeout(window.__fnIntroCoverTimer);root.removeAttribute('data-intro-pending')}
const hasRun=()=>{try{return sessionStorage.getItem(key)==='1'}catch{return played}};
function remember(){played=true;try{sessionStorage.setItem(key,'1')}catch{}}
function film(){
 const shutters=Array.from({length:9},(_,i)=>'<i style="--i:'+Math.abs(i-4)+'"></i>').join('');
 return `<div class="fn-intro-v2" aria-hidden="true">
 <div class="fn-v2-ground"></div>
 <div class="air-sun"></div>
 <svg class="fn-v2-logo" viewBox="0 0 200 200"><g class="fn-v2-pieces" fill="#143630">
 <path d="M26 36H69L100 87L79 119Z"/><path d="M131 36H174L117 119L100 87Z"/><path d="M79 119L100 87L117 119V166H79Z"/></g></svg>
 <div class="air-print"><small>✦ &nbsp; FIELD NOTES &nbsp; / &nbsp; PUNE, INDIA &nbsp; ✦</small>
 <div class="fn-v2-title">YASH</div><div class="fn-v2-title">GANESH</div></div>
 <svg class="air-ridge" preserveAspectRatio="none" viewBox="0 0 1200 240">
 <path fill="#f7b441" d="M0 18L99 93L142 62L310 162L442 85L740 189L879 99L952 133L1100 42L1200 77V240H0Z"/>
 <path fill="#d56233" d="M0 35L173 145L297 124L490 203L831 169L926 120L991 126L1200 7V240H0Z"/>
 <path fill="#082522" d="M0 90L181 162L340 143L478 189L556 173L636 206L978 152L1042 163L1200 79V240H0Z"/></svg>
 <div class="air-flight"><img src="/src/pip.svg" alt=""><img src="/src/courier.svg" alt=""></div>
 </div><div class="fn-v2-shutters">${shutters}</div>`;
}
function roll({focus=false}={}){
 if(root.dataset.route!=='home'||active||document.hidden){releaseCover();return;}
 remember();
 const still=reduced.matches||root.classList.contains('paused');
 const total=still?250:phone.matches?2700:3400;
 const curtain=document.createElement('aside');
 curtain.className='fn-intro'+(still?' fn-intro-still':'')+(phone.matches?' fn-intro-mobile':'')+(!document.fonts?.check('800 32px Display')?' fn-intro-system':'');
 curtain.dataset.testIntro='';
 curtain.style.setProperty('--intro-time',total+'ms');
 curtain.innerHTML=still?'<div class="fn-intro-still-veil" aria-hidden="true"></div>':film()+'<button type="button" class="fn-intro-skip" aria-label="Skip intro">SKIP <span aria-hidden="true">↗</span></button>';
 const abort=new AbortController(),opt={signal:abort.signal};
 let timer=0,frame=0,finished=false;
 const done=()=>{
  if(finished)return;finished=true;
  const ownedFocus=curtain.contains(document.activeElement);
  clearTimeout(timer);cancelAnimationFrame(frame);abort.abort();observer.disconnect();curtain.remove();releaseCover();root.classList.remove('fn-intro-playing');root.style.removeProperty('--intro-time');active=null;
  if(ownedFocus)document.querySelector('main h1')?.focus({preventScroll:true});
 };
 const observer=new MutationObserver(()=>{if(root.dataset.route!=='home'||(!still&&root.classList.contains('paused')))done()});
 active=done;
 if(!still){root.classList.add('fn-intro-playing');root.style.setProperty('--intro-time',total+'ms')}
 document.body.append(curtain);releaseCover();observer.observe(root,{attributes:true,attributeFilter:['class','data-route']});
 const skip=curtain.querySelector('button');if(focus&&skip)skip.focus({preventScroll:true});
 skip?.addEventListener('click',event=>{window.FieldAudio?.play('activate',event);done()},opt);
 document.addEventListener('keydown',done,{...opt,capture:true});
 document.addEventListener('pointerdown',e=>{if(!skip?.contains(e.target))done()},{...opt,capture:true,passive:true});
 document.addEventListener('wheel',done,{...opt,capture:true,passive:true});
 document.addEventListener('touchmove',done,{...opt,capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)done()},opt);
 reduced.addEventListener('change',done,opt);
 frame=requestAnimationFrame(()=>{if(finished)return;curtain.dataset.running='';timer=setTimeout(done,total)});
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-intro-replay]')){window.FieldAudio?.resetCloud();window.FieldAudio?.play('activate',e);window.scrollTo({top:0,behavior:'instant'});roll({focus:true})}});
if(root.dataset.route==='home'&&(force||!hasRun())&&!document.hidden){try{roll()}catch(err){releaseCover();console.warn('Opening film unavailable',err)}}else releaseCover();
