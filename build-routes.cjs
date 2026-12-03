const fs=require('node:fs'),path=require('node:path');
const base=fs.readFileSync('site/index.html','utf8').replace(/(href|src)="((?:styles\.css|immersive\.css|data\.js|app\.js)(?:\?[^"]*)?)"/g,'$1="/$2"');
fs.writeFileSync('site/index.html',base);
const slugs=['merit-os','lernio-ai','brayro-ai','circuitforge','brace','campusmate','fakhri-mart','interactive-quiz','examverse','brace-brain','abtalks-redesign','yash-ganesh-portfolio','college-web-design-assignment'];
const routes=['projects','work','about','contact','world/web','world/education','world/engineering','world/ai',...slugs.flatMap(s=>['project/'+s,'work/'+s])];
for(const p of routes){const dir=path.join('site',p);fs.mkdirSync(dir,{recursive:true});const canonical=p==='work'?'projects':p.startsWith('work/')?'project/'+p.slice(5):p;fs.writeFileSync(path.join(dir,'index.html'),base.replace(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="https://yash-ganesh-portfolio-new.onrender.com/'+canonical+'/">'))}
fs.writeFileSync('site/404.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>File missing — Field Notes</title><h1>File missing.</h1><p><a href="/">Return to the portfolio</a></p></html>');
