import {actionsCopy} from './guide-copy.mjs';

export function createGuideActions({present,withdraw,closePanel,motion,openFeature}) {
  let pending=null,undoTimer=0,serial=0;
  const cancel=()=>{
    if(!pending)return false;
    const action=pending;
    clearTimeout(action.timer);pending=null;
    withdraw(actionsCopy.canceled);action.onCancel?.();
    return true;
  };
  const clear=()=>{cancel();clearTimeout(undoTimer);serial++};
  function request(action) {
    cancel();clearTimeout(undoTimer);
    const generation=++serial;
    const site=window.FieldNotesGuideSite;
    const before={scroll:scrollY,entry:history.state?.fieldIndex};
    const execute=async()=>{
      pending=null;
      closePanel();
      const route=action.route || (action.type==='openCapture' ? '/project/'+action.slug+'/' :
        action.type==='flyToStation'?'/world/'+action.world+'/':null);
      const onlyScroll=route && new URL(route,location.href).href===location.href;
      if(route&&!onlyScroll&&!(await site?.goto(route))) {
        withdraw('The destination did not open.');return;
      }
      if(generation!==serial)return;
      if(action.type==='openCapture')site?.capture(action.index);
      if(action.type==='flyToStation'&&action.index!==0)site?.station(action.index);
      if(action.type==='openPalette')site?.palette(action.query);
      if(action.type==='spotlight'||action.type==='scrollTo'){
        const el=document.getElementById(action.id||action.anchor);
        el?.scrollIntoView({block:'center',behavior:motion()?'smooth':'instant'});
        if(el&&action.type==='spotlight'){
          el.classList.add('fn-spotlight');
          setTimeout(()=>el.classList.remove('fn-spotlight'),2500);
        }
      }
      present('Showing '+action.label+'.',actionsCopy.undo,()=>{
        clearTimeout(undoTimer);
        for(const id of ['lightbox','palette'])document.getElementById(id)?.close();
        if(history.state?.fieldIndex!==before.entry)history.back();
        else scrollTo({top:before.scroll,behavior:'instant'});
        withdraw();
      });
      undoTimer=setTimeout(withdraw,10000);
      action.onDone?.();
    };
    if(['openBench','openDossier','startTour'].includes(action.type)){
      openFeature(action);
      return;
    }
    const description=action.type==='openCapture'?'Opening '+action.label.replace(/^Open /,'')+'…':'Taking you to '+action.label+'…';
    present(description,actionsCopy.cancel,cancel);
    pending={timer:setTimeout(execute,motion()?1200:0),onCancel:action.onCancel};
  }
  return {request,cancel,clear};
}
