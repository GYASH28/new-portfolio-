import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';

// Inspect the actual production build, not a mock or source-only substitute.
const root=path.resolve('site'), registry=vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\nPROJECTS');
assert.ok(registry.length>0,'project registry empty');
const slugs=registry.map(p=>p.slug);
assert.equal(new Set(slugs).size,slugs.length,'duplicate project slug');
const routes=['','projects','work','about','contact',...['web','education','engineering','ai'].map(k=>'world/'+k),...slugs.flatMap(k=>['project/'+k,'work/'+k])];
const errors=[];
function check(value,source){
 const raw=value.trim();
 if(!raw||/^(?:#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw))return;
 let url;
 try{url=new URL(raw,'https://local.invalid/'+source)}catch{errors.push(source+': invalid URL '+raw);return}
 const target=path.resolve(root,'.'+decodeURIComponent(url.pathname));
 if(target!==root&&!target.startsWith(root+path.sep)){errors.push(source+': path escapes output '+raw);return}
 const file=fs.existsSync(target)&&fs.statSync(target).isDirectory()?path.join(target,'index.html'):target;
 if(!fs.existsSync(file))errors.push(source+': missing '+raw);
}
for(const route of routes){
 const file=path.posix.join(route,'index.html');
 const html=fs.readFileSync(path.join(root,file),'utf8');
 assert.ok(/<title>[^<]+<\/title>/.test(html),file+' title');
 assert.ok(/<main\b[^>]*\bid="main"/.test(html),file+' app root');
 assert.ok(!/id="motion-trail"/.test(html),file+' retired trail');
 for(const [tag] of html.matchAll(/<(?:script|link|img|a|source)\b[^>]*>/gi)){
  for(const [,value] of tag.matchAll(/\b(?:src|href)="([^"]*)"/gi))check(value,file);
 }
}
const css='field-notes.bundle.css';
for(const [, ,value] of fs.readFileSync(path.join(root,css),'utf8').matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi))check(value,css);
for(const f of ['404.html','robots.txt','sitemap.xml'])assert.ok(fs.existsSync(path.join(root,f)),f+' missing');
for(const slug of slugs)assert.ok(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').includes('/project/'+slug+'/'),'sitemap missing '+slug);
assert.deepEqual(errors,[],errors.join('\n'));
if(process.env.PROTECTED_BASE){
 const diff=execFileSync('git',['diff','--name-only',process.env.PROTECTED_BASE,'HEAD','--','assets','data.js','src/avatar.mjs'],{encoding:'utf8'}).trim();
 // The approved December hero redesign introduced exactly these ten assets.
 // Pin their bytes to the pre-cursor revision; all other assets, avatar and
 // project records still compare against the original protected baseline.
 const approved='9416081912d9f4c500a3ac347e3d9b2ce4fa45fa';
 const allowed=new Set(['cwit.webp','hero-assistant.png','hero-brain.png','hero-learning.png','hero-paper-foreground.webp','hero-paper-seam.webp','hero-systems.png','vox-brain.svg','vox-building.svg','vox-chip.svg'].map(name=>'assets/img/'+name));
 const unexpected=diff.split('\n').filter(Boolean).filter(p=>!allowed.has(p));
 assert.deepEqual(unexpected,[],'unexpected protected content changes');
 const changedApproved=execFileSync('git',['diff','--name-only',approved,'HEAD','--',...allowed],{encoding:'utf8'}).trim();
 assert.equal(changedApproved,'','approved hero artwork changed after baseline:\n'+changedApproved);
}
console.log('Repository integrity: '+routes.length+' generated routes, local HTML/CSS references, sitemap and protected files checked');
