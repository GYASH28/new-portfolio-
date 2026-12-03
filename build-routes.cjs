const fs=require('node:fs'),path=require('node:path');
const base=fs.readFileSync('site/index.html','utf8').replace(/(href|src)="((?:styles\.css|immersive\.css|data\.js|app\.js)(?:\?[^"]*)?)"/g,'$1="/$2"');
fs.writeFileSync('site/index.html',base);
const vm=require('node:vm');
const projects=vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\nPROJECTS');
const slugs=projects.map(p=>p.slug);
if(new Set(slugs).size!==slugs.length||slugs.some(s=>!(/^[a-z0-9-]+$/).test(s)))throw Error('Invalid project registry');
const routes=['projects','work','about','contact','world/web','world/education','world/engineering','world/ai',...slugs.flatMap(s=>['project/'+s,'work/'+s])];
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const baseAddress='https://yash-ganesh-portfolio-new.onrender.com';
const worldNames={web:'Web & product',education:'Education',engineering:'Engineering',ai:'AI & automation'};
const projectList=ps=>'<ul>'+ps.map(p=>'<li><a href="/project/'+p.slug+'/">'+escape(p.name)+'</a> — '+escape(p.desc)+'</li>').join('')+'</ul>';
function page(route){
 const p=route.startsWith('project/')?projects.find(x=>x.slug===route.slice(8)):null;
 const world=route.startsWith('world/')?route.slice(6):null;
 const title=p?p.name:world?worldNames[world]:({projects:'Project worlds',about:'About Yash Ganesh',contact:'Contact Yash Ganesh'}[route]||'Yash Ganesh');
 const description=p?p.desc:world?'Explore '+worldNames[world]+' projects by Yash Ganesh.':route==='contact'?'Contact Yash Ganesh about design and engineering work.':route==='about'?'Computer engineering and IoT student at CWIT, Pune.':'Field Notes — software, design and practical systems by Yash Ganesh.';
 const url=baseAddress+'/'+(route?route+'/':'');
 const image=baseAddress+'/'+(p?.images?.[0]?.src||'assets/img/portrait-lens.webp');
 const body='<article class="fn-prerender"><h1>'+escape(title)+'</h1><p>'+escape(description)+'</p>'+
 (p?(p.caseStudy?.sections||[]).map(section=>'<section><h2>'+escape(section.title)+'</h2>'+section.content.map(b=>b.type==='h3'?'<h3>'+escape(b.text)+'</h3>':b.type==='diagram'?'<p>'+escape(b.label)+'</p><ol>'+b.nodes.map(n=>'<li>'+escape(n.label)+' — '+escape(n.description)+'</li>').join('')+'</ol>':b.text||b.chosen?'<p>'+escape(b.text||b.chosen)+'</p>':'').join('')+'</section>').join('')+(p.images||[]).map(im=>'<figure><img loading="lazy" src="/'+escape(im.src)+'" alt="'+escape(im.label||p.name)+'"><figcaption>'+escape(im.label||p.name)+'</figcaption></figure>').join(''):route==='contact'?'<p><a href="mailto:yash.k.ganesh@gmail.com">Email Yash</a></p>':projectList(world?projects.filter(p=>p.archive?.group===world):projects))+
 '<p><a href="/projects/">Browse all projects</a> · <a href="/about/">About</a> · <a href="/contact/">Contact</a></p></article>';
 const person={'@type':'Person','@id':baseAddress+'/#person',name:'Yash Ganesh',url:baseAddress+'/',sameAs:['https://github.com/GYASH28'],description:'Computer engineering and IoT student at CWIT, Pune'};
 const graph={'@context':'https://schema.org','@graph':p?[person,{'@type':'CreativeWork',name:p.name,description:p.desc,url,creator:{'@id':person['@id']},...(p.images?.length?{image}: {})}]:[person]};
 return base.replace(/<title>.*?<\/title>/,'<title>'+escape(title)+' — Field Notes</title>').replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+escape(description)+'">').replace(/<meta property="og:title" content="[^"]*">/,'<meta property="og:title" content="'+escape(title)+' — Field Notes">').replace(/<meta property="og:description" content="[^"]*">/,'<meta property="og:description" content="'+escape(description)+'">').replace(/<link rel="canonical" href="[^"]*">/,'<link rel="canonical" href="'+escape(url)+'"><meta property="og:url" content="'+escape(url)+'"><meta property="og:image" content="'+escape(image)+'"><meta name="twitter:image" content="'+escape(image)+'">').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,'<script type="application/ld+json">'+JSON.stringify(graph).replace(/</g,'\\u003c')+'</script>').replace(/<main id="main" tabindex="-1">[\s\S]*?<\/main>/,'<main id="main" tabindex="-1">'+body+'<noscript><p>Interactive motion and the guide require JavaScript; the project records and links above remain available.</p></noscript></main>');
}
fs.writeFileSync('site/index.html',page(''));
for(const p of routes){const dir=path.join('site',p);fs.mkdirSync(dir,{recursive:true});const canonical=p==='work'?'projects':p.startsWith('work/')?'project/'+p.slice(5):p;fs.writeFileSync(path.join(dir,'index.html'),page(canonical))}
const baseUrl='https://yash-ganesh-portfolio-new.onrender.com';
const canonicals=['',...routes.filter(p=>p!=='work'&&!p.startsWith('work/'))];
fs.writeFileSync('site/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+canonicals.map(p=>'<url><loc>'+baseUrl+'/'+(p?p+'/':'')+'</loc></url>').join('')+'</urlset>');
fs.writeFileSync('site/robots.txt','User-agent: *\nAllow: /\nSitemap: '+baseUrl+'/sitemap.xml\n');
fs.writeFileSync('site/404.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>File missing — Field Notes</title><h1>File missing.</h1><p><a href="/">Return to the portfolio</a></p></html>');
