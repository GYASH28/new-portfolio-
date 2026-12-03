/* Grounded local portfolio retrieval. No fabricated metrics or model claims. */
const normalize=s=>String(s??'').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
const compact=s=>normalize(s).replace(/ /g,'');
const stop=new Set('the and what about tell with which this that have does show from more please project projects built work how can you for are was its me is a of in to it on'.split(' '));
const words=s=>normalize(s).split(' ').filter(w=>w.length>2&&!stop.has(w));
const groups={web:['Digital products','/world/web/'],education:['Learning systems','/world/education/'],engineering:['Engineering','/world/engineering/'],ai:['AI systems','/world/ai/']};
const nav=(label,href)=>({label,href}), link=p=>({...nav(p.name,'/project/'+p.slug+'/'),project:p.slug});
const facts=p=>p.caseStudy?.facts||[];
const fact=(p,re)=>facts(p).find(f=>re.test(f.label))?.value;
const clip=(s,n=330)=>{s=String(s||'').trim();if(s.length<=n)return s;let i=s.lastIndexOf(' ',n);return s.slice(0,i>n*.75?i:n)+'…'};
function excerpts(p,kind,q=''){
 let sections=p.caseStudy?.sections||[];
 if(kind!=='detail'){const re={tech:/implementation|architecture|technical/i,design:/decision|design|experience/i,context:/context|problem/i}[kind];sections=sections.filter(c=>re.test(c.id+' '+c.title))}
 const terms=words(q);let arr=sections.flatMap(c=>(c.content||[]).filter(x=>x.type!=='h3').map(x=>String(x.text||'').trim())).filter(Boolean);
 if(kind==='detail')arr.sort((a,b)=>terms.filter(w=>normalize(b).includes(w)).length-terms.filter(w=>normalize(a).includes(w)).length);
 return arr.slice(0,2).map(s=>clip(s,240))
}
function matchProjects(q,projects){let pieces=String(q).split(/\b(?:vs\.?|versus|and|with)\b/i);let found=[];for(const part of pieces){let s=compact(part);let hits=projects.filter(p=>compact(p.name).length>=4&&(s.includes(compact(p.name))||s.includes(compact(p.slug)))).sort((a,b)=>b.name.length-a.name.length);for(const p of hits)if(!hits.some(x=>x!==p&&compact(x.name).includes(compact(p.name)))&&!found.includes(p))found.push(p)}return found}
function search(q,projects){let terms=words(q);return projects.map(p=>{let name=normalize(p.name+' '+p.slug),body=normalize([p.category,p.focus,p.desc,p.archive?.search,...facts(p).map(f=>f.value)].join(' ')),detail=normalize((p.caseStudy?.sections||[]).flatMap(c=>(c.content||[]).map(x=>x.text)).join(' '));return {p,score:terms.reduce((n,w)=>n+(name.split(' ').includes(w)?10:body.split(' ').includes(w)?4:detail.split(' ').includes(w)?1:0),0)}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score)}
export function answer(question,projects,state={},pathname='/'){
 const s=normalize(question),mentioned=matchProjects(question,projects),ranked=search(question,projects),current=projects.find(p=>pathname.replace(/^\/|\/$/g,'')==='project/'+p.slug),last=projects.find(p=>p.slug===state.last);
 const out=(text,o={})=>({text,links:o.links||[],suggestions:o.suggestions||[],last:o.last||state.last||null});
 const list=(arr,text,suggestions=[])=>out(text,{links:arr.map(link),suggestions});
 const follow=['How was it built?','What is its status?','Compare with a similar project'];
 const describe=(p,kind)=>{
  let lines=[],heading=p.name;
  if(kind==='tech'){heading+=' — technology';let v=fact(p,/technology|stack/i);if(v&&v!=='See case study')lines.push(v);lines.push(...excerpts(p,'tech'));if(!lines.length)lines.push('A complete technology stack is not specified in this project record.')}
  else if(kind==='status'){heading+=' — status and evidence';let v=fact(p,/status/i);if(v)lines.push('Recorded status: '+v);lines.push('Evidence: '+(p.evidence||p.archive?.meta||'Project record')+'.');if(!p.images?.length)lines.push('No interface capture is on file.');lines.push('This is the published record, not a live availability check.')}
  else if(kind==='role'){heading+=' — role';lines.push(fact(p,/role/i)||'The published record does not specify an individual role.')}
  else if(kind==='design'){heading+=' — design approach';if(p.approach)lines.push(clip(p.approach,400));lines.push(...excerpts(p,'design'))}
  else if(kind==='context'){heading+=' — context';if(p.context)lines.push(clip(p.context,400));else lines.push(...excerpts(p,'context'))}
  else if(kind==='detail'){heading+=' — inside the project';lines.push(...excerpts(p,'detail',question))}
  else{lines.push(p.desc||p.tagline);if(p.focus)lines.push('Focus: '+p.focus+'.')}
  if(!lines.length)lines.push(p.desc||'See the project record for available details.');
  return out(heading+'\n\n'+[...new Set(lines.filter(Boolean))].join('\n\n'),{last:p.slug,links:[link(p),...(groups[p.archive?.group]?[nav(...groups[p.archive.group])]:[])],suggestions:follow})
 };
 if(/^(hi|hey|hello|namaste|hola)( there)?$/.test(s))return out('Hey! I’m the Field Notes guide. I can help you explore the archive, compare projects, or find the right work for your interests.',{suggestions:['Show AI projects','Find work for a recruiter','About Yash']});
 if(/\b(compare|versus|vs|difference)\b/.test(s)){let pair=mentioned.slice(0,2);if(!pair.length&&(last||current))pair=[last||current];if(pair.length===1){let other=projects.find(p=>p.slug!==pair[0].slug&&p.archive?.group===pair[0].archive?.group);if(other)pair.push(other)}if(pair.length<2)return out('Which two projects should I compare?',{suggestions:['Lernio AI vs CampusMate','B.R.A.C.E. vs BRACE Brain']});return out(pair.map(p=>p.name+'\n'+p.desc+'\nEvidence: '+(p.evidence||p.archive?.meta||'Project record')).join('\n\n'),{links:pair.map(link),last:pair[0].slug,suggestions:['What is its status?','Explore all projects']})}
 if(/\b(contact|hire|email|collaborate|collaboration|recruiter|recruiting)\b/.test(s)&&!mentioned.length){if(/recruiter|recruiting/.test(s))return list(projects.filter(p=>['brace','lernio-ai','circuitforge','merit-os','brayro-ai'].includes(p.slug)),'Start with these records to see AI interfaces, academic systems, circuit tooling, contribution tracking and studio work. Prototype and live statuses are distinguished in each case study.',['Contact Yash','Show engineering projects']);return out('For collaboration or project enquiries, use the contact page. You can email Yash directly there.',{links:[nav('Contact Yash','/contact/'),nav('GitHub','https://github.com/GYASH28')],suggestions:['About Yash','Explore all projects']})}
 if(!mentioned.length&&/\b(about yash|who is yash|background|education|college|student|skills)\b/.test(s)&&!/\b(projects|systems|tools)\b/.test(s))return out('Yash studies Computer Engineering and IoT at Cusrow Wadia Institute of Technology in Pune. His portfolio spans software, interface design and practical systems. The archive describes his work using real records and interface captures.',{links:[nav('About Yash','/about/'),nav('Explore the archive','/projects/')],suggestions:['Show AI projects','Contact Yash']});
 let kind=/\b(technology|stack|architecture|implementation|framework|built|build|coded)\b/.test(s)?'tech':/\b(status|live|production|deployed|evidence|prototype|finished)\b/.test(s)?'status':/\b(role|responsibility|contribution)\b/.test(s)?'role':/\b(design|approach|decision|experience)\b/.test(s)?'design':/\b(problem|context|why)\b/.test(s)?'context':/\b(more|details|features|works)\b/.test(s)?'detail':'overview';
 if(mentioned.length)return describe(mentioned[0],kind);
 const followup=/\b(it|its|that|this|more|built|stack|status|role|approach|details)\b/.test(s);
 if(followup&&(last||current))return describe(last||current,kind);
 const group=/\b(ai|agents|assistant)\b/.test(s)?'ai':/\b(learning|education|academic|study|exam)\b/.test(s)?'education':/\b(engineering|iot|circuit|hardware|microcontroller)\b/.test(s)?'engineering':/\b(web|website|digital|studio|design)\b/.test(s)?'web':null;
 if(group&&/\b(show|explore|find|projects|world|recommend|work)\b/.test(s)){let ps=projects.filter(p=>p.archive?.group===group);return out(groups[group][0]+' — '+ps.length+' projects in this world. Pick a file to explore its purpose and evidence.',{links:[nav('Enter '+groups[group][0],groups[group][1]),...ps.map(link)],suggestions:['Compare projects','Explore all projects']})}
 if(/\b(projects|archive|portfolio|worlds|explore)\b/.test(s)&&(!ranked.length||/\ball\b/.test(s)))return out('Four worlds, one practice. The archive contains '+projects.length+' projects across these disciplines.',{links:Object.values(groups).map(g=>nav(g[0],g[1])).concat(nav('All project files','/projects/')),suggestions:['Show AI projects','Show learning projects','Show engineering projects']});
 if(ranked.length&&ranked[0].score>=4){if(ranked.length>1&&ranked[1].score===ranked[0].score)return list(ranked.slice(0,4).map(x=>x.p),'These published projects match your question most closely. Pick one to narrow it down.');return describe(ranked[0].p,kind)}
 if(current&&/\b(page|project|here)\b/.test(s))return describe(current,kind);
 return out('I don’t have enough information in the published archive to answer that accurately. Try a project name, technology, world, or a question about Yash’s work.',{links:[nav('Explore all projects','/projects/')],suggestions:['What is CircuitForge?','Lernio AI vs CampusMate','Contact Yash']})
}
