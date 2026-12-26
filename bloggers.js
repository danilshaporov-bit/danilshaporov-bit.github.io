'use strict';
const $=s=>document.querySelector(s),nf=n=>n.toLocaleString('ru-RU'),date=d=>d.split('-').reverse().join('.');
const leads=Demo.leads.filter(x=>x.creator),active=leads.filter(x=>x.stage==='В работе');
const stats=Demo.creators.map(c=>{
 const L=leads.filter(x=>x.creator===c),A=L.filter(x=>active.includes(x));
 return [c.name,c.fee,c.contacts+c.extra,c.contacts,L.length,A.length,...Demo.potential.map((_,i)=>A.filter(x=>x.level===i).length)];
});
const sums=stats[0].map((x,i)=>i?stats.reduce((s,r)=>s+r[i],0):'Итого');
const tile=(l,n)=>'<div class="kpi">'+l+'<strong>'+nf(n)+'</strong></div>';
$('#totals').innerHTML=['Запуски ChatPlace','Контакты ChatPlace','Заявки в Битриксе','В работе по CRM'].map((l,i)=>tile(l,sums[i+2])).join('');
$('#range').textContent='Заявки за 60 дней · '+date(Demo.date(59))+' — '+date(Demo.date(0));
$('#crm-link').href=Demo.base+'#crm';
const td=(a)=>'<tr>'+a.map(x=>'<td>'+x+'</td>').join('')+'</tr>';
let key=4,dir=-1;
function render(){
 $('#bloggers tbody').innerHTML=[...stats].sort((a,b)=>dir*(key===0?a[0].localeCompare(b[0],'ru'):a[key]-b[key])).map(r=>{
  const c=Demo.creators.find(x=>x.name===r[0]);
  return td(['<a href="#'+c.code+'">'+r[0]+'</a><small>'+c.code+'</small>',...r.slice(1).map(nf)]);
 }).join('');
 document.querySelectorAll('#bloggers th').forEach((el,i)=>el.setAttribute('aria-sort',i===key?dir===1?'ascending':'descending':'none'));
}
document.querySelectorAll('#bloggers th').forEach((el,i)=>{
 const b=document.createElement('button');b.innerHTML=el.innerHTML;el.replaceChildren(b);
 b.onclick=()=>{dir=key===i?-dir:-1;key=i;render()};
});
render();
$('#bloggers tfoot').innerHTML=td(sums.map(nf));
$('main>details tbody').innerHTML=Demo.creators.map(c=>td([c.name,nf(c.fee),c.format])).join('');
const person=x=>'<a href="'+Demo.link(x)+'">'+x.n+' ↗</a><small>№'+x.id+' · '+date(x.d)+'</small>';
const table=(heads,rows)=>'<div class="table-wrap"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(td).join('')+'</tbody></table></div>';
const items=Demo.potential.map((label,i)=>active.filter(x=>x.level===i));
$('#potential').innerHTML=items.map((group,i)=>'<a class="kpi" href="#group'+i+'">'+Demo.potential[i]+'<strong>'+group.length+'</strong></a>').join('');
$('#review').innerHTML=items.map((group,i)=>'<h3 id="group'+i+'">'+Demo.potential[i]+' · '+group.length+'</h3>'+table(['Клиент / сделка','Блогер','Последние коммуникации и следующий шаг'],group.map(x=>[person(x),x.creator.name,x.comm.text+'<p class="step">'+x.action+'</p>']))).join('');
$('#follow-up').innerHTML=['Просрочено','Нет задачи','Запланировано'].map(label=>{
 const L=active.filter(x=>x.next===label);
 return '<details><summary>'+label+' · '+L.length+'</summary>'+table(['Клиент','Следующий шаг'],L.map(x=>[person(x),x.action]))+'</details>';
}).join('');
const requests=L=>table(['Клиент / дата','Стадия CRM','Коммуникация'],L.map(x=>[person(x),'<span class="st" data-stage="'+x.stage+'">'+x.stage+'</span>',x.comm.text+'<small>utm_source='+x.mk['UTM Source']+' · utm_campaign='+x.mk['UTM Campaign']+'</small>']));
$('#requests').innerHTML=Demo.creators.map(c=>{
 const L=leads.filter(x=>x.creator===c);
 const stages=[...new Set(L.map(x=>x.stage))].map(s=>s+' · '+L.filter(x=>x.stage===s).length);
 return '<details id="'+c.code+'"><summary>'+c.name+' · '+L.length+'</summary><p class="muted">'+stages.join(' / ')+'</p>'+requests(L)+'</details>';
}).join('');
$('#unknown div').innerHTML=requests(Demo.leads.filter(x=>x.ch==='Telegram'));
function openTarget(){
 const t=document.getElementById(location.hash.slice(1));if(!t)return;
 if(t.tagName==='DETAILS')t.open=true;
 t.scrollIntoView();
}
addEventListener('hashchange',openTarget);
document.addEventListener('click',event=>{
 const a=event.target.closest('a');if(!a)return;
 if(a.getAttribute('href').startsWith('#')&&a.hash===location.hash)openTarget();
 if(a.getAttribute('href').startsWith('period.html')&&parent!==window){
   event.preventDefault();parent.postMessage({type:'open-crm',hash:a.hash},'*');
 }
});
$('#copy').onclick=async()=>{
 const summary=['ЭКОС · Демонстрационные данные', $('#range').textContent,'Блогер / расходы / запуски / контакты / заявки / в работе',...stats.concat([sums]).map(r=>r.slice(0,6).join(' / ')),...active.map(x=>x.n+' · '+x.creator.name+' · '+x.action+' '+new URL(Demo.link(x),location.href).href)].join('\n');
 try{await navigator.clipboard.writeText(summary);$('#copy-status').textContent='Сводка скопирована'}
 catch{const a=$('#copy-text');a.hidden=false;a.value=summary;a.select();const ok=document.execCommand('copy');a.hidden=ok;$('#copy-status').textContent=ok?'Сводка скопирована':'Выделенный текст можно скопировать вручную.'}
};
openTarget();
