/* Askane-inspired portrait stipple, drawn once from our existing photograph.
 * No lens changes, animation loop, new portrait asset, or remote dependency. */
(function(g){
 'use strict';
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 function hash(x,y){let n=Math.imul(x+19,374761393)+Math.imul(y+31,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295}
 function stipple(data,w,h){
  const dark=[15,24,24],light=[245,239,223];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4;if(data[i+3]===0)continue;
   const l=(.2126*data[i]+.7152*data[i+1]+.0722*data[i+2])/255;
   // Retain deep shadows and readable facial detail. A deterministic fine
   // grain plus a weaker 2px grain gives an engraved, not checkerboard, finish.
   const tone=clamp((l-.055)*1.19),noise=hash(x,y)*.82+hash(x>>1,y>>1)*.18;
   const binary=noise<tone?1:0;
   const v=mix(tone,binary,.90);
   for(let c=0;c<3;c++)data[i+c]=Math.round(mix(dark[c],light[c],v));
  }
  return data;
 }
 function mount(frame){
  if(!frame||frame.dataset.textureReady||frame.querySelector('.fn-portrait-stipple'))return;
  const source=frame.querySelector('.cover-photo');if(!source)return;
  const draw=()=>{
   if(!frame.isConnected||!source.naturalWidth||frame.dataset.textureReady)return;
   try{
    const canvas=document.createElement('canvas'),w=Math.min(1200,source.naturalWidth),h=Math.round(w*source.naturalHeight/source.naturalWidth);
    canvas.width=w;canvas.height=h;canvas.className='fn-portrait-stipple';canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return;
    ctx.drawImage(source,0,0,w,h);const pixels=ctx.getImageData(0,0,w,h);stipple(pixels.data,w,h);ctx.putImageData(pixels,0,0);
    source.after(canvas);frame.dataset.textureReady='true';
   }catch(err){console.warn('Portrait texture fallback',err)}
  };
  if(source.complete&&source.naturalWidth)draw();else source.addEventListener('load',draw,{once:true});
 }
 g.FieldPortraitTexture=Object.freeze({mount,stipple});
})(globalThis);
