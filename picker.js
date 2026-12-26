'use strict';
// Keep the select as the source of truth for the demo and its saved drafts.
for(const field of document.querySelectorAll('select')){
 const button=document.createElement('button'),list=document.createElement('div');
 const label=field.labels[0],name=label?.textContent||field.getAttribute('aria-label');
 const theme=field.classList.contains('kp-nds')?' compact':'';
 button.id=(field.id||'vat')+'-trigger';
 button.type='button';button.className='picker'+theme;
 button.setAttribute('role','combobox');
 button.setAttribute('aria-label',name);
 button.setAttribute('aria-expanded','false');
 list.id=button.id+'-list';list.className='choices'+theme;list.hidden=true;
 list.setAttribute('role','listbox');list.setAttribute('aria-label',name);
 button.setAttribute('aria-controls',list.id);
 const options=Array.from(field.options,(o,i)=>{
  const row=document.createElement('div');row.id=list.id+'-'+i;
  row.setAttribute('role','option');row.textContent=o.text;
  row.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault()};
  row.onclick=()=>choose(i);
  list.append(row);return row;
 });
 let cursor=0;
 function sync(){
  button.textContent=field.selectedOptions[0].text;
  button.disabled=field.disabled;
  options.forEach((row,i)=>row.setAttribute('aria-selected',i===field.selectedIndex));
  if(button.disabled)close();
 }
 function place(){
  if(list.hidden)return;
  const r=button.getBoundingClientRect();
  if(r.top>=innerHeight||r.bottom<=0||!r.width)return close();
  const floor=document.querySelector('[data-dc-tpl="490"]')?.getBoundingClientRect().top??innerHeight;
  const top=document.querySelector('header[data-dc-tpl]')?.getBoundingClientRect().bottom??0;
  list.style.minWidth=Math.min(innerWidth-16,Math.max(166,r.width))+'px';
  const below=floor-r.bottom-14,above=r.top-top-14;
  const up=below<list.scrollHeight+2&&above>below;
  list.style.maxHeight=Math.max(40,up?above:below)+'px';
  list.style.top=(up?r.top-6-list.offsetHeight:r.bottom+6)+'px';
  list.style.left=Math.max(8,Math.min(r.left,innerWidth-list.offsetWidth-8))+'px';
 }
 function highlight(i,keyboard){
  cursor=i;options.forEach((o,j)=>o.classList.toggle('cursor',keyboard&&j===i));
  button.setAttribute('aria-activedescendant',options[i].id);
  if(keyboard)options[i].scrollIntoView({block:'nearest'});
 }
 function open(){
  list.hidden=false;button.setAttribute('aria-expanded','true');place();highlight(field.selectedIndex,false);
 }
 function close(){
  list.hidden=true;button.setAttribute('aria-expanded','false');button.removeAttribute('aria-activedescendant');
 }
 function choose(i){
  close();field.selectedIndex=i;button.focus({preventScroll:true});
  field.dispatchEvent(new Event('input',{bubbles:true}));
  field.dispatchEvent(new Event('change',{bubbles:true}));
 }
 button.onclick=()=>list.hidden?open():close();
 button.onkeydown=e=>{
  if(e.key==='Tab'){close();return}
  if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();close();return}
  if(['Enter',' '].includes(e.key)){e.preventDefault();list.hidden?open():choose(cursor);return}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();if(list.hidden)open();
  const last=options.length-1;
  highlight(({Home:0,End:last,ArrowDown:Math.min(last,cursor+1),ArrowUp:Math.max(0,cursor-1)})[e.key],true);
 };
 document.addEventListener('pointerdown',e=>{if(!list.hidden&&!list.contains(e.target)&&!button.contains(e.target))close()},true);
 document.addEventListener('focusin',e=>{if(e.target!==button&&!list.contains(e.target))close()});
 addEventListener('blur',close);addEventListener('resize',place);addEventListener('scroll',place,true);
 field.addEventListener('change',sync);field.addEventListener('picker-sync',sync);
 field.after(button);document.body.append(list);field.hidden=true;
 if(label)label.htmlFor=button.id;
 sync();
}
