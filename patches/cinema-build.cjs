const fs=require('node:fs');
const file='site/index.html';
let h=fs.readFileSync(file,'utf8');
if(!h.includes('id="project-index"')||!h.includes('class="thread-grid"')&&!h.includes('edition-grid thread-grid'))throw Error('Project thread missing');
h=h.replace(/<link rel="stylesheet" href="\/film\.css\?v=4"><script type="module" src="\/film\.js\?v=4"><\/script>/,'');
h=h.replace('</head>','<link rel="stylesheet" href="/cinema.css?v=8"><script type="module" src="/cinema.js?v=8"></script></head>');
if(h.includes('src="/film.js'))throw Error('Previous animation engine still present');
fs.writeFileSync(file,h);
console.log('Cinema stage enabled; original static projects and case studies preserved.');
