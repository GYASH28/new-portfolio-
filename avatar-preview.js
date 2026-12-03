import {NotebookAvatar} from './avatar.js';
const panel=document.querySelector('#avatar-panel'), launcher=document.querySelector('#launcher'), status=document.querySelector('#status'), log=document.querySelector('#event-log');
const player=new NotebookAvatar({canvas:panel.querySelector('canvas'),status,widget:panel});let request=0;window.avatarPreview=player;
function toggle(open){panel.hidden=!open;launcher.setAttribute('aria-expanded',String(open));launcher.setAttribute('aria-label',(open?'Close':'Open')+' avatar preview');if(open){player.open();panel.querySelector('#close').focus()}else{player.close();launcher.focus()}}
launcher.addEventListener('click',()=>toggle(panel.hidden));panel.querySelector('#close').addEventListener('click',()=>toggle(false));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)toggle(false)});
document.querySelector('.events').addEventListener('click',e=>{const method=e.target.dataset.event;if(!method)return;if(panel.hidden){log.textContent='Open the preview first.';return}if(method==='submitted')request++;player[method](request);log.textContent='Preview event: '+method+' / request '+request;});
