const fs=require('node:fs');
const file='site/index.html';
let html=fs.readFileSync(file,'utf8');
let count=0;
html=html.replace(/(<article class="edition-card thread-chapter[^"]*"[^>]*>)([\s\S]*?)(<\/article>)/g,(all,open,inner,close)=>{
 const i=count++;
 const names=['B.R.A.C.E.','LERNIO','BRAYRO','CIRCUIT','CAMPUS','FAKHRI','QUIZ'];
 const labels=['INTELLIGENCE','LEARNING','STUDIO','ENGINEERING','COMMUNITY','COMMERCE','EXPERIMENT'];
 const drawing=inner.match(/<svg class="thread-art"[\s\S]*?<\/svg>/)?.[0];
 if(!drawing)throw Error('Missing chapter art '+i);
 const art=drawing.replace('class="thread-art"','class="film-diagram"');
 const overlay='<div class="film-background" aria-hidden="true"><div class="film-outline">'+names[i]+'</div><span class="film-orbit film-orbit-a"></span><span class="film-orbit film-orbit-b"></span>'+art+'<span class="film-cross film-cross-a">+</span><span class="film-cross film-cross-b">+</span></div>';
 const caption='<div class="film-slate" aria-hidden="true"><span>CHAPTER '+String(i+1).padStart(2,'0')+' / 07</span><span>'+labels[i]+'</span><span class="film-meter"><i></i></span></div>';
 inner=inner.replace('<div class="thread-content">','<div class="thread-content film-scene">'+overlay+caption);
 return open.replace('data-thread-chapter','data-thread-chapter data-film-scene="'+i+'"')+inner+close;
});
if(count!==7)throw Error('Expected seven film scenes; got '+count);
html=html.replace('<div class="thread-intro">','<div class="film-toolbar"><span>01 — 07 / SCROLL FILM</span><button class="film-toggle" type="button" hidden aria-pressed="false">Reduce motion</button></div><div class="thread-intro">');
html=html.replace('</head>','<link rel="stylesheet" href="/film.css?v=4"><script type="module" src="/film.js?v=4"></script></head>');
// Supersede the subtle thread animator; one scheduler controls the film.
html=html.replace('<script type="module" src="/thread.js"></script>','');
fs.writeFileSync(file,html);
console.log('Motion graphics: seven scenes with original media, illustrations and native scroll controls.');
