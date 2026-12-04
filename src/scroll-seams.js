/* Field Notes: living pigment scroll narrative and independent route animation. */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function hash(n){let x=(n|0)^0x9e3779b9;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296}
 function progress(top,y,h){return clamp((y+h-top)/Math.max(1,h))}
 // Living pigment. The geometry is local to each chapter connection, never a
 // viewport overlay. One object changes from a disc to a ribbon to a signal.
 const mix=(a,b,t)=>a+(b-a)*t, fmt=n=>Number(n.toFixed(2));
 function lightColor(color){const hex=/^#([0-9a-f]{6})$/i.exec(color);const rgb=hex?[0,2,4].map(i=>parseInt(hex[1].slice(i,i+2),16)):color.match(/\d+(?:\.\d+)?/g)?.slice(0,3).map(Number);if(!rgb||rgb.length<3)return false;return (.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])>135}
 function seamProgress(top,y,h,height){return clamp((y+h*.86-top)/Math.max(1,height+h*.54))}
 function ports(index,w,origin=.72){
  const gutter=Math.max(13,Math.min(36,w*.026));
  return {from:index===0?clamp(origin)*w:index%2?gutter:w-gutter,to:index%2?w-gutter:gutter};
 }
 function shape(t,w,h,index,origin){
  const {from,to}=ports(index,w,origin);
  // Each connection has a unique rhythm, but matching ports across chapters.
  // All centerlines stay monotonic in vertical space, with straight tangents.
  const mode=index%3;
  let s;
  if(mode===1){s=ease(t)+.035*Math.sin(t*Math.PI*4)*Math.sin(t*Math.PI)**2}
  else if(mode===2){s=ease(t);s+=Math.sin(Math.PI*t*2)*Math.sin(Math.PI*t)**2*.055}
  else{s=ease(t)}
  return {x:mix(from,to,clamp(s)),y:h*t};
 }
 function pathFor(points){return points.length?'M'+points.map(p=>fmt(p.x)+' '+fmt(p.y)).join('L'):''}
 function pose(p,w,h,index=0,origin=.72){
  p=clamp(p);w=Math.max(1,w);h=Math.max(1,h);
  const travel=ease(p),full=shape(travel,w,h,index,origin);
  const envelope=Math.sin(Math.PI*p)**1.2;
  const width=Math.min(w*.075,h*.16,80),core=2.1+width*envelope;
  const extent=Math.max(.0001,travel);
  const left=[],right=[],center=[];
  const n=72;
  for(let k=0;k<=n;k++){
   const t=extent*k/n,z=shape(t,w,h,index,origin),f=shape(Math.min(1,t+.001),w,h,index,origin),g=shape(Math.max(0,t-.001),w,h,index,origin);
   const dx=f.x-g.x,dy=f.y-g.y,l=Math.hypot(dx,dy)||1;
   const wave=Math.sin(Math.PI*k/n)**1.65;
   const margin=Math.max(1,Math.min(z.x,w-z.x));const thickness=Math.min(margin*.64,1.3+core*wave*(.80+.20*Math.cos(t*5.2+index*.6)));
   left.push({x:z.x-dy/l*thickness,y:z.y+dx/l*thickness});
   right.push({x:z.x+dy/l*thickness,y:z.y-dx/l*thickness});center.push(z);
  }
  const ribbon=pathFor(left)+right.reverse().map(v=>'L'+fmt(v.x)+' '+fmt(v.y)).join('')+'Z';
  // Destination pigment rises with the moving seed. Both ends always meet
  // the adjoining chapter's true background; no gradient separator.
  const front= h*(.90-.80*travel),amp=Math.min(h*.17,65)*(.20+.80*envelope);
  const y1=Math.max(1,Math.min(h-1,front+Math.sin(index*1.9+.4)*amp));
  const y2=Math.max(1,Math.min(h-1,front-Math.cos(index*1.2)*amp));
  const colorField='M0 '+fmt(y1)+' C'+fmt(w*.30)+' '+fmt(front+amp*1.65)+' '+fmt(w*.67)+' '+fmt(front-amp*1.45)+' '+fmt(w)+' '+fmt(y2)+' V'+fmt(h)+' H0Z';
  const pigment= 'M0 '+fmt(Math.max(0,y1-amp*.20))+' C'+fmt(w*.30)+' '+fmt(front+amp*1.27)+' '+fmt(w*.67)+' '+fmt(front-amp*1.73)+' '+fmt(w)+' '+fmt(Math.max(0,y2-amp*.20))+' L'+fmt(w)+' '+fmt(y2)+' C'+fmt(w*.67)+' '+fmt(front-amp*1.45)+' '+fmt(w*.30)+' '+fmt(front+amp*1.65)+' 0 '+fmt(y1)+'Z';
  const nodeR=mix(Math.min(w*.035,h*.095,28),4.2,ease(p/.88));
  const squareness=2+6*ease((p-.56)/.35),nodes=[];
  for(let i=0;i<40;i++){const a=i/40*Math.PI*2,c=Math.cos(a),s=Math.sin(a);nodes.push({x:full.x+Math.sign(c)*Math.abs(c)**(2/squareness)*nodeR,y:Math.max(nodeR,Math.min(h-nodeR,full.y))+Math.sign(s)*Math.abs(s)**(2/squareness)*nodeR})}
  // Small PCB branches emerge from the same stroke, rather than spawning
  // unrelated particles. They never extend beyond this decorative seam.
  let branches='';const terminals=[];
  if(index>0){
   for(let k=0;k<3;k++){
    const at=.28+k*.19,v=shape(at,w,h,index,origin),f=ease((travel-at)/.13);
    const dir=k%2?1:-1,run=Math.min(w*.105,108)*f,drop=Math.min(h*.10,25)*f;
    const x= Math.max(6,Math.min(w-6,v.x+dir*run)),y=Math.min(h-6,v.y+drop);
    branches+='M'+fmt(v.x)+' '+fmt(v.y)+' L'+fmt(mix(v.x,x,.55))+' '+fmt(y)+' H'+fmt(x);
    terminals.push({x,y,r:3.3*f});
   }
  }
  return {ribbon,center:pathFor(center),colorField,pigment,node:pathFor(nodes)+'Z',branches,terminals,x:full.x,y:full.y,energy:envelope,travel,width:core};
 }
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
 g.FieldScrollSeams=Object.freeze({progress,lightColor,seamProgress,ports,pose,cell,transition});
})(globalThis);
