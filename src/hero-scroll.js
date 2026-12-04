/* Pure timeline, used by app.js and the regression tests. Native scroll remains in control. */
(function(g){
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 const phase=(p,a,b)=>ease((p-a)/(b-a));
 const beats=[{id:'ideas',from:.004,to:.30},{id:'build',from:.30,to:.64},{id:'systems',from:.64,to:.90},{id:'handoff',from:.90,to:1}];
 const steps=[
 [0,'idle','Always in the making.'],[.004,'question','Start with the problem.'],[.12,'observe','Understand what needs to change.'],[.22,'sketch','Explore a direction.'],[.32,'shape','Make the idea tangible.'],[.42,'build','Connect the pieces.'],[.52,'assemble','Turn the sketch into a system.'],[.64,'test','See what works.'],[.74,'refine','Learn from the result.'],[.84,'iterate','Refine the idea.'],[.94,'next','Explore the selected work.']];
 function sample(p){
  p=clamp(p);
  const beat=beats.find(x=>p>=x.from&&p<x.to)?.id||(p>=.90?'handoff':'idle');
  let step=steps[0];for(const item of steps){if(p>=item[0])step=item;else break}
  const f1=phase(p,.29,.40),f2=phase(p,.46,.57);
  const weights=[1-f1,f1*(1-f2),f2];
  const project=weights.indexOf(Math.max(...weights));
  return {p,beat,step:step[1],note:step[2],project,weights,cuts:[f1,f2],flip:Math.max(4*f1*(1-f1),4*f2*(1-f2)),b1:phase(p,0,.30),b2:phase(p,.30,.64),b3:phase(p,.64,.90),b4:phase(p,.90,1),ink:phase(p,.045,.27)*(1-phase(p,.34,.72)),lift:phase(p,.04,.28)*(1-phase(p,.91,1)),trace:phase(p,.88,1)};
 }

 // One reversible film clock. Separate layers share the same blocking, not the same transform.
 function cinema(p){
  p=clamp(p);
  const approach=phase(p,.005,.25);
  const proof=phase(p,.19,.39);
  const resolve=phase(p,.58,.86);
  const release=phase(p,.88,1);
  const display=proof*(1-.10*release);
  const drift=approach;
  return {
   paper:drift,portrait:approach*(1-.55*resolve),
   proof:display,resolve,release,
   orbit:approach*22+phase(p,.30,.82)*39+release*12,
   background:drift,trace:phase(p,.81,1)
  };
 }

 // The right-hand composition opens once, then develops through a connected process.
 function process(p){
  p=clamp(p);
  const open=phase(p,.015,.29);
  const stages=[[.08,.25],[.27,.43],[.45,.61],[.63,.79]].map(([a,b])=>phase(p,a,b));
  const finish=phase(p,.79,.90);
  return {open,1:stages[0],2:stages[1],3:stages[2],4:stages[3],line:.10*stages[0]+.25*stages[1]+.25*stages[2]+.25*stages[3]+.15*finish,finish};
 }
 // Kinetic engraved sun: expansion, counter-rotation and a compact release.
 function sun(p){
  p=clamp(p);
  const rise=phase(p,0,.36),turn=phase(p,.12,.80),resolve=phase(p,.74,1);
  return {open:rise*(1-.74*resolve),spin:rise*58+turn*147,sector:-rise*24-turn*104,zoom:1+.18*rise-.14*resolve,drift:rise*(1-.45*resolve),light:rise*(1-.50*resolve)};
 }
 const smooth=(from,to,dt)=>from+(to-from)*(1-Math.exp(-dt/85));
 g.FieldHeroScroll=Object.freeze({sample,smooth,beats,steps,cinema,process,sun});
})(globalThis);
