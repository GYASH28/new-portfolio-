// Local dialogue planner. The project registry is the only source of project facts.
const clean=value=>String(value??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const words=s=>clean(s).split(' ').filter(w=>w.length>2&&!/^(the|and|can|you|what|does|with|for|how|tell|about|this|project|projects|show|please|are|was|that|want|some|from|your|would|have|more|using|which|does|find|give|built|work)$/.test(w));
const valid=s=>s&&!/TODO\(|not yet documented|see case study/i.test(s);
const topics={
 ai:['AI & agents','brace','brace-brain'],
 build:['Engineering','circuitforge','brace','campusmate'],
 study:['Learning','lernio-ai','examverse','interactive-quiz'],
 design:['Interface design','abtalks-redesign','fakhri-mart','yash-ganesh-portfolio'],
 hire:['Recruiter tour','brace','lernio-ai','circuitforge'],
 quick:['Quick tour','circuitforge','lernio-ai','brace-brain']
};
const intros={
 brace:'I’d start with the agent workspace. You can see how voice, project context and specialist agents fit on one desktop.',
 'brace-brain':'My pick for the note collectors. This one lets you explore a local vault without losing the connections between notes.',
 'lernio-ai':'Follow a student from coursework to revision. That handoff is the interesting part of Lernio.',
 circuitforge:'My favourite jump in the notebook is from words to wires. CircuitForge turns a supported description into an editable diagram.',
 'abtalks-redesign':'Look at how the mobile layout handles a missed day in a coding streak. Tiny detail, very human problem.',
 'fakhri-mart':'Start with the yarn catalogue. Finding the right material is the design challenge here.'
};
// Rank unfamiliar phrasing against example questions using character trigrams.
// Low confidence must fall through to free chat or a clarification.
const grams=s=>{
 const text=' '+clean(s)+' ';
 return new Set(Array.from({length:text.length-2},(_,i)=>text.slice(i,i+3)));
};
const examples=Object.entries({
 'Give me a tour':['show me your work','show me your projects','guide me around','where should i begin','what can i see','walk me through your portfolio'],
 'Quick tour':['what is his best project','which is your best project','most impressive projects','show me the highlights','what should i look at first'],
 'Contact Yash':['get in touch','how do i reach him','how can i connect with him','send a message','lets work together'],
 'About Yash':['what does he study','who made this website','tell me about the developer','what is his background','what are his interests'],
 'Engineering tour':['i love electronics','any embedded systems','show me your hardware','do you have any robotics'],
 'AI tour':['artificial intelligence','machine learning projects','any chatbots','local ai tools'],
 'Design tour':['creative websites','show product design','i care about interfaces','frontend development'],
 'Learning tour':['tools for students','education apps','help with exams'],
 'How was it built?':['what languages did he use','what tools did he use','how did he make it','what was used to build it'],
 'Show screenshots':['can i see it','let me see it','show me the interface','any visuals']
}).flatMap(([intent,list])=>list.map(q=>({intent,features:grams(q)})));
function nearest(s){
 const query=grams(s);
 let best=.59,match;
 for(const {intent,features} of examples){
  let shared=0;
  for(const feature of features)if(query.has(feature))shared++;
  const score=2*shared/(query.size+features.size);
  if(score>best){match=intent;best=score}
 }
 return match;
}
export const starter=['Give me a tour','I’m hiring','Surprise me'];
export const follow=['How was it built?','Show screenshots','Compare with another'];
export function answer(question,projects,state={},pathname='/'){
 const s=clean(question), tokens=words(s);
 const by=id=>projects.find(p=>p.slug===id);
 const result=(text,ids=[],suggestions=starter,patch={})=>({text,ids:ids.filter(by),suggestions,state:{...state,...patch}});
 const nav=(text,label,href)=>({...result(text),page:{label,href}});
 const current=by(pathname.split('/')[2]);
 const aliases=projects.flatMap(p=>[p.slug,p.name,...({'lernio-ai':['lernio'],'circuitforge':['circuit forge'],'brace-brain':['brain'],'merit-os':['merit'],'brayro-ai':['brayro']}[p.slug]||[])].map(n=>[clean(n),p]));
 let rest=' '+s+' ';
 const hits=[];
 for(const [name,p] of aliases.sort((a,b)=>b[0].length-a[0].length)){
  const index=rest.indexOf(' '+name+' ');
  if(index<0)continue;
  hits.push({index,p});rest=rest.slice(0,index+1)+' '.repeat(name.length)+rest.slice(index+name.length+1);
 }
 const named=[...new Set(hits.sort((a,b)=>a.index-b.index).map(x=>x.p))];
 const tour=(state.tour||[]).filter(by);
 const last=by(state.last)||current;
 if(!named.length){
  const react=(pose,text,options)=>({...result(text,[],options),pose});
  if(/^(i (am |m |feel |feel so )?(sad|upset|lost|overwhelmed|confused|frustrated)|having a bad day|bad day|i don t know where to start)\b/.test(s))return react('gentle','We can take it one page at a time. Want a quick look at one project, or a little distraction?', ['Show me CircuitForge','Tell me a joke']);
  if(/^(haha|lol|lmao|that was funny|you re funny)/.test(s))return react('laugh','I’ll put a tiny star next to that one in my notebook.',['Surprise me','Give me a tour']);
  if(/^(wow|whoa|amazing)\b/.test(s))return react('surprise','That got my ears up! Want a closer look at the hardware or the software?',['Engineering tour','Show AI projects']);
  if(/^(wink|tell me a secret|secret|hidden gem)\b/.test(s))return {...nav('Try turning over the portrait on the About page. I’ve been keeping that one under my goggles.','See the portrait','/about/'),pose:'wink'};
 }
 if(!named.length&&!state.rephrased){
  const intent=nearest(s);
  if(intent&&clean(intent)!==s){
   const response=answer(intent,projects,{...state,rephrased:true},pathname);
   delete response.state.rephrased;
   return response;
  }
 }
 const ordinal=['first','second','third'].findIndex(n=>s.includes(n));
 let p=named[0]||by(state.options?.[ordinal])||(/this page|this project|here/.test(s)&&current)||last;
 function describe(item,lead='',patch={}){
  const text=lead||intros[item.slug]||item.desc;
  return result(text,[item.slug],patch.tour||tour.includes(item.slug)?['Next stop','How was it built?','Show screenshots']:follow,{last:item.slug,...patch});
 }
 function start(key){
  const [title,...ids]=topics[key];
  const path=ids.filter(by);
  return describe(by(path[0]),title+' · 1 of '+path.length+'\n'+intros[path[0]],{tour:path,options:path});
 }
 if(/^next( stop| one| project)?$|^keep going$/.test(s)&&tour.length){
  const i=tour.indexOf(state.last)+1;
  if(i>=tour.length)return result('That’s the end of our little expedition. Which one should we unpack?',tour,['Compare the first two','Contact Yash'],{options:tour,tour:[]});
  return describe(by(tour[i]),'Stop '+(i+1)+' of '+tour.length+'\n'+(intros[tour[i]]||by(tour[i]).desc));
 }
 if(/^(open it|take me there|open this|go there|show me that)$/.test(s)&&last)return describe(last,'Here’s the file. Click the project name to open it.');
 if(/^(how are you|how s it going|what s up|how you doing|how do you feel)/.test(s))return result('Ears up, notebook open. Are you browsing for inspiration, or looking for someone to build with?',[],['Show design projects','I’m hiring','Tell me a joke']);
 if(/\b(your name|who s pip|what are you|are you (a )?(robot|ai|human))\b/.test(s))return result('Pip here. I’m an animated fox courier, built to read Yash’s project notes. My speciality is finding the right page without making you hunt for it.');
 if(/\b(bored|fun fact|something fun|easter egg|hidden gem)\b/.test(s))return nav('There’s a second side to Yash’s portrait. Open About, then press “Turn over” to see it.','Try the portrait','/about/');
 if(/\b(price|pricing|rate|salary|availability|available for|free for)\b/.test(s))return nav('I don’t have a current rate or calendar for Yash. Send him the scope and timeline so he can answer directly.','Ask Yash','/contact/');
 if(/^(work|projects|show me work|show projects|portfolio|open work|list projects|what projects.*|what has he built)$/.test(s))return nav('There are '+projects.length+' project files here. I’d use the index if you know the tool, or the tour if you want a little direction.','Explore Work','/projects/');
 if(/\b(compare|vs|versus|difference|better)\b/.test(s)){
  const a=named[0]||(s.includes('first two')?by(state.options?.[0]):last)||by('brace');
  const b=named[1]||(s.includes('first two')?by(state.options?.[1]):null)||(named.length&&last!==a?last:null)||projects.find(x=>x!==a&&x.archive.group===a.archive.group)||projects.find(x=>x!==a);
  return result(a.name+' — '+a.desc+'\n\n'+b.name+' — '+b.desc,[a.slug,b.slug],['First one','Second one','How was it built?'],{last:a.slug,options:[a.slug,b.slug]});
 }
 if(/\b(contact|email|reach|collaborate|hire yash)\b/.test(s))return nav('Yash is the one with the inbox. Write to yash.k.ganesh@gmail.com or prepare a draft here.','Write to Yash','/contact/');
 if(/\b(what does he do|what does yash do|who is he|about him|who s yash|about yash|who is yash|tell me about him|background|college|skills|where is yash)\b/.test(s)&&!named.length)return nav('Yash studies computer engineering and IoT at CWIT in Pune. He builds learning tools, desktop assistants and things with wires. I’m partial to the wires.','Meet Yash','/about/');
 if(/^(hi|hey|hi pip|hello|hello pip|namaste|yo|hey pip|how are you|who are you|what can you do|help)$/.test(s))return result('I’m Pip, keeper of Yash’s project notes. I can take you on a tour, compare builds, or dig up a screenshot. What catches your eye?');
 if(/^(thanks|thank you|thx|nice|cool|awesome|good job)\b/.test(s))return {...result('Anytime. I’ve still got a few interesting pages bookmarked.',[],['Surprise me','Give me a tour','Contact Yash']),pose:'grateful'};
 if(/hobbies|what do you like|what do you love/.test(s))return result('Collecting odd little design details. My current obsession is the paper edge on the cover. What about you?',[],['I like design','I like hardware','I like AI']);
 if(/\b(joke|funny)\b/.test(s))return {...result('I tried organising Yash’s cables by length. Long story short… they’re all connected.',[],['Show CircuitForge','Surprise me']),pose:'laugh'};
 if(/surprise|random|favourite|favorite/.test(s)){
  const pick=projects[(projects.indexOf(last)+4)%projects.length];
  return describe(pick,'A page worth turning to — '+pick.desc,{tour:[]});
 }
 if(!named.length&&/recruit|hiring|employer/.test(s))return start('hire');
 if(!named.length&&/^(ai|agents|automation|hardware|iot|web|design|ui|ux|engineering|learning|education)$/.test(s))return start(/ai|agents|automation/.test(s)?'ai':/engineering|hardware|iot/.test(s)?'build':/learning|education/.test(s)?'study':'design');
 if(!named.length&&/\b(tour|recommend|suggest|guide me|interested|explore|start|show me|like|into|projects|work)\b/.test(s)&&!/screenshots|captures|pictures|images/.test(s)){
  if(/\b(ai|agents|automation)\b/.test(s))return start('ai');
  if(/engineer|hardware|iot|wire|circuit/.test(s))return start('build');
  if(/education|learn|student|study/.test(s))return start('study');
  if(/design|interface|web|\b(?:ux|ui)\b/.test(s))return start('design');
  if(/all|archive|index/.test(s))return nav('All '+projects.length+' files are in Work. Use Project index to filter by discipline or tool.','Browse the archive','/projects/');
  if(/quick|minute|short/.test(s))return start('quick');
  if(/tour|recommend|suggest|guide me|start|explore/.test(s))return result('Let’s pick a trail. I’ll show you one build at a time, with a detail to look for. You can also ask for a quick tour.',[],['AI tour','Design tour','Engineering tour','Learning tour']);
 }
 const stack=x=>(x.caseStudy?.hero?.stack||[]).filter(valid).join(', ');
 const sections=x=>(x.caseStudy?.sections||[]).flatMap(c=>(c.content||[]).map(v=>({id:c.id,text:v.text}))).filter(v=>valid(v.text)&&v.text.length>30&&!/^assets\//.test(v.text));
 const score=str=>tokens.reduce((n,t)=>n+Number((' '+clean(str)+' ').includes(' '+t+' ')),0);
 if(!named.length&&ordinal<0&&!/\b(it|its|that|this|more|role|stack|built|status|screenshots|captures|here)\b/.test(s)){
  const matches=projects.map(x=>({x,n:score(stack(x))*4+score(x.desc+' '+x.category+' '+x.focus)})).filter(v=>v.n).sort((a,b)=>b.n-a.n);
  if(matches.length>1){
   const ids=matches.slice(0,3).map(v=>v.x.slug);
   return result('These files look closest to your question. Want the short version of one?',ids,ids.map(id=>by(id).name),{options:ids,last:ids[0]});
  }
  p=matches[0]?.x;
 }
 if(p){
  const info=p.caseStudy?.hero||{};
  const tell=text=>result(text,[p.slug],follow,{last:p.slug});
  if(/screenshot|capture|picture|image|look like/.test(s))return {...tell(p.images?.length?'Here’s the view from inside '+p.name+'. Open any frame to inspect it.':'I don’t have a published screenshot for this one.'),gallery:true};
  if(/\b(stack|tech|technology|built|framework|code|architecture|implementation)\b/.test(s)){
   const detail=sections(p).find(v=>v.id==='implementation')?.text;
   return tell([stack(p)?p.name+' uses '+stack(p)+'.':'I can’t verify a complete stack for '+p.name+'.',detail].filter(Boolean).join('\n\n'));
  }
  if(/\b(status|live|deployed|finished|evidence)\b/.test(s))return tell('The file lists '+p.name+' as “'+([info.status,p.evidence,p.archive.meta].find(valid)||'undocumented')+'”. I can’t check uptime.');
  if(/\b(role|contribution|responsibility)\b/.test(s))return tell(valid(info.role)?'Yash’s role on '+p.name+' — '+info.role:'The notes don’t specify Yash’s individual role here.');
  if(named.length&&!/why|how|challenge|decision|problem|design|approach|detail|more/.test(s))return describe(p,p.desc);
  const best=sections(p).sort((a,b)=>score(b.text)-score(a.text))[0];
  if(best&&(score(best.text)>0||/more|details|why|problem|approach/.test(s)))return tell(best.text);
  return describe(p);
 }
 return {...result('You’ve got me outside my notebook. Try a project name or tell me what you’re looking for — design, AI, or hardware?'),unknown:true};
}
