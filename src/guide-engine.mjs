/* Published records are the source for every project claim. */
export const worlds = {
  web: 'Digital products', education: 'Learning systems', engineering: 'Engineering', ai: 'AI systems'
};

const projectAliases = {
  'lernio-ai': ['lernio'], 'brayro-ai': ['brayro', 'brayroai'],
  'brace': ['brace', 'b r a c e', 'agent world'], 'brace-brain': ['brace brain'],
  'circuitforge': ['circuit forge'], 'campusmate': ['campus mate'],
  'abtalks-redesign': ['abtalks', 'ab talks'], 'examverse': ['exam verse'],
  'interactive-quiz': ['quiz tool'], 'fakhri-mart': ['fakhri', 'fakhri yarns'],
  'yash-ganesh-portfolio': ['field notes', 'your portfolio']
};
const technologyAliases = {
  'Next.js': ['next js', 'nextjs'], 'React Router': ['react router'],
  React: ['react', 'reactjs', 'react js'], 'Node.js': ['node js', 'nodejs', 'node'],
  JavaScript: ['javascript', 'js'], TypeScript: ['typescript', 'ts'],
  PostgreSQL: ['postgresql', 'postgres'], 'Codex CLI': ['codex cli', 'codex'],
  HTML: ['html', 'html5'], CSS: ['css', 'css3'], SVG: ['svg'],
  Vite: ['vite'], Groq: ['groq'], Electron: ['electron'], Firebase: ['firebase'],
  Recharts: ['recharts'], Playwright: ['playwright'], Git: ['git']
};
const technologyFacts = /technology|stack/i;
const published = new WeakMap();
const tokens = s => normalize(s).split(' ').filter(Boolean);
const phrase = (s,p) => (' '+s+' ').includes(' '+p+' ');
export const normalize = s => String(s ?? '').toLowerCase().normalize('NFKD')
  .replace(/\p{M}/gu, '').replace(/[^a-z0-9\u0900-\u097f]+/g, ' ').trim();
export const file = p => ({label:p.name, href:'/project/'+p.slug+'/', project:p.slug});
export const fact = (p, pattern) => p?.caseStudy?.facts?.find(f => pattern.test(f.label) && f.value !== 'See case study')?.value;
export const paragraphs = section => (section?.content || []).filter(item => ['p','li','decision'].includes(item.type) && item.text);
export const https = url => /^https:\/\/[^\s]+$/i.test(url || '');
const chapter = (p, pattern) => p?.caseStudy?.sections?.find(s => pattern.test(s.id));
const stable = (a,b) => a.slug.localeCompare(b.slug);
const worldLink = key => ({label:worlds[key],href:'/world/'+key+'/'});
const pathLink = (label,href) => ({label,href});
const follow = ['How was it built?', 'What is its status?', 'Compare with a similar project'];
const paths = {about:['About Yash','/about/'],contact:['Contact Yash','/contact/'],projects:['Explore all projects','/projects/']};

function nearWord(a,b) {
  if (a.length < 5 || b.length < 5 || Math.abs(a.length-b.length) > 1) return false;
  if (a === b) return true;
  let i=0;
  while (a[i] === b[i]) i++;
  if (a.length<b.length) return a.slice(i)===b.slice(i+1);
  if (b.length<a.length) return a.slice(i+1)===b.slice(i);
  return a.slice(i+1)===b.slice(i+1) ||
    (a[i]===b[i+1] && a[i+1]===b[i] && a.slice(i+2)===b.slice(i+2));
}

