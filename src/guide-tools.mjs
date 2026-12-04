import {compareRecords,file,fact,recommend,reason,https} from './guide-engine.mjs';

import {el,comparisonTable} from './guide-card.mjs';

function button(text,action) {
  const b=el('button',text);
  b.type='button';b.addEventListener('click',action);
  return b;
}
function copyButton(read) {
  return button('Copy as text', async e=>{
    try{await navigator.clipboard.writeText(read());e.target.textContent='Copied'}
    catch{e.target.textContent='Select the text to copy'}
  });
}
export function showBench(container,catalog,slugs,close) {
  const heading=el('h3','Compare project records');
  heading.tabIndex=-1;
  const controls=el('div',null,{className:'fn-tool-controls'});
  const sources=el('div');
  const picks=['First project','Second project'].map((label,index)=>{
    const wrapper=el('label',label), select=el('select');
    for(const p of catalog){
      const option=el('option',p.name);option.value=p.slug;select.append(option);
    }
    select.value=slugs[index]||catalog[index].slug;
    wrapper.append(select);controls.append(wrapper);
    return select;
  });
  let text='';
  const update=()=>{
    const [left,right]=picks.map(s=>catalog.find(p=>p.slug===s.value));
    const comparison=compareRecords(left,right);
    text=[comparison.columns.join(' / '),...comparison.rows.map(row=>row.label+' · '+row.values.join(' / '))].join('\n');
    if(left===right)sources.replaceChildren(el('p','Choose two different projects.'));
    else sources.replaceChildren(comparisonTable(comparison));
  };
  picks.forEach(select=>select.addEventListener('change',update));
  controls.append(copyButton(()=>text),button('Close comparison',close));
  container.replaceChildren(heading,controls,sources);update();heading.focus();
}

const audiences={hiring:'Hiring',client:'Project',founder:'Founder',engineer:'Engineer',curious:'Curious',student:'Student'};
export function showDossier(container,catalog,profile,seen,contact,close) {
  const h=el('h3','A case file for your visit');h.tabIndex=-1;
  const content=el('article',null,{className:'fn-dossier-page'});
  const chooser=el('div',null,{className:'fn-tool-controls'});
  const label=el('p','What brings you here?');
  const controls=el('div',null,{className:'fn-tool-controls'});
  let text='';
  const printButton=button('Print / Save as PDF',()=>{
    const paper=content.cloneNode(true);
    paper.id='fn-print-copy';document.body.append(paper);
    window.addEventListener('afterprint',()=>{paper.remove();printButton.focus({preventScroll:true})},{once:true});
    window.print();
  });
  const copy=copyButton(()=>text);
  controls.append(printButton,copy,button('Close case file',close));
  printButton.hidden=copy.hidden=true;
  const fill=audience=>{
    const selection=recommend(catalog,{audience,seen}).slice(0,3);
    const title='Field Notes / '+audiences[audience];
    const list=el('ol');
    for(const p of selection){
      const line=el('li');
      line.append(el('h4',p.name),el('p',p.tagline||p.desc),el('small',p.evidence||p.archive?.meta));
      const stack=fact(p,/stack|technology/i);
      if(stack)line.append(el('p',stack));
      const links=el('p');
      links.append(el('a','Case study',{href:file(p).href}));
      if(https(p.url)){
        const live=el('a','Live site ↗',{href:p.url});
        live.target='_blank';live.rel='noopener noreferrer';links.append(' · ',live);
      }
      line.append(links);list.append(line);
    }
    content.replaceChildren(el('h4',title),list,el('a','Contact Yash',{href:'mailto:'+contact}));
    text=[title,...selection.map(p=>[p.name,p.tagline||p.desc,reason(p),fact(p,/stack|technology/i),location.origin+file(p).href,p.url].filter(Boolean).join('\n')),contact].join('\n\n');
    printButton.hidden=copy.hidden=false;
    for(const chip of chooser.querySelectorAll('button'))chip.setAttribute('aria-pressed',String(chip.dataset.audience===audience));
  };
  for(const key of ['hiring','client','curious','student']){
    const chip=button(audiences[key],()=>fill(key));
    chip.dataset.audience=key;
    chip.setAttribute('aria-pressed','false');chooser.append(chip);
  }
  container.replaceChildren(h,label,chooser,content,controls);
  if(audiences[profile])fill(profile);
  h.focus();
}
