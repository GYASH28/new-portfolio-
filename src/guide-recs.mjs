import {file,https,reason,recommend,worlds} from './guide-engine.mjs';

export function pageRecommendation(projects,{route,world,project,seen=[],depth=0,passport=false}) {
  if(route==='projects'){
    const keys=Object.keys(worlds);
    const key=keys.find(k=>projects.some(p=>p.archive?.group===k&&!seen.includes(p.slug)))||keys[0];
    const files=projects.filter(p=>p.archive?.group===key);
    return {label:worlds[key],href:'/world/'+key+'/',reason:files.length+' files, '+files.filter(p=>https(p.url)).length+' with live links'};
  }
  if(route==='contact'&&passport){
    const previous=projects.find(p=>p.slug===seen.at(-1));
    return previous?{...file(previous),reason:'a project you opened'}:null;
  }
  if(route==='case'&&depth<.7)return null;
  if(!['case','world','about'].includes(route))return null;
  const result=recommend(projects,{world,current:project?.slug,seen,related:project})[0];
  return result?{...file(result),reason:reason(result,{world})}:null;
}
