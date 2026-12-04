/* Pure timeline, used by app.js and the regression tests. Native scroll remains in control. */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const phase=(p,a,b)=>ease((p-a)/(b-a));
 const beats=[{id:'ideas',from:.004,to:.30},{id:'build',from:.30,to:.64},{id:'systems',from:.64,to:.90},{id:'handoff',from:.90,to:1}];
 const steps=[
 [0,'idle','Always in the making.'],[.004,'question','What should an assistant understand?'],[.08,'intent','A workspace for working with agents.'],[.16,'draft','Make the problem visible.'],[.24,'proof','From question to working system.'],[.32,'learn','One academic system.'],[.40,'learning','Connect practice to the learner’s context.'],[.48,'wire','Imagine it. Wire it.'],[.56,'build','Turn a circuit description into a builder.'],[.64,'system','Question → sketch → build → test.'],[.72,'living','Built from curiosity.'],[.80,'refine','Refined through iteration.'],[.88,'handoff','From question to working system.'],[.96,'next','Explore the selected work.']];
 function sample(p){
  p=clamp(p);
  const beat=beats.find(x=>p>=x.from&&p<x.to)?.id||(p>=.90?'handoff':'idle');
  let step=steps[0];for(const item of steps){if(p>=item[0])step=item;else break}
  const f1=phase(p,.30,.38),f2=phase(p,.46,.54);
  const weights=[1-f1,f1*(1-f2),f2];
  const project=weights.indexOf(Math.max(...weights));
  return {p,beat,step:step[1],note:step[2],project,weights,flip:Math.max(4*f1*(1-f1),4*f2*(1-f2)),b1:phase(p,0,.30),b2:phase(p,.30,.64),b3:phase(p,.64,.90),b4:phase(p,.90,1),ink:phase(p,0,.22)*(1-phase(p,.64,.87)),lift:phase(p,.04,.28)*(1-phase(p,.91,1)),trace:phase(p,.82,1)};
 }

 // Camera blocking: clear poses rather than tiny additive offsets.
 const poses=[
  [0,1,0,0,0,1,0,0,0,0,0],
  [.16,1.26,-3,-7,-5,1.08,-5,-7,-5,.20,0],
  [.29,1.38,-5,-10,-7,1.24,-9,-12,-2,.25,0],
  [.40,.94,7,-3,4,1.60,-14,-19,0,.12,.12],
  [.54,.80,10,1,6,1.73,-16,-23,0,.22,.20],
  [.69,.72,12,6,5,1.86,-17,-26,0,.15,.34],
  [.84,.94,5,0,-3,1.55,-14,-19,-2,.26,.20],
  [.94,1.12,4,-6,0,1.32,-8,-10,0,.12,.04],
  [1,1,0,0,0,1,0,0,0,0,0]
 ];
 function camera(p,v=0){
  p=clamp(p);v=Number.isFinite(v)?Math.max(-1,Math.min(1,v)):0;
  let i=1;while(i<poses.length-1&&p>poses[i][0])i++;
  const a=poses[i-1],b=poses[i],f=phase(p,a[0],b[0]),mix=j=>a[j]+(b[j]-a[j])*f;
  const activity=phase(p,0,.08)*(1-phase(p,.90,1));
  return {zoom:mix(1),panX:mix(2),panY:mix(3),roll:mix(4),cardScale:mix(5),cardX:mix(6),cardY:mix(7),cardRoll:mix(8),lens:Math.min(.38,mix(9)+Math.abs(v)*.13*activity),fold:mix(10),velocity:v*activity,orbit:p*210,depth:Math.sin(Math.PI*p)};
 }
 // An inverse radial sampling field: pixels close to the optical center are pulled outward.
 // Red/green are horizontal/vertical displacements, with neutral borders and no noise.
 function lensMap(size=96){
  const pixels=new Uint8ClampedArray(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const u=2*x/(size-1)-1,w=2*y/(size-1)-1,r2=u*u+w*w;
   const falloff=Math.max(0,1-r2),factor=-1.3*falloff*falloff;
   const j=(y*size+x)*4;
   pixels[j]=Math.round(127.5+127.5*u*factor);pixels[j+1]=Math.round(127.5+127.5*w*factor);pixels[j+2]=128;pixels[j+3]=255;
  }
  return pixels;
 }

 const smooth=(from,to,dt)=>from+(to-from)*(1-Math.exp(-dt/85));
 g.FieldHeroScroll=Object.freeze({sample,smooth,beats,steps,camera,lensMap});
})(globalThis);