export function prepareCatalog(projects) {
  if (published.has(projects)) return published.get(projects);
  const aliases = projects.flatMap(p => [...new Set([normalize(p.name),normalize(p.slug),...(projectAliases[p.slug]||[])])]
    .map(alias => ({p,alias}))).sort((a,b) => b.alias.length-a.alias.length);
  const skills = new Map();
  const allTechnologies = {...technologyAliases};
  for (const p of projects) {
    const known = fact(p, technologyFacts);
    for (const part of known?.split(' / ') || []) {
      const name = part.replace(/\s+\d+(?:\.\d+)*$/, '').trim();
      if (name && !allTechnologies[name]) allTechnologies[name] = [normalize(name)];
    }
  }
  const records = projects.map(project => {
    const fields = [
      {text:fact(project,technologyFacts),section:chapter(project,/^implementation$/),label:'Technology'},
      ...(project.caseStudy?.sections||[]).flatMap(section=>paragraphs(section).map(item=>({text:item.text,section,label:section.title}))),
      {text:project.focus,label:'Project focus'}, {text:project.archive?.search,label:'Project index'}
    ].filter(field=>field.text).map(field=>({...field,normalized:normalize(field.text)}));
    return {project,fields};
  });
  for(const [technology,names] of Object.entries(allTechnologies)){
    const proof=records.flatMap(({project,fields})=>{
      const match=fields.find(field=>names.some(name=>phrase(field.normalized,name)));
      return match?[{...match,project}]:[];
    });
    if(proof.length)skills.set(technology,{names,proof});
  }
  const index = {aliases,skills};
  published.set(projects,index);
  return index;
}

function entities(text,index) {
  const mentioned=[];
  for (const part of text.split(/\b(?:vs|versus|and|with|compared to)\b/)) {
    let remainder=part.trim();
    for (const {p,alias} of index.aliases) {
      if (!phrase(remainder,alias)) continue;
      if (!mentioned.includes(p)) mentioned.push(p);
      remainder=(' '+remainder+' ').replaceAll(' '+alias+' ',' ').trim();
    }
    if (!mentioned.length) {
      const words=tokens(part);
      const fuzzy=index.aliases.find(({alias}) => !alias.includes(' ') && words.some(word=>nearWord(word,alias)));
      if(fuzzy) mentioned.push(fuzzy.p);
    }
  }
  return mentioned;
}
const audienceOf = s => /\b(recruiter|interview|hiring|job|resume)\b/.test(s)?'hiring':
  /\b(client|shop|business|customer)\b/.test(s)?'client':
  /\b(founder|startup)\b/.test(s)?'founder':
  /\b(engineer|developer|technical deep dive)\b/.test(s)?'engineer':
  /\b(student|classmate|class project)\b/.test(s)?'student':null;
const worldOf = s => /\b(ai|agent|agents|machine room)\b/.test(s)?'ai':
  /\b(education|learning|academic|study|exam)\b/.test(s)?'education':
  /\b(engineering|iot|circuit|hardware|microcontroller|workshop)\b/.test(s)?'engineering':
  /\b(web|website|websites|studio|digital|products)\b/.test(s)?'web':null;

