/* Full-bleed living particle field. Original Field Notes art remains untouched.
   One shared scheduler; no external library, layout reads or per-frame DOM churn. */
(function(g){
 'use strict';
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const TAU=Math.PI*2;
 function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967295}
 let canvas=null,ctx=null,rendered=false,w=0,h=0,points=[],clock=0,lastPaint=-1,px=-1000,py=-1000,active=false,wasOff=false,frame=0;
 function mount(hero){
  clean();canvas=hero?.querySelector('.fn-hero-particles')||null;
 }
 function clean(){canvas=null;ctx=null;rendered=false;points=[];w=h=clock=frame=0;lastPaint=-1;px=py=-1000;active=wasOff=false}
 function measure(rect){
  rendered=!!(rect?.width&&rect.height&&canvas?.getClientRects().length);
  if(!rendered)return;
  ctx??=canvas.getContext('2d',{alpha:true});
  if(!ctx)return;
  const W=Math.round(rect.width),H=Math.round(rect.height);
  if(W===w&&H===h)return;
  w=W;h=H;const dpr=Math.min(g.devicePixelRatio||1,1.25);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  // A fine spatial field of living pinpoints and a sparse drifting dust layer.
  const spacing=Math.max(w<600?22:37,Math.sqrt(w*h/640));
  const cols=Math.ceil(w/spacing),rows=Math.ceil(h/spacing);points=[];
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const n=j*cols+i+13,r=hash(n*5),q=hash(n*7);
   points.push({x:(i+.1+hash(n*11)*.8)*spacing,y:(j+.1+hash(n*17)*.8)*spacing,r:.75+r*.90,a:.30+q*.38,s:1.1+hash(n*23)*1.7,phase:hash(n*31)*TAU,dx:9+hash(n*41)*15,dy:-5-hash(n*47)*11,light:hash(n*53)>.38,dust:false});
  }
  const dust=Math.min(120,Math.max(70,Math.round(w*h/10000)));
  for(let i=0;i<dust;i++){const n=i+91013;points.push({x:hash(n*7)*w,y:hash(n*13)*h,r:1.25+hash(n*23)*1.35,a:.40+hash(n*29)*.40,s:.9+hash(n*31)*1.2,phase:hash(n*37)*TAU,dx:12+hash(n*41)*28,dy:-14-hash(n*47)*30,light:hash(n*53)>.2,dust:true})}
  canvas.dataset.particleCount=String(points.length);lastPaint=-1;
 }
 function paint(t,dt,pointer,rect,off,theme,visible,scrolling=false){
  if(!rendered||!ctx||!w||!h||!visible)return;
  if(off&&wasOff&&lastPaint>=0)return;
  if(!off&&lastPaint>=0&&t-lastPaint<(scrolling?33:24))return;
  if(!off)clock+=Math.min(100,Math.max(0,lastPaint<0?dt:t-lastPaint))/1000;
  const mouse=!off&&pointer?.active&&rect&&pointer.x>=rect.left&&pointer.x<=rect.right&&pointer.y>=rect.top&&pointer.y<=rect.bottom;
  if(mouse){const tx=pointer.x-rect.left,ty=pointer.y-rect.top;if(!active){px=tx;py=ty}const q=1-Math.exp(-Math.max(1,dt)/100);px+=(tx-px)*q;py+=(ty-py)*q;active=true}else active=false;
  wasOff=off;lastPaint=t;ctx.clearRect(0,0,w,h);
  const paper=theme==='paper',mobile=w<600,boundary=mobile?.54:.52;
  const colors=['#142b2c','#fff7e6','#eeb44c'];
  const batches=Array.from({length:18},()=>[]);
  for(const p of points){
   let x=p.x,y=p.y;const angle=clock*p.s+p.phase;
   const waveX=Math.sin(angle*.45+y*.012)*(p.dust?14:8),waveY=Math.cos(angle*.39+x*.008)*(p.dust?9:5);
   x=((x+clock*p.dx+waveX)%w+w)%w;y=((y+clock*p.dy+waveY)%h+h)%h;
   let strength=0;
   if(active){const dx=x-px,dy=y-py,d2=dx*dx+dy*dy;if(d2<180*180){const d=Math.sqrt(d2)||1;strength=(1-d/180)**2;x+=dx/d*strength*42;y+=dy/d*strength*15}}
   const isPaper=(mobile?y/h:x/w)<boundary;
   const dark=isPaper!==paper;
   const col=p.dust&&p.r>2.15&&!isPaper?2:dark?(p.light?0:1):(p.light?1:0);
   const alpha=clamp(p.a*(.72+.28*Math.sin(angle))+.22*strength,0,.86)*(off?.68:1),bucket=Math.min(5,Math.round(alpha*5));
   const r=p.r*(1+.18*Math.sin(angle*.7));if(bucket>0)batches[col*6+bucket].push(x-r/2,y-r/2,r);
  }
  for(let c=0;c<3;c++){ctx.fillStyle=colors[c];for(let b=1;b<6;b++){const a=batches[c*6+b];if(!a.length)continue;ctx.globalAlpha=b/5;ctx.beginPath();for(let i=0;i<a.length;i+=3)ctx.rect(a[i],a[i+1],a[i+2],a[i+2]);ctx.fill()}}
  ctx.globalAlpha=1;canvas.dataset.particleFrame=String(++frame);
 }
 g.FieldHeroParticles=Object.freeze({mount,measure,paint,clean});
})(globalThis);
