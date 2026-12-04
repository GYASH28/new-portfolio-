export const passportKey='fn-passport-v1';
export function readStore(area,key,fallback) {
  try{return JSON.parse(window[area].getItem(key)||'null')??fallback}catch{return fallback}
}
export function writeStore(area,key,value) {
  try{window[area].setItem(key,JSON.stringify(value));return true}catch{return false}
}
export function dropStore(area,key) {
  try{window[area].removeItem(key)}catch{}
}
export function createPassport() {
  const fresh=()=>({seen:[],tours:[]});
  const stored=readStore('localStorage',passportKey,null);
  let enabled=stored?.enabled===true;
  let state={seen:Array.isArray(stored?.seen)?stored.seen:[],tours:Array.isArray(stored?.tours)?stored.tours:[]};
  const save=()=>writeStore('localStorage',passportKey,{...state,enabled});
  return {
    get enabled(){return enabled},
    get seen(){return state.seen},
    get tours(){return state.tours},
    enable(){enabled=true;const persisted=save();return persisted},
    visit(slug){if(enabled&&slug&&!state.seen.includes(slug)){state.seen.push(slug);save()}},
    complete(id){if(enabled&&!state.tours.includes(id)){state.tours.push(id);save()}},
    forget(){enabled=false;state=fresh();dropStore('localStorage',passportKey)}
  };
}
