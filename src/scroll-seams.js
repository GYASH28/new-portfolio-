/* Field Notes: Pigment Journey and independent route animation. */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function hash(n){let x=(n|0)^0x9e3779b9;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296}
 function progress(top,y,h){return clamp((y+h-top)/Math.max(1,h))}
 // Pigment Journey: actual chapter surfaces, not inserted transition panels.
 const mix=(a,b,t)=>a+(b-a)*t;
 function rgb(s){
  s=String(s).trim();
  const hex=/^#([0-9a-f]{6})$/i.exec(s);if(hex)return [0,2,4].map(i=>parseInt(hex[1].slice(i,i+2),16));
  const short=/^#([0-9a-f]{3})$/i.exec(s);if(short)return [...short[1]].map(c=>parseInt(c+c,16));
  const m=s.match(/\d+(?:\.\d+)?/g);return m&&m.length>=3?m.slice(0,3).map(Number):[20,43,44];
 }
 function blend(a,b,t){const A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.round(mix(v,B[i],clamp(t))).toString(16).padStart(2,'0')).join('')}
 function luma(s){const a=rgb(s).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return a[0]*.2126+a[1]*.7152+a[2]*.0722}
 function contrast(a,b){const x=luma(a),y=luma(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
 function safeStart(from,to,ink){
  // Preserve the authored ink polarity. The outgoing color informs the hue,
  // but never sacrifices the receiving chapter's text contrast.
  const minimum=Math.min(contrast(to,ink),7);
  let lo=0,hi=1;
  for(let i=0;i<16;i++){const t=(lo+hi)/2;if(contrast(blend(to,from,t),ink)>=minimum)lo=t;else hi=t}
  return blend(to,from,lo*.95);
 }
 // White paper -> organic tinted bloom -> fully saturated destination.
 // Dark hues complete coverage before deepening, so a mixed light/dark
 // background never requires conflicting foreground colors.
 function whiteFirst(p,to){
  p=clamp(p);
  const dark=luma(to)<.32;
  const tint=dark?safeStart(to,'#ffffff','#142b2c'):to;
  const morph=clamp((p-.32)/.48);
  const deepen=ease((p-.80)/.20);
  const surface=p<.80?'#ffffff':blend(tint,to,deepen);
  const ink=luma(surface)>=.179?'#000000':'#ffffff';
  return {surface,tint,morph,ink,visible:p>.32&&p<.80,done:p>=1,
   accent:ink==='#ffffff'?'#ffffff':'#142b2c',light:ink==='#000000'};
 }
 function arrival(top,y,h,first=false,nav=0){
  // The first route surface is completely white at scroll zero. Later
  // surfaces get a white lead-in, even when the next chapter peeks in.
  return clamp(first?(y-Math.max(0,top-nav))/Math.max(1,h*.70):(y+h*.74-top)/Math.max(1,h*.68));
 }
 // One recurring amber seed. Adjacent chapters use the same boundary x;
 // the path is a pure function of scroll, including reverse and fast jumps.
 function traverse(p,w,h,index=0,origin=.72){
  p=clamp(p);const start=index===0?origin:(index%2?.27:.73),end=index%2?.73:.27;
  const x=mix(start,end,ease(p))+Math.sin(p*Math.PI*2)*.055;
  const y=h*(p+.045*Math.sin(p*Math.PI*4)*Math.sin(p*Math.PI));
  const radius=Math.max(8,Math.min(22,w*.019));
  const squash=1+.18*Math.sin(p*Math.PI*4)*Math.sin(p*Math.PI);
  return {x:x*w,y,rx:radius*squash,ry:radius/squash};
 }
 function sunExit(top,y,h){return ease((y-(top-h*1.17))/Math.max(1,h*.27))}
 function pose(p,w,h,index=0,origin=.72,seed=null){
  p=clamp(p);w=Math.max(1,w);h=Math.max(1,h);
  const grow=ease((p-.065)/.90),motion=ease(p/.84);
  const x0=(index===0?origin:index%2?.24:.76)*w;
  const cx=seed?seed.x:mix(x0,w*(index%2?.57:.43),motion),cy=seed?seed.y:mix(Math.min(30,h*.04),h*.42,motion);
  const stretch=mix(.42,.95,ease(p/.62));
  const reach=Math.max(...[[0,0],[w,0],[0,h],[w,h]].map(([x,y])=>Math.hypot(x-cx,(y-cy)/stretch)));
  const radius=mix(5,reach*1.34,grow),energy=Math.sin(Math.PI*p)**1.5;
  function field(extra){
   const points=[];
   for(let i=0;i<96;i++){
    const a=i/96*Math.PI*2,noise=1+energy*(.105*Math.sin(a*3+index*.72-p*3.5)+.045*Math.cos(a*5+p*3+index));
    const r=(radius+extra)*noise;
    points.push((cx+Math.cos(a)*r).toFixed(2)+' '+(cy+Math.sin(a)*r*stretch).toFixed(2));
   }
   return 'M'+points.join('L')+'Z';
  }
  // A shallow continuous lip of the previous surface, inside the existing
  // top padding. It pulls back as the pigment takes over; never masks text.
  const cap=Math.min(34,h*.047)*(1-ease((p-.16)/.80)),bend=cap*.82;
  const capPath='M0 0H'+w+'V'+(cap*.85).toFixed(2)+' C'+(w*.74).toFixed(2)+' '+(cap+bend).toFixed(2)+' '+(w*.25).toFixed(2)+' '+(cap-bend).toFixed(2)+' 0 '+cap.toFixed(2)+'Z';
  return {field:field(0),rim:field(Math.min(13,w*.012)*energy),cap:capPath,x:cx,y:cy,energy,seedMix:ease(p/.15),progress:p,done:p>=1};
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
 g.FieldScrollSeams=Object.freeze({progress,blend,luma,contrast,safeStart,whiteFirst,arrival,traverse,sunExit,pose,cell,transition});
})(globalThis);
