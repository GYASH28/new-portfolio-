/* Field Notes: one coherent particle vocabulary for scroll and route changes.
   Deterministic particle trajectories, no filters or screenshot clones. */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function hash(n){let x=(n|0)^0x9e3779b9;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296}
 function progress(top,y,h){return clamp((y+h-top)/Math.max(1,h))}
 function pose(p){p=clamp(p);return {active:p>.035&&p<.965,energy:Math.sin(Math.PI*p)**1.4}}
 function depart(p){return ease(p)}
 // Every grain is transported from a wide ribbon into a single twisting filament,
 // then unfurls into the next composition. The same positions replay in reverse.
 function grain(i,p,index,w,h,small=false){
  const a=hash(i*13+index*7919),b=hash(i*13+1+index*7919),c=hash(i*13+2+index*7919),d=hash(i*13+3+index*7919),e=hash(i*13+4+index*7919);
  const q=pose(p).energy, fold=ease(1-Math.abs(2*p-1)),phi=a*Math.PI*2;
  const strand=i%7,angle=phi+Math.PI*(p*2.4+strand*.055);
  const startX=a*w,endX=w*(.15+.7*a),spine=w*(.10+.80*a);
  const radius=(small?34:Math.min(h*.24,180))*(.28+.72*Math.sin(Math.PI*a));
  const x=(1-fold)*(startX+(endX-startX)*p)+fold*(spine+Math.cos(angle)*radius*.25)+(b-.5)*q*16;
  const y=(1-fold)*(b-.5)*h*.20+fold*(Math.sin(angle)*radius+Math.sin(a*Math.PI*2+p*5)*h*.105)+(d-.5)*q*19;
  const z=(1+Math.cos(angle))*.5;
  return {x,y,size:(.8+z*2.2+e**3*2.4)*q,alpha:q*(.28+.64*z)*(.65+.35*c),kind:i%23===0?2:strand===0?1:0,tailX:Math.cos(angle)*q*(3+z*12),tailY:Math.sin(angle)*q*(3+z*12)};
 }
 let canvas=null,ctx=null,w=0,h=0,stamp='';
 function prepare(main,width,height){
  if(!g.document)return;
  try{
   if(!canvas){canvas=document.createElement('canvas');canvas.className='fn-seam-grains';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;document.body.append(canvas);ctx=canvas.getContext('2d',{alpha:true})}
   if(!ctx){dispose();return}
   const nw=Math.max(1,Math.round(width)),nh=Math.max(1,Math.round(height));
   if(w!==nw||h!==nh){w=nw;h=nh;const dpr=Math.min(1.25,g.devicePixelRatio||1);canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);stamp=''}
  }catch{dispose()}
 }
 function paint(active,enabled){
  if(!ctx||!canvas)return;
  if(!active||!enabled){if(!canvas.hidden){canvas.hidden=true;ctx.clearRect(0,0,w,h)}stamp='';return}
  const {q,index,top,paper}=active,key=index+':'+Math.round(q*1000)+':'+Math.round(top)+':'+paper;
  if(stamp===key)return;stamp=key;canvas.hidden=false;ctx.clearRect(0,0,w,h);
  const small=w<1051||h<701,count=Math.min(small?950:3400,Math.round(w*(small?2.1:2.6)));
  const palette=paper?['#bc8b43','#f1dfb5','#a94e30']:['#e3c17e','#aabcb1','#f7ead1'];
  const baseline=top+(Math.sin(Math.PI*q)*h*.07);
  // Three batched paths; a continuous 3D ribbon rather than random dots at a mask edge.
  const paths=[new Path2D(),new Path2D(),new Path2D()];
  for(let i=0;i<count;i++){const v=grain(i,q,index,w,h,small);if(v.size<.3)continue;
   const path=paths[v.kind],yy=baseline+v.y,xx=v.x,s=v.size;path.moveTo(xx,yy);path.lineTo(xx-v.tailX,yy-v.tailY);path.lineTo(xx+s,yy+s);path.closePath();path.rect(xx,yy,s,s*.8);
  }
  for(let k=0;k<3;k++){ctx.fillStyle=palette[k];ctx.globalAlpha=k===0?.72:.88;ctx.fill(paths[k])}
  ctx.globalAlpha=1;canvas.dataset.particles=String(count);
 }
 function dispose(){canvas?.remove();canvas=null;ctx=null;w=h=0;stamp=''}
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
 g.FieldScrollSeams=Object.freeze({progress,pose,depart,grain,cell,prepare,paint,dispose,transition});
})(globalThis);
