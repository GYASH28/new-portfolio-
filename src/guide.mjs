import {NotebookAvatar} from './avatar.mjs';
import {answer,prepareCatalog} from './guide-engine.mjs';
import {makeCard,el} from './guide-card.mjs';
import {createGuideActions} from './guide-actions.mjs';
import {actionsCopy,languages} from './guide-copy.mjs';
import {createNudgeBudget,greet} from './guide-nudges.mjs';
import {createPassport,readStore,writeStore,dropStore} from './guide-passport.mjs';
import {pageRecommendation} from './guide-recs.mjs';
import {expressionReady} from './expression-config.mjs';

const catalog=typeof PROJECTS!=='undefined'?PROJECTS:[];
if(catalog.length&&!document.getElementById('fn-assistant')) initialize();

function initialize(){
  const host=el('aside');host.id='fn-assistant';host.setAttribute('aria-label','Portfolio guide');
  host.innerHTML=`
    <div class="fn-popups">
      <div id="fn-nudge" class="fn-note" aria-live="polite" hidden></div>
      <div id="fn-outside-action" class="fn-note" hidden></div>
      <div id="fn-tour" class="fn-note" role="region" aria-label="Tour controls" hidden></div>
    </div>
    <div id="fn-global-announcement" class="fn-sr" role="status" aria-live="polite"></div>
    <button id="fn-launch" type="button" aria-controls="fn-panel" aria-expanded="false" aria-haspopup="dialog">
      <span class="fn-launch-art"><img src="/assets/avatar/badge.webp" alt="" width="48" height="48"><canvas width="192" height="192" aria-hidden="true" hidden></canvas><span class="fn-sr" id="fn-mini-state"></span></span>
      <span class="fn-launch-copy"><strong>Field Notes guide</strong><small id="fn-companion-hint"></small></span>
    </button>
    <dialog id="fn-panel" aria-labelledby="fn-interview-title" hidden>
      <header class="fn-head">
        <div class="fn-head-title"><span class="fn-mark" id="fn-context-title">Field Notes</span><h2 id="fn-interview-title">Archive guide</h2></div>
        <div class="fn-head-actions">
          <details class="fn-settings"><summary>Guide settings</summary><div class="fn-settings-body">
            <details><summary>How I answer</summary><p>${actionsCopy.privacy}</p></details>
            <label>Greeting language <select id="fn-language"></select></label>
            <label>Answer lens <select id="fn-lens"><option>Beginner</option><option>Recruiter</option><option>Engineer</option></select></label>
            <button id="fn-dossier" type="button">What brings you here?</button>
            <button id="fn-reset" type="button">New conversation</button>
            <button id="fn-forget" type="button">Forget me</button>
          </div></details>
          <button id="fn-roam" type="button" aria-pressed="true">Roam on</button>
          <button id="fn-expand" type="button" aria-pressed="false">Focus</button>
          <button id="fn-close" type="button" aria-label="Close interview">Close <span aria-hidden="true">×</span></button>
        </div>
      </header>
      <div class="fn-stage">
        <div class="fn-character">
          <button class="fn-character-art" type="button" aria-label="Greet the guide"><img src="/assets/avatar/idle.webp" alt="" width="192" height="192"><canvas width="192" height="192" aria-hidden="true" hidden></canvas></button>
          <div class="fn-character-copy">
            <span class="fn-state" id="fn-state">Ready</span>
            <p id="fn-greeting"></p>
            <button type="button" id="fn-context-action">Explore this page</button>
            <div id="fn-recommendation"></div>
          </div>
        </div>
        <section class="fn-conversation" aria-label="Conversation">
          <div id="fn-action-note" hidden></div>
          <div id="fn-log" role="log" aria-live="polite" aria-relevant="additions" tabindex="0" aria-label="Interview transcript"></div>
        </section>
        <section class="fn-feature" aria-label="Guide tools" hidden></section>
      </div>
      <div class="fn-command">
        <div class="fn-suggestions" aria-label="Suggested questions"></div>
        <form id="fn-form"><label class="fn-sr" for="fn-input">Ask about the portfolio</label><textarea id="fn-input" placeholder="Ask about a project…" maxlength="500" rows="1" required></textarea><button type="submit" aria-label="Send message"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg></button></form>
        <footer class="fn-footer">
          <div><button id="fn-hints" type="button" aria-pressed="true">Tips on</button>
            <button id="fn-passport" type="button">Passport</button></div>
          <span id="fn-privacy-state" role="status"></span>
        </footer>
      </div>
    </dialog>`;
  document.body.append(host);
  const $=selector=>host.querySelector(selector);
  const panel=$('#fn-panel'),launch=$('#fn-launch'),log=$('#fn-log'),chips=$('.fn-suggestions');
  const form=$('#fn-form'), input=$('#fn-input'), feature=$('.fn-feature'), conversation=$('.fn-conversation');
  const art=$('.fn-character-art'),nudge=$('#fn-nudge'),tourDock=$('#fn-tour');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(pointer: fine) and (hover: hover)');
  const canMove=()=>!reduce.matches&&!document.documentElement.classList.contains('paused')&&!document.hidden;
  const tipsKey='fn-companion-tips',historyKey='fn-guide-v3',langKey='fn-guide-lang',budgetKey='fn-guide-nudges-v1';
  const passport=createPassport();
  const makeBudget=snapshot=>createNudgeBudget(Date.now,snapshot,next=>writeStore('sessionStorage',budgetKey,next));
  let budget=makeBudget(readStore('sessionStorage',budgetKey,{}));
  const hadPassport=passport.enabled;
  const saved=readStore('sessionStorage',historyKey,{});
  let transcript=Array.isArray(saved.history)?saved.history.filter(item=>typeof item.text==='string').slice(-24):[];
  let state=saved.state&&typeof saved.state==='object' ? saved.state : {};
  let tips=readStore('sessionStorage',tipsKey,true)!==false;
  try{if(sessionStorage.getItem(tipsKey)==='off')tips=false}catch{}
  let language=readStore('localStorage',langKey,'en');
  if(!languages.some(item=>item.id===language))language='en';
  let context=null,routeVisit=0,currentPath='',currentGreeting='',sceneBadge=null,sceneBubble=null;
  let lastInput=performance.now(),lastScroll=0,nudgeTimer=0,caseTimer=0,memoryDeclined=false;
  let roaming=true;
  let tour=null,featureVersion=0,suggestedSet='',recall=-1,recallDraft='',answerSequence=0;
  const seen=new Set(passport.seen);
  let portrait=new NotebookAvatar({canvas:art.querySelector('canvas'),status:$('#fn-state'),widget:art});
  const mini=new NotebookAvatar({canvas:$('.fn-launch-art canvas'),status:$('#fn-mini-state'),widget:launch});
  const write=()=>writeStore('sessionStorage',historyKey,{history:transcript.slice(-24),state:{last:state.last,lens:state.lens,audience:state.audience,compare:state.compare}});
  let poseTimer=0,miniTimer=0,panelAnimation;
  function pulse(pose,play=true){
    clearTimeout(poseTimer);host.dataset.gesture=pose;
    if(play&&panel.open&&canMove())portrait.play?.(pose);
    poseTimer=setTimeout(()=>{host.dataset.gesture='idle'},900);
  }
  function miniHello(){
    if(!panel.open&&fine.matches&&canMove()){
      clearTimeout(miniTimer);mini.open();miniTimer=setTimeout(()=>mini.close(),1800);
    }
  }
  launch.addEventListener('pointerenter',miniHello);
  launch.addEventListener('focus',miniHello);
  launch.addEventListener('pointerleave',()=>mini.close());
  window.visualViewport?.addEventListener('resize',viewport);
  window.visualViewport?.addEventListener('scroll',viewport);
  function viewport(){
    const vv=window.visualViewport;
    if(!vv||vv.scale!==1)return;
    panel.style.setProperty('--fn-visible-height',vv.height+'px');
    panel.style.setProperty('--fn-visible-top',vv.offsetTop+'px');
    panel.style.setProperty('--fn-keyboard',String(vv.height<innerHeight-110));
  }
  (window.requestIdleCallback || (fn=>setTimeout(fn,0)))(()=>prepareCatalog(catalog));
  let loadExpressions;
  function initializeExpressions(){
    if(!expressionReady||loadExpressions||!canMove())return;
    const path='/assets/guide-expressions/';
    loadExpressions=import(path+'avatar.mjs').then(module=>{
      if(typeof module.createGuideAvatar!=='function')return;
      const adapter=module.createGuideAvatar({canvas:art.querySelector('canvas'),status:$('#fn-state'),widget:art});
      if(!adapter||!['open','close','submitted','received','failed','preference'].every(key=>typeof adapter[key]==='function'))return;
      portrait.destroy?.();portrait=adapter;
      if(panel.open)portrait.open();
      const sheet=el('link');sheet.rel='stylesheet';sheet.href=path+'avatar-motion.css';document.head.append(sheet);
    }).catch(()=>{});
  }

  const createButton=(label,callback)=>{
    const button=el('button',label);button.type='button';button.addEventListener('click',callback);return button;
  };
  function announce(message,label,callback){
    const note=panel.open?$('#fn-action-note'):$('#fn-outside-action');
    note.replaceChildren(el('span',message));
    if(label)note.append(createButton(label,callback));
    note.hidden=false;
    $('#fn-global-announcement').textContent=message;
    if(panel.open)log.append(el('div',message,{className:'fn-sr'}));
  }
  function withdraw(message=''){
    for(const note of [$('#fn-action-note'),$('#fn-outside-action')]){note.hidden=true;note.replaceChildren()}
    $('#fn-global-announcement').textContent=typeof message==='string'?message:'';
  }
  const action=createGuideActions({
    present:announce,withdraw,closePanel:()=>close(false),motion:canMove,openFeature:openTool
  });

  function hideFeature(focus=false){
    featureVersion++;
    feature.hidden=true;feature.replaceChildren();conversation.hidden=false;
    if(focus)input.focus({preventScroll:true});
  }
  async function openTool(request){
    if(request.type==='startTour'){
      const {makeTour,tourControls}=await import('./guide-tours.mjs');
      tour||=tourControls(tourDock,{
        request:action.request,pauseAction:action.cancel,complete:id=>passport.complete(id),motion:canMove,
        renderSummary:(tour,visited)=>{
          open();
          addMessage({headline:tour.name+' complete',text:tour.name+' complete',confidence:'high',
            rows:[{label:'Files visited',value:String(visited.length)}],
            links:visited.filter(stop=>stop.href!=='/contact/').map(stop=>({label:stop.label,href:stop.href})).concat({label:'Contact Yash',href:'/contact/'})});
        }
      });
      const selection=makeTour(request.id,catalog,[...seen]);
      if(selection.stops.length)tour.start(selection);
      else addMessage({text:'You’ve opened every project in this session.',headline:'Every project is already seen',links:[{label:'Return to the project index',href:'/projects/'}]});
      return;
    }
    open();
    const version=++featureVersion;
    const tools=await import('./guide-tools.mjs');
    if(version!==featureVersion||!panel.open)return;
    conversation.hidden=true;feature.hidden=false;
    const back=()=>hideFeature(true);
    if(request.type==='openBench')tools.showBench(feature,catalog,request.slugs||[],back);
    else tools.showDossier(feature,catalog,request.audience,[...seen],window.FieldNotesGuideSite?.email,back);
  }
  function showLatest(){
    const last=log.querySelector('.fn-message:last-of-type');
    if(!last||!panel.open)return;
    log.scrollTop+=last.getBoundingClientRect().top-log.getBoundingClientRect().top-8;
  }
  function render(item){
    log.append(makeCard(item,{email:window.FieldNotesGuideSite?.email,run:action.request,gesture:pulse}));
    while(log.children.length>26)log.firstElementChild.remove();
    showLatest();
  }
  function addMessage(item){
    transcript.push(item);
    if(transcript.length>24)transcript=transcript.slice(-24);
    render(item);write();
  }
  const defaultSets=[['Skills','2-minute tour','Compare projects'],['Show AI projects','About Yash','2-minute tour'],['Show engineering projects','Skills','Contact Yash']];
  let nextSuggestion=0;
  function showSuggestions(list=[]){
    let actual=list.slice(0,3);
    if(!actual.length||actual.join('|')===suggestedSet)actual=defaultSets[(nextSuggestion++)%defaultSets.length];
    if(actual.join('|')===suggestedSet)actual=defaultSets[(nextSuggestion++)%defaultSets.length];
    suggestedSet=actual.join('|');
    chips.replaceChildren(...actual.map(question=>createButton(question,()=>submit(question))));
  }
  function reset(save=true){
    transcript=[];state={lens:$('#fn-lens').value};log.replaceChildren();suggestedSet='';
    render({greeting:true,headline:currentGreeting,text:currentGreeting});
    showSuggestions();
    if(save)write();
  }
  function speak(q){
    const result=answer(q,catalog,{...state,seen:[...seen]},location.pathname);
    if(result.intent==='smalltalk'&&/^\s*(namaste|namaskar|नमस्ते|नमस्कार)/i.test(q)){
      language=language==='en'?'namaskar':language;
      updateGreeting();
    }
    state={last:result.last,lens:result.lens,audience:result.audience,compare:result.compare};
    addMessage(result);showSuggestions(result.suggestions);
    pulse(result.intent==='smalltalk'&&/thank|dhanyavad|shukriya/i.test(q)?'laugh':result.confidence==='low'?'puzzled':'replying');
    const automatic=result.actions.find(item=>item.auto);
    if(automatic)action.request(automatic);
    return result;
  }
  function submit(q){
    q=String(q||'').trim().slice(0,500);
    action.clear();withdraw();
    if(!q){pulse('puzzled');return}
    noteActivity();
    hideFeature();
    input.value='';input.style.height='';recall=-1;
    addMessage({text:q,user:true});
    const id=++answerSequence;
    portrait.submitted(id);
    try{speak(q);portrait.received(id)}
    catch(error){
      addMessage({text:'The guide couldn’t read that record.',confidence:'low',ask:q,links:[{label:'Project index',href:'/projects/'}]});
      portrait.failed(id);pulse('puzzled');
      console.error('Guide could not compose answer',error);
    }
  }

  function open(){
    if(panel.open)return;
    if(document.querySelector('dialog[open]'))return;
    nudge.hidden=true;
    sceneBubble?.remove();sceneBubble=null;
    panel.hidden=false;panel.showModal();viewport();
    document.documentElement.classList.add('fn-interview-open');
    launch.setAttribute('aria-expanded','true');host.classList.add('fn-open');
    mini.close();portrait.open();initializeExpressions();pulse('greeting',false);
    refresh(true);showLatest();
    (fine.matches?input:$('#fn-close')).focus({preventScroll:true});
    if(canMove()){
      panelAnimation?.cancel();
      panelAnimation=panel.animate([
        {opacity:0,transform:'translateY(12px) scale(.99)'},{opacity:1,transform:'none'}
      ],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});
    }
  }
  function close(restore=true){
    if(!panel.open)return;
    hideFeature();panelAnimation?.cancel();portrait.close();
    panel.close();panel.hidden=true;
    launch.setAttribute('aria-expanded','false');host.classList.remove('fn-open','fn-expanded');
    placeGuide();
    $('#fn-expand').setAttribute('aria-pressed','false');$('#fn-expand').textContent='Focus';
    document.documentElement.classList.remove('fn-interview-open');
    if(restore)launch.focus({preventScroll:true});
  }
  window.FieldNotesGuide={ask(question){open();if(panel.open)submit(question)}};

  for(const item of languages){
    const option=el('option',item.label);option.value=item.id;$('#fn-language').append(option);
  }
  $('#fn-language').value=language;
  $('#fn-language').addEventListener('change',e=>{
    language=e.target.value;
    if(language==='en')dropStore('localStorage',langKey);else writeStore('localStorage',langKey,language);
    updateGreeting();
  });
  $('#fn-lens').value=['Beginner','Recruiter','Engineer'].includes(state.lens)?state.lens:'Beginner';
  $('#fn-lens').addEventListener('change',e=>{state.lens=e.target.value;write()});
  function updatePrivacy(){
    $('#fn-privacy-state').textContent=passport.enabled?actionsCopy.memoryOn:actionsCopy.memoryOff;
    $('#fn-hints').setAttribute('aria-pressed',String(tips));
    $('#fn-hints').textContent=tips?'Tips on':'Tips off';
  }
  function renderPassport(){
    open();
    hideFeature(); conversation.hidden=true;feature.hidden=false;
    const heading=el('h3','Project passport');heading.tabIndex=-1;
    feature.append(heading,el('p',passport.enabled?passport.seen.length+' of '+catalog.length+' files seen.':actionsCopy.memory));
    if(!passport.enabled&&!memoryDeclined){
      feature.append(createButton('Yes, keep my visits',()=>{
        const written=passport.enable();
        for(const slug of seen)passport.visit(slug);
        updatePrivacy();renderPassport();
        if(!written)feature.append(el('p','Browser storage is blocked. This passport lasts for this visit.'));
      }),createButton('No thanks',()=>{memoryDeclined=true;hideFeature(true)}));
    } else if(!passport.enabled)feature.append(createButton('Enable passport',()=>{memoryDeclined=false;renderPassport()}));
    if(passport.enabled){
      const list=el('ul',null,{className:'fn-stamp-sheet'});
      for(const project of catalog){
        const item=el('li');
        item.append(el('a',project.name,{href:'/project/'+project.slug+'/'}),el('span',passport.seen.includes(project.slug)?'Seen':'Unseen'));
        list.append(item);
      }
      feature.append(list);
    }
    feature.append(createButton('Close passport',()=>hideFeature(true)));
    heading.focus();
  }
  launch.addEventListener('click',open);
  $('#fn-roam').addEventListener('click',e=>{
    roaming=!roaming;
    e.currentTarget.setAttribute('aria-pressed',String(roaming));
    e.currentTarget.textContent=roaming?'Roam on':'Roam off';
    placeGuide();
  });
  $('#fn-expand').addEventListener('click',e=>{
    const expanded=host.classList.toggle('fn-expanded');
    e.currentTarget.setAttribute('aria-pressed',String(expanded));
    e.currentTarget.textContent=expanded?'Stage':'Focus';
  });
  $('#fn-close').addEventListener('click',()=>{action.clear();close()});
  $('#fn-reset').addEventListener('click',()=>{action.clear();hideFeature();reset();input.focus()});
  $('#fn-hints').addEventListener('click',()=>{
    tips=!tips;writeStore('sessionStorage',tipsKey,tips);nudge.hidden=true;
    updatePrivacy();refresh(true);
  });
  $('#fn-forget').addEventListener('click',()=>{
    action.clear();tour?.stop();passport.forget();seen.clear();memoryDeclined=false;
    for(const key of [historyKey,'fn-guide-v2',tipsKey,budgetKey])dropStore('sessionStorage',key);
    budget=makeBudget({});
    dropStore('localStorage',langKey);
    tips=true;language='en';$('#fn-language').value='en';$('#fn-lens').value='Beginner';
    hideFeature();updateGreeting();reset(false);updatePrivacy();input.focus();
  });
  $('#fn-passport').addEventListener('click',renderPassport);
  $('#fn-dossier').addEventListener('click',()=>{
    $('.fn-settings').open=false;
    openTool({type:'openDossier'});
  });
  $('#fn-context-action').addEventListener('click',()=>submit(context?.project?'Tell me about '+context.project.name:'Explore all projects'));
  form.addEventListener('submit',e=>{e.preventDefault();submit(input.value)});
  input.addEventListener('input',()=>{
    action.cancel();
    recall=-1;input.style.height='auto';input.style.height=Math.min(90,input.scrollHeight)+'px';
    pulse(input.value?'listening':'idle');
  });
  input.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();e.stopPropagation();form.requestSubmit();return}
    if(!['ArrowUp','ArrowDown'].includes(e.key)||(input.value&&recall<0))return;
    const questions=transcript.filter(item=>item.user).map(item=>item.text);
    if(!questions.length||(recall<0&&e.key==='ArrowDown'))return;
    if(recall<0){recall=questions.length;recallDraft=input.value}
    e.preventDefault();
    recall=Math.min(questions.length,Math.max(0,recall+(e.key==='ArrowUp'?-1:1)));
    input.value=questions[recall]??recallDraft;
  });
  panel.addEventListener('cancel',e=>{
    e.preventDefault();
    if(action.cancel())return;
    if(!feature.hidden)hideFeature(true);else close();
  });
  panel.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    e.preventDefault();e.stopPropagation();
    if(action.cancel())return;
    if(!feature.hidden)hideFeature(true);else close();
  });
  panel.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(a&&new URL(a.href).origin===location.origin&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){
      action.clear();close(false);
    }
  });

  function noteActivity(){lastInput=performance.now()}
  function referrerHint(){
    try{
      const domain=new URL(document.referrer).hostname.toLowerCase();
      if(/(^|\.)github\.com$/.test(domain))return 'github';
      if(/(^|\.)linkedin\.com$/.test(domain))return 'linkedin';
      if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com)$/.test(domain))return 'search';
    }catch{}
    return '';
  }
  const referrer=referrerHint();
  function updateGreeting(){
    currentGreeting=greet({context:context?.kind,visit:Math.max(0,routeVisit-1),returning:hadPassport&&routeVisit<2,referrer,lang:language});
    $('#fn-companion-hint').textContent=currentGreeting;
    $('#fn-greeting').textContent=currentGreeting;
  }
  function pageContext(){
    const path=location.pathname.split('/').filter(Boolean);
    const project=catalog.find(p=>['project','work'].includes(path[0])&&path[1]===p.slug);
    if(project)return {kind:'case',route:'case',title:project.name,world:project.archive?.group,project};
    if(path[0]==='world'){
      const name=document.querySelector('.sp-station-name')?.textContent;
      const active=catalog.find(p=>p.name===name);
      return {kind:path[1],route:'world',title:name||'Project world',world:path[1],project:active};
    }
    const kind={projects:'projects',work:'projects',about:'about',contact:'contact'}[path[0]]||(path.length?'missing':'home');
    return {kind,route:kind,title:{projects:'Project worlds',about:'About',contact:'Contact',missing:'File missing',home:'Field Notes'}[kind]};
  }
  function activateHint(target,project){
    action.cancel();
    sceneBubble?.remove();
    if(!target?.isConnected)return;
    sceneBubble=el('div',null,{className:'fn-scene-bubble'});
    sceneBubble.setAttribute('role','group');sceneBubble.setAttribute('aria-label','Ask about this');
    sceneBubble.append(el('strong','Ask about this'));
    if(project)sceneBubble.append(el('a','Open the case file',{href:'/project/'+project.slug+'/'}));
    const suggestion=pageRecommendation(catalog,{...context,seen:[...seen]});
    if(suggestion){
      sceneBubble.append(el('a',suggestion.label,{href:suggestion.href}),el('small',suggestion.reason));
    }
    for(const question of project?['Tell me about '+project.name,'How was '+project.name+' built?']:['Explore all projects','Skills']){
      sceneBubble.append(createButton(question,()=>window.FieldNotesGuide.ask(question)));
    }
    sceneBubble.append(createButton('Close hints',()=>{sceneBubble.remove();sceneBubble=null;target.querySelector('.fn-scene-badge')?.focus()}));
    target.append(sceneBubble);
  }
  function showInScene(ctx){
    const chapter=document.querySelector('.atlas-index [aria-current]')?.dataset.anchor;
    const parent=ctx.route==='world'?document.querySelector('.sp-station-info'):
      ctx.route==='projects'&&chapter?document.getElementById(chapter)?.querySelector('.atlas-stage'):null;
    if(!parent||!tips){
      sceneBadge?.remove();sceneBadge=null;sceneBubble?.remove();sceneBubble=null;
      return;
    }
    if(sceneBadge?.parentElement===parent)return;
    sceneBadge?.remove();sceneBubble?.remove();sceneBubble=null;
    sceneBadge=createButton('Ask the guide about this',()=>{
      if(sceneBubble?.parentElement===parent){sceneBubble.remove();sceneBubble=null}
      else activateHint(parent,context?.project);
    });
    sceneBadge.className='fn-scene-badge';sceneBadge.setAttribute('aria-label','Ask the guide about this');
    const image=el('img');image.src='/assets/avatar/badge.webp';image.alt='';image.width=image.height=34;
    sceneBadge.replaceChildren(image);parent.append(sceneBadge);
    if(fine.matches)sceneBadge.title='Ask about this';
  }
  function placeGuide(){
    const shift=roaming&&canMove()&&innerWidth>760&&!panel.open&&!host.matches(':focus-within')&&context?.route==='world'?
      -Math.min(68,innerHeight*.08):0;
    host.style.setProperty('--roam-y',shift+'px');
  }
  function refresh(force=false){
    const next=pageContext();
    const newRoute=location.pathname!==currentPath;
    if(newRoute){currentPath=location.pathname;routeVisit++;budget.enter();nudge.hidden=true;tour?.route()}
    const changed=!context||next.title!==context.title||next.kind!==context.kind;
    context=next;
    if(changed&&sceneBubble){sceneBubble.remove();sceneBubble=null}
    if(newRoute||changed||force){
      updateGreeting();placeGuide();
      $('#fn-context-title').textContent=next.title;
      $('#fn-context-action').textContent=next.project?'Ask about '+next.project.name:'Explore this page';
      if(next.route==='case'&&next.project){seen.add(next.project.slug);passport.visit(next.project.slug)}
    }
    if(next.route==='world'||next.route==='projects'||sceneBadge)showInScene(next);
    const slot=$('#fn-recommendation');
    const depth=next.route==='case'?scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight):0;
    const rec=pageRecommendation(catalog,{...next,seen:[...seen],depth,passport:passport.enabled});
    if(slot.dataset.recommendation!==(rec?.href||'')){
      slot.replaceChildren();
      slot.dataset.recommendation=rec?.href||'';
      if(rec){slot.append(el('a',rec.label,{href:rec.href}),el('small',rec.reason))}
    }
    const nextCase=document.querySelector('.dossier-next');
    const moreWork=nextCase?.parentElement;
    if(next.route==='case'&&rec&&moreWork&&nextCase.getAttribute('href')!==rec.href&&!moreWork.querySelector('.fn-inline-recommendation')){
      const suggestion=el('p',null,{className:'fn-inline-recommendation'});
      suggestion.append('Next project ',el('a',rec.label,{href:rec.href}),' · '+rec.reason);
      moreWork.insertBefore(suggestion,nextCase);
    }
    host.toggleAttribute('data-recommendation',!!rec&&tips);
  }
  let refreshQueued=false;
  const schedule=()=>{
    if(refreshQueued)return;
    refreshQueued=true;
    requestAnimationFrame(()=>{refreshQueued=false;refresh()});
  };
  const routeWatch=new MutationObserver(schedule);
  routeWatch.observe(document.querySelector('main'),{subtree:true,attributes:true,attributeFilter:['aria-current','aria-pressed']});
  document.addEventListener('field:route',()=>{
    if(panel.open)close(false);
    schedule();
  });
  document.addEventListener('keydown',e=>{
    noteActivity();
    if(e.key==='Escape'){
      if(action.cancel()){e.preventDefault();return}
      if(tour?.active){tour.stop();e.preventDefault()}
      if(sceneBubble){sceneBubble.remove();sceneBubble=null}
      return;
    }
    if(e.key!=='?'||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
    if(e.target.closest('.sp-object,[data-sp-jump],.atlas-enter,.fn-scene-badge')&&sceneBadge?.parentElement){
      e.preventDefault();activateHint(sceneBadge.parentElement,context?.project);
    } else if(!document.querySelector('dialog[open]')){
      e.preventDefault();open();
    }
  });
  addEventListener('scroll',()=>{
    lastScroll=performance.now();noteActivity();
    if(context?.route==='case'){clearTimeout(caseTimer);caseTimer=setTimeout(schedule,180)}
  },{passive:true});
  for(const type of ['wheel','touchmove'])addEventListener(type,()=>{
    if(!panel.open)tour?.interrupt();
  },{passive:true});
  for(const type of ['pointerdown','input'])document.addEventListener(type,noteActivity,{passive:true});
  const nudgeLoop=setInterval(()=>{
    const now=performance.now();
    const motionPaused=document.getElementById('motion')?.getAttribute('aria-pressed')==='true';
    const allowed=tips&&!motionPaused&&!document.hidden&&!panel.open&&!tour?.active&&context?.kind!=='missing'&&
      !document.querySelector('dialog[open]')&&!document.activeElement?.matches('input,textarea,[contenteditable]')&&
      now-lastInput>12000&&now-lastScroll>1800;
    const next=budget.next(allowed);
    if(next){
      nudge.replaceChildren(el('span',next.text),createButton('×',()=>{
        budget.dismiss(next.id);nudge.hidden=true;
      }));
      nudge.lastElementChild.setAttribute('aria-label','Dismiss tip');
      nudge.hidden=false;
      clearTimeout(nudgeTimer);nudgeTimer=setTimeout(()=>{nudge.hidden=true},6000);
    }
    if(allowed&&canMove()&&now-lastInput>90000&&budget.yawn()){
      miniHello();pulse('yawn');
    }
  },2500);
  const preferences=()=>{
    if(!canMove()){
      panelAnimation?.cancel();
      if(document.hidden||document.getElementById('motion')?.getAttribute('aria-pressed')==='true')nudge.hidden=true;
      mini.close();tour?.interrupt();placeGuide();
    }
    portrait.preference();
  };
  reduce.addEventListener('change',preferences);
  document.addEventListener('visibilitychange',preferences);
  new MutationObserver(preferences).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  addEventListener('pagehide',e=>{if(!e.persisted)clearInterval(nudgeLoop)});
  art.addEventListener('click',()=>pulse('wink'));
  refresh(true);updatePrivacy();
  if(transcript.length){transcript.forEach(render);showSuggestions(transcript.at(-1)?.suggestions)}
  else reset(false);
}
