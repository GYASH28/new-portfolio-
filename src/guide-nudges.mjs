import {greetings, languages, nudges} from './guide-copy.mjs';

export function greet({hour=new Date().getHours(),context='home',visit=0,returning=false,referrer='',lang='en'}={}) {
  const translated=languages.find(item=>item.id===lang)?.text;
  if(translated)return translated;
  const period=hour<5||hour>=22?'late':hour<11?'morning':hour<17?'afternoon':'evening';
  const kind=returning?'returning':(!visit&&context==='home' ? referrer||period : context);
  const eligible=greetings.filter(item=>item.when===kind);
  return (eligible[visit%eligible.length]||greetings.find(item=>item.when===period)).text;
}

export function createNudgeBudget(clock=Date.now,snapshot={},onChange=()=>{}) {
  let visit=0,routeAt=clock(),last=snapshot.last??-Infinity,shown=snapshot.shown||0,seenVisit=-1,yawned=!!snapshot.yawned;
  const dismissed=new Map(Array.isArray(snapshot.dismissed)?snapshot.dismissed:[]);
  const persist=()=>onChange({last:Number.isFinite(last)?last:null,shown,dismissed:[...dismissed],yawned});
  return {
    enter(){visit++;routeAt=clock()},
    next(allowed){
      const now=clock();
      if(!allowed||shown>=3||seenVisit===visit||now-routeAt<8000||now-last<45000)return null;
      const item=nudges.find((_,i)=>i>=shown && (dismissed.get(nudges[i].id)||0)<2);
      if(!item)return null;
      last=now;seenVisit=visit;shown++;persist();
      return item;
    },
    dismiss(id){dismissed.set(id,(dismissed.get(id)||0)+1);persist()},
    yawn(){if(yawned)return false;yawned=true;persist();return true}
  };
}
