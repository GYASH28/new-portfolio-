/* On-demand frame clock: measure, then render. Inspired by FastDOM.
   A read may enqueue a write for this frame; recursive updates wait for the next. */
(function(g){
'use strict';
let handle=0,serial=0,phase=0;
const reads=new Map(),updates=new Map(),active=new Map();
function wake(){if(!handle&&!phase&&(reads.size||updates.size))handle=g.requestAnimationFrame(flush)}
function enqueue(queue,fn){const id=++serial;queue.set(id,fn);wake();return id}
function cancel(id){reads.delete(id);updates.delete(id);active.delete(id);if(!phase&&handle&&!reads.size&&!updates.size){g.cancelAnimationFrame(handle);handle=0}}
function drain(queue,t){const ids=[...queue.keys()];for(const [id,fn] of queue)active.set(id,fn);queue.clear();for(const id of ids){const fn=active.get(id);if(!fn)continue;active.delete(id);try{fn(t)}catch(err){if(g.reportError)g.reportError(err);else setTimeout(()=>{throw err},0)}}}
function flush(t){handle=0;try{phase=1;drain(reads,t);phase=2;drain(updates,t)}finally{active.clear();phase=0;wake()}}
g.FieldFrame=Object.freeze({read:fn=>enqueue(reads,fn),update:fn=>enqueue(updates,fn),cancel});
})(globalThis);
