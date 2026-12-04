/* Scroll-driven ink dispersal. The same seeded field is sampled on forward and reverse scroll.
   Mask fragments are real pieces of the incoming DOM; a thin canvas carries airborne grains. */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function progress(top,y,h){return clamp((y+h-top)/Math.max(1,h))}
 function pose(p){p=clamp(p);const envelope=Math.sin(Math.PI*p)**1.1;return {active:p>.035&&p<.965,band:Math.round(188*envelope),energy:envelope}}
 function depart(p){return ease(p)}
 function hash(n){let x=(n|0)^0x9e3779b9;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296}
 function texture(w=256,h=40){
  const out=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const t=y/(h-1),wave=.045*Math.sin(x*.095)+.035*Math.sin(x*.21);
   const chance=ease((t+wave-.07)/.87);
   const r=hash(x+y*w),i=(y*w+x)*4;
   out[i]=out[i+1]=out[i+2]=255;
   out[i+3]=y===h-1?255:y===0?0:r<chance?255:0;
  }
  return out;
 }
 function grain(i,p,index,width,small=false){
  const a=hash(i*11+index*7919),b=hash(i*11+1+index*7919),c=hash(i*11+2+index*7919),d=hash(i*11+3+index*7919),e=hash(i*11+4+index*7919);
  const q=pose(p),range=(small?70:170)*q.energy;
  const spread=(b-.68)*range;
  return {x:a*width+Math.sin(p*4+c*6.283)*range*.16,y:spread+Math.sin(p*3+d*6.283)*range*.16,size:(.9+e**2*(small?2.5:4.4))*q.energy,alpha:q.energy*(.24+.68*c)*(1-Math.min(1,Math.abs(b-.65)*1.05)),kind:i%17===0?2:i%5===0?1:0};
 }
 let canvas=null,ctx=null,owner=null,w=0,h=0,dpr=1,stamp='',maskUrl='',lastCount=0;
 function prepare(main,width,height){
  if(!g.document)return;
  try{
   if(!maskUrl){
    const t=document.createElement('canvas');t.width=256;t.height=40;
    const c=t.getContext('2d');if(!c)return;
    const im=c.createImageData(t.width,t.height);im.data.set(texture());c.putImageData(im,0,0);maskUrl='url("'+t.toDataURL('image/png')+'")';
   }
   if(owner!==main){dispose();owner=main;canvas=document.createElement('canvas');canvas.className='fn-seam-grains';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;document.body.append(canvas);ctx=canvas.getContext('2d',{alpha:true});}
   main.style.setProperty('--fn-grain-mask',maskUrl);
   const nextWidth=Math.max(1,Math.round(width)),nextHeight=height<701||width<1051?148:310;
   if(w!==nextWidth||h!==nextHeight){w=nextWidth;h=nextHeight;dpr=Math.min(1.25,g.devicePixelRatio||1);canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx?.setTransform(dpr,0,0,dpr,0,0);stamp=''}
  }catch(err){dispose()}
 }
 function paint(active,enabled){
  if(!canvas||!ctx)return;
  if(!active||!enabled){if(!canvas.hidden){canvas.hidden=true;ctx.clearRect(0,0,w,h)}stamp='';lastCount=0;return}
  const {q,index,top,paper}=active;
  const key=index+':'+Math.round(q*600)+':'+Math.round(top)+':'+paper;
  if(stamp===key)return;stamp=key;
  const small=w<1051||g.innerHeight<701;
  const count=Math.min(small?380:1250,Math.round(w*(small?.85:.86)));
  const colors=paper?['#e6d9bd','#a89672','#bd633f']:['#24403e','#73877c','#eeb44c'];
  canvas.hidden=false;canvas.style.transform='translate3d(0,'+Math.round(top-h*.54)+'px,0)';
  ctx.clearRect(0,0,w,h);
  let painted=0;
  for(let i=0;i<count;i++){
   const v=grain(i,q,index,w,small);if(v.size<.35)continue;
   ctx.globalAlpha=v.alpha;ctx.fillStyle=colors[v.kind];ctx.fillRect(Math.round(v.x),Math.round(h*.54+v.y),v.size*(v.kind===2?1.7:1),Math.max(.7,v.size*.72));painted++;
  }
  ctx.globalAlpha=1;canvas.dataset.particles=String(painted);lastCount=painted;
 }
 function dispose(){canvas?.remove();canvas=null;ctx=null;owner?.style.removeProperty('--fn-grain-mask');owner=null;w=h=0;stamp='';lastCount=0}
 g.FieldScrollSeams=Object.freeze({progress,pose,depart,texture,grain,prepare,paint,dispose});
})(globalThis);
