import {file,fact,paragraphs,reason,recommend,worlds} from './guide-engine.mjs';

const names={hiring:'2-minute hiring tour',client:'Client tour',engineer:'Engineering deep dive',student:'Learning tour',surprise:'An unseen project'};
export function makeTour(id,projects,seen=[]) {
  const ranked=recommend(projects,{audience:id,seen});
  const selected=[];
  if(id==='hiring'){
    for(const project of ranked){
      if(!selected.some(x=>x.archive?.group===project.archive?.group))selected.push(project);
      if(selected.length===3)break;
    }
  } else if(id==='surprise'){
    const project=ranked.find(p=>!seen.includes(p.slug));
    if(project)selected.push(project);
  } else {
    const candidates=ranked.filter(p=>id==='client'?p.archive?.group==='web':id==='student'?p.archive?.group==='education':
      p.caseStudy?.sections?.some(s=>/implementation|architecture/.test(s.id)));
    selected.push(...candidates.slice(0,3));
  }
  const stops=selected.map(p=>{
    const implementation=p.caseStudy?.sections?.find(s=>s.id==='implementation');
    const caption=id==='engineer'?[fact(p,/technology|stack/i),paragraphs(implementation)[0]?.text].filter(Boolean).join(' · '):
      id==='surprise'?p.name+' · '+reason(p):p.tagline||p.desc;
    return {...file(p),caption:caption?.split(/\s+/).slice(0,28).join(' ')};
  });
  if(id==='student')stops.unshift({label:worlds.education,href:'/world/education/',caption:'Start with learning project files.'});
  if(id==='hiring')stops.push({label:'About Yash',href:'/about/',caption:'Computer Engineering and IoT at CWIT, Pune.'});
  if(['hiring','client'].includes(id))stops.push({label:'Contact Yash',href:'/contact/',caption:'Open the contact page to discuss a project.'});
  return {id,name:names[id]||names.hiring,stops:stops.slice(0,5)};
}

export function tourControls(dock,{request,pauseAction,complete,renderSummary,motion}) {
  let tour=null,index=0,timer=0,paused=false,expected='',visited=[];
  const stop=()=>{
    clearTimeout(timer);pauseAction();tour=null;expected='';dock.hidden=true;dock.replaceChildren();
  };
  function finish(){
    const finished=tour;
    const stops=visited.slice();
    stop();
    complete(finished.id);
    renderSummary(finished,stops);
  }
  function draw(){
    if(!tour)return;
    const stopAt=tour.stops[index];
    const label=document.createElement('strong');
    label.textContent=tour.name+' · '+(index+1)+' / '+tour.stops.length;
    const caption=document.createElement('p');caption.textContent=stopAt.caption;
    const progress=document.createElement('progress');
    progress.max=tour.stops.length;progress.value=index+1;progress.setAttribute('aria-label','Tour progress');
    const buttons=document.createElement('div');buttons.className='fn-tool-controls';
    for(const [text,handler,disabled] of [
      ['Back',()=>go(index-1),index===0],
      [index===tour.stops.length-1?'Finish':'Next',()=>index===tour.stops.length-1?finish():go(index+1)],
      [paused?'Resume':'Pause',()=>{
        paused=!paused;
        if(paused){clearTimeout(timer);pauseAction();draw()}else go(index);
      }],
      ['Stop',stop]
    ]){
      const button=document.createElement('button');button.type='button';button.textContent=text;button.disabled=!!disabled;
      button.addEventListener('click',handler);buttons.append(button);
    }
    dock.replaceChildren(label,caption,progress,buttons);dock.hidden=false;
  }
  function go(next){
    if(!tour||next<0||next>=tour.stops.length)return;
    clearTimeout(timer);pauseAction();index=next;paused=false;
    const selected=tour.stops[index];
    expected=new URL(selected.href,location.href).pathname;
    draw();
    request({type:'goto',route:selected.href,label:selected.label,onCancel:()=>{
      paused=true;draw();
    },onDone:()=>{
      if(!tour)return;
      if(!visited.includes(selected))visited.push(selected);
      if(motion()&&!paused)timer=setTimeout(()=>index===tour.stops.length-1?finish():go(index+1),14000);
    }});
  }
  return {
    start(next){
      stop();
      if(!next.stops.length)return;
      tour=next;visited=[];go(0);
    },
    route(){
      if(tour&&location.pathname!==expected)stop();
    },
    interrupt(){
      if(!tour||paused)return;
      paused=true;
      clearTimeout(timer);pauseAction();draw();
    },
    stop,
    get active(){return !!tour}
  };
}
