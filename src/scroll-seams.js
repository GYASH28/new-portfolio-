/* Pure, reversible chapter-seam geometry. All animation is driven by actual scroll position. */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 function progress(top,y,h){return clamp((y+h-top)/Math.max(1,h))}
 function pose(p,index){
  p=clamp(p);
  // The leading edge is cut at an editorial angle only while entering.
  const bow=Math.sin(Math.PI*p)*Math.min(1,p*5)*46;
  return {a:index%2?bow:bow*.18,b:index%2?bow*.18:bow,arrive:1-ease(p)};
 }
 function depart(p){return ease(p)}
 g.FieldScrollSeams=Object.freeze({progress,pose,depart});
})(globalThis);
