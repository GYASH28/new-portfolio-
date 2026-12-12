/* Native ports of two public registry components listed on 21st.dev:
 * Hero Parallax by Manu Arora (Aceternity UI).
 * Scroll Portrait Wall by Ruixen UI.
 * No demo images, React runtime, nested scroll container or new animation loop.
 * The existing Field Notes scheduler supplies scroll progress.
 */
(function(g){
'use strict';
const clamp=(x)=>Math.max(0,Math.min(1,x));
const lerp=(a,b,p)=>a+(b-a)*p;
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function parallax(p,width){
 p=clamp(p);const entry=ease(p/.30),travel=ease((p-.12)/.88);
 return {x:width*.55*travel,rx:lerp(3,0,entry),rz:lerp(-2.5,0,entry),y:travel,opacity:1};
}
function optics(p,center,height){
 const distance=Math.abs(center/Math.max(1,height)-.54);
 return {blur:4.5*ease((distance-.12)/.58),dusk:ease((p-.58)/.42)};
}
function cuts(p){p=clamp(p);return {handoff:ease((p-.84)/.16),lift:ease(p/.22)}}
function wallScale(p){p=clamp(p);return p<.5?1-Math.pow(1-p*2,2):1-Math.pow((p-.5)*2,2)}
function buildLayout(count,cols){
 const rows=[];let i=0,r=0;
 const patterns=[[0,2],[1,3],[0,3],[1,2]];
 while(i<count){const row=Array(cols).fill(-1);const slots=cols===4?patterns[r%patterns.length]:Array.from({length:cols},(_,j)=>j);for(const c of slots){if(i<count)row[c]=i++}rows.push(row);r++}
 return rows;
}
g.FieldShowcaseModel=Object.freeze({parallax,optics,cuts,wallScale,buildLayout});
if(!g.document)return;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let hero=null,stage=null,plane=null,wallSection=null,wallTop=0,lastWall=-1,wall=[],heroTop=0,heroTravel=1,heroWidth=1,heroHeight=1,planeHeight=0,rows=[],rowMetrics=[],lastHero=-1;
function render(worlds,projects,capture){
 const links=Object.keys(worlds).filter(k=>['web','education','engineering','ai'].includes(k));
 const preferred=['circuitforge','merit-os','lernio-ai','brace','brayro-ai','campusmate','fakhri-mart','interactive-quiz'];
 const proofs=preferred.map(slug=>projects.find(p=>p.slug===slug)).filter(p=>p?.images?.length);
 const card=(p)=>'<a class="source-proof" data-proof="'+esc(p.slug)+'" tabindex="-1" href="/project/'+esc(p.slug)+'/" aria-label="View '+esc(p.name)+'">'+capture(p,p.archive?.group)+'<span>'+esc(p.name)+'</span></a>';
 const layout=buildLayout(projects.length,4);
 const position=layout.flatMap((row,r)=>row.map((i,c)=>i<0?null:{i,r,c})).filter(Boolean).sort((a,b)=>a.i-b.i);
 const nav='<nav class="source-worlds" aria-label="Project worlds">'+links.map(k=>'<a href="/world/'+k+'/">'+esc(worlds[k].label)+'</a>').join('')+'<a href="#archive" data-anchor="archive">Index ↓</a></nav>';
 return '<div class="source-showcase" data-sheet="01">'+
 '<section class="source-parallax" aria-labelledby="source-title"><div class="source-parallax-stage"><h1 id="source-title" tabindex="-1">Projects<span aria-hidden="true">.</span></h1><div class="press-catalogue"><span>Field Notes &nbsp; / &nbsp; Vol. 02</span><a href="#archive" data-anchor="archive">Project index <b>'+projects.length+'</b> ↓</a></div><div class="source-parallax-plane">'+[proofs.slice(0,3),proofs.slice(3,6),proofs.slice(6)].map((row,i)=>'<div class="source-proof-row" data-direction="'+(i%2?'-1':'1')+'">'+row.map(card).join('')+'</div>').join('')+'</div></div></section>'+nav+
 '<section class="source-wall" aria-labelledby="source-wall-title"><div class="source-wall-head"><h2 id="source-wall-title">Selected <em>work.</em></h2></div><div class="source-wall-grid" style="--wall-rows:'+layout.length+'">'+position.map(({i,r,c})=>{const p=projects[i];return '<article class="source-wall-cell" data-proof-group="'+esc(p.archive?.group||'web')+'" data-wall-column="'+(c+1)+'" style="--wall-row:'+(r+1)+'"><a class="source-wall-item" href="/project/'+esc(p.slug)+'/" aria-label="View '+esc(p.name)+'"><div class="source-wall-image">'+capture(p,p.archive?.group)+'</div><h3>'+esc(p.name)+' <span aria-hidden="true">↗</span></h3>'+(p.images?.[0]?.label?'<p class="source-wall-caption">'+esc(p.images[0].label)+'</p>':'')+'</a></article>'}).join('')+'</div></section></div>';
}
function mount(main){
 clean();hero=main.querySelector('.source-parallax');
 stage=hero?.firstElementChild||null;
 plane=stage?.querySelector('.source-parallax-plane')||null;
 rows=plane?[...plane.querySelectorAll('.source-proof-row')]:[];
 wallSection=main.querySelector('.source-wall');
 wall=[...main.querySelectorAll('.source-wall-cell')].map(el=>({el,top:0,h:1,last:-1}));
}
function measure(){
 if(hero){const r=hero.getBoundingClientRect();heroTop=r.top+g.scrollY-(parseFloat(getComputedStyle(stage).top)||0);heroTravel=Math.max(1,hero.offsetHeight-stage.offsetHeight);heroWidth=stage.clientWidth;heroHeight=stage.clientHeight;planeHeight=plane.offsetHeight;rowMetrics=rows.map(row=>({width:row.scrollWidth,center:row.offsetTop+row.offsetHeight*.5}));lastHero=-1}
 if(wallSection){wallTop=wallSection.getBoundingClientRect().top+g.scrollY;lastWall=-1}
 for(const t of wall){const r=t.el.getBoundingClientRect();t.top=r.top+g.scrollY;t.h=r.height;t.last=-1}
}
function setStyle(element,values){
 for(const [name,value] of Object.entries(values)){
  if(element.style.getPropertyValue(name)!==value)element.style.setProperty(name,value);
 }
}
function update(y,h,off){
 if(hero){g.document.documentElement.toggleAttribute('data-project-opening',!off&&y>=heroTop-h*.2&&y<heroTop+heroTravel);const p=off?1:clamp((y-heroTop)/heroTravel),q=Math.round(p*2000)/2000,s=parallax(q,heroWidth);
  if(q!==lastHero){lastHero=q;const intro=heroHeight*.29;const distance=Math.max(0,planeHeight+intro-heroHeight*.83);const cameraY=-distance*s.y;
   setStyle(stage,{'--spx-p':String(q),'--spx-depth':ease(q/.24).toFixed(3),
    '--spx-dusk':optics(q,0,heroHeight).dusk.toFixed(3),'--spx-handoff':cuts(q).handoff.toFixed(3)});
   setStyle(plane,{'--spx-rx':s.rx.toFixed(2)+'deg','--spx-rz':s.rz.toFixed(2)+'deg',
    '--spx-y':cameraY.toFixed(2)+'px','--spx-opacity':s.opacity.toFixed(3)});
   for(const [i,row] of rows.entries()){const m=rowMetrics[i];if(!m)continue;const overflow=Math.max(0,m.width-heroWidth*.92);const direction=Number(row.dataset.direction);const offset=i===0?(-s.y*.5):(.5-s.y);const lens=optics(q,intro+cameraY+m.center,heroHeight);const aperture=i===0?1:ease((heroHeight*.98-(intro+cameraY+m.center))/Math.max(1,heroHeight*.33));setStyle(row,{'--row-x':(offset*overflow*direction).toFixed(2)+'px','--row-blur':lens.blur.toFixed(2)+'px','--row-open':aperture.toFixed(3)})}
  }
 }
 if(wallSection){const p=off?1:ease((y+h*.82-wallTop)/Math.max(1,h*.52)),q=Math.round(p*1000)/1000;if(q!==lastWall){lastWall=q;wallSection.style.setProperty('--wall-entry',String(q))}}
 for(const t of wall){const p=clamp((y+h-t.top)/Math.max(1,h+t.h));const scale=off?1:wallScale(p);const q=Math.round(scale*1000)/1000;
  if(q!==t.last){t.last=q;t.el.style.setProperty('--wall-scale',String(q));t.el.style.setProperty('--wall-type',String(ease((q-.25)/.75)))}
 }
}
function clean(){g.document.documentElement.removeAttribute('data-project-opening');hero=stage=plane=wallSection=null;lastWall=-1;wall=[];rows=[];rowMetrics=[];lastHero=-1}
g.FieldSourceShowcase=Object.freeze({render,mount,measure,update,clean});
})(globalThis);
