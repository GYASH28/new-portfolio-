/* Field Notes: continuous color field and independent route animation. */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function hash(n){let x=(n|0)^0x9e3779b9;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296}
 function progress(top,y,h){return clamp((y+h-top)/Math.max(1,h))}
 // One continuous color field, behind the actual page content. All stops are
 // deliberately light enough for a stable dark foreground (no contrast flip).
 const palettes=['#ffffff','#efd1a0','#b9d6c7','#ebbcaa','#bcd3df','#d8cce7','#eed9b8','#f5e8d3','#f9f6ef'];
 const alt=['#ffffff','#e7c79c','#c9dfd7','#f0c7b6','#c6dbea','#e1d3e9','#f2dfc3','#f4eadc','#fbf8f2'];
 const lerp=(a,b,t)=>a+(b-a)*t;
 function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
 function blend(a,b,t){const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')}
 function timeline(tops,h,heroHeight,origin){
  h=Math.max(1,h);
  const firstEnd=Math.max(h*.34,Math.min(h*.76,Math.max(0,heroHeight-h)*.90));
  const events=[{start:h*.025,end:firstEnd,from:0,to:1,x:origin.x,y:origin.y}];
  for(let i=1;i<tops.length;i++){
   const prev=events.at(-1),start=Math.max(prev.end,tops[i]-h*.74),end=Math.max(start+h*.20,tops[i]+h*.10);
   events.push({start,end,from:i,to:i+1,x:i%2?.26:.74,y:i%3===0?.31:.67});
  }
  return events;
 }
 function sample(y,w,h,events,paper=false,off=false){
  const colors=paper?alt:palettes;
  let e=events[0],p=0;
  if(!e)return {base:colors[0],next:colors[0],wash:colors[0],radius:0,x:.5,y:.5,progress:0,chapter:0};
  for(const event of events){if(y>=event.start)e=event;else break}
  p=clamp((y-e.start)/Math.max(1,e.end-e.start));
  const from=colors[Math.min(e.from,colors.length-1)],to=colors[Math.min(e.to,colors.length-1)];
  const q=off?(p<.5?0:1):ease(p);
  const x=e.x,y0=e.y,reach=Math.hypot(Math.max(x,1-x)*w,Math.max(y0,1-y0)*h);
  // The radius starts at the actual sun center and finishes beyond all corners.
  // A feathered edge avoids a hard circle or a separate decorative strip.
  const radius=q===0?0:q===1?reach*1.92:reach*1.92*Math.pow(q,.88);
  return {base:q===1?to:from,next:to,wash:blend(from,to,q),radius,x,y:y0,progress:q,chapter:e.to};
 }
 function luminance(hex){const r=rgb(hex).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*r[0]+.7152*r[1]+.0722*r[2]}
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
 g.FieldScrollSeams=Object.freeze({progress,palettes,alt,blend,timeline,sample,luminance,cell,transition});
})(globalThis);
