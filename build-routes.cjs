const fs=require('node:fs'),path=require('node:path');
const base=fs.readFileSync('site/index.html','utf8').replace(/(href|src)="((?:styles\.css|immersive\.css|data\.js|app\.js)(?:\?[^"]*)?)"/g,'$1="/$2"');
fs.writeFileSync('site/index.html',base);
const vm=require('node:vm');
const projects=vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\nPROJECTS');
const slugs=projects.map(p=>p.slug);
if(new Set(slugs).size!==slugs.length||slugs.some(s=>!(/^[a-z0-9-]+$/).test(s)))throw Error('Invalid project registry');
const routes=['projects','work','about','contact','world/web','world/education','world/engineering','world/ai',...slugs.flatMap(s=>['project/'+s,'work/'+s])];
for(const p of routes){const dir=path.join('site',p);fs.mkdirSync(dir,{recursive:true});const canonical=p==='work'?'projects':p.startsWith('work/')?'project/'+p.slice(5):p;fs.writeFileSync(path.join(dir,'index.html'),base.replace(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="https://yash-ganesh-portfolio-new.onrender.com/'+canonical+'/">'))}
const baseUrl='https://yash-ganesh-portfolio-new.onrender.com';
const canonicals=['',...routes.filter(p=>p!=='work'&&!p.startsWith('work/'))];
fs.writeFileSync('site/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+canonicals.map(p=>'<url><loc>'+baseUrl+'/'+(p?p+'/':'')+'</loc></url>').join('')+'</urlset>');
fs.writeFileSync('site/robots.txt','User-agent: *\nAllow: /\nSitemap: '+baseUrl+'/sitemap.xml\n');
fs.writeFileSync('site/404.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>File missing — Field Notes</title><h1>File missing.</h1><p><a href="/">Return to the portfolio</a></p></html>');
