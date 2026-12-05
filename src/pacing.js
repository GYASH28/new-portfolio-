/* Field Notes editorial motion score. Pure, reversible, frame-rate independent.
 * Scroll distance determines pacing; input is never captured or delayed.
 * Readable station centres slow down, movement between them carries momentum.
 */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 function station(p,count,entry=.10,exit=.09){
  const q=clamp((p-entry)/(1-entry-exit)),n=Math.max(1,count-1),x=q*n;
  const k=Math.min(n-1,Math.floor(x)),t=x-k;
  // Positive continuous velocity at internal joins; never a forced snap.
  return clamp((k+t-.66*Math.sin(2*Math.PI*t)/(2*Math.PI))/n);
 }
 const score=[[0,0],[.085,.035],[.24,.21],[.36,.30],[.49,.45],[.65,.56],[.78,.75],[.91,.91],[1,1]];
 function story(p){
  p=clamp(p);
  for(let i=1;i<score.length;i++){
   const a=score[i-1],b=score[i];if(p>b[0])continue;
   const d=b[0]-a[0],t=clamp((p-a[0])/d),s=(b[1]-a[1])/d;
   const l=i>1?(a[1]-score[i-2][1])/(a[0]-score[i-2][0]):s;
   const r=i+1<score.length?(score[i+1][1]-b[1])/(score[i+1][0]-b[0]):s;
   const m0=2*l*s/(l+s),m1=2*r*s/(r+s);
   return a[1]+(b[1]-a[1])*t+t*(1-t)*((1-t)*(d*m0-(b[1]-a[1]))+t*((b[1]-a[1])-d*m1));
  }
  return 1;
 }
 function reveal(y,h,top){return smooth((y+h*.87-top)/(h*.47))}
 g.FieldPacing=Object.freeze({station,story,reveal});
})(globalThis);
