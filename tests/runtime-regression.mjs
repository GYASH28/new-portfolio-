import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const app=fs.readFileSync('app.js','utf8');
const line=name=>{const result=app.split('\n').find(x=>x.startsWith('function '+name+'('));assert.ok(result,name+' missing');return result};
const block=(name,next)=>app.slice(app.indexOf('function '+name+'('),app.indexOf('function '+next+'('));
const attrs=new Map(), props=new Map();
const links=['/','/projects/','/about/','/contact/'].map((href,i)=>({attrs:new Map(),offsetLeft:i*96,offsetWidth:90,getAttribute(k){return k==='href'?href:this.attrs.get(k)},setAttribute(k,v){this.attrs.set(k,v)},removeAttribute(k){this.attrs.delete(k)}}));
const lineEl={style:{}},nav={dataset:{},style:{setProperty(k,v){props.set(k,v)}},querySelectorAll:()=>links};
const root={hasAttribute:k=>attrs.has(k),toggleAttribute:(k,v)=>v?attrs.set(k,''):attrs.delete(k)};
const ctx=vm.createContext({$:s=>s==='.dock nav'?nav:s==='.nav-line'?lineEl:null,route:'home',root,sceneEls:[{classList:{contains:s=>s==='hero-pin'},_top:0,_height:900}],sheetRects:[['03',1100],['08',3600]]});
vm.runInContext(block('routeHref','normalizeRouteLinks')+'\n'+line('navActive')+'\n'+line('updateHomeNav'),ctx);
vm.runInContext("navActive(); updateHomeNav(0,900)",ctx);
assert.equal(links[0].attrs.get('aria-current'),'page');
assert.equal(props.get('--nav-active-w'),'90px');
assert.equal(props.get('--nav-morph'),'0.0000');
vm.runInContext("updateHomeNav(600,900)",ctx);
const partial=Number(props.get('--nav-morph'));assert.ok(partial>0&&partial<.5,'scroll morph must begin gradually');
vm.runInContext("updateHomeNav(750,900)",ctx);
assert.ok(Number(props.get('--nav-morph'))>partial,'forward scroll advances morph');
vm.runInContext("updateHomeNav(600,900)",ctx);
assert.equal(Number(props.get('--nav-morph')),partial,'reverse scroll restores identical state');
vm.runInContext("updateHomeNav(600,900,true)",ctx);assert.equal(props.get('--nav-morph'),'0.0000');
vm.runInContext("updateHomeNav(850,900,true)",ctx);assert.equal(props.get('--nav-morph'),'1.0000');
vm.runInContext("updateHomeNav(936,900)",ctx);assert.equal(props.get('--nav-morph'),'1.0000');
vm.runInContext("updateHomeNav(0,900)",ctx);assert.equal(props.get('--nav-morph'),'0.0000');

vm.runInContext("updateHomeNav(850,900)",ctx);
assert.equal(nav.dataset.active,'projects');assert.ok(attrs.has('data-nav-compact'));assert.equal(links[1].attrs.get('aria-current'),'location');
vm.runInContext("updateHomeNav(3400,900)",ctx);
assert.equal(nav.dataset.active,'contact');
vm.runInContext("updateHomeNav(0,900)",ctx);
assert.equal(nav.dataset.active,'home');assert.ok(!attrs.has('data-nav-compact'));
ctx.route='project/brace';vm.runInContext("navActive()",ctx);
assert.equal(nav.dataset.active,'projects');assert.equal(links[1].attrs.get('aria-current'),'page');
const registry=vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\nPROJECTS');
assert.ok(registry.length>=13);assert.ok(registry.every(p=>p.caseStudy),'case study record lost');
const caseSource=line('casePage');
for(const marker of ['case-film-opening','dossier-opening','dossier-chapter','case-proof-scene','case-snapshot-full','dossier-next'])assert.ok(caseSource.includes(marker),'missing '+marker);
const caseCtx=vm.createContext({});vm.runInContext(fs.readFileSync('src/case-film.js','utf8'),caseCtx);
const model=caseCtx.FieldCaseModel;assert.ok(model);for(const group of ['web','education','engineering','ai']){const start=model.opening(0,group),end=model.opening(1,group);assert.ok(start.pitch>0);assert.equal(end.pitch,0);assert.equal(end.scale,1);assert.equal(end.title,1);}
const html=fs.readFileSync('index.html','utf8');for(const mod of ['case-film.js','case-film.css','route-studies.js','scroll-seams.js','animorio-motion.js','weighted-scroll.js'])assert.ok(html.includes(mod),mod+' not loaded');
assert.ok(app.includes("if(!committed)commit()"),'transition commit recovery missing');
console.log('Runtime regressions: nav initialization and scroll states, project records, case film model and transition dependencies passed');

