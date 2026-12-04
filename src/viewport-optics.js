/* Scroll optics are attached to the viewport, never to an individual scene.
   Backdrop sampling is a visual overlay: no scroll container, transform or filter on main. */
(function(g){
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function edgeMap(size=128){
  const out=new Uint8ClampedArray(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=2*x/(size-1)-1,v=2*y/(size-1)-1,r=Math.max(Math.abs(u),Math.abs(v));
   // A wide neutral central rectangle; gently curved peripheral field.
   const e=smooth((r-.62)/.38)*Math.max(0,1-r**12);
   const k=(y*size+x)*4;
   out[k]=Math.round(128+110*u*e);out[k+1]=Math.round(128+110*v*e);out[k+2]=128;out[k+3]=255;
  }return out;
 }
 function strength(velocity,mobile=false){
  const v=Math.abs(Number.isFinite(velocity)?velocity:0);
  if(v<.12)return 0;
  return (mobile?.19:.30)*smooth(v/24);
 }
 let overlay=null,displace=null,last=0,failed=false;
 function init(){
  if(overlay||failed||!g.document)return;
  const d=g.document,css=g.CSS;
  if(!css?.supports?.('backdrop-filter','url(#fn-viewport-edge)')&&!css?.supports?.('-webkit-backdrop-filter','url(#fn-viewport-edge)')){failed=true;return}
  try{
   const size=128,canvas=d.createElement('canvas');canvas.width=canvas.height=size;
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas unavailable');
   const map=ctx.createImageData(size,size);map.data.set(edgeMap(size));ctx.putImageData(map,0,0);
   const defs=d.createElement('div');defs.className='viewport-optics-defs';defs.setAttribute('aria-hidden','true');
   defs.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" focusable="false"><defs><filter id="fn-viewport-edge" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" primitiveUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feImage x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="edgeField"/><feDisplacementMap in="SourceGraphic" in2="edgeField" xChannelSelector="R" yChannelSelector="G" scale="0"/></filter></defs></svg>';
   defs.querySelector('feImage').setAttribute('href',canvas.toDataURL('image/png'));
   displace=defs.querySelector('feDisplacementMap');
   overlay=d.createElement('div');overlay.id='viewport-optics';overlay.setAttribute('aria-hidden','true');d.body.append(defs,overlay);
  }catch(err){failed=true;overlay=null;displace=null}
 }
 function reset(){if(overlay){overlay.classList.remove('is-active');displace.setAttribute('scale','0');overlay.dataset.strength='0';last=0}}
 function update(velocity,off){
  if(failed||!g.document)return;
  const d=g.document;
  if(off||d.hidden||d.documentElement.classList.contains('paused')||d.querySelector('dialog[open],.fn-intro,.fn-open')){reset();return}
  const value=Math.round(strength(velocity,g.innerWidth<=760)*250)/250;
  if(value<=.004){if(last!==0)reset();return}
  if(!overlay)init();if(!overlay||last===value)return;
  last=value;displace.setAttribute('scale',String(value));overlay.dataset.strength=String(value);overlay.classList.add('is-active');
 }
 g.FieldViewportOptics=Object.freeze({edgeMap,strength,update,reset});
 if(g.document)g.document.addEventListener('visibilitychange',()=>{if(g.document.hidden)reset()});
})(globalThis);
