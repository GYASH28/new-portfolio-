/* Field Notes: scroll camera handoff and independent route animation. */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function hash(n){let x=(n|0)^0x9e3779b9;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296}
 function progress(top,y,h){return clamp((y+h-top)/Math.max(1,h))}
 // Film-style depth exchange: the two compositions share a viewport.
 // Background and foreground have separate timing to avoid overlapping headlines.
 function pose(p,h){
  p=clamp(p);h=Math.max(1,h);
  const enter=ease((p-.34)/.58),exit=ease((p-.06)/.43);
  return {active:p>0&&p<1,seat:(1-p)*h,
   blend:ease((p-.12)/.70),enter,exit,
   inY:Math.min(94,h*.115)*(1-enter),outY:-Math.min(115,h*.145)*exit,
   inScale:1+.045*(1-enter),outScale:1-.055*exit};
 }
 function depart(p){return ease(p)}
 // Route transition: a directional field of individual expanding/contracting ink cells.
 // At exactly 50% it is fully opaque, allowing the real router to swap behind it.
 function cell(i,x,y,cols,rows,p,reverse){
  const nx=cols<=1?0:x/(cols-1),ny=rows<=1?0:y/(rows-1);
  const u=reverse?1-nx:nx, jitter=hash(i*5+93)*.22;
  const order=clamp(u*.57+ny*.15+jitter);
  const covering=p<=.5,phase=covering?p*2:(1-p)*2;
  const scale=ease((phase-order*.72)/.28);
  return {scale,order,covering};
 }
 let routeJob=null;
 function transition(commit,opts={}){
  if(!g.document){commit();return null}
  const d=g.document,layer=d.createElement('canvas');layer.className='fn-route-particles';layer.setAttribute('aria-hidden','true');
  const cw=g.innerWidth,ch=g.innerHeight,ratio=Math.min(1.25,g.devicePixelRatio||1);
  layer.width=Math.ceil(cw*ratio);layer.height=Math.ceil(ch*ratio);
  const c=layer.getContext('2d',{alpha:true});if(!c){commit();return null}
  c.setTransform(ratio,0,0,ratio,0,0);
  const step=cw<700?16:20,cols=Math.ceil(cw/step),rows=Math.ceil(ch/step);
  const ink=opts.paper?'#e9dfcd':'#142b2c',light=opts.paper?'#98501e':'#eeb44c';
  const duration=opts.slow?3200:cw<700?720:1000;
  let raf=0,done=false,committed=false,start=null,resolve;
  const finished=new Promise(r=>resolve=r);
  function apply(){if(!committed){committed=true;commit()}}
  function finish(commitNow=false){if(done)return;done=true;cancelAnimationFrame(raf);try{if(commitNow)apply()}finally{layer.remove();if(routeJob===job)routeJob=null;resolve()}}
  const job={finished,cancel:()=>finish(false),complete:()=>finish(true)};
  routeJob?.cancel();routeJob=job;d.body.append(layer);
  function frame(now){
   if(done)return;if(start===null)start=now;const p=clamp((now-start)/duration);
   try{
    // Cover the entire screen before updating the DOM even on a dropped frame.
    if(p>=.5&&!committed){c.fillStyle=ink;c.fillRect(0,0,cw,ch);apply();raf=requestAnimationFrame(frame);return}
    c.clearRect(0,0,cw,ch);c.fillStyle=ink;c.beginPath();
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){let v=cell(y*cols+x,x,y,cols,rows,p,opts.reverse);const s=step*v.scale;if(s>.05)c.rect(x*step+(step-s)/2,y*step+(step-s)/2,s+.7,s+.7)}
    c.fill();
    c.fillStyle=light;c.beginPath();
    const power=Math.sin(Math.PI*p);
    for(let i=0;i<(cw<700?620:1800);i++){
     const a=hash(i*7+1),b=hash(i*7+2),z=hash(i*7+3),k=hash(i*7+4);
     const dir=opts.reverse?-1:1,front=(opts.reverse?1-p:p)*cw;
     const x=front+dir*(a-.5)*cw*.55*power+Math.sin(b*16+p*9)*45*power;
     const y=b*ch+Math.cos(a*12+p*7)*85*power;
     const s=(1+z*2.7)*power;if(s<.25)continue;
     c.moveTo(x,y);c.lineTo(x-dir*(5+k*25)*power,y+Math.sin(b*12+p*4)*9*power);c.lineTo(x+s,y+s);c.closePath();
    }c.globalAlpha=.82*power;c.fill();c.globalAlpha=1;
    if(p>=1){finish(true);return}raf=requestAnimationFrame(frame);
   }catch{finish(true)}
  }
  raf=requestAnimationFrame(frame);return job;
 }
 g.FieldScrollSeams=Object.freeze({progress,pose,depart,cell,transition});
})(globalThis);