const fogContext=vm.createContext({motionPhase:(p,a,b)=>{const x=Math.max(0,Math.min(1,(p-a)/(b-a)));return x*x*(3-2*x);}});
vm.runInContext(block('heroCloudPose','updateHeroMist'),fogContext);
const fog=entry=>vm.runInContext('heroCloudPose('+entry+')',fogContext);
assert.equal(fog(-.8).core,0,'hero clear before approach');
assert.equal(fog(-.12).cover,1,'sky reaches peak before handoff');
assert.equal(fog(0).lift,0,'establishing shot remains');
assert.equal(fog(0).core,1,'fully composed scene');
assert.ok(fog(.22).core===1&&fog(.22).bank===1&&fog(.22).horizon===1&&fog(.22).birds===1,'sustained cinematic middle');
assert.ok(fog(.72).lift>0&&fog(.72).linger>.5,'rising clouds and residual mist overlap');
assert.equal(fog(1.12).lift,1,'sky has lifted');
assert.ok(fog(1.12).linger>0,'residual mist outlasts sky');
assert.ok(['core','horizon','bank','birds','ribbon','linger'].every(k=>fog(1.36)[k]===0),'all artwork clears');
assert.deepEqual(fog(.35),fog(.35),'deterministic reversal');
assert.deepEqual(Array.from(vm.runInContext('Object.keys(mistLayerPoses(heroCloudPose(0)))',fogContext)),['core','horizon','bank','birds','ribbon','linger']);
const photoCSS=fs.readFileSync('src/hero-photo.css','utf8');
assert.ok(photoCSS.includes('73svh')&&photoCSS.includes('position:sticky!important'),'extended cinematic hold');
assert.ok(photoCSS.includes('prefers-reduced-motion:reduce'));
assert.ok(app.includes("image.src='/src/sky/'+file+'.webp'"),'real sky image elements');
console.log('Grand sky: sustained establishing shot, six planes, independent lift and reversible reveal passed');

const weightedSource=fs.readFileSync('src/weighted-scroll.js','utf8');
const weightedContext=vm.createContext({});vm.runInContext(weightedSource,weightedContext);
const wm=weightedContext.FieldWeightedModel;
assert.equal(wm.accumulate(50,100,120),120);
// A 135 ms exponential response must survive a slow frame without snapping.
for(const dt of [8,16,64]){
 const expected=100*(1-Math.exp(-dt/135));
 assert.ok(Math.abs(wm.advance(0,100,dt)-expected)<1e-8,'wheel easing changed at '+dt+'ms');
}
assert.ok(wm.advance(wm.advance(0,100,16),100,16)>wm.advance(0,100,16));
assert.ok(weightedSource.includes("data-fn-elastic")&&!weightedSource.includes("data-page-stretch"),'local rather than full-document elasticity');
console.log('Weighted motion timing passed');

const mockFogLayers=Object.fromEntries(['core','horizon','bank','birds','ribbon','linger'].map(name=>[name,{style:{},name,attrs:new Set(),toggleAttribute(k,v){if(v)this.attrs.add(k);else this.attrs.delete(k)}}]));
let fogActive=false;
const mockFog={hasAttribute:()=>fogActive,setAttribute:()=>{fogActive=true},removeAttribute:()=>{fogActive=false}};
Object.assign(fogContext,{heroMist:mockFog,mistLayers:mockFogLayers,mistLast:'',scrollLeaves:[{height:900},{top:1300}],root:{classList:{contains:()=>false}}});
vm.runInContext(block('updateHeroMist','mountScrollLeaves'),fogContext);
vm.runInContext('updateHeroMist(400,900,false)',fogContext);
assert.equal(fogActive,true);assert.equal(mockFogLayers.core.style.opacity,'1.0000');assert.ok(mockFogLayers.core.attrs.has('data-fog-visible'),'visible cloud core is retained');assert.ok(!mockFogLayers.linger.attrs.has('data-fog-visible'),'transparent lingering plane is culled');
assert.ok(mockFogLayers.core.style.transform.startsWith('translate3d('));
const originalPose=mockFogLayers.core.style.transform;
vm.runInContext('updateHeroMist(850,900,false)',fogContext);
assert.notEqual(mockFogLayers.core.style.transform,originalPose);
vm.runInContext('updateHeroMist(400,900,false)',fogContext);
assert.equal(mockFogLayers.core.style.transform,originalPose,'direct layer transform reverses exactly');
vm.runInContext('updateHeroMist(400,900,true)',fogContext);
assert.equal(fogActive,false,'paused transition releases overlay');
const atlasSource=fs.readFileSync('src/worlds.js','utf8');
assert.ok(atlasSource.includes('function measureAtlas()')&&atlasSource.includes('const styleCache=new WeakMap()'),'atlas cache present');
assert.ok(atlasSource.includes('atlasResize.disconnect()'),'atlas observer cleaned up');
console.log('Direct mist-layer rendering, reversal, pause and atlas cache lifecycle passed');

