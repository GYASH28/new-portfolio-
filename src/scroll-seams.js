/* Non-liquid navigation fallback; static page palettes are authored in CSS. */
(function(g){
 let current=null;
 function transition(commit,opts={}){
  if(!g.document){commit();return null}
  const layer=document.createElement('div');layer.className='fn-route-curtain';layer.setAttribute('aria-hidden','true');layer.style.setProperty('--route-curtain',opts.paper?'#e9dfcd':'#142b2c');const aperture=opts.effect==='project-aperture';
  layer.style.transformOrigin=aperture?'center':opts.reverse?'right center':'left center';
  if(aperture){layer.style.transform='scaleY(0)';layer.style.background='linear-gradient(180deg,#142b2c,#263d37,#142b2c)'}
  current?.cancel();document.body.append(layer);
  let raf=0,start=null,done=false,applied=false,resolve,animation=null;const finished=new Promise(r=>resolve=r);const duration=opts.slow?1400:aperture?760:460;
  const apply=()=>{if(!applied){applied=true;commit()}};
  const finish=now=>{if(done)return;done=true;cancelAnimationFrame(raf);animation?.cancel();try{if(now)apply()}finally{layer.remove();if(current===job)current=null;resolve()}};
  const job={finished,cancel:()=>finish(false),complete:()=>finish(true)};current=job;
  const ease=t=>t*t*(3-2*t);
  function frame(t){if(done)return;if(start===null)start=t;const p=Math.min(1,(t-start)/duration);if(p>=.5&&!applied){layer.style.transform=aperture?'scaleY(1)':'scaleX(1)';apply();raf=requestAnimationFrame(frame);return}if(p>=.5&&!aperture)layer.style.transformOrigin=opts.reverse?'left center':'right center';layer.style.transform=(aperture?'scaleY(':'scaleX(')+ease(p<.5?p*2:(1-p)*2)+')';if(p>=1)finish(true);else raf=requestAnimationFrame(frame)}
  // Identical smoothstep curve, sampled by the browser instead of per-frame JS.
  // Commit only while the paper is fully opaque; preserve original direction.
  if(typeof layer.animate==='function'){
   const transform=p=>(aperture?'scaleY(':'scaleX(')+p+')';
   const timing={duration:duration/2,easing:'cubic-bezier(0.333333,0,0.666667,1)',fill:'both'};
   try{
    animation=layer.animate([{transform:transform(0)},{transform:transform(1)}],timing);
    animation.finished.then(()=>{
     if(done)return;
     try{layer.style.transform=transform(1);animation.cancel();apply();if(done)return;if(!aperture)layer.style.transformOrigin=opts.reverse?'left center':'right center';animation=layer.animate([{transform:transform(1)},{transform:transform(0)}],timing);animation.finished.then(()=>finish(true),()=>{if(!done)finish(true)})}catch{finish(true)}
    },()=>{if(!done)finish(true)});
    return job;
   }catch{animation?.cancel();animation=null}
  }
  raf=requestAnimationFrame(frame);return job;
 }
 g.FieldScrollSeams=Object.freeze({transition});
})(globalThis);
