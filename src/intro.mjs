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
const grid=()=>Array.from({length:15},(_,i)=>'<path d="M'+(80+i*80)+' 0V800 M0 '+(i*60)+'H1280" pathLength="1" style="--line:'+Math.abs(i-7)+'"/>').join('');
const ticks=()=>Array.from({length:13},(_,i)=>'<path d="M'+(160+i*80)+' 32v'+(i%3?8:16)+' M'+(160+i*80)+' 768v-'+(i%3?8:16)+'"/>').join('');
const meter=()=>Array.from({length:21},(_,i)=>'<span>'+String(i*5).padStart(3,'0')+'</span>').join('');
function film(){
 const chars=t=>[...t].map((c,i)=>'<span style="--ch:'+i+'">'+(c===' '?'&nbsp;':c)+'</span>').join('');
 const shutters=Array.from({length:9},(_,i)=>'<i style="--i:'+i+'"></i>').join('');
 const blocks=Array.from({length:16},(_,i)=>'<b style="--i:'+i+'"></b>').join('');
 return '<div class="fn-intro-v2" aria-hidden="true"><div class="fn-v2-ground"></div><div class="fn-v2-grid"></div>'+
 '<div class="fn-v2-top"><span>FIELD NOTES</span><span>DESIGN / ENGINEERING / SYSTEMS</span></div>'+
 '<div class="fn-v2-bottom"><span>ORIGIN — PUNE, INDIA</span><span>VOL. 01 / 2026</span></div>'+
 '<div class="fn-v2-construction"><svg viewBox="0 0 200 200" class="fn-v2-logo" focusable="false"><g class="fn-v2-guides" fill="none" stroke="currentColor" stroke-width=".6"><rect x="25" y="25" width="150" height="150" pathLength="1"/><circle cx="100" cy="100" r="75" pathLength="1"/><path d="M0 100H200M100 0V200M25 25L175 175M175 25L25 175" pathLength="1"/></g><g class="fn-v2-pieces"><path d="M26 36H69L100 87L79 119Z" fill="#f6ebd4" style="--x:-78px;--y:-48px;--r:-42deg;--d:0"/><path d="M131 36H174L117 119L100 87Z" fill="#eeb44c" style="--x:76px;--y:-70px;--r:38deg;--d:1"/><path d="M79 119L100 87L117 119V166H79Z" fill="#f6ebd4" style="--x:0px;--y:90px;--r:65deg;--d:2"/></g><path class="fn-v2-outline" d="M26 36H69L100 87L131 36H174L117 119V166H79V119Z" fill="none" stroke="#eeb44c" stroke-width="1.5" pathLength="1"/></svg><div class="fn-v2-measure"><i></i><span>MARK / 01</span><i></i></div></div>'+
 '<div class="fn-v2-count"><span class="fn-v2-number">00</span><span class="fn-v2-count-label">ASSEMBLING THE FRAME</span><div class="fn-v2-rail"><i></i></div></div>'+
 '<div class="fn-v2-plate"><div class="fn-v2-crop"></div><span class="fn-v2-index">TYPE SPECIMEN / 02</span></div><div class="fn-v2-word"><div class="fn-v2-small">A PRACTICE IN MAKING</div><div class="fn-v2-title">'+chars('YASH')+'</div><div class="fn-v2-title fn-v2-title-two">'+chars('GANESH.')+'</div><div class="fn-v2-strap"><i></i><span>QUESTION. SKETCH. BUILD. TEST.</span></div></div>'+
 '<div class="fn-v2-pixels">'+blocks+'</div><div class="fn-v2-shutters">'+shutters+'</div></div>';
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
 let timer=0,frame=0,started=0,finished=false;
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
 for(const im of curtain.querySelectorAll('.fn-specimen img')){const ready=()=>{if(!finished&&(!started||performance.now()-started<total*.32)&&im.naturalWidth>0)im.dataset.ready=''};if(im.complete)ready();else im.decode().then(ready,()=>{});}
 frame=requestAnimationFrame(()=>{if(finished)return;started=performance.now();curtain.dataset.running='';const counter=curtain.querySelector('.fn-v2-number');const count=t=>{if(finished)return;const p=Math.min(1,(t-started)/(total*.32));if(counter)counter.textContent=String(Math.round(100*(1-Math.pow(1-p,2)))).padStart(2,'0');if(p<1)frame=requestAnimationFrame(count)};frame=requestAnimationFrame(count);timer=setTimeout(done,total)});
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-intro-replay]')){window.FieldAudio?.resetCloud();window.FieldAudio?.play('activate',e);window.scrollTo({top:0,behavior:'instant'});roll({focus:true})}});
if(root.dataset.route==='home'&&(force||!hasRun())&&!document.hidden){try{roll()}catch(err){releaseCover();console.warn('Opening film unavailable',err)}}else releaseCover();
