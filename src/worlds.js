/* Projects exhibition and world scenes. The app owns native scroll and navigation. */
(function(){
'use strict';
const styleCache=new WeakMap();
function setVar(element, name, value) {
  let previous = styleCache.get(element);
  if (!previous) {
    previous = Object.create(null);
    styleCache.set(element, previous);
  }
  if (previous[name] === value) return;
  previous[name] = value;
  element.style.setProperty(name, value);
}
function flag(element, name, on) {
  if (element.hasAttribute(name) !== on) element.toggleAttribute(name, on);
}
const layouts = {
  web: {title: 'The design studio'},
  education: {title: 'The learning lab'},
  engineering: {title: 'The workshop'},
  ai: {title: 'The machine room'}
};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const path=p=>'/project/'+encodeURIComponent(p.slug)+'/';
const asset=p=>'/'+p.replace(/^\//,'');
const symbol=(k)=>({web:'<path d="M8 8h64v48H8zM8 18h64M17 26h18v22H17zM42 26h21M42 34h21M42 42h14"/>',education:'<path d="M12 10h54v48H12zM21 10v48M29 23h29M29 33h29M29 43h20"/>',engineering:'<path d="M28 18h24v28H28zM28 26H11V10M28 38H11v20M52 26h17V10M52 38h17v20M36 18V5M44 46v17"/>',ai:'<circle cx="40" cy="33" r="12"/><circle cx="40" cy="33" r="26" stroke-dasharray="2 4"/><path d="M40 7v14M40 45v14M14 33h14M52 33h14"/>'}[k]);
const specimens={
'abtalks-redesign':['<rect x="28" y="6" width="24" height="53" rx="4"/><path d="M33 18h14M33 28h14M33 38h14"/><path d="m34 46 4 4 8-8"/>','Daily submissions / streak recovery'],
'yash-ganesh-portfolio':['<path d="M7 10h66v47H7zM7 20h66M17 29h20v20H17zM45 30h19M45 39h19M45 48h13"/>','Portfolio / interaction design'],
'examverse':['<rect x="27" y="4" width="26" height="58" rx="5"/><circle cx="40" cy="24" r="9"/><path d="M40 18v6l5 3M33 39h14M33 47h14"/>','Focus sessions / active recall'],
'college-web-design-assignment':['<path d="M5 10h70v44H5zM5 19h70M13 28h32M13 38h25M13 46h35"/><rect x="55" y="29" width="15" height="20"/>','Responsive HTML / CSS'],
'brace-brain':['<rect x="27" y="20" width="26" height="25"/><path d="M27 26H12V10M27 38H12v18M53 26h15V10M53 38h15v18"/><circle cx="40" cy="32" r="5"/>','Local memory / project evidence']
};
function icon(k,slug){return '<svg viewBox="0 0 80 66" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">'+(specimens[slug]?.[0]||symbol(k))+'</svg>'}
function plate(p,k){return '<span class="sp-specimen">'+icon(k,p.slug)+'<span>'+esc(specimens[p.slug]?.[1]||p.category)+'</span><small>ILLUSTRATION / NO CAPTURE ON FILE</small></span>'}
function capture(p,k){
 const im=p.images?.[0];
 if(!im)return plate(p,k);
 const src=asset(im.src),size=globalThis.FIELD_NOTE_IMAGE_SIZES?.[src];
 const dimensions=size?` width="${size[0]}" height="${size[1]}"`:'';
 const orientation=size&&size[0]<size[1]?' data-capture-portrait':'';
 return '<img src="'+esc(src)+'" alt="'+esc(im.label||p.name)+'" loading="lazy" decoding="async"'+dimensions+orientation+'>';
}
function district(key, world, projects) {
  const count = projects.filter(project => project.archive?.group === key).length;
  return `<a class="sp-district" data-world="${key}" href="/world/${key}/">
    ${exhibitArt(key)}
    <span class="sp-district-label">
      <small>${count} project${count === 1 ? '' : 's'}</small>
      <strong>${esc(world.label)}</strong>
      <span>${esc(layouts[key].title)} <span aria-hidden="true">↗</span></span>
    </span>
  </a>`;
}

const exhibitNames = { web: 'Products', education: 'Learning', engineering: 'Engineering', ai: 'AI' };
const exhibitNotes = {
  web: 'Product design, studio websites, and interfaces built around the work people need to do.',
  education: 'Learning tools that make course material, practice, and campus information easier to find.',
  engineering: 'Circuit design and practical software for building and testing systems.',
  ai: 'Local workspaces for collaborating with agents and working across project context.'
};

function exhibitArt(key, highPriority = false) {
  const loading = highPriority ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<div class="atlas-diorama" data-exhibit="${key}" aria-hidden="true">
    <img class="atlas-poster" src="/src/prints/${key}.webp" alt="" width="960" height="540" ${loading} decoding="async">
  </div>`;
}

function exhibitChapter(key, world, index, projects) {
  const files = projects.filter(project => project.archive?.group === key);
  return `<section class="atlas-chapter" id="atlas-${key}" data-world="${key}" style="--atlas-stops:${files.length}" aria-labelledby="atlas-title-${key}">
    <div class="atlas-frame" data-film-direction="${key}">
      <div class="atlas-optics" aria-hidden="true"><i></i><i></i></div>
      <div class="atlas-copy">
        <div class="atlas-label">
          <h2 id="atlas-title-${key}" tabindex="-1">${esc(world.label)}</h2>
          <div class="atlas-actions">
            <a class="atlas-enter" href="/world/${key}/" aria-label="Explore ${esc(world.label)}">Explore world <span aria-hidden="true">↗</span></a>
            ${index === 0 ? '<a class="atlas-enter atlas-mobile-index" href="#archive" data-anchor="archive">Project index <span aria-hidden="true">↓</span></a>' : ''}
          </div>
        </div>
      </div>
      <figure class="atlas-stage">${exhibitArt(key, index === 0)}</figure>
      <div class="atlas-film-projects">
        ${files.map((p,i)=>`<a class="atlas-film-project" data-film-project="${i}" data-film-side="${i%2===0?'left':'right'}" href="${path(p)}" aria-label="View ${esc(p.name)}"><div class="atlas-film-capture">${capture(p,key)}</div><h3>${esc(p.name)} <span aria-hidden="true">↗</span></h3></a>`).join('')}
      </div>
    </div>
  </section>`;
}

function filmOpening(projects){
 const preferred=['merit-os','lernio-ai','circuitforge','brace','brayro-ai'];
 const prints=preferred.map(slug=>projects.find(p=>p.slug===slug)).filter(p=>p?.images?.length);
 return `<section class="atlas-film-opening" aria-labelledby="atlas-film-title"><div class="atlas-opening-stage"><div class="atlas-opening-light" aria-hidden="true"></div><div class="atlas-opening-prints" aria-hidden="true">${prints.map((p,i)=>`<figure class="atlas-opening-print" style="--print-i:${i}"><img src="${esc(asset(p.images[0].src))}" alt="" decoding="async" loading="eager"></figure>`).join('')}</div><h1 id="atlas-film-title" tabindex="-1">Projects<span aria-hidden="true">.</span></h1></div></section>`;
}
function hub(worlds, projects) {
  if(window.FieldSourceShowcase)return window.FieldSourceShowcase.render(worlds,projects,capture);
  const keys = Object.keys(layouts);
  return `<div class="sp-hub atlas-hub" data-sheet="01">
    <nav class="atlas-index" aria-label="Project worlds">
      ${keys.map((key, i) => `<a href="#atlas-${key}" data-anchor="atlas-${key}" aria-label="${esc(worlds[key].label)}"${i === 0 ? ' aria-current="location"' : ''}>${exhibitNames[key]}</a>`).join('')}
      <a class="atlas-all" href="#archive" data-anchor="archive">Project index <span aria-hidden="true">↓</span></a>
    </nav>
    ${filmOpening(projects)}
    ${keys.map((key, i) => exhibitChapter(key, worlds[key], i, projects)).join('')}
  </div>`;
}

function primeExhibit(art, isMounted) {
  if (art.dataset.layerState) return;
  art.dataset.layerState = 'pending';
  const layers = ['set', 'subject'].map(name => {
    const image = new Image(1240, 878);
    image.alt = '';
    image.className = 'atlas-plane atlas-' + name;
    image.decoding = 'async';
    image.src = `/assets/worlds/${art.dataset.exhibit}-${name}.webp`;
    return image;
  });
  Promise.all(layers.map(image => image.decode())).then(() => {
    if (!art.isConnected || !isMounted()) return;
    art.append(...layers);
    art.dataset.layerState = 'ready';
  }).catch(() => {
    if (art.isConnected) art.dataset.layerState = 'still';
  });
}

function mountAtlas() {
  const hub = document.querySelector('.atlas-hub');
  if (!hub) return;
  const sections = [...hub.querySelectorAll('.atlas-chapter')];
  const links = [...hub.querySelectorAll('.atlas-index a:not(.atlas-all)')];
  const arts = sections.map(section => section.querySelector('.atlas-diorama'));
  const frames=sections.map(section=>section.querySelector('.atlas-frame'));
  const filmProjects=sections.map(section=>[...section.querySelectorAll('.atlas-film-project')]);
  const rail=hub.querySelector('.atlas-index');
  const opening=hub.querySelector('.atlas-film-opening'),openingStage=opening?.querySelector('.atlas-opening-stage');
  const ctl = new AbortController();
  const {signal} = ctl;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, previous = 0, active = -1, alive = true;
  let pointer = null, visible = true, geometryDirty = true;
  let metrics=[],openingMetrics=null,railLine=0;
  function measureAtlas(){const y=scrollY;railLine=(parseFloat(getComputedStyle(rail).top)||0)+rail.offsetHeight;metrics=sections.map((section,i)=>{const r=section.getBoundingClientRect(),frame=frames[i];return {top:r.top+y,height:r.height,frameHeight:frame.offsetHeight,travel:Math.max(1,section.offsetHeight-frame.offsetHeight),sticky:getComputedStyle(frame).position==='sticky'}});if(opening&&openingStage){const r=opening.getBoundingClientRect();openingMetrics={top:r.top+y,travel:Math.max(1,opening.offsetHeight-openingStage.offsetHeight)}}geometryDirty=false}
  const invalidate=()=>{geometryDirty=true;wake()};
  const motionOff = () => reduced.matches || document.documentElement.classList.contains('paused');
  const poses = arts.map(() => ({depth: 0, x: 0, y: 0}));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const wake = () => {
    if (!frame && visible && !document.hidden) frame = FieldFrame.update(tick);
  };

  function tick(now) {
    frame = 0;
    if (!alive || document.hidden || !visible) return;
    const height = innerHeight;
    const dt = Math.min(80, previous ? now - previous : 16.7);
    previous = now;
    const amount = 1 - Math.exp(-dt / 45);
    const off = motionOff();
    if(geometryDirty)measureAtlas();
    const scroll=scrollY,line=railLine;
    const rects=metrics.map(m=>({top:m.top-scroll,bottom:m.top-scroll+m.height,height:m.height}));
    const pointerRect = pointer?.stage.getBoundingClientRect();
    if(opening&&openingStage){
      const m=openingMetrics;
      const p=off?1:clamp((line-(m.top-scroll))/m.travel,0,1);
      const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
      const poses={p,spread:ease((p-.08)/.46),title:ease((p-.03)/.29),exit:ease((p-.68)/.32)};
      for(const [k,v] of Object.entries(poses))setVar(openingStage,'--opening-'+k,v.toFixed(4));
    }
    let closest = 0, distance = Infinity, moving = false;

    rects.forEach((rect, i) => {
      const section=sections[i],frame=frames[i];
      const m=metrics[i];
      const pinned=!off&&m.sticky;
      const travel=m.travel;
      const frameTop=pinned?clamp(line,rect.top,Math.max(rect.top,rect.bottom-m.frameHeight)):rect.top;
      const p=pinned?clamp((line-rect.top)/travel,0,1):0;
      const center=pinned?frameTop+m.frameHeight/2:rect.top+rect.height/2;
      const gap=pinned?Math.max(rect.top-line,line-rect.bottom,0)+Math.abs(frameTop-line)*.01:Math.abs(center-height*.54);
      const projects=filmProjects[i];
      const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
      const key=section.dataset.world;
      const timing={web:[.12,.92],education:[.20,.91],engineering:[.23,.93],ai:[.16,.92]}[key]||[.19,.93];
      const [start,end]=timing;
      const approach=ease(p/start);
      const station=FieldPacing.station(clamp((p-start)/(end-start),0,1),projects.length,.025,.025)*Math.max(0,projects.length-1);
      const aperture=ease((p-.025)/Math.max(.01,start-.025));
      const exit=ease((p-.94)/.06);
      const entry=pinned?ease(1-Math.max(0,rect.top-line)/(height*.62)):1;
      const titleP=off?1:entry;
      const selected=Math.round(station);
      const film=frame.style;
      setVar(frame,'--atlas-progress',p.toFixed(4));
      setVar(frame,'--atlas-title-p',titleP.toFixed(4));
      setVar(frame,'--atlas-approach',approach.toFixed(4));
      setVar(frame,'--atlas-aperture',aperture.toFixed(4));
      setVar(frame,'--atlas-exit',exit.toFixed(4));
      setVar(frame,'--atlas-focus',ease(1-Math.abs(station-selected)).toFixed(4));
      flag(frame,'data-atlas-pinned',pinned);
      projects.forEach((project,j)=>{
        const delta=station-j,active=j===selected;
        const distance=Math.abs(delta),alpha=pinned?approach*ease(1-distance):1;
        const focus=ease(1-distance);
        const signed=clamp(delta,-1,1);
        setVar(project,'--film-alpha',alpha.toFixed(4));
        setVar(project,'--film-distance',clamp(delta,-1,1).toFixed(4));
        setVar(project,'--film-focus',focus.toFixed(4));
        setVar(project,'--film-open',ease((focus-.12)/.88).toFixed(4));
        setVar(project,'--film-turn',(signed*(key==='education'?12:key==='ai'?32:5)).toFixed(2)+'deg');
        const hidden=pinned&&(!active||approach<.25)&&!project.contains(document.activeElement);
        if(project.inert!==hidden)project.inert=hidden;flag(project,'data-film-active',!hidden);
        flag(project,'data-film-visible',!pinned||alpha>.005||project.contains(document.activeElement));
      });
      if (gap < distance) {
        distance = gap;
        closest = i;
      }
      if (rect.bottom < -40 || rect.top > height + 40) return;
      const hover = !off && pointerRect && pointer?.stage.contains(arts[i]);
      const x = hover ? clamp((pointer.x - pointerRect.left) / pointerRect.width - .5, -.5, .5) : 0;
      const y = hover ? clamp((pointer.y - pointerRect.top) / pointerRect.height - .5, -.5, .5) : 0;
      const depth = off ? 0 : clamp((height * .53 - center) / height, -.62, .62);
      const pose = poses[i];
      pose.depth += (depth - pose.depth) * (off ? 1 : amount);
      pose.x += (x - pose.x) * (off ? 1 : amount);
      pose.y += (y - pose.y) * (off ? 1 : amount);
      const style = arts[i].style;
      setVar(arts[i],'--exhibit-depth', pose.depth.toFixed(3));
      setVar(arts[i],'--exhibit-distance', Math.abs(pose.depth).toFixed(3));
      setVar(arts[i],'--exhibit-x', pose.x.toFixed(3));
      setVar(arts[i],'--exhibit-y', pose.y.toFixed(3));
      moving ||= !off && Math.abs(depth - pose.depth) + Math.abs(x - pose.x) + Math.abs(y - pose.y) > .002;
    });

    if (closest !== active) {
      active = closest;
      links.forEach((link, i) => {
        if (i === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    if (moving) wake();
    else previous = 0;
  }

  hub.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || motionOff()) return;
    const stage = event.target.closest('.atlas-stage');
    pointer = stage ? {stage, x: event.clientX, y: event.clientY} : null;
    wake();
  }, {passive:true, signal});
  hub.addEventListener('pointerleave', () => {
    pointer = null;
    wake();
  }, {signal});
  hub.querySelector('.atlas-index').addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || link.matches('.atlas-all') || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const destination = document.getElementById(link.dataset.anchor);
    if (!destination) return;
    event.preventDefault();
    destination.scrollIntoView({ behavior: motionOff() ? 'instant' : 'smooth', block: 'start' });
    destination.querySelector('h2')?.focus({preventScroll:true});
    globalThis.FieldAudio?.play('navigate',event);
  }, {signal});

  const inRange = new Set();
  const preload = () => {
    if (motionOff()) pointer = null;
    else if (!navigator.connection?.saveData) {
      inRange.forEach(art => primeExhibit(art, () => alive));
    }
    wake();
  };
  const range = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) inRange.add(entry.target);
      else inRange.delete(entry.target);
    });
    preload();
  }, {rootMargin:'180px 0px'});
  arts.forEach(art => range.observe(art));
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else {
      FieldFrame.cancel(frame);
      frame = previous = 0;
    }
  });
  visibility.observe(hub);
  addEventListener('scroll', wake, {passive:true, signal});
  addEventListener('resize', invalidate, {passive:true, signal});
  const atlasResize=new ResizeObserver(invalidate);atlasResize.observe(hub);atlasResize.observe(rail);sections.forEach(el=>atlasResize.observe(el));frames.forEach(el=>atlasResize.observe(el));if(openingStage)atlasResize.observe(openingStage);
  document.fonts?.ready.then(()=>{if(alive)invalidate()});
  reduced.addEventListener('change', ()=>{invalidate();preload()}, {signal});
  document.querySelector('#motion')?.addEventListener('click', () => queueMicrotask(()=>{invalidate();preload()}), {signal});
  document.addEventListener('visibilitychange', wake, {signal});
  wake();
  unmount = () => {
    alive = false;
    ctl.abort();
    range.disconnect();
    visibility.disconnect();atlasResize.disconnect();
    FieldFrame.cancel(frame);
  };
}
function object(project, key, index) {
  return `<a href="${path(project)}" class="sp-object" data-station="${index}" data-probe="OPEN CASE">
    <span class="sp-object-body">
      <span class="sp-object-screen">${capture(project, key)}</span>
      <span class="sp-object-name">${esc(project.name)} <span aria-hidden="true">↗</span></span>
    </span>
  </a>`;
}
function world(key,worlds,projects){
 const collection=worlds[key],layout=layouts[key];
 if(!collection||!layout)return '';
 const files=projects.filter(p=>p.archive?.group===key),first=files[0];
 return `<div class="sp-world exhibit-world" data-world="${key}">
  <section id="sp-travel" class="sp-travel" style="--stops:${files.length}" aria-label="${esc(collection.label)}">
   <div class="sp-stage">
    <header class="sp-stage-top">
     <a href="/projects/" class="sp-back" aria-label="Return to all project worlds">←</a>
     <div><span class="sp-world-label mono">${esc(collection.label)}</span><h1 tabindex="-1">${esc(layout.title)}</h1></div>
     <span class="sp-position mono">01 / ${pad(files.length)}</span>
    </header>
    <div class="sp-viewport">
     <div class="sp-camera">
      <div class="sp-plane sp-far atlas-world-set" aria-hidden="true">${exhibitArt(key,true)}</div>
      <div class="sp-plane sp-near">${files.map((p,i)=>object(p,key,i)).join('')}</div>
     </div>
    </div>
    <div class="sp-station-info">
     <div>
      <span class="sp-station-count mono">01 / ${pad(files.length)}</span>
      <h2 class="sp-station-name">${esc(first.name)}</h2>
      <p class="sp-station-tag">${esc(first.tagline||first.desc)}</p>
      <span class="sp-station-evidence sr-only">${esc(first.evidence||first.archive?.meta||'Project record')}</span>
     </div>
     <a class="sp-case-link" href="${path(first)}">View project ↗</a>
    </div>
    <nav class="sp-station-nav" aria-label="Project stations">
     ${files.map((p,i)=>`<button type="button" data-sp-jump="${i}" aria-pressed="${i===0}" aria-label="Go to ${esc(p.name)}" title="${esc(p.name)}"><span>${pad(i+1)}</span><strong class="sp-jump-name">${esc(p.name)}</strong></button>`).join('')}
    </nav>
    <div class="sp-meter" aria-hidden="true"><i></i></div>
   </div>
  </section>
  <section class="sp-world-exit sheet paper">
   <h2>Other <em>worlds.</em></h2>
   <div class="sp-exit-links">${Object.keys(layouts).filter(k=>k!==key).map(k=>district(k,worlds[k],projects)).join('')}</div>
  </section>
 </div>`
}
let unmount=()=>{};
function mount(k,projects){unmount();const travel=document.querySelector('.sp-travel');if(!travel)return;const stage=travel.querySelector('.sp-stage'),camera=travel.querySelector('.sp-camera'),view=travel.querySelector('.sp-viewport'),list=projects.filter(p=>p.archive?.group===k),buttons=[...travel.querySelectorAll('[data-sp-jump]')],objects=[...travel.querySelectorAll('[data-station]')],reduce=matchMedia('(prefers-reduced-motion: reduce)');const ctl=new AbortController(),signal=ctl.signal;let raf=0,active=-1,progress=0,mx=0,my=0,px=0,py=0,top=0,distance=1,visible=false,previous=0,jump=null;
let room=null,loading=false,failed=false;
function updateRoom(off,station){
 if(off){
  if(room){room.dispose();room=null}
  return;
 }
 if(!visible||failed||navigator.connection?.saveData)return;
 if(room){
  const moving=Math.abs(progress-clamp((scrollY-top)/distance))>.001||Math.abs(mx-px)>.002||Math.abs(my-py)>.002;
  room.draw(active,station,mx,my,moving);
  return
 }
 if(loading)return;
 loading=true;
 import('./three-worlds.js').then(({createRoom})=>{
  if(signal.aborted||reduce.matches||document.documentElement.classList.contains('paused'))return;
  room=createRoom(view,k,list,wake,signal);
  wake();
 }).catch(()=>{failed=true}).finally(()=>{loading=false});
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
function measure(){const r=travel.getBoundingClientRect();top=r.top+scrollY-(parseFloat(getComputedStyle(stage).top)||0);distance=Math.max(1,travel.offsetHeight-stage.offsetHeight)}
function select(i){if(i===active)return;active=i;const p=list[i];stage.querySelector('.sp-station-name').textContent=p.name;stage.querySelector('.sp-station-tag').textContent=p.tagline||p.desc;stage.querySelector('.sp-station-evidence').textContent=p.evidence||p.archive?.meta||'Project record';stage.querySelector('.sp-case-link').href=path(p);for(const c of stage.querySelectorAll('.sp-position,.sp-station-count'))c.textContent=pad(i+1)+' / '+pad(list.length);buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));objects.forEach((o,j)=>o.classList.toggle('is-active',j===i))}
function wake(){if(!raf&&!document.hidden)raf=FieldFrame.update(frame)}
function frame(t) {
  raf = 0;
  if (!travel.isConnected || document.hidden) return;
  const off = reduce.matches || document.documentElement.classList.contains('paused');
  const dt = Math.min(80, Math.max(1, t - (previous || t - 16)));
  previous = t;
  const p = clamp((scrollY - top) / distance);
  const ease = 1 - Math.exp(-dt / 45);
  progress = off ? p : progress + (p - progress) * ease;
  if (Math.abs(p - progress) < .001) progress = p;
  const cameraProgress=off?progress:FieldPacing.station(progress,list.length,.08,.08);
  const station=cameraProgress*(list.length-1);
  select(jump ?? Math.round(station));

  const approach = clamp(progress / .19);
  const typeFocus=off?1:Math.min(1,Math.max(0,(1-Math.abs(station-Math.round(station))-.4)/.6));
  setVar(stage,'--station-type-p',typeFocus.toFixed(3));
  setVar(stage,'--station-entry-p',off?'1':Math.min(1,.35+approach*.65).toFixed(3));
  const focus = off ? 0 : approach * approach * (3 - 2 * approach);
  mx += (px - mx) * ease;
  my += (py - my) * ease;
  setVar(camera,'--mx', off ? '0' : mx.toFixed(3));
  setVar(camera,'--my', off ? '0' : my.toFixed(3));
  setVar(stage,'--sp', cameraProgress.toFixed(4));
  setVar(stage,'--focus', focus.toFixed(3));
  flag(stage,'data-inspecting',focus>.13);
  try{updateRoom(off,station)}catch{room?.dispose();room=null;failed=true}
  if (visible && !off && (Math.abs(progress - p) > .001 || Math.abs(mx - px) > .002 || Math.abs(my - py) > .002)) wake();
}
const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;stage.classList.toggle('is-visible',visible);if(visible){measure();wake()}},{rootMargin:'0px'});observer.observe(travel);let resizeFrame=0;const resize=new ResizeObserver(()=>{if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;if(!signal.aborted){measure();wake()}})});resize.observe(travel);addEventListener('scroll',()=>{if(visible)wake()},{passive:true,signal});reduce.addEventListener('change',wake,{signal});document.addEventListener('visibilitychange',()=>{stage.classList.toggle('tab-hidden',document.hidden);if(!document.hidden)wake()},{signal});document.querySelector('#motion')?.addEventListener('click',()=>queueMicrotask(wake),{signal});view.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=view.getBoundingClientRect();px=clamp((e.clientX-r.left)/r.width-.5,-.5,.5);py=clamp((e.clientY-r.top)/r.height-.5,-.5,.5);wake()},{passive:true,signal});view.addEventListener('pointerleave',()=>{px=py=0;wake()},{signal});const releaseStation=()=>{
 if(jump===null)return;
 jump=null;
 wake();
};
for(const event of ['wheel','touchmove'])addEventListener(event,releaseStation,{passive:true,signal});
addEventListener('keydown',event=>{
 if(!['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key))return;
 if(event.target.closest?.('input,textarea,select,[contenteditable]'))return;
 if(event.key===' '&&event.target.closest?.('button,a'))return;
 releaseStation();
},{signal});
addEventListener('pointerdown',event=>{
 if(event.clientX>=document.documentElement.clientWidth)releaseStation()
},{passive:true,signal});
buttons.forEach((button,index)=>button.addEventListener('click',event=>{
 measure();
 const target=list.length===1?.5:.08+.84*index/(list.length-1);
 jump=index;
 scrollTo({
  top:top+distance*target,
  behavior:reduce.matches||document.documentElement.classList.contains('paused')?'instant':'smooth'
 });
 const changed=index!==active;
 select(index);
 if(changed)globalThis.FieldAudio?.play('detent',event);
 wake();
}));
measure();select(0);wake();unmount=()=>{ctl.abort();observer.disconnect();resize.disconnect();FieldFrame.cancel(raf);raf=0};
}
window.FieldWorlds={hub,world,mount,mountAtlas,unmount:()=>unmount()};
})();