const bootSource=html.match(/<script>(\(function\(\)\{var r=document\.documentElement;var timer;[\s\S]*?<\/script>)/)?.[1]?.replace(/<\/script>$/,'');
assert.ok(bootSource,'startup guard exists before deferred app');
const bootAttrs=new Set();let timerCallback;const bootRoot={setAttribute:k=>bootAttrs.add(k),removeAttribute:k=>bootAttrs.delete(k),hasAttribute:k=>bootAttrs.has(k)};
const boot=vm.createContext({document:{documentElement:bootRoot},window:{},setTimeout:fn=>{timerCallback=fn;return 1},clearTimeout:()=>{},addEventListener:()=>{},console});
vm.runInContext(bootSource,boot);
assert.ok(bootAttrs.has('data-app-pending'));assert.ok(!bootAttrs.has('data-app-ready'));
boot.window.FieldAppBoot.ready();assert.ok(!bootAttrs.has('data-app-pending'));assert.ok(bootAttrs.has('data-app-ready'));
bootAttrs.clear();vm.runInContext(bootSource,boot);timerCallback();assert.ok(bootAttrs.has('data-app-failed')&&!bootAttrs.has('data-app-pending'),'failed startup leaves readable fallback');
assert.ok(app.includes('window.FieldAppBoot?.ready()')&&app.includes('window.FieldAppBoot?.fail()'));
assert.ok(html.includes('about-editorial.css'));
const aboutCSS=fs.readFileSync('src/about-editorial.css','utf8');for(const token of ['ab-cover','ab-manual','ab-stretch','prefers-reduced-motion'])assert.ok(aboutCSS.includes(token));
const aboutSource=app.slice(app.indexOf('const aboutManual='),app.indexOf('let abMotion='));
const aboutContext=vm.createContext({E:s=>s,link:p=>'#project/'+p.slug,project:s=>({slug:s}),img:()=>'<img>',aboutSpread:()=>'<section>bio</section>',feat:[],departures:()=>'<section>departures</section>',toolbox:()=>'<section>tools</section>',contact:()=>'<section>contact</section>',footer:()=>'<footer></footer>',pad:n=>String(n)});
vm.runInContext(aboutSource,aboutContext);
const aboutHTML=vm.runInContext('about()',aboutContext);
for(const token of ['What if?','data-ab-tab="0"','data-ab-tab="1"','data-ab-tab="2"','ab-stretch','data-ab-flip','data-ab-type','ab-type-lab','departures','contact','<footer>'])assert.ok(aboutHTML.includes(token),'About missing '+token);
console.log('Refresh startup handshake, fail-open path and About editorial content passed');

assert.ok(aboutHTML.includes('<strong>CODE</strong>')&&aboutHTML.includes('<strong>WIRE</strong>')&&aboutHTML.includes('<strong>LEARN</strong>'),'department labels must be authored text');
assert.ok(aboutHTML.includes('The interface should not need an interface.'));
assert.ok(!aboutHTML.includes('undefined'),'no undefined About copy');
console.log('About paper theatre, flip controls, department content and typeface lab passed');

const aboutMountCtx=vm.createContext({route:'about',main:{},root:{setAttribute(){}},$:()=>({}),$$:()=>[{},{}],abMotion:null});
vm.runInContext(block('mountAboutMotion','measureAboutMotion'),aboutMountCtx);
vm.runInContext('mountAboutMotion()',aboutMountCtx);
assert.equal(aboutMountCtx.abMotion.scenes.length,2,'About scene selector must return a collection');
assert.equal(aboutMountCtx.abMotion.letters.length,2);

assert.ok(aboutHTML.includes('class="ab-disc ab-halo"')&&aboutHTML.indexOf('class="ab-disc ab-halo"')<aboutHTML.indexOf('id="ab-title"'),'halo must be independent of portrait stacking');
