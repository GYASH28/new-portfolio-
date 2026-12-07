import {NotebookAvatar} from './avatar.mjs';
import {answer} from './guide-engine.mjs';
const catalog=typeof PROJECTS!=='undefined'?PROJECTS:[];
if(catalog.length&&!document.getElementById('fn-assistant'))initialize().catch(e=>console.error('Portfolio companion:',e));
async function initialize(){
 const host=document.createElement('aside');host.id='fn-assistant';host.setAttribute('aria-label','Portfolio guide');
 host.innerHTML=`
<button id="fn-launch" type="button" aria-controls="fn-panel" aria-expanded="false" aria-haspopup="dialog">
 <span class="fn-launch-art"><img src="/assets/avatar/badge.webp" alt="" width="48" height="48"><canvas width="192" height="192" aria-hidden="true" hidden></canvas><span class="fn-sr" id="fn-mini-state" aria-hidden="true"></span></span>
 <span class="fn-launch-copy"><strong id="fn-companion-label">Explore with me</strong><small id="fn-companion-hint">Find something interesting</small></span>
</button>
<dialog id="fn-panel" aria-labelledby="fn-interview-title" hidden>
 <header class="fn-head">
  <div class="fn-head-title"><p class="fn-mark">Field Notes / Dialogue</p><h2 id="fn-interview-title">Your field guide<span aria-hidden="true">.</span></h2></div>
  <div class="fn-head-actions"><button id="fn-reset" type="button" aria-label="Reset conversation" title="New conversation">Reset</button><button id="fn-close" type="button" aria-label="Close interview">Close <svg aria-hidden="true" viewBox="0 0 16 16"><path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor"/></svg></button></div>
 </header>
 <div class="fn-stage">
  <div class="fn-character">
   <div class="fn-character-art"><span class="fn-animo-orbit" aria-hidden="true"></span><span class="fn-animo-orbit fn-animo-orbit-inner" aria-hidden="true"></span><img src="/assets/avatar/idle.webp" alt="" width="192" height="192"><canvas width="192" height="192" aria-hidden="true" hidden></canvas></div>
   <div class="fn-character-copy"><span class="fn-state" id="fn-state">Ready</span><span class="fn-animo-signal" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><span class="fn-mark" id="fn-context-title">Field Notes</span><button type="button" id="fn-context-action">Explore this page</button></div>
  </div>
  <section class="fn-conversation" aria-label="Conversation">
   <div class="fn-spoken" aria-hidden="true"><span class="fn-mark">On the record</span><p id="fn-spoken-copy"></p></div>
   <div id="fn-log" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Interview transcript"></div>
  </section>
 </div>
 <div class="fn-command">
  <div class="fn-suggestions" aria-label="Suggested questions"></div>
  <form id="fn-form"><label class="fn-sr" for="fn-input">Ask about the portfolio</label><textarea id="fn-input" placeholder="Ask about a project…" maxlength="500" rows="1" required></textarea><button type="submit" aria-label="Send message"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg></button></form>
  <footer class="fn-footer"><span>Answers from the portfolio records</span><button id="fn-hints" type="button" aria-pressed="true" title="Toggle companion tips">Tips on</button></footer>
 </div>
</dialog>`;
 document.body.append(host);host.dataset.exchange='idle';
 host.dataset.roam='true';host.dataset.gesture='idle';
 const roamToggle=document.createElement('button');roamToggle.type='button';roamToggle.id='fn-roam';roamToggle.textContent='Roam on';roamToggle.setAttribute('aria-pressed','true');host.querySelector('.fn-head-actions').prepend(roamToggle);
 const expand=document.createElement('button');expand.type='button';expand.id='fn-expand';expand.textContent='Focus';expand.setAttribute('aria-label','Focus interview on transcript');expand.setAttribute('aria-pressed','false');host.querySelector('.fn-head-actions').prepend(expand);
 const stage=document.createElement('span');stage.className='fn-companion-trail';stage.setAttribute('aria-hidden','true');host.prepend(stage);
 let roaming=true,gestureTimer=0,roamFrame=0,positionKey='',lastMove=0,moveTimer=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const motionAllowed=()=>!reduced.matches&&!document.documentElement.classList.contains('paused')&&!document.hidden;
 function gesture(name){clearTimeout(gestureTimer);host.dataset.gesture=name;if(motionAllowed())gestureTimer=setTimeout(()=>host.dataset.gesture='idle',1000)}
 function homePosition(){host.style.setProperty('--roam-x','0px');host.style.setProperty('--roam-y','0px');positionKey=''}
 function overlaps(a,b){return a.left<b.right+12&&a.right>b.left-12&&a.top<b.bottom+12&&a.bottom>b.top-12}
 function place(force=false){
  if(!roaming||!panel.hidden||!motionAllowed()||host.matches(':focus-within')||document.querySelector('dialog[open]')){homePosition();return}
  if(!force&&performance.now()-lastMove<2400)return;
  const mobile=innerWidth<=760,w=launch.offsetWidth,h=launch.offsetHeight,rule=getComputedStyle(host),edge=parseFloat(rule.right)||12,bottom=parseFloat(rule.bottom)||12;
  const candidates=mobile?[[edge,innerHeight-bottom-h],[innerWidth-edge-w,innerHeight-bottom-h]]:[[edge,innerHeight*.27],[innerWidth-edge-w,innerHeight*.28],[edge,innerHeight-bottom-h],[innerWidth-edge-w,innerHeight-bottom-h],[innerWidth-edge-w,innerHeight*.56]];
  const avoid=[...document.querySelectorAll('.dock,.dock nav,.dossier-nav,.dossier-actions,.sp-controls,.sp-object,.atlas-district,.exhibit-controls,.case-meta,#lightbox,#palette,main a:focus,main button:focus')].filter(el=>el.getClientRects().length).map(el=>el.getBoundingClientRect()).filter(b=>b.width&&b.height&&b.top<innerHeight&&b.bottom>0);
  let hash=0;for(const c of (location.pathname+'|'+(currentContext?.title||'')+'|'+Math.floor(scrollY/Math.max(1,innerHeight*.9))))hash=(hash*31+c.charCodeAt(0))>>>0;
  const sorted=candidates.map((p,i)=>({p,i,score:(i+hash)%candidates.length})).sort((a,b)=>a.score-b.score);
  const chosen=sorted.find(({p:[x,y]})=>!avoid.some(b=>overlaps({left:x,top:y,right:x+w,bottom:y+h},b)))?.p;
  if(!chosen){homePosition();return}
  const [x,y]=chosen,key=x+'|'+y;if(key===positionKey)return;positionKey=key;lastMove=performance.now();
  host.style.setProperty('--roam-x',(x-(innerWidth-edge-w))+'px');host.style.setProperty('--roam-y',(y-(innerHeight-bottom-h))+'px');gesture('travel');
 }
 function scheduleRoam(force=false){clearTimeout(moveTimer);moveTimer=setTimeout(()=>{if(!roamFrame)roamFrame=requestAnimationFrame(()=>{roamFrame=0;place(force)})},force?80:300)}
 roamToggle.addEventListener('click',event=>{roaming=!roaming;window.FieldAudio?.toggle(roaming,event);host.dataset.roam=String(roaming);roamToggle.textContent=roaming?'Roam on':'Roam off';roamToggle.setAttribute('aria-pressed',String(roaming));if(!roaming)homePosition();else scheduleRoam(true)});
 expand.addEventListener('click',event=>{const on=host.classList.toggle('fn-expanded');window.FieldAudio?.toggle(on,event);expand.setAttribute('aria-pressed',String(on));expand.textContent=on?'Stage':'Focus';expand.setAttribute('aria-label',on?'Stage view':'Focus interview on transcript');gesture('proud')});
 addEventListener('resize',()=>scheduleRoam(true),{passive:true});addEventListener('scroll',()=>scheduleRoam(),{passive:true});reduced.addEventListener('change',()=>{homePosition();scheduleRoam(true)});
 
 const $=s=>host.querySelector(s),panel=$('#fn-panel'),launch=$('#fn-launch'),input=$('#fn-input'),log=$('#fn-log'),chips=$('.fn-suggestions'),form=$('#fn-form');
 let miniTimer=0, transition=[], closing=false;
 const art=$('.fn-character-art'),status=$('#fn-state'),caption=$('#fn-spoken-copy');
 const avatar=new NotebookAvatar({canvas:art.querySelector('canvas'),status,widget:art});
 const mini=new NotebookAvatar({canvas:$('.fn-launch-art canvas'),status:$('#fn-mini-state'),widget:launch});
 const root=document.documentElement;
 const launcherHidden=()=>root.hasAttribute('data-footer-visible')&&!host.matches(':focus-within')||
  root.dataset.route==='home'&&root.hasAttribute('data-hero-visible');
 function miniRest(){
  clearTimeout(miniTimer);
  if(mini.state!=='closed')mini.close();
 }
 function miniReact(){
  if(panel.open||launcherHidden()||!motionAllowed())return;
  clearTimeout(miniTimer);mini.open();miniTimer=setTimeout(miniRest,1900);
 }
 const stopHiddenPreview=()=>{if(launcherHidden())miniRest()};
 new MutationObserver(stopHiddenPreview).observe(root,{
  attributes:true,attributeFilter:['data-hero-visible','data-footer-visible','data-route']
 });
 host.addEventListener('focusout',()=>queueMicrotask(stopHiddenPreview));
 launch.addEventListener('pointerenter',()=>{miniReact();gesture('curious')});launch.addEventListener('pointerleave',()=>gesture('idle'));document.addEventListener('visibilitychange',()=>{if(document.hidden)miniRest()});
 function syncViewport(){
  const viewport=window.visualViewport;
  if(!viewport||viewport.scale!==1){panel.style.removeProperty('--fn-visible-height');panel.style.removeProperty('--fn-visible-top');return}
  panel.style.setProperty('--fn-visible-height',viewport.height+'px');
  panel.style.setProperty('--fn-visible-top',viewport.offsetTop+'px');
 }
 window.visualViewport?.addEventListener('resize',()=>panel.open&&syncViewport());
 window.visualViewport?.addEventListener('scroll',()=>panel.open&&syncViewport());
 let history=[],state={},request=0;const key='fn-guide-v2';let currentContext=null,hints=true;try{hints=sessionStorage.getItem('fn-companion-tips')!=='off'}catch{}
 try{let saved=JSON.parse(sessionStorage.getItem(key)||'null');if(saved&&Array.isArray(saved.history)){history=saved.history.slice(-24);state={last:typeof saved.last==='string'?saved.last:null}}}catch{}
 function save(){try{sessionStorage.setItem(key,JSON.stringify({history:history.slice(-24),last:state.last}))}catch{}}
 function safeUrl(h){try{let u=new URL(h,location.origin);return (u.protocol==='http:'||u.protocol==='https:')&&(u.origin===location.origin||u.protocol==='https:')?u.href:null}catch{return null}}
 function renderMessage(item){if(!item.user)caption.textContent=item.compare?item.links.map(l=>l.label).join(' versus '):String(item.text).split(/\n+/,1)[0].slice(0,210);const row=document.createElement('article');row.className='fn-message '+(item.user?'fn-user':'fn-guide');const label=document.createElement('span');label.className='fn-message-label';label.textContent=item.user?'YOU':'FIELD NOTES';row.append(label);const text=document.createElement('p');text.textContent=item.text;row.append(text);if(Array.isArray(item.links)&&item.links.length){const list=document.createElement('div');list.className='fn-links'+(item.compare?' fn-compare-links':'');for(const l of item.links){const url=safeUrl(l.href);if(!url)continue;const a=document.createElement('a');a.href=url;a.className='fn-result';if(new URL(url).origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer'}const p=catalog.find(p=>p.slug===l.project);if(p?.images?.[0]?.src){const im=document.createElement('img');im.src='/'+p.images[0].src.replace(/^\//,'');im.alt='';im.loading='lazy';a.append(im)}const copy=document.createElement('span');const title=document.createElement('strong');title.textContent=l.label;copy.append(title);if(p){let note=document.createElement('small');note.textContent=p.category;copy.append(note);if(item.compare){const desc=document.createElement('small');desc.textContent=p.desc||p.tagline||'';copy.append(desc)}}a.append(copy);const arrow=document.createElement('i');arrow.setAttribute('aria-hidden','true');arrow.innerHTML='<svg width="14" height="14" viewBox="0 0 16 16"><path d="M3 13 13 3M5 3h8v8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';a.append(arrow);list.append(a)}row.append(list)}if(!item.user){const copy=document.createElement('button');copy.type='button';copy.className='fn-copy';copy.textContent='Copy';copy.addEventListener('click',async event=>{const audio=window.FieldAudio,version=audio?.actionVersion();audio?.warm('success','error');try{await navigator.clipboard.writeText(item.text);copy.textContent='Copied';gesture('delight');if(event.isTrusted&&panel.open&&!closing)audio?.afterAction('success',version,copy)}catch{copy.textContent='Copy unavailable';if(event.isTrusted&&panel.open&&!closing)audio?.afterAction('error',version,copy)}});row.append(copy)}log.append(row);while(log.children.length>26)log.firstElementChild.remove();log.scrollTop=log.scrollHeight}
 function suggestions(list){chips.replaceChildren();for(const s of list.slice(0,3)){const b=document.createElement('button');b.type='button';b.textContent=s;b.addEventListener('click',event=>submit(s,event));chips.append(b)}}
 function getContext(){
 const path=location.pathname.replace(/^\/|\/$/g,'');
 const route=['projects','about','contact'].includes(path)?path:path.startsWith('world/')?'world':(document.documentElement.dataset.route||'home');
 const project=catalog.find(p=>path==='project/'+p.slug||path==='work/'+p.slug);
 if(project)return {title:project.name,hint:'Ask about this project',copy:'Want to know what went into '+project.name+'?',question:'Tell me about '+project.name,slug:project.slug};
 if(route==='world'){let name=document.querySelector('.sp-station-name')?.textContent;let p=catalog.find(p=>p.name===name);if(p)return {title:p.name,hint:'Explore this project',copy:'You’re exploring '+p.name+'. I can explain the idea or take you to the case study.',question:'Tell me about '+p.name,slug:p.slug};}
 if(route==='projects')return {title:'Project worlds',hint:'Choose a world together',copy:'Not sure where to start? Tell me what interests you.',question:'Explore all projects'};
 if(route==='about')return {title:'About',hint:'Get to know the builder',copy:'Ask about the background, skills or projects.',question:'About Yash'};
 if(route==='contact')return {title:'Contact',hint:'Start a conversation',copy:'Looking to collaborate? I can point you to the right contact.',question:'Contact Yash'};
 const pin=document.querySelector('.exhibit-pin');
 const measured=Number.isFinite(pin?._top)&&Number.isFinite(pin?._height);
 const rect=measured?null:pin?.getBoundingClientRect();
 const top=measured?pin._top-scrollY:rect?.top;
 const height=measured?pin._height:rect?.height;
 if(pin&&top<=innerHeight*.15&&top+height>=innerHeight*.8){let active=pin.querySelector('[data-exhibit-jump][aria-pressed=true]');let i=Number(active?.dataset.exhibitJump||0),name=pin.querySelector('[data-exhibit-index="'+i+'"] h3')?.textContent,p=catalog.find(x=>x.name===name);if(p)return {title:p.name,hint:'Get the story behind it',copy:'Curious about '+p.name+'? I can walk you through the record.',question:'Tell me about '+p.name,slug:p.slug};}
 return {title:'Field Notes',hint:'Explore the work together',copy:'Find a project, compare ideas, or discover a world.',question:'Explore all projects'};
 }
 function refreshContext(){const c=getContext();if(currentContext?.title===c.title&&currentContext?.hint===c.hint)return;const hadContext=currentContext!==null;currentContext=c;scheduleRoam(true);gesture('discover');$('#fn-context-title').textContent=c.title;$('#fn-context-action').textContent=c.slug?'Ask about '+c.title:'Explore this page';$('#fn-companion-label').textContent='Explore with me';$('#fn-companion-hint').textContent=c.hint;if(!panel.open&&hadContext)miniReact()}
 function syncHints(){host.classList.toggle('fn-tips-off',!hints);$('#fn-hints').textContent=hints?'Tips on':'Tips off';$('#fn-hints').setAttribute('aria-pressed',String(hints));try{sessionStorage.setItem('fn-companion-tips',hints?'on':'off')}catch{}}
 let queued=false,contextTimer=0;function scheduleContext(){if(queued)return;queued=true;contextTimer=setTimeout(()=>{queued=false;refreshContext()},140)}
 addEventListener('scroll',scheduleContext,{passive:true});addEventListener('pageshow',scheduleContext);addEventListener('popstate',scheduleContext);const routeObserver=new MutationObserver(scheduleContext);routeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-route']});const mainNode=document.querySelector('main');if(mainNode)routeObserver.observe(mainNode,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-pressed']});
 $('#fn-hints').addEventListener('click',event=>{hints=!hints;syncHints();window.FieldAudio?.toggle(hints,event)});
 $('#fn-context-action').addEventListener('click',event=>{refreshContext();if(currentContext?.slug)state.last=currentContext.slug;submit(currentContext?.question||'Explore all projects',event)});
 refreshContext();syncHints();
 function welcome(){let project=catalog.find(p=>location.pathname.replace(/^\/|\/$/g,'')==='project/'+p.slug);return {text:project?'You’re viewing '+project.name+'. Want to know how it works, what was built, or what the record says about its status?':'Hey! I’m your guide to Field Notes. Ask me about Yash’s projects, compare two ideas, or find something relevant to what you’re looking for.',links:[],suggestions:project?['Tell me about this project','How was it built?','What is its status?']:['Explore all projects','Find work for a recruiter','Show AI projects']}}
 function reset(){cancelReply();request++;history=[];state={};log.replaceChildren();let item=welcome();history.push(item);renderMessage(item);suggestions(item.suggestions);save()}
 function stopTransition(){transition.forEach(a=>a.cancel());transition=[]}
 function origin(rect){const d=panel.getBoundingClientRect();return [rect.left+rect.width/2-d.left,rect.top+rect.height/2-d.top]}
 function toggle(open,options={}){
  const audio=window.FieldAudio;
  if(open){
   if(panel.open)return true;
   const trigger=$('.fn-launch-art').getBoundingClientRect();stopTransition();closing=false;homePosition();gesture('stage');panel.hidden=false;
   if(typeof panel.showModal!=='function'){panel.hidden=true;return false}
   panel.showModal();if(options.event){audio?.play('open',options.event);audio?.warm('close','success','error')}document.documentElement.classList.add('fn-interview-open');launch.setAttribute('aria-expanded','true');host.classList.add('fn-open');
   syncViewport();miniRest();refreshContext();exchange('idle');avatar.open();log.scrollTop=log.scrollHeight;
   (matchMedia('(pointer:fine)').matches?input:$('#fn-close')).focus({preventScroll:true});
   if(motionAllowed()&&typeof panel.animate==='function'){
    const [x,y]=origin(trigger),r=art.getBoundingClientRect(),sx=trigger.width/Math.max(r.width,1),dx=(trigger.left+trigger.width/2)-(r.left+r.width/2),dy=(trigger.top+trigger.height/2)-(r.top+r.height/2);
    transition.push(panel.animate([{clipPath:`circle(34px at ${x}px ${y}px)`,opacity:.55},{clipPath:`circle(150vmax at ${x}px ${y}px)`,opacity:1}],{duration:470,easing:'cubic-bezier(.16,.75,.22,1)'}));
    transition.push(art.animate([{transform:`translate(${dx}px,${dy}px) scale(${sx})`,opacity:.8},{transform:'translate(0,0) scale(1)',opacity:1}],{duration:500,easing:'cubic-bezier(.16,.75,.22,1)'}));
   }
   return true;
  }
  if(!panel.open||closing&&!options.immediate)return;
  closing=true;if(options.event)audio?.play('close',options.event);stopTransition();cancelReply();request++;
  const finish=()=>{if(!closing)return;closing=false;stopTransition();avatar.close();panel.close();panel.hidden=true;launch.setAttribute('aria-expanded','false');host.classList.remove('fn-open','fn-expanded');document.documentElement.classList.remove('fn-interview-open');expand.setAttribute('aria-pressed','false');expand.textContent='Focus';expand.setAttribute('aria-label','Focus interview on transcript');if(options.restore!==false){const target=launch.getClientRects().length&&getComputedStyle(host).visibility!=='hidden'?launch:document.querySelector('main');target?.focus({preventScroll:true})}scheduleRoam(true)};
  if(motionAllowed()&&!options.immediate&&typeof panel.animate==='function'){
   const [x,y]=origin($('.fn-launch-art').getBoundingClientRect());
   const a=panel.animate([{clipPath:`circle(150vmax at ${x}px ${y}px)`,opacity:1},{clipPath:`circle(32px at ${x}px ${y}px)`,opacity:.4}],{duration:230,easing:'ease-in'});transition.push(a);a.finished.then(finish,()=>{});
  }else finish();
 }
 let actionTimer=0,recallIndex=-1,recallDraft='',replyTimer=0;
 function cancelReply(){clearTimeout(replyTimer);replyTimer=0;log.querySelector('.fn-animo-typing')?.remove();form.querySelector('button[type=submit]').disabled=false;host.dataset.exchange='idle'}
 function exchange(name){host.dataset.exchange=name;}
 input.addEventListener('focus',()=>{if(!replyTimer)exchange('listening')});input.addEventListener('blur',()=>{if(!replyTimer&&host.dataset.exchange==='listening')exchange('idle')});
 function seeRecord(q,result){
  const explicit=/^\s*(?:open|take me to|go to)\b/i.test(q);
  const world=/^\s*(?:show me|take me to|open)\s+.*\b(?:work|world|projects?)\b/i.test(q);
  if(result.compare||(!explicit&&!world))return;
  const l=result.links?.find(item=>world?/^\/world\//.test(item.href):item.project&&/^\/project\//.test(item.href));
  if(!l||!safeUrl(l.href))return;
  const a=[...log.lastElementChild?.querySelectorAll('a.fn-result')||[]].find(el=>el.href===safeUrl(l.href));
  if(a)actionTimer=setTimeout(()=>{if(panel.open&&!closing)a.click()},motionAllowed()?740:0);
 }
 function submit(q,event){
  clearTimeout(actionTimer);q=String(q||'').trim().slice(0,500);if(!q||replyTimer)return;
  const audio=window.FieldAudio, version=audio?.actionVersion();
  const resultCue=id=>{if(event?.isTrusted&&panel.open&&!closing)audio?.afterAction(id,version,panel)};
  audio?.play('activate',event);
  const user={text:q,user:true};history.push(user);renderMessage(user);input.value='';input.style.height='';recallIndex=-1;const id=++request;avatar.submitted(id);gesture('thinking');exchange('thinking');save();
  form.querySelector('button[type=submit]').disabled=true;
  const thinking=document.createElement('div');thinking.className='fn-animo-typing';thinking.setAttribute('role','status');thinking.setAttribute('aria-label','Reading portfolio records');thinking.innerHTML='<i></i><i></i><i></i>';log.append(thinking);log.scrollTop=log.scrollHeight;
  const respond=()=>{replyTimer=0;thinking.remove();form.querySelector('button[type=submit]').disabled=false;if(id!==request)return;
  try{
   const result=/^(thanks|thank you|thx)[!. ]*$/i.test(q)?{text:'You’re welcome! I’m here whenever you want to explore more.',links:[],suggestions:['Explore all projects','Contact Yash'],last:state.last}:answer(q,catalog,state,location.pathname);
   result.compare=/\b(compare|versus|vs|difference)\b/i.test(q)&&result.links?.length===2&&result.links.every(l=>l.project);
   if(/^\s*(?:open|take me to|go to)\b/i.test(q)&&result.links?.[0]?.project){const p=catalog.find(p=>p.slug===result.links[0].project);if(p)result.text=p.name+' — '+(p.tagline||p.desc||'Project record');}
   state.last=result.last;history.push(result);exchange('reply');renderMessage(result);suggestions(result.suggestions||[]);save();avatar.received(id);resultCue('success');gesture(/^(thanks|thank you|thx)/i.test(q)?'delight':'reply');seeRecord(q,result);
  }catch{const result={text:'I couldn’t read that project record. You can still browse the complete archive.',links:[{label:'All projects',href:'/projects/'}]};history.push(result);renderMessage(result);save();avatar.failed(id);resultCue('error');exchange('error');gesture('puzzled')}
  }; if(motionAllowed())replyTimer=setTimeout(respond,320);else respond();
 }
 if(history.length){for(const item of history)if(typeof item.text==='string')renderMessage(item);suggestions(history.at(-1)?.suggestions||welcome().suggestions)}else reset();
 launch.addEventListener('click',event=>toggle(true,{event}));$('#fn-close').addEventListener('click',event=>{clearTimeout(actionTimer);toggle(false,{event})});
 $('#fn-reset').addEventListener('click',event=>{clearTimeout(actionTimer);if(history.length>1)window.FieldAudio?.play('activate',event);reset();input.focus({preventScroll:true})});
 form.addEventListener('submit',e=>{e.preventDefault();submit(input.value,e)});
 input.addEventListener('input',()=>{clearTimeout(actionTimer);recallIndex=-1;input.style.height='auto';input.style.height=Math.min(90,input.scrollHeight)+'px'});
 input.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.stopPropagation();form.requestSubmit();return}
  if(!['ArrowUp','ArrowDown'].includes(e.key)||(input.value&&recallIndex<0))return;
  const questions=history.filter(item=>item.user).map(item=>item.text);if(!questions.length)return;
  if(recallIndex<0){if(e.key==='ArrowDown')return;recallIndex=questions.length;recallDraft=input.value}
  e.preventDefault();recallIndex=Math.min(questions.length,Math.max(0,recallIndex+(e.key==='ArrowUp'?-1:1)));input.value=questions[recallIndex]??recallDraft;
 });
 panel.addEventListener('cancel',e=>{e.preventDefault();clearTimeout(actionTimer);toggle(false,{event:e})});
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();clearTimeout(actionTimer);toggle(false,{event:e});return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();e.stopPropagation();input.focus({preventScroll:true});return}
  if(e.key!=='Tab')return;
  const controls=[...panel.querySelectorAll('a[href],button:not([disabled]),textarea,[tabindex="0"]')].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility==='visible');
  const first=controls[0],last=controls.at(-1);if(!first)return;
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
 });
 log.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0&&new URL(a.href).origin===location.origin){clearTimeout(actionTimer);toggle(false,{immediate:true,restore:false})}});
 addEventListener('popstate',()=>{if(panel.open){clearTimeout(actionTimer);toggle(false,{immediate:true,restore:false})}});
 let wasPaused=document.documentElement.classList.contains('paused');const observer=new MutationObserver(()=>{let paused=document.documentElement.classList.contains('paused');if(paused===wasPaused)return;wasPaused=paused;if(paused){miniRest();homePosition();if(closing)toggle(false,{immediate:true});else stopTransition()}else scheduleRoam(true);if(!panel.hidden)avatar.preference()});observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
}
