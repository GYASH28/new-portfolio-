/* Non-liquid navigation fallback; static page palettes are authored in CSS. */
(function(g){
 let current=null;
 function transition(commit,opts={}){
  if(!g.document){commit();return null}
  const layer=document.createElement('div');layer.className='fn-route-curtain';layer.setAttribute('aria-hidden','true');layer.style.setProperty('--route-curtain',opts.paper?'#e9dfcd':'#142b2c');const aperture=opts.effect==='project-aperture';
  layer.style.transformOrigin=aperture?'center':opts.reverse?'right center':'left center';
  if(aperture){layer.style.transform='scaleY(0)';layer.style.background='linear-gradient(180deg,#142b2c,#263d37,#142b2c)'}
  current?.cancel();document.body.append(layer);
  let raf=0,start=null,done=false,applied=false,resolve;const finished=new Promise(r=>resolve=r);const duration=opts.slow?1400:aperture?760:460;
  const apply=()=>{if(!applied){applied=true;commit()}};
  const finish=now=>{if(done)return;done=true;cancelAnimationFrame(raf);try{if(now)apply()}finally{layer.remove();if(current===job)current=null;resolve()}};
  const job={finished,cancel:()=>finish(false),complete:()=>finish(true)};current=job;
  const ease=t=>t*t*(3-2*t);
  function frame(t){if(done)return;if(start===null)start=t;const p=Math.min(1,(t-start)/duration);if(p>=.5&&!applied){layer.style.transform=aperture?'scaleY(1)':'scaleX(1)';apply();raf=requestAnimationFrame(frame);return}if(p>=.5&&!aperture)layer.style.transformOrigin=opts.reverse?'left center':'right center';layer.style.transform=(aperture?'scaleY(':'scaleX(')+ease(p<.5?p*2:(1-p)*2)+')';if(p>=1)finish(true);else raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame);return job;
 }
 g.FieldScrollSeams=Object.freeze({transition});
})(globalThis);
