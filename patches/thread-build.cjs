const fs=require('node:fs');
const path='site/index.html';
let html=fs.readFileSync(path,'utf8');
const designs=[
 ['01','INTELLIGENCE','A workspace for many minds','M15 46h22m30 0h22M52 17v16m0 26v16M37 33h30v26H37zM10 38h15v16H10zM79 38h15v16H79zM44 8h16v16H44zM44 68h16v16H44zM43 43l9-5 9 5v10l-9 5-9-5z'],
 ['02','LEARNING','Make learning feel connected','M12 26q20-12 39 0 19-12 40 0v46q-22-10-40 0-19-10-39 0zM51 26v46M23 37q12-4 21 1m-21 9q12-4 21 1m15-10q12-5 22-1m-22 11q12-5 22-1M51 16v-9m18 13 7-7m-43 7-7-7'],
 ['03','STUDIO','Design that gets to work','M14 19h76v55H14zM14 32h76M22 25h1m6 0h1m6 0h1M25 42h25v22H25zM59 42h19m-19 8h19m-19 8h13M43 81h18M52 74v7'],
 ['04','HARDWARE','From a thought to a circuit','M32 27h40v40H32zM43 38h18v18H43zM41 27V14H17v13m36 0V9m10 18V14h24v13M32 39H12m20 15H12m60-15h20M72 54h20M41 67v14h-24V70m36-3v18m10-18v14h24V70'],
 ['05','COMMUNITY','The everyday campus, connected','M52 9 12 29h80zM18 35h68M23 35v30m19-30v30m20-30v30m19-30v30M14 65h76v8H14zM8 81h88M52 13v9'],
 ['06','COMMERCE','A tactile product story','M25 31h54l7 47H18zM38 31V22a14 14 0 0 1 28 0v9M31 58c14-18 30-18 42 0-12 18-28 18-42 0zM39 58c8-9 18-9 26 0-8 9-18 9-26 0z'],
 ['07','EXPERIMENT','Practice, feedback, repeat','M20 14h64v66H20zM31 28l5 5 9-12m7 7h20M31 47l5 5 9-12m7 7h20M31 66l5 5 9-12m7 7h20']
];
function art(d){return '<svg class="thread-art" viewBox="0 0 104 94" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round"><path d="M4 47h96M52 3v88" stroke-dasharray="2 5" opacity=".28"/><circle cx="52" cy="47" r="43" opacity=".25"/><path class="thread-drawing" pathLength="1" d="'+d+'" /></svg>'}
function rail(n,reverse=false){const d='M32 0 C32 72 '+(reverse?'11':'53')+' 85 '+(reverse?'11':'53')+' 138 S32 215 32 280 V400';return '<div class="thread-rail" aria-hidden="true"><svg viewBox="0 0 64 400" preserveAspectRatio="none"><path class="thread-track" d="'+d+'" vector-effect="non-scaling-stroke"/><path class="thread-trace" pathLength="1" d="'+d+'" vector-effect="non-scaling-stroke"/></svg><span class="thread-node">'+n+'</span></div>'}
const start=html.indexOf('<section class="edition-work" id="project-index"');
const stop=html.indexOf('<footer class="contact-frame"',start);
if(start<0||stop<0)throw Error('Original project sections not found');
let section=html.slice(start,stop),i=0;
section=section.replace(/<article class="edition-card(?: edition-card--lead)?">([\s\S]*?)<\/article>/g,(_,body)=>{
 const [num,category,caption,drawing]=designs[i]; const index=i++;
 body=body.replace('<div class="edition-card-copy">','<div class="edition-card-copy"><div class="thread-sketch">'+art(drawing)+'<span class="thread-annotation">'+category+'<br><span>'+caption+'</span></span></div>');
 return '<article class="edition-card thread-chapter'+(index%2?' thread-reverse':'')+'" id="chapter-'+num+'" data-thread-chapter>'+rail(num,index%2===1)+'<div class="thread-content">'+body+'</div></article>';
});
if(i!==7)throw Error('Expected seven projects; got '+i);
section=section.replace('<div class="edition-grid">','<div class="thread-intro"><span>FOLLOW THE THREAD</span><span>07 chapters / 12 projects</span><svg viewBox="0 0 120 24" aria-hidden="true"><path d="M1 12h115m-10-8 10 8-10 8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></div><div class="edition-grid thread-grid">');
section=section.replace(/(<a class="edition-button" href="\/projects\/#archive">[\s\S]*?<\/a>)/,'<div class="thread-archive" data-thread-chapter>'+rail('↗')+'<div><p class="thread-annotation">THE REST OF THE STORY</p>$1</div></div>');
let expertise=0;
section=section.replace(/(<div class="edition-expertise-grid">)([\s\S]*?<\/article>)(<\/div>)/,(_,a,b,c)=>'<div class="thread-process" data-thread-chapter>'+rail('08')+'<div class="thread-process-body"><p class="thread-annotation">THE METHOD / THREE DISCIPLINES</p>'+a+b.replace(/<article>/g,()=>'<article>'+art([designs[2][3],designs[0][3],designs[3][3]][expertise++]))+c+'</div></div>');
if(expertise!==3)throw Error('Expected three disciplines');
html=html.slice(0,start)+section+html.slice(stop);
html=html.replace('<div class="contact-frame__inner">','<div class="contact-frame__inner"><div class="thread-finale" data-thread-chapter>'+rail('09')+'<p class="thread-annotation">END OF THE THREAD / START OF A CONVERSATION</p></div>');
html=html.replace('</head>','<link rel="stylesheet" href="/thread.css"><script type="module" src="/thread.js"></script></head>');
fs.writeFileSync(path,html);
const hero='site/assets/index-BekN8nMw.js';
let h=fs.readFileSync(hero,'utf8');
if(!h.includes('e.scroll=w(e.scroll,f,M)'))throw Error('Hero scroll interpolation changed');
h=h.replace('e.scroll=w(e.scroll,f,M)','e.scroll=Math.abs(e.scroll-f)<.0005?f:w(e.scroll,f,1-Math.exp(-Math.min(S,50)/165))');
if(!h.includes('o<m?d=requestAnimationFrame(V):s=a=c=0'))throw Error('Hero scheduler changed');
h=h.replace('o<m?d=requestAnimationFrame(V):s=a=c=0','(o<m||Math.abs(e.scroll-f)>.0005)?d=requestAnimationFrame(V):s=a=c=0');
// Lower the maximum shader resolution and avoid expensive contour work at full refresh on older GPUs.
h=h.replace('const T=[1,.75,.57],X=[15,30,30]','const T=[.82,.65,.50],X=[17,25,33]');
fs.writeFileSync(hero,h);
const ed='site/assets/editorial-BU3ZZ0iK.js';
let e=fs.readFileSync(ed,'utf8');
const old='.hero, [role=status], .works-opening h1';
if(!e.includes(old))throw Error('Editorial selector changed');
e=e.replace(old,old+', .edition-work:has(.thread-grid), .edition-expertise:has(.thread-process), .thread-finale');
fs.writeFileSync(ed,e);
console.log('Seven illustrated chapters, process and contact thread generated. Original content and links retained.');
