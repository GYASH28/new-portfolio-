/* Route-only motion studies. Never invoked by the scroll scheduler.
   Native snapshots contain the real portfolio pages; no mockup images imported. */
(function(g){
 const effects=['origami','ribbon','reconstruct','scan','card','grid','project-aperture'];
 function choose(from,to,back){
  // Symmetric pairs: browser Back reverses the direction of the same visual idea.
  if(from==='projects'||to==='projects')return 'project-aperture';
  const a=from.startsWith('project/'),b=to.startsWith('project/');
  const w=from.startsWith('world/'),v=to.startsWith('world/');
  if(a&&b)return 'reconstruct';
  if(a||b)return 'origami';
  if(w||v)return 'grid';
  if(from==='contact'||to==='contact')return 'card';
  if(from==='about'||to==='about')return 'scan';
  if((from==='home'&&to==='projects')||(to==='home'&&from==='projects'))return 'ribbon';
  return 'ribbon';
 }
 let maskStyle=null;
 function fragmentFrames(){
  if(maskStyle?.isConnected)return;
  const hash=i=>{let x=Math.imul(i+1,0x9e3779b1);x^=x>>>16;return (x>>>0)/4294967296};
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  function mask(p,old){
   const cols=24,rows=15;let paths='';
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
    const i=y*cols+x,phase=old?1-ease((p-hash(i)*.28)/.58):ease((p-.18-hash(i+1000)*.25)/.57);
    if(phase<=.001)continue;
    const w=(100/cols+.09)*phase,h=(100/rows+.09)*phase;
    const fmt=n=>String(Math.round(n*100)/100);
    paths+='M'+fmt(x*100/cols+(100/cols-w)/2)+' '+fmt(y*100/rows+(100/rows-h)/2)+'h'+fmt(w)+'v'+fmt(h)+'h-'+fmt(w)+'z';
   }
   const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="white" d="'+paths+'"/></svg>';
   return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  }
  let keyframes='';
  for(const old of [true,false]){
   keyframes+='@keyframes fn-study-fragments-'+(old?'old':'new')+'{';
   for(let i=0;i<=16;i++){
    const p=i/16,v=i===0?(old?'none':'linear-gradient(transparent,transparent)'):i===16?(old?'linear-gradient(transparent,transparent)':'none'):mask(p,old);
    keyframes+=(p*100)+'%{mask-image:'+v+'}';
   }
   keyframes+='}';
  }
  maskStyle=document.createElement('style');maskStyle.id='fn-study-fragment-frames';maskStyle.textContent=keyframes;document.head.append(maskStyle);
 }
 function transition(commit,opts={}){
  const d=g.document;
  if(!d||typeof d.startViewTransition!=='function')return null;
  const root=d.documentElement,kind=effects.includes(opts.effect)?opts.effect:'ribbon';
  let vt=null,applied=false,ended=false;
  function apply(){if(!applied){applied=true;commit()}}
  function clean(){if(ended)return;ended=true;root.style.removeProperty('--fn-study-time');root.style.removeProperty('--fn-study-bg')}
  root.style.setProperty('--fn-study-time',opts.slow?'2800ms':g.innerWidth<760?'760ms':kind==='reconstruct'?'1120ms':kind==='project-aperture'?'1000ms':'1060ms');
  root.style.setProperty('--fn-study-bg',opts.paper?'#e9dfcd':'#142b2c');
  try{
   if(kind==='reconstruct')fragmentFrames();
   vt=d.startViewTransition(()=>apply());
  }catch{clean();return null}
  vt.ready.catch(()=>{});
  vt.updateCallbackDone.catch(()=>{});
  const finished=vt.finished.catch(()=>{}).finally(clean);
  return {ready:vt.ready,finished,cancel:()=>{vt.skipTransition();clean()},complete:()=>{try{apply()}finally{vt.skipTransition();clean()}}};
 }
 function prepare(kind){if(kind==='reconstruct'&&g.document&&!maskStyle?.isConnected)fragmentFrames()}
 g.FieldRouteStudies=Object.freeze({choose,transition,prepare});
})(globalThis);
