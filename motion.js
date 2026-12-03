/* Field Notes: one native-scroll director; no wheel interception, no extra RAF. */
const Film = (()=>{
 const unit=v=>Math.max(0,Math.min(1,v)), mix=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>{t=unit(t);return t*t*(3-2*t)};
 const beat=(p,a,b)=>smooth((p-a)/(b-a));
 const damp=(v,t,dt,ms)=>mix(v,t,1-Math.exp(-Math.max(1,dt)/ms));
 const rhythm=p=>{p=unit(p);if(p===1)return 1;let n=3,k=Math.floor(p*n),f=p*n-k;return(k+mix(f,smooth(f),.55))/n};
 let observer=null, sections=[], moving=false;
 function mount(){observer?.disconnect();sections=[...document.querySelectorAll('main .sheet,main .hero,main .type-band,main .footer,main .dossier-opening,main .case-chapter')];if('IntersectionObserver' in window){observer=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('film-live',e.isIntersecting)),{rootMargin:'80px 0px'});sections.forEach(e=>observer.observe(e))}else sections.forEach(e=>e.classList.add('film-live'));}
 function measure(e,y,h){let stage=e.matches('.hero-pin,.story-pin,.work-pin')?e.firstElementChild:null;let sticky=stage&&getComputedStyle(stage).position==='sticky';let offset=sticky?(parseFloat(getComputedStyle(stage).top)||0):0;e._filmStart=e._top-offset;e._filmRange=sticky?Math.max(1,e._height-stage.offsetHeight):0;e._filmPinned=!!sticky;e._filmHeight=h;}
 function galleryCards(e,win,track){e._filmCenters=[...track.querySelectorAll('.hanging-print')].map(card=>card.offsetLeft+card.offsetWidth/2);e._filmView=win.clientWidth;}
 function galleryIndex(e,x){const centers=e._filmCenters||[];if(!centers.length)return 0;const center=x+(e._filmView||0)/2;return centers.reduce((best,v,i)=>Math.abs(v-center)<Math.abs(centers[best]-center)?i:best,0);}
 function start(){moving=false}
 function write(e,y,h,dt,off,v){let raw=e._filmPinned?unit((y-e._filmStart)/e._filmRange):unit((y+h-e._top)/(Math.min(e._height,h)*.72+h*.28));let active=y+h>=e._top&&y<=e._top+e._height;let target=e.matches('.hero-pin')&&(off||!e._filmPinned)?0:off?1:raw;let old=e._filmValue;let p=off||!active||old===undefined?target:damp(old,target,dt,e.matches('.work-pin')?105:135);if(Math.abs(p-target)<.001)p=target;if(!off&&active&&p!==target)moving=true;e._filmValue=p;
 let val=e.matches('.story-pin')?beat(p,.04,.94):e.matches('.work-pin')?rhythm(unit((p-.035)/.91)):p;
 function set(n,x){let k=typeof x==='number'?x.toFixed(4):x;if(e._filmCSS?.[n]===k)return;(e._filmCSS??={})[n]=k;e.style.setProperty(n,k)}
 if(e.matches('.hero-pin')){set('--cover-read',beat(p,.12,.56));set('--cover-open',beat(p,.08,.65));set('--cover-exit',beat(p,.56,.97));set('--cover-trace',beat(p,.58,.94));}
 if(e.matches('.story-pin')){for(let i=0;i<4;i++)set('--stage-'+i,beat(p,.035+i*.20,.23+i*.20));}
 if(e.matches('.work-pin')){let swing=off||!active?0:damp(e._filmSwing||0,Math.max(-1,Math.min(1,v/1450)),dt,190);if(Math.abs(swing)<.003)swing=0;e._filmSwing=swing;set('--hang-swing',swing);if(swing)moving=true;}
 if(e.matches('.contact')){set('--letter-open',beat(p,.08,.46));set('--letter-lift',beat(p,.31,.82));set('--plane-flight',beat(p,.53,.97));}
 return val;
 }
 function galleryInverse(pin,x){let target=unit(x/Math.max(1,pin._travel));let lo=0,hi=1;for(let i=0;i<18;i++){let m=(lo+hi)/2;if(rhythm(m)<target)lo=m;else hi=m;}return pin._filmStart+(.035+.91*(lo+hi)/2)*pin._filmRange;}
 return {mount,measure,start,write,galleryInverse,galleryCards,galleryIndex,beat,damp,get moving(){return moving}};
})();
