import {https} from './guide-engine.mjs';

export function el(tag,text,params={}) {
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(params.className)node.className=params.className;
  if(params.href)node.href=params.href;
  return node;
}
export function comparisonTable({columns,rows}) {
  const table=el('table',null,{className:'fn-compare'});
  const head=table.createTHead().insertRow();
  const heading=el('th','Record');heading.scope='col';head.append(heading);
  for(const column of columns){const th=el('th',column);th.scope='col';head.append(th)}
  const body=table.createTBody();
  for(const {label,values} of rows) {
    const line=body.insertRow(),th=el('th',label);th.scope='row';line.append(th);
    for(const value of values){
      const cell=line.insertCell();
      if(https(value)){
        const link=el('a','Visit site ↗',{href:value});
        link.target='_blank';link.rel='noopener noreferrer';cell.append(link);
      } else cell.textContent=value;
    }
  }
  return table;
}

export function makeCard(item,{email,run,gesture}){
  const row=el('article',null,{className:'fn-message '+(item.user?'fn-user':'fn-guide')});
  if(item.user){
    row.append(el('span','You',{className:'fn-message-label'}),el('p',item.text));
    return row;
  }
  const badge={high:'On file',medium:'Partial',low:'Not on file'}[item.confidence];
  if(badge&&!item.greeting)row.append(el('span',badge,{className:'fn-message-label fn-confidence'}));
  row.append(el('h3',item.headline||item.text,{className:'fn-card-headline'}));
  if(item.rows?.length){
    const facts=el('dl',null,{className:'fn-answer-facts'});
    for(const {label,value} of item.rows)facts.append(el('dt',label),el('dd',value));
    row.append(facts);
  }
  if(item.table)row.append(comparisonTable(item.table));
  if(item.more){
    const detail=el('details',null,{className:'fn-more'});
    detail.append(el('summary','More detail'),el('p',item.more));row.append(detail);
  }
  const results=el('div',null,{className:'fn-links'});
  if(item.links?.length){
    for(const link of item.links){
      let u;
      try{u=new URL(link.href,location.origin)}catch{continue}
      if(u.origin!==location.origin&&u.protocol!=='https:')continue;
      const a=el('a',link.label+' ↗',{href:u.href,className:'fn-result'});
      if(u.origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer'}
      results.append(a);
    }
  }
  for(const action of item.actions||[]){
    const b=el('button',action.label,{className:'fn-result'});
    b.type='button';b.addEventListener('click',()=>run(action));results.append(b);
  }
  if(item.ask&&email){
    const subject='A question about your portfolio';
    const body='Hi Yash,\n\n'+item.ask+'\n';
    results.append(el('a','Ask Yash this ↗',{href:'mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body),className:'fn-result'}));
  }
  if(results.childElementCount)row.append(results);
  if(item.sources?.length){
    const refs=el('div',null,{className:'fn-sources'});
    for(const ref of item.sources){
      if(!/^\/(?!\/)/.test(ref.href))continue;
      refs.append(el('a','Source / '+ref.label,{href:ref.href}));
    }
    row.append(refs);
  }
  if(!item.greeting){
    const copy=el('button','Copy',{className:'fn-copy'});
    copy.type='button';
    copy.addEventListener('click',async()=>{
      try{
        const table=item.table?.rows.map(line=>line.label+' · '+line.values.join(' / ')).join('\n');
        await navigator.clipboard.writeText([item.text,table].filter(Boolean).join('\n'));
        copy.textContent='Copied';gesture('proud');
      }catch{copy.textContent='Select the text to copy'}
    });
    row.append(copy);
  }
  return row;
}
