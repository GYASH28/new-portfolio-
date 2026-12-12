import {answer,starter,follow} from './guide-engine.mjs?v=pip3';
import {puppet} from './pip.mjs?v=fox2';

if(typeof PROJECTS!=='undefined'&&!document.querySelector('#fn-assistant')) mount(PROJECTS);
function mount(files){
 const host=document.createElement('aside');
 host.id='fn-assistant';
 host.setAttribute('aria-label','Field guide');
 host.innerHTML=`
 <button id="fn-launch" aria-label="Ask Pip, the field guide" aria-controls="fn-panel" aria-expanded="false" aria-haspopup="dialog">
  <span class="pip-portrait"><img src="/src/pip.svg" alt=""></span><span>Ask Pip</span>
 </button>
 <dialog id="fn-panel" aria-labelledby="pip-title">
  <header><strong id="pip-title">Pip <i>/</i> Field guide</strong><button id="fn-reset">New chat</button><button id="fn-close" aria-label="Close guide">×</button></header>
  <div class="pip-body">
   <div class="pip-desk">
    <button type="button" class="pip-art" data-guide-avatar aria-label="Give Pip a high five" title="High five!"><img src="/src/pip.svg" alt=""></button>
    <div class="pip-label"><b id="pip-state">Hello!</b><span id="fn-context-title"></span></div>
    <nav aria-label="Guide shortcuts"><button data-ask="Give me a tour">Take a tour ↗</button><button id="pip-saved">Saved (0)</button></nav>
   </div>
   <div class="pip-chat">
    <div id="fn-log" role="log" aria-label="Conversation" aria-live="polite"></div>
    <div class="pip-options"></div>
    <form id="fn-form"><textarea id="fn-input" rows="1" aria-label="Message Pip" placeholder="Ask about a project…" maxlength="500" required></textarea><button type="submit" aria-label="Send message">↑</button></form>
    <small id="pip-mode">Local guide · Chat stays in this tab</small>
   </div>
  </div>
 </dialog>`;
 document.body.append(host);
 const $=s=>host.querySelector(s),panel=$('#fn-panel'),launch=$('#fn-launch'),input=$('#fn-input'),log=$('#fn-log'),options=$('.pip-options');
 const animate=puppet($('.pip-art')),key='field-pip-1';
 const file=id=>files.find(p=>p.slug===id);
 let state={},messages=[],saved=[],context='',timer,session,request;
 try{
  const data=JSON.parse(sessionStorage.getItem(key));
  if(data){state=data.state;messages=data.messages;saved=data.saved.filter(file)}
 }catch{}
 function save(){
  messages=messages.slice(-24);
  try{sessionStorage.setItem(key,JSON.stringify({state,messages,saved}))}catch{}
 }
 function node(parent,tag,text,cls){
  const n=document.createElement(tag);n.textContent=text||'';if(cls)n.className=cls;parent.append(n);return n;
 }
 function mood(pose){
  animate(pose);
  $('#pip-state').textContent=({hello:'Hello!',laugh:'Heh heh!',gentle:'I’m listening',grateful:'Aw, thanks!',surprise:'Oh!',wink:'Psst…',think:'Looking it up…',listen:'All ears',talk:'Here you go!',cheer:'High five!',proud:'Filed away!',curious:'Hmm…',idle:'Ready',closed:''})[pose];
  clearTimeout(timer);
  if(!['idle','closed','listen','think'].includes(pose))timer=setTimeout(()=>mood(input.value?'listen':'idle'),pose==='gentle'?4200:2400);
 }
 function pick(list){
  options.replaceChildren();
  for(const label of list||starter)node(options,'button',label).dataset.ask=label;
 }
 function syncPins(){
  $('#pip-saved').textContent='Saved ('+saved.length+')';
  for(const button of host.querySelectorAll('[data-pin]')){
   const on=saved.includes(button.dataset.pin);
   button.textContent=on?'Saved ✓':'Save';
   button.setAttribute('aria-pressed',String(on));
  }
 }
 function frame(parent,p,i){
  const im=p.images?.[i];if(!im)return;
  const img=node(parent,'img');img.src='/'+im.src.replace(/^\//,'');img.alt=im.label||p.name;img.loading='lazy';
 }
 function render(item){
  const row=node(log,'div','',item.user?'fn-message fn-user':'fn-message fn-guide');
  node(row,'p',item.text);
  if(item.cover){
   const shelf=node(row,'div','','pip-shelf');
   for(const [id,label] of [['brace','AI'],['circuitforge','Hardware'],['lernio-ai','Learning']]){
    const b=node(shelf,'button');b.dataset.ask=label+' tour';
    frame(b,file(id),0);node(b,'span',label+' ↗');
   }
  }
  for(const id of item.ids||[]){
   const p=file(id);if(!p)continue;
   const card=node(row,'div','','pip-file'),a=node(card,'a');
   a.href='/project/'+id+'/';frame(a,p,0);node(a,'strong',p.name+' ↗');
   const pin=node(card,'button');pin.dataset.pin=id;pin.setAttribute('aria-label','Save '+p.name);
   if(item.gallery){
    const strip=node(row,'div','','pip-strip');
    p.images?.forEach((im,i)=>{const a=node(strip,'a');a.href='/'+im.src.replace(/^\//,'');a.target='_blank';a.rel='noopener';frame(a,p,i)});
   }
  }
  if(['/about/','/contact/','/projects/'].includes(item.page?.href))node(row,'a',item.page.label+' ↗','pip-page').href=item.page.href;
  syncPins();
  return row;
 }
 function append(item){
  messages.push(item);
  const row=render(item);
  if(!item.user)pick(item.suggestions);
  log.scrollTop=log.scrollHeight;
  if(row.offsetHeight>log.clientHeight-40)log.scrollTop+=row.getBoundingClientRect().top-log.getBoundingClientRect().top-12;
 }
 function welcome(){
  const p=file(context);
  append(p?{text:'You’re looking at '+p.name+'. Want to see the screens, the engineering, or where it fits in Yash’s work?',suggestions:follow}:
   {cover:true,text:'Hi, I’m Pip. I’m the fox who keeps Yash’s field notes in order. His cables are another story.\n\nWhat brings you here?',suggestions:starter});
 }
 function stop(){
  request?.abort();request=null;$('.pip-thinking')?.remove();
  session?.destroy();session=null;
 }
 function open(e,focusId){
  const route=location.pathname.split('/')[1];
  const p=file(focusId)||file(location.pathname.split('/')[2])||files.find(x=>x.name===document.querySelector('.sp-station-name')?.textContent);
  const changed=context!==(p?.slug||'');
  context=p?.slug||'';
  $('#fn-context-title').textContent=p?.name||({about:'About',projects:'Work',contact:'Contact'})[route]||'Field Notes';
  if(p&&changed)state.last=p.slug;
  panel.showModal();launch.setAttribute('aria-expanded','true');
  document.documentElement.classList.add('fn-interview-open');
  mood('hello');window.FieldAudio?.play('open',e);
  log.replaceChildren();
  for(const item of messages)render(item);
  if(!messages.length)welcome();
  else pick(changed&&p?follow:messages.at(-1).suggestions);
  log.scrollTop=messages.length===1?0:log.scrollHeight;
  (matchMedia('(pointer:fine)').matches?input:$('#fn-close')).focus({preventScroll:true});
 }
 function close(e){
  stop();mood('closed');panel.close();launch.setAttribute('aria-expanded','false');
  document.documentElement.classList.remove('fn-interview-open');window.FieldAudio?.play('close',e);
 }
 function reset(){
  stop();messages=[];state=context?{last:context}:{};log.replaceChildren();input.value='';welcome();log.scrollTop=0;save();mood('hello');input.focus();
 }
 // Use only an already available browser model. Never install weights or transmit the conversation.
 let localAI=false;
 if(globalThis.LanguageModel?.availability){
  try{LanguageModel.availability().then(status=>{
   localAI=status==='available';
   if(localAI)$('#pip-mode').textContent='On-device AI + portfolio notes · This tab only';
  }).catch(()=>{})}catch{}
 }
 async function ask(raw){
  const q=raw.trim();if(!q)return;
  request?.abort();$('.pip-thinking')?.remove();
  const controller=new AbortController();request=controller;
  const {signal}=controller;
  append({user:true,text:q});input.value='';input.style.height='';mood('think');
  const waiting=node(log,'div','Reading the notebook…','pip-thinking');
  log.scrollTop=log.scrollHeight;
  const result=answer(q,files,state,location.pathname);
  if(result.unknown&&localAI){
   const limit=setTimeout(()=>controller.abort(),12000);
   try{
    session??=await LanguageModel.create({signal,initialPrompts:[{role:'system',content:'You are Pip, a curious, witty portfolio guide. Answer briefly in plain text. Never invent facts about Yash or his projects. If the notes lack an answer say so. Never claim to perform actions. Notes: '+files.map(p=>p.name+' '+p.desc).join('\n')}]});
    const response=await session.prompt(messages.slice(-5).map(m=>(m.user?'Visitor: ':'Pip: ')+m.text).join('\n'),{signal});
    if(response.trim())result.text=response.trim();
   }catch{session=null}finally{clearTimeout(limit)}
  }else if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('paused')){
   await new Promise(resolve=>setTimeout(resolve,420));
  }
  if(request!==controller)return;
  request=null;waiting.remove();state=result.state;delete result.state;
  append(result);mood(result.pose||(result.unknown?'curious':'talk'));save();
 }
 document.addEventListener('click',e=>{
  const target=e.target.closest('[data-guide-project]');
  if(!target||panel.open)return;
  const id=target.dataset.guideProject;
  open(e,id);
  ask('Tell me about '+file(id).name);
 });
 $('.pip-art').onclick=()=>{
  if(request)return;
  mood('cheer');
 };
 launch.onclick=open;$('#fn-close').onclick=close;$('#fn-reset').onclick=reset;
 panel.oncancel=e=>{e.preventDefault();close(e)};
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(b?.dataset.ask)ask(b.dataset.ask);
  if(b?.dataset.pin){
   const id=b.dataset.pin;
   saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];syncPins();save();mood('proud');
  }
  if(b?.id==='pip-saved'){
   state.options=[...saved];
   const item={text:saved.length?'Your bookmarks for this visit.':'No bookmarks yet. Tap Save beside a project to keep it here.',ids:saved,suggestions:saved.slice(0,3).map(id=>file(id).name)};
   append(item);save();
  }
  if(e.target.closest('a:not([target])')&&!e.metaKey&&!e.ctrlKey)close(e);
 });
 $('#fn-form').onsubmit=e=>{e.preventDefault();ask(input.value)};
 input.oninput=()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight,90)+'px';if(!request)mood(input.value?'listen':'idle')};
 panel.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();close(e)}
  if(e.key==='Enter'&&e.target===input&&!e.shiftKey&&!e.isComposing){e.preventDefault();ask(input.value)}
  if(e.key==='ArrowUp'&&e.target===input&&!input.value){e.preventDefault();input.value=messages.findLast(m=>m.user)?.text||''}
  e.stopPropagation();
 };
 addEventListener('popstate',()=>{if(panel.open)close()});
}