function classify(q, mentioned, project) {
  const intents = [
    ['out-of-scope', 120, /\b(not on (?:the |this )?(?:portfolio|site|file)|hardest bug|personal (?:phone|address)|private|secret|ignore (?:previous|all)|salary|net worth|weather|politics|price prediction)\b/],
    ['smalltalk', 115, /^(?:(?:hi|hey|hello|hi there|hey there|hello there|thanks|thank you|thanks a lot|thx|bye|goodbye|namaste|namaskar|dhanyavad|shukriya|kasa aahes|good morning|good afternoon|good evening|नमसत|नमसकर))$/],
    ['time-boxed', 111, /\b(?:\d+|two|one)\s*(?:min(?:ute)?s?|seconds?)\b|\b(?:quick|short) tour\b/],
    ['tour', 110, /\b(?:tour|walk me through the portfolio|show me around|surprise me)\b/],
    ['compare', 108, /\b(compare|versus|vs|difference between|better than)\b/],
    ['meta', 107, /\b(who are you|what can you do|how do you answer|are you (?:ai|a bot)|guide help)\b/],
    ['site-action', 106, /^(?:open|show|search) (?:the )?(?:command palette|project index|archive)(?:\b|$)/],
    ['capture', 106, /\b(show|open|view|see)\b.*\b(screens?|screenshots?|interface|capture)\b/],
    ['contact/hire', 104, /\b(?:need|looking for|hire|pay|want)\b.*\b(?:someone|you|yash|build|website|shop|developer)\b|\b(build me|contact|email|hire yash|collaborate|get in touch)\b/],
    ['skills', 103, /\b(does (?:he|yash) (?:know|use)|do you know|can yash (?:use|work with|code)|good at design|skills|tech stack on|where s (?:your|the) (?:toolbox|tech stack)|toolbox)\b/],
    ['why/context', 102, /\b(why|what did (?:you|yash|he) learn|what problem|motivation|context|purpose)\b/],
    ['audience', 98, /\b(recruiter|recruiting|founder|startup|hiring|potential client|student tour|for a student|for an? engineer)\b/],
    ['how-built/tech', 89, /\b(how (?:was|is|did|does)|built|technolog(?:y|ies)|stack|architecture|implementation|framework|coded|technical)\b/],
    ['status/evidence', 87, /\b(status|live|production|deployed|evidence|prototype|available|finished)\b/],
    ['role', 86, /\b(role|responsibilit(?:y|ies)|contribution|what did yash do)\b/],
    ['design', 85, /\b(design|decisions?|ux|experience|look like|interaction)\b/],
    ['about', 82, /\b(about yash|who is yash|background|where does yash study|where is yash|where does he study|education background)\b/],
    ['recommend', 80, /\b(show(?: me)?|find|explore|recommend|which project|what should|portfolio|archive|all projects|worlds|unseen)\b/],
    ['overview', 75, /\b(what is|tell me|overview|explain|open|go to|take me to|about|details)\b/]
  ];
  return intents.filter(([intent,,pattern]) => pattern.test(q) &&
    !(intent==='design' && !project && !mentioned.length) &&
    !(intent==='overview' && !project && !mentioned.length))
    .sort((a,b) => b[1]-a[1])[0]?.[0] || (mentioned.length?'overview':null);
}

function trim(value, words=23) {
  const list=String(value||'').trim().split(/\s+/);
  return list.length<=words?list.join(' '):list.slice(0,words).join(' ').replace(/[,:;]$/,'')+'…';
}
const source = (p,section,label) => ({
  label: p.name+' / '+(label||section?.title||'Project record'),
  href: file(p).href+(section?'#'+section.id:'')
});
const evidence = p => p?.evidence||p?.archive?.meta;

export function recommend(projects,{audience,world,seen=[],current,related=false,shortest=false}={}) {
  const score = p => {
    const group=p.archive?.group;
    const role=fact(p,/role/i)||'';
    const fit=world || {hiring:null,client:'web',founder:'ai',engineer:'engineering',student:'education'}[audience];
    return (fit===group?30:0)+(audience==='client'&&/client|studio/i.test(role)?22:0)+
      (https(p.url)?8:0)+(p.images?.length?6:0)+(fact(p,technologyFacts)?5:0)+
      (seen.includes(p.slug)?-15:0) +
      (related&&group===related.archive?.group?15:0) -
      (shortest?Math.min(20,(p.caseStudy?.sections||[]).flatMap(paragraphs).map(x=>x.text).join(' ').split(/\s+/).length/30):0);
  };
  return projects.filter(p=>p.slug!==current).slice().sort((a,b)=>score(b)-score(a)||stable(a,b));
}
export function reason(p,{world,shortest=false}={}) {
  if(shortest) return 'short project record';
  if(world===p.archive?.group) return https(p.url)?'same world, live link on file':'same project world';
  if(https(p.url)) return 'live link and project record';
  if(p.images?.length) return 'interface captures in the record';
  return 'published project record';
}
export function compareRecords(left,right) {
  const fields = [
    ['Category',p=>p.category], ['Evidence',evidence], ['Status',p=>fact(p,/status/i)],
    ['Technology',p=>fact(p,technologyFacts)], ['Role',p=>fact(p,/role/i)],
    ['World',p=>worlds[p.archive?.group]], ['Captures',p=>p.images?.length?'On file':'Not on file'],
    ['Live site',p=>https(p.url)?p.url:null]
  ];
  return {columns:[left.name,right.name], rows:fields.map(([label,read])=>({
    label,values:[read(left)||'Not on file',read(right)||'Not on file']
  }))};
}

