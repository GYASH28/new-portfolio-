/* Field Notes avatar: source-ordered atlas; no chat transport or fabricated messages. */
export const AVATAR_SPEC = Object.freeze({fps:24,frames:73,columns:8,cell:192});
const base = new URL('../assets/avatar/',import.meta.url);
export class NotebookAvatar {
 constructor({canvas,status,widget}){
  this.canvas=canvas;this.status=status;this.widget=widget;this.ctx=canvas.getContext('2d');this.staticImage=canvas.parentElement.querySelector('img');this.state='closed';this.frame=1;this.raf=0;this.atlas=null;this.pending=null;this.start=0;this.look=0;this.generation=0;this.activeRequest=null;
  this.reduce=matchMedia('(prefers-reduced-motion: reduce)');this.fine=matchMedia('(hover:hover) and (pointer:fine)');this.loop=this.loop.bind(this);
  this.visibility=()=>{this.stop();if(!document.hidden&&this.state!=='closed')this.resume()};this.preference=()=>{this.stop();this.showStatic();if(!(this.reduce.matches||document.documentElement.classList.contains('paused'))&&this.state!=='closed')this.resume()};
  this.pointer=e=>{if((this.reduce.matches||document.documentElement.classList.contains('paused'))||!this.fine.matches||e.pointerType!=='mouse'||this.state!=='idle')return;const rect=this.widget.getBoundingClientRect();const x=(e.clientX-rect.left)/rect.width;this.look=x>.66?Math.min(13,Math.round(8+(x-.66)*15)):0;};this.leave=()=>{this.look=0};
  document.addEventListener('visibilitychange',this.visibility);this.reduce.addEventListener('change',this.preference);widget.addEventListener('pointermove',this.pointer);widget.addEventListener('pointerleave',this.leave);this.showStatic();
 }
 load(){if(this.atlas)return Promise.resolve(this.atlas);if(this.pending)return this.pending;const im=new Image();im.decoding='async';this.pending=new Promise((resolve,reject)=>{im.onload=()=>{if(im.naturalWidth!==1536||im.naturalHeight!==1920){reject(Error('Invalid atlas dimensions'));return}this.atlas=im;resolve(im)};im.onerror=()=>reject(Error('Avatar atlas unavailable'));im.src=new URL('atlas.webp',base).href}).finally(()=>{this.pending=null});return this.pending}
 showStatic(){this.canvas.hidden=true;this.staticImage.hidden=false;this.frame=1}
 draw(n){if(!this.atlas||!this.ctx)return this.showStatic();n=Math.max(1,Math.min(73,n));if(n===this.frame&&!this.canvas.hidden)return;const i=n-1;this.ctx.drawImage(this.atlas,(i%8)*192,Math.floor(i/8)*192,192,192,0,0,this.canvas.width,this.canvas.height);this.frame=n;this.canvas.hidden=false;this.staticImage.hidden=true}
 stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0}
 resume(){const gen=++this.generation;if(this.state==='closed'||(this.reduce.matches||document.documentElement.classList.contains('paused'))||document.hidden){this.showStatic();if(this.state==='greeting'||this.state==='reply'){this.state='idle';this.canvas.dataset.state='idle'}return}this.load().then(()=>{if(gen!==this.generation||this.state==='closed'||document.hidden||(this.reduce.matches||document.documentElement.classList.contains('paused')))return;this.start=performance.now();this.stop();this.raf=requestAnimationFrame(this.loop)}).catch(()=>{if(gen===this.generation){this.showStatic();if(this.state==='greeting'||this.state==='reply'){this.state='idle';this.canvas.dataset.state='idle'}}})}
 setState(s){this.stop();this.generation++;this.state=s;this.look=0;this.start=performance.now();this.status.textContent=({closed:'Closed',greeting:'Ready',idle:'Ready',thinking:'Waiting for reply',reply:'Reply received',error:'Request failed / offline'})[s];this.canvas.dataset.state=s;this.showStatic();if(s!=='closed')this.resume()}
 open(){if(this.state==='closed')this.setState('greeting')}
 close(){this.activeRequest=null;this.setState('closed')}
 submitted(id){if(this.state==='closed')return;this.activeRequest=id;this.setState('thinking')}
 received(id){if(this.state==='closed'||this.activeRequest!==id)return;this.activeRequest=null;this.setState('reply')}
 failed(id){if(this.state==='closed'||this.activeRequest!==id)return;this.activeRequest=null;this.setState('error')}
 cancelled(id){if(this.state==='closed'||this.activeRequest!==id)return;this.activeRequest=null;this.setState('idle')}
 loop(t){this.raf=0;if(this.state==='closed'||document.hidden||(this.reduce.matches||document.documentElement.classList.contains('paused')))return;const elapsed=t-this.start;let n=1;if(this.state==='greeting'||this.state==='reply'){const i=Math.floor(elapsed*24/1000);if(i>=39){this.setState('idle');return}n=35+i;}else if(this.state==='idle'){const i=Math.floor(elapsed*24/1000)%24;const target=this.look|| (i<12?61+i:73-(i-12));n=this.look?(this.frame>35?8:Math.max(8,Math.min(13,this.frame+Math.sign(target-this.frame)))):(this.frame>=8&&this.frame<=13?this.frame-1:target);}else if(this.state==='thinking'){const i=Math.floor(elapsed*24/1000)%12;n=i<6?1+i:7-(i-6)}else if(this.state==='error'){this.showStatic();return}this.draw(n);this.raf=requestAnimationFrame(this.loop)}
 destroy(){this.close();document.removeEventListener('visibilitychange',this.visibility);this.reduce.removeEventListener('change',this.preference);this.widget.removeEventListener('pointermove',this.pointer);this.widget.removeEventListener('pointerleave',this.leave)}
}
