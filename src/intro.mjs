/* Optional presentation layer. The hero, keyboard and links remain available underneath. */
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const phone=matchMedia('(max-width: 760px), (pointer: coarse)');
const key='notebook-studio-boot';
const force=new URLSearchParams(location.search).get('intro')==='1';
let active=null,played=false;
const hasRun=()=>{try{return sessionStorage.getItem(key)==='1'}catch{return played}};
function remember(){played=true;try{sessionStorage.setItem(key,'1')}catch{}}
function roll({focus=false}={}){
 if(root.dataset.route!=='home'||active||document.hidden)return;
 remember();
 const still=reduced.matches||root.classList.contains('paused');
 const total=still?250:phone.matches?2800:4450;
 const curtain=document.createElement('aside');
 curtain.className='fn-intro'+(still?' fn-intro-still':'')+(phone.matches?' fn-intro-mobile':'');
 curtain.dataset.testIntro='';
 curtain.style.setProperty('--intro-time',total+'ms');
 curtain.innerHTML=`<div class="fn-intro-image" aria-hidden="true">
 <div class="fn-intro-sheet"></div><div class="fn-intro-grid"></div>
 <i class="fn-intro-pulse"></i>
 <div class="fn-intro-type">
 <svg viewBox="0 0 160 150" focusable="false" class="fn-intro-mark"><path pathLength="1" d="M31 23 80 80 130 23 M80 80 80 132"/></svg>
 <p>FIELD NOTES <span>/ 2026</span></p><span class="fn-intro-name">Yash Ganesh</span>
 <small>PUNE · 18.5°N 73.8°E</small>
 </div>
 <div class="fn-intro-ticks">DRAFTING TABLE <span>01 / 04</span><b></b><span>ARCHIVE ONLINE</span></div>
 <div class="fn-intro-tear">${Array.from({length:6},(_,i)=>'<i style="--strip:'+i+'"></i>').join('')}</div>
 </div><button type="button" class="fn-intro-skip" aria-label="Skip intro">Skip intro <span aria-hidden="true">→</span></button>`;
 const abort=new AbortController(),opt={signal:abort.signal};
 let timer=0,finished=false;
 const done=()=>{
  if(finished)return;finished=true;
  const ownedFocus=curtain.contains(document.activeElement);
  clearTimeout(timer);abort.abort();observer.disconnect();curtain.remove();active=null;
  if(ownedFocus)document.querySelector('main h1')?.focus({preventScroll:true});
 };
 const observer=new MutationObserver(()=>{if(root.dataset.route!=='home'||(!still&&root.classList.contains('paused')))done()});
 active=done;document.body.append(curtain);observer.observe(root,{attributes:true,attributeFilter:['class','data-route']});
 const skip=curtain.querySelector('button');if(focus&&!still)skip.focus({preventScroll:true});
 skip.addEventListener('click',done,opt);
 document.addEventListener('keydown',done,{...opt,capture:true});
 document.addEventListener('pointerdown',e=>{if(!skip.contains(e.target))done()},{...opt,capture:true,passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)done()},opt);
 reduced.addEventListener('change',done,opt);
 timer=setTimeout(done,total);
}
document.addEventListener('click',e=>{
 if(e.target.closest?.('[data-intro-replay]')){
  window.scrollTo({top:0,behavior:'instant'});
  roll({focus:true});
 }
});
if(root.dataset.route==='home'&&(force||!hasRun()))roll();