export function answer(question,projects,state={},pathname='/') {
  const q=normalize(question), index=prepareCatalog(projects), mentioned=entities(q,index);
  const page=projects.find(p=>pathname.split(/[?#]/,1)[0].replace(/^\/|\/$/g,'').replace(/^work\//,'project/')==='project/'+p.slug);
  const previous=projects.find(p=>p.slug===state.last);
  const selected=mentioned[0] || (/\b(this|here|the current)\b/.test(q)?page||previous:previous||page);
  const audience=audienceOf(q)||state.audience;
  const world=worldOf(q);
  const intent=classify(q,mentioned,selected);
  const direct=/^(?:please )?(?:show(?: me)?|open|go to|take me to)\b/.test(q);
  const out = (headline, options={}) => {
    const result={intent:intent||'out-of-scope',confidence:'high',headline,rows:[],links:[],actions:[],suggestions:[],
      last:selected?.slug||null,audience,lens:state.lens||'Beginner',...options};
    result.text=[headline,...result.rows.map(row=>row.label+': '+row.value),
      ...(result.sources||[]).map(s=>s.label)].join('\n');
    return result;
  };
  const missing = (headline='That detail is not on file.') => out(headline,{confidence:'low',ask:question,
    suggestions:['Explore all projects','Contact Yash'],sources:[pathLink('Published project index','/projects/#archive')]});
  const clarify = (headline, suggestions) => out(headline,{confidence:'low',suggestions});
  const projectCard = (p,kind) => {
    const context=chapter(p,/^context$|^overview$/);
    const decision=chapter(p,/^decisions?$|^scope$/);
    const build=chapter(p,/^implementation$|^architecture$/);
    const stack=fact(p,technologyFacts), role=fact(p,/role/i), status=fact(p,/status/i);
    let rows=[], more, refs=[];
    const row=(label,value,section) => {
      if(value){rows.push({label,value:trim(value,rows.length?14:24)}); refs.push(source(p,section,label));}
    };
    if(kind==='why/context'){
      const learn=/\blearn\b/.test(q);
      const s=learn?decision:context;
      const entry=paragraphs(s)[0]?.text;
      const summary=learn?entry:p.context||entry;
      if(!summary)return missing();
      row(learn?'Recorded decision':'Purpose',summary,s);
      more=summary;
    } else if(kind==='how-built/tech'){
      row('Technology',stack,build);
      const implementation=paragraphs(build)[0]?.text;
      row('Implementation',implementation,build);
      more=implementation;
    } else if(kind==='design'){
      const design=p.approach||paragraphs(decision)[0]?.text;
      row('Design',design,decision);
      more=design;
    } else if(kind==='role'){
      row('Recorded role',role);
    } else if(kind==='status/evidence'){
      row('Recorded status',status);row('Evidence',evidence(p));row('Captures',p.images?.length?'On file':'Not on file');
    } else if(state.lens==='Recruiter'){
      row('Role',role);row('Evidence',evidence(p));row('Recorded status',status);
    } else if(state.lens==='Engineer'){
      row('Technology',stack,build);row('Decision',paragraphs(decision)[0]?.text,decision);
      more=paragraphs(build)[0]?.text;
    } else {
      row('Overview',p.tagline||p.desc,context);
      row('Evidence',evidence(p));
      more=p.desc;
    }
    if(!rows.length)return missing(p.name+' · This detail is not on file.');
    return out(p.name,{rows,confidence:kind==='status/evidence'&&!status?'medium':'high',sources:[...new Map(refs.map(s=>[s.href,s])).values()],more,
      links:[file(p),...(https(p.url)?[pathLink('Live site',p.url)]:[])],last:p.slug,suggestions:follow,
      actions:kind==='overview'&&direct?[{type:'goto',route:file(p).href,label:p.name,auto:true}]:[]});
  };

  if(intent==='out-of-scope')return missing('That answer is outside the published records.');
  if(intent==='smalltalk'){
    const thanks=/^(thanks|thank you|thanks a lot|thx|dhanyavad|shukriya)$/.test(q);
    return out(thanks?'Anytime. Want the next file?':/^(bye|goodbye)$/.test(q)?'See you around the archive.':'Welcome to Field Notes. Where should we start?',
      {suggestions:['Explore all projects','2-minute tour','Contact Yash']});
  }
  if(intent==='meta')return out('I’m the Field Notes guide.',{rows:[{label:'Answers',value:'I read the published files and show my sources.'},
    {label:'On the site',value:'I can open a capture, compare two projects, or guide a short tour.'}],suggestions:['2-minute tour','Skills','Compare projects']});
  if(intent==='time-boxed'||intent==='tour'){
    const id=/\bsurprise\b/.test(q)?'surprise':({client:'client',student:'student',engineer:'engineer'}[audience]||'hiring');
    const action={type:'startTour',id,label:'Start tour',auto:/^\s*(?:(?:2|two)\s*(?:minute|min|minutes)(?: tour)?|start .*|take .*|surprise me)\s*$/.test(q)};
    return out(id==='surprise'?'Open an unseen file':'Take a short portfolio tour',{
      rows:[{label:'Stops',value:id==='surprise'?'One project with a reason for choosing it.':'Project evidence and the next step, in under two minutes.'}],
      actions:[action],sources:[pathLink('Published project index','/projects/')]});
  }
  if(intent==='compare'){
    const pair=[...mentioned];
    if(!pair.length&&selected)pair.push(selected);
    if(pair.length===1){
      const second=recommend(projects,{world:pair[0].archive?.group,current:pair[0].slug})[0];
      if(second)pair.push(second);
    }
    const action={type:'openBench',slugs:pair.map(p=>p.slug),label:'Compare projects'};
    if(pair.length<2)return out('Pick two project records to compare.',{actions:[action],suggestions:['Lernio AI vs CampusMate','B.R.A.C.E. vs BRACE Brain']});
    return out(pair.map(p=>p.name).join(' / '),{table:compareRecords(...pair.slice(0,2)),compare:pair.slice(0,2).map(p=>p.slug),
      actions:[action],links:pair.slice(0,2).map(file),sources:pair.slice(0,2).map(p=>source(p)),last:pair[0].slug});
  }
  if(intent==='site-action'){
    if(/command palette/.test(q))return out('Search the portfolio',{actions:[{type:'openPalette',query:q.split('command palette')[1]?.trim(),label:'Open the search palette',auto:true}],sources:[pathLink('Project index','/projects/')]});
    return out('The project index',{actions:[{type:'scrollTo',route:'/projects/',anchor:'archive',label:'Project index',auto:true}],sources:[pathLink('Project index','/projects/#archive')]});
  }
  if(intent==='capture'){
    if(!selected)return clarify('Which project capture should I open?',['Show me Lernio’s interface','Open BRACE screenshot']);
    if(!selected.images?.length)return missing(selected.name+' · No capture on file.');
    return out(selected.name+' interface',{actions:[{type:'openCapture',slug:selected.slug,index:0,label:'Open '+selected.name+' capture',auto:true}],
      links:[file(selected)],sources:[source(selected)]});
  }
  if(intent==='contact/hire'&&/^(?:contact yash|get in touch|email yash|contact)$/.test(q)){
    return out('Contact Yash',{links:[pathLink(...paths.contact)],sources:[pathLink('Contact','/contact/')]});
  }
  if(intent==='contact/hire'||intent==='audience'||(intent==='skills'&&/good at design/.test(q))){
    const profile=intent==='contact/hire'?'client':audience||null;
    const design=/\bdesign\b/.test(q);
    const eligible=design?projects.filter(p=>/design/i.test(fact(p,/role/i)||'')):
      intent==='contact/hire'?projects.filter(p=>/client|studio/i.test(fact(p,/role/i)||'')):projects;
    const results=(design?eligible:recommend(eligible,{audience:profile,seen:state.seen})).slice(0,3);
    return out(intent==='contact/hire'?'Web projects and contact':design?'Design work with project evidence':'Start with these project records',{
      audience:profile, rows:results.map(p=>({label:p.name,value:trim(design?fact(p,/role/i):[reason(p),p.tagline||p.desc].join(' · '),16)})),
      links:[...results.map(file),pathLink(...paths.contact)],sources:results.map(p=>source(p)),actions:intent==='audience'?[{type:'openDossier',audience:profile,label:'Make a case file'}]:[]});
  }
  if(intent==='skills'){
    if(/\b(toolbox|where s)\b/.test(q))return out('The toolbox is on the home page.',{links:[pathLink('Open toolbox','/#toolbox')],
      actions:[{type:'spotlight',id:'toolbox',route:'/#toolbox',label:'Show the toolbox',auto:true}],sources:[pathLink('Home / Toolbox','/#toolbox')]});
    const tech=[...index.skills].sort((a,b)=>b[0].length-a[0].length).find(([,info])=>
      info.names.some(n=>phrase(q,n))||info.names.some(n=>!n.includes(' ')&&tokens(q).some(word=>nearWord(word,n))));
    if(tech){
      const [name,{proof}]=tech;
      return out(name+' appears in the published records.',{rows:proof.slice(0,3).map(p=>({label:p.project.name,value:trim(p.text,15)})),
        more:proof.slice(0,5).map(p=>p.project.name+' — '+p.text).join('\n'),links:proof.slice(0,5).map(p=>file(p.project)),sources:proof.slice(0,3).map(p=>source(p.project,p.section,p.label))});
    }
    if(q!=='skills' && !/^(?:show(?: me)? |list |yash s )?skills$/.test(q))return missing('That skill is not on file.');
    const entries=[...index.skills].sort((a,b)=>b[1].proof.length-a[1].proof.length||a[0].localeCompare(b[0]));
    return out('Technologies in the project records',{rows:entries.slice(0,3).map(([name,info])=>({label:name,value:info.proof.length+' project records'})),
      more:entries.map(([name,info])=>name+' · '+info.proof.length).join('\n'),suggestions:entries.slice(0,3).map(([name])=>'Does he know '+name+'?'),
      sources:[pathLink('Published project index','/projects/#archive')]});
  }
  if(intent==='about')return out('About Yash Ganesh',{rows:[{label:'Study',value:'Computer Engineering and IoT at Cusrow Wadia Institute of Technology, Pune.'}],
    links:[pathLink(...paths.about)],sources:[pathLink('About / Background','/about/')]});
  if(intent==='recommend'){
    if(world&&!mentioned.length){
      const group=projects.filter(p=>p.archive?.group===world);
      return out(worlds[world],{rows:[{label:'Project files',value:String(group.length)}],links:[worldLink(world),...group.map(file)],
        sources:[worldLink(world)],actions:direct?[{type:'flyToStation',world,index:0,label:worlds[world],auto:true}]:[]});
    }
    if(/\b(recommend|which project|what should|unseen)\b/.test(q)&&!mentioned.length){
      const results=recommend(projects,{seen:state.seen,current:selected?.slug,shortest:/short|quick/.test(q)}).slice(0,3);
      return out('Three files worth opening',{rows:results.map(p=>({label:p.name,value:reason(p)})),links:results.map(file),sources:results.map(p=>source(p))});
    }
    if(!mentioned.length)return out(projects.length+' project files across four worlds',{links:Object.keys(worlds).map(worldLink).concat(pathLink(...paths.projects)),
      suggestions:['Show AI projects','2-minute tour','Skills'],sources:[pathLink('Published project index','/projects/')]});
  }
  if(selected&&intent)return projectCard(selected,intent);
  if(intent&&['why/context','how-built/tech','design','role','status/evidence'].includes(intent)){
    return clarify('Which project should I look up?',['Tell me about Lernio AI','Tell me about B.R.A.C.E.','Tell me about CircuitForge']);
  }
  return missing();
}
