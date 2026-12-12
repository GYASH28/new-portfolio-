// Source for the on-demand Three.js module. Run npm ci && npm run build here.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 return t;
}
export function createRoom(view,key,projects,wake,signal){
 const lab=key==='engineering',ai=key==='ai',edu=key==='education',studio=key==='web';
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.1,70);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 const canvas=renderer.domElement;
 canvas.className='room-gl';canvas.setAttribute('aria-hidden','true');
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 let seed=432;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const accent=ai?'#49cde4':lab?'#f6a317':edu?'#c24821':'#ec5123';
 const wall=ai?'#132532':lab?'#374949':edu?'#16483e':'#365956';
 const shell=ai?'#303c50':lab?'#29424a':edu?'#682e1b':'#ddc9a3';
 const ink='#141d20',milk='#f2dfb3',green='#185348',copper='#c17c35';
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const batches=new Map(),materials=new Map();
 function material(m){
  if(typeof m!=='string')return m;
  if(!materials.has(m))materials.set(m,new T.MeshStandardMaterial({color:m,roughness:m===copper?.29:.62,metalness:m===copper?.55:.07}));
  return materials.get(m);
 }
 // Static pieces are merged by finish, keeping the individual keys and
 // fasteners out of the browser's draw loop.
 function add(g,m,x,y,z,rx=0,ry=0,rz=0){
  if(g.index){const old=g;g=g.toNonIndexed();old.dispose()}
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
  m=material(m);if(!batches.has(m))batches.set(m,[]);batches.get(m).push(g);
 }
 function box(x,y,z,w,h,d,m,r=0,angle=0){
  add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z,0,angle);
 }
 function ball(x,y,z,w,h,d,m,rz=0,ry=0){
  add(new T.SphereGeometry(1,16,10).scale(w,h,d),m,x,y,z,0,ry,rz)
 }
 function cyl(x,y,z,r,h,m,front=false,top=r){
  add(new T.CylinderGeometry(top,r,h,32),m,x,y,z,front?Math.PI/2:0)
 }
 function ring(x,y,z,r,t,m){
  add(new T.TorusGeometry(r,t,8,36),m,x,y,z)
 }
 function wire(points,t,m){
  add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),22,t,7),m,0,0,0)
 }
 const lit=new T.MeshBasicMaterial({color:ai?'#72ffff':'#ffcf65'});
 const wood=new T.MeshStandardMaterial({roughness:.46,map:paint(1024,512,(c,w,h)=>{
  c.fillStyle=ai?'#171e2c':lab?'#133632':'#985330';c.fillRect(0,0,w,h);
  for(let n=0;n<2600;n++){
   const y=rand()*h;c.strokeStyle=rand()>.58?'#fbe2ad18':'#4017021c';
   c.beginPath();c.moveTo(0,y);c.bezierCurveTo(360,y+rand()*8,760,y-rand()*9,w,y);c.stroke()
  }
  if(lab||ai){c.strokeStyle='#81bba332';for(let i=0;i<w;i+=16){c.strokeRect(i,0,16,h);c.strokeRect(0,i,w,16)}}
 })});
 const art=(x,y,z,w,h,draw)=>{
  const map=paint(640,800,draw);
  add(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.88}),x,y,z)
 };
 box(0,4,-5.2,46,25,.2,wall);
 box(0,-.24,0,34,.48,13,wood,.08);
 box(0,.13,-4.9,28,.26,.26,ink);
 // Camera-facing walls have printed details and raking window light.
 art(0,4,-5.08,31,18,(c,w,h)=>{
  c.fillStyle=wall;c.fillRect(0,0,w,h);
  for(let i=0;i<65000;i++){c.fillStyle=rand()>.5?'#0001':'#fff1';c.fillRect(rand()*w,rand()*h,1,1)}
  if(lab||ai){c.fillStyle='#080f13';for(let j=0;j<800;j+=10)for(let i=0;i<640;i+=5)c.fillRect(i,j,1.4,2.8)}
  else{c.translate(0,200);c.rotate(-.38);c.fillStyle='#ffdb8e1f';for(let j=0;j<20;j++)c.fillRect(0,j*23,530,13)}
 });
 const colors=[green,accent,ink,copper,milk];
 function books(x,y,z,n,standing=false){
  for(let i=0;i<n;i++){
   const color=colors[i%5];
   if(standing){
    const q=x+i*.38,h=1.54+rand()*.66;
    box(q,y+h/2,z,.36,h,1.45,color,.035);
    for(const a of [.14,.25,h-.17])box(q,y+a,z+.728,.34,.022,.016,copper)
   }else{
    const q=y+i*.29,a=.21*Math.sin(2*i+.64);
    box(x,q+.14,z,2.32,.24,1.57,milk,.018,a);
    for(const b of [.02,.265])box(x,q+b,z,2.41,.045,1.63,color,.018,a)
   }
  }
 }
 if(studio||edu){
  for(const side of [-1,1]){
   const x=side*6.94;
   box(x,4.74,-4.84,4.74,6.21,.19,ink,.036);
   art(x,4.74,-4.735,4.49,5.95,(c,w,h)=>{
    c.fillStyle=edu?'#22423b':milk;c.fillRect(0,0,w,h);
    if(edu){
     c.font='italic 39px serif';c.fillStyle='#f5efdb';
     ['∫ f(x) dx','π r²','sin θ = y / r','E = mc²','a² + b² = c²'].forEach((s,i)=>c.fillText(s,70,120+i*135))
    }else{
     c.fillStyle=side<0?accent:green;c.beginPath();c.arc(320,334,229,0,Math.PI*2);c.fill();
     c.fillStyle=side<0?green:accent;for(let i=0;i<21;i++)c.fillRect(54,370+i*13,532,4+i*.36);
     c.fillStyle=ink;c.font='bold 36px monospace';c.fillText(side<0?'01  /  FORM':'02  /  COLOUR',54,730)
    }
   })
  }
  box(.6,6.42,-4.5,6,.14,1.2,wood,.04);books(-1.92,6.5,-4.55,12,true)
 }
 // Three-stage bezel. The screen is a separate live unlit texture.
 box(0,.11,-.63,3.72,.22,2.12,ink,.1);
 box(0,.61,-.69,1.6,1.05,.83,shell,.1);
 box(0,3.31,-1.11,7.57,5.37,1.61,ink,.23);
 box(0,3.32,-.48,7.99,5.61,.9,shell,.21);
 box(0,3.48,-.015,7.38,4.72,.13,ink,.065);
 const screenMaterial=new T.MeshBasicMaterial({color:0xffffff});
 const screen=new T.Mesh(new T.PlaneGeometry(7.1,4.4375),screenMaterial);
 screen.position.set(0,3.48,.061);scene.add(screen);
 for(let j=0;j<3;j++)for(let i=0;i<33;i++)box(-3.53+i*.06,.745+j*.056,-.018,.029,.027,.03,ink);
 for(let i=0;i<4;i++){
  cyl(2.24+i*.35,.835,.012,.117,.116,ink,true);
  cyl(2.24+i*.35,.835,.084,.091,.046,i===3?accent:copper,true);
 }
 cyl(3.69,.83,.004,.038,.11,lit,true);
 box(0,.83,0,.68,.27,.07,ink,.03);
 art(0,.83,.038,.57,.206,(c,w,h)=>{c.fillStyle=ink;c.fillRect(0,0,w,h);c.scale(1,2.8);c.fillStyle=milk;c.font='bold 183px serif';c.fillText('Y G',125,215)});
 box(0,.016,2.36,8.36,.032,3.91,ai?ink:green,.015);
 box(-.22,.135,2.35,5.5,.23,1.91,ink,.083);
 for(let j=0;j<5;j++)for(let i=0;i<15;i++){
  if(j===4&&i>=4&&i<10)continue;
  box(-2.72+i*.356,.284+(4-j)*.018,1.64+j*.359,.327,.173,.325,
   i===0&&j===0||i===14&&j===2?accent:!j||!i||i===14?ink:ai?'#365569':milk,.042)
 }
 box(-.406,.284,3.08,2.1,.17,.325,ai?accent:milk,.045);
 ball(3.24,.142,2.4,.364,.225,.601,shell);
 wire([[3.24,.13,2],[3.53,.08,1.18],[3.31,.047,.34],[2.64,.08,-1]],.032,ink);
 if(studio||edu){
  // Adjustable task light with brass pivots.
  cyl(6.61,.12,-1.36,.91,.24,ink);
  const a=[6.61,.23,-1.36],b=[7.76,4.31,-1.36],d=[5.56,5.35,-.53];
  for(const pair of [[a,b],[b,d]])wire(pair,.078,copper);
  for(const p of [a,b,d])cyl(...p,.206,.22,ink,true);
  add(new T.CylinderGeometry(.32,1.03,1.05,56),accent,5.27,4.81,-.4,0,0,-.45);
  ball(5.04,4.38,-.38,.37,.4,.37,lit);
  const bulb=new T.PointLight(0xffb35e,19,8);bulb.position.set(4.77,4,-.04);scene.add(bulb);
  books(-4.64,.02,1.84,edu?6:3);
  wire([[-5.19,edu?1.83:.96,2.08],[-4.01,edu?1.83:.96,1.68]],.06,copper);
  cyl(4.67,.55,1.72,.48,1.09,milk);cyl(4.67,1.101,1.72,.424,.015,'#32170c');
  ring(5.1,.59,1.72,.31,.071,milk);
 }
 if(studio){
  for(const side of [-1,1]){
   const x=side*5.08;
   box(x,1.51,-.83,1.74,3.02,1.62,wood,.07);
   box(x,1.51,0,1.57,2.83,.1,ink,.048);
   for(const [y,r] of [[1.06,.63],[2.34,.31]]){
    ring(x,y,.067,r,.029,copper);ring(x,y,.1,r*.79,r*.118,ink);
    ball(x,y,.1,r*.32,r*.32,r*.32,ink)
   }
  }
  cyl(-6.78,.62,.65,.58,1.24,accent,false,.89);cyl(-6.78,1.25,.65,.82,.04,ink);
  for(let i=0;i<29;i++){
   const a=rand()*6.28,r=.32+rand()*1.54,x=-6.78+r*Math.cos(a),y=5.18-r+rand()*.83,z=.65+r*Math.sin(a);
   wire([[-6.78,1.22,.65],[x*.32-4.61,2.48,.65],[x,y,z]],.019,green);
   ball(x,y,z,.29,.89,.082,['#478236','#1d5a37','#6d9833'][i%3],(-6.78-x)*.66,a)
  }
 }
 if(edu){
  books(4.32,.01,-1.2,7,true);
  cyl(-5.89,.12,-.7,.87,.23,wood);cyl(-5.89,1.52,-.7,.068,2.9,copper);
  ball(-5.89,3.32,-.7,1.54,1.54,1.54,'#147585');
  ring(-5.89,3.32,-.7,1.72,.063,copper);
  for(let i=-3;i<=3;i++)add(new T.TorusGeometry(Math.sqrt(2.38-i*i*.16),.016,5,50),copper,-5.89,3.32+i*.4,-.7,Math.PI/2)
  for(let i=0;i<8;i++)add(new T.TorusGeometry(1.55,.012,5,50),milk,-5.89,3.32,-.7,0,i*Math.PI/8);
 }
 if(ai||lab){
  for(const s of [-1,1]){
   const x=s*6.24;
   box(x,3.59,-2.22,3.45,7.14,2.27,ink,.11);
   for(let i=0;i<11;i++){
    const y=.49+i*.623;
    box(x,y,-1.04,3.18,.566,.28,shell,.047);
    for(let j=0;j<17;j++)box(x-1.28+j*.094,y,-.881,.043,.31,.037,ink);
    for(let j=0;j<5;j++)cyl(x+.57+j*.176,y,-.866,.037,.09,rand()>.47?lit:ink,true)
   }
   for(let j=0;j<5;j++)wire([[x-1.2+j*.13,6.77,-.83],[x+s*1.17,5,.58+j*.12],[x+s*1.64,2.26,.23],[x+.84,.49+j*.62,-.86]],.044,[accent,ink,copper,green,ink][j]);
   if(ai)for(let i=0;i<3;i++){
    const y=1.38+i*2.25;
    cyl(x,y,-.56,.994,.4,ink,true);ring(x,y,-.31,.87,.043,lit);
    for(let j=0;j<9;j++){const a=j*.698;ball(x+Math.cos(a)*.47,y+Math.sin(a)*.47,-.29,.342,.14,.049,shell,a+.46)}
    cyl(x,y,-.22,.22,.12,ink,true)
   }
   if(lab){
    box(x,.17,1.39,2.85,.23,2.86,green,.034);
    for(let i=0;i<5;i++){
     box(x-.92+i*.45,.408,1.12,.29,.27,1.39,ink);
     for(let j=0;j<9;j++)box(x-.92+i*.45,.33,.55+j*.14,.42,.046,.047,copper)
    }
    for(let j=0;j<7;j++)wire([[x-.97+j*.26,.32,2.52],[x-.65+j*.26,.95+j*.118,2.31],[x+.97,.31,.42+j*.23]],.043,colors[j%5]);
   }
  }
  for(let j=0;j<7;j++)wire([[-5.24,6.9,-2.6],[-2,7.26+j*.22,-2.9],[3,6.35+j*.15,-3],[5.52,6.81,-2.76]],.077,j%2?ink:accent);
 }
 // Soft grounding shadows supplement the fixed directional shadow map.
 const falloff=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,2,64,64,64);
  g.addColorStop(0,'#ffffffff');g.addColorStop(.58,'#ffffff91');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 const shade=new T.MeshBasicMaterial({map:falloff,color:0x0c0806,transparent:true,opacity:.72,depthWrite:false});
 function contact(x,z,w,d){
  add(new T.PlaneGeometry(w,d),shade,x,.037,z,-Math.PI/2)
 }
 contact(0,-.6,9,3.8);contact(0,2.38,8.1,3.31);contact(3.23,2.48,1.48,1.92);
 for(const side of [-1,1])contact(side*5.91,-.18,4.55,4.26);
 if(studio||edu){
  contact(-4.65,1.86,3.87,3.37);contact(4.69,1.7,1.78,1.7);
  const light=new T.Sprite(new T.SpriteMaterial({map:falloff,color:0xff9b36,opacity:.31,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  light.position.set(4.96,4.28,.16);light.scale.set(2.52,2.52,1);scene.add(light);
 }
 // A thin glass layer catches light at the edges of the display.
 const reflection=paint(512,320,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,340,250);
  for(const [at,value] of [[0,.22],[.48,.028],[.49,.014],[1,0]])g.addColorStop(at,'rgba(255,245,221,'+value+')');
  c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 add(new T.PlaneGeometry(7.11,4.44),new T.MeshBasicMaterial({map:reflection,transparent:true,depthWrite:false}),0,3.48,.066);
 for(const [m,parts] of batches){
  const mesh=new T.Mesh(mergeGeometries(parts),m);mesh.castShadow=mesh.receiveShadow=!m.transparent;scene.add(mesh);
  parts.forEach(g=>g.dispose())
 }
 batches.clear();
 scene.add(new T.HemisphereLight(ai?0xaad8ff:0xfff3dc,0xbaa48b,1.36));
 const sun=new T.DirectionalLight(ai?0x8fbaff:0xffe1b6,2.45);
 sun.position.set(-6,10,6);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-9,near:.1,far:35});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.022;sun.shadow.bias=-.0004;
 scene.add(sun);
 const rim=new T.DirectionalLight(ai?0x18ffff:0xffbc78,1.28);rim.position.set(4,6,-4);scene.add(rim);
 scene.background=new T.Color(wall);
 const files=new Map();
 let active=-1,dirty=true,last='',width=0,height=0,disposed=false;
 function updateScreen(index){
  active=index;
  const p=projects[index];
  if(!files.has(index)){
   const t=paint(1280,800,(c,w,h)=>{
    c.fillStyle='#112e2b';c.fillRect(0,0,w,h);
    c.fillStyle='#ffc560';c.font='30px monospace';c.fillText('FIELD NOTES    /    '+String(index+1).padStart(2,'0'),67,99);
    c.fillStyle='#f8ebc9';c.font='bold 96px sans-serif';c.fillText(p.name,64,415,w-128);
    c.font='34px sans-serif';c.fillText(p.tagline||p.category,67,485,w-130);
    c.font='24px monospace';c.fillText('PROJECT FILE    /    '+(p.images?.length?'LOADING CAPTURE':'NO CAPTURE ON FILE'),67,714)
   });
   files.set(index,t);
   if(p.images?.[0]){
    const img=new Image();img.src='/'+p.images[0].src.replace(/^\//,'');
    img.decode().then(()=>{
     if(disposed)return;
     const ctx=t.image.getContext('2d'),r=Math.min(1280/img.width,800/img.height);
     ctx.fillStyle='#141619';ctx.fillRect(0,0,1280,800);
     ctx.drawImage(img,(1280-img.width*r)/2,(800-img.height*r)/2,img.width*r,img.height*r);
     t.needsUpdate=true;dirty=true;wake()
    }).catch(()=>{})
   }
  }
  screenMaterial.map=files.get(index);screenMaterial.needsUpdate=true;dirty=true
 }
 const size=new ResizeObserver(()=>{dirty=true;wake()});size.observe(view);
 let low=false;
 function draw(index,station,mx,my,moving=false){
  if(low!==moving){low=moving;dirty=true}
  if(disposed||document.hidden)return;
  if(active!==index)updateScreen(index);
  const lateral=Math.sin(station*1.74-.8),travel=Math.sin(station*Math.PI)**2;
  const x=+(lateral*2.55+mx*4.4).toFixed(2),y=+(4.96-my*1.8+travel*.45).toFixed(2);
  const pose=[x,y,travel.toFixed(2)].join();
  if(!dirty&&last===pose)return;
  if(dirty){
   width=view.clientWidth;height=view.clientHeight;
   if(!width||!height)return;
   const scale=Math.min(devicePixelRatio,1.45,Math.sqrt((low?475000:1350000)/(width*height)));
   renderer.setSize(Math.round(width*scale),Math.round(height*scale),false);
   camera.aspect=width/height;camera.updateProjectionMatrix()
  }
  const mobile=width<761&&height>width;
  const distance=Math.max(14.65,(mobile?15.8:18)/camera.aspect)-travel*.91;
  camera.position.set(x,y,distance);
  camera.lookAt(0,3.15-(mobile?distance*.038:0),0);
  renderer.render(scene,camera);
  if(!canvas.isConnected)view.prepend(canvas);
  view.classList.add('room-ready');
  dirty=false;last=pose
 }
 function dispose(){
  if(disposed)return;disposed=true;size.disconnect();
  view.classList.remove('room-ready');canvas.remove();
  const maps=new Set(files.values());
  scene.traverse(o=>{o.geometry?.dispose();if(o.material?.map)maps.add(o.material.map);o.material?.dispose()});
  maps.forEach(t=>t.dispose());sun.shadow.dispose();renderer.dispose();if(!renderer.getContext().isContextLost())renderer.forceContextLoss()
 }
 canvas.addEventListener('webglcontextlost',dispose,{once:true,signal});
 signal.addEventListener('abort',dispose,{once:true});
 return {draw,dispose}
}
