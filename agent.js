'use strict';
const $=s=>document.querySelector(s);
const queue=Demo.leads.filter(x=>x.stage==='В работе'&&x.next!=='Запланировано').sort((a,b)=>a.level-b.level||b.d.localeCompare(a.d));
let tasks={},selected,mode=0;
const groups=[
 ['Все',()=>true],
 ['Высокий потенциал',x=>x.level===0],
 ['Просрочено',x=>x.next==='Просрочено'&&!tasks[x.id]],
 ['Задачи поставлены',x=>tasks[x.id]]
];
function render(){
 const list=queue.filter(groups[mode][1]);
 if(!list.includes(selected))selected=list[0];
 $('#filter').replaceChildren(...groups.map(([label,fn],i)=>{
  const b=document.createElement('button');b.textContent=label+' · '+queue.filter(fn).length;
  b.setAttribute('aria-pressed',mode===i);b.onclick=()=>{mode=i;render();$('#filter').children[i].focus({preventScroll:true})};return b;
 }));
 const leads=$('#leads');
 leads.replaceChildren(...list.map(x=>{
  const b=document.createElement('button');
  b.innerHTML='<strong>'+x.n+'<small>'+x.d.slice(5).split('-').reverse().join('.')+'</small></strong><small>'+x.ch+' · №'+x.id+'</small><span>' + x.next+'</span>';
  if(tasks[x.id]){b.lastChild.className='ready';b.lastChild.textContent='Запланировано'}
  b.setAttribute('aria-current',x===selected);
  b.onclick=()=>{selected=x;render();leads.querySelector('[aria-current=true]').focus({preventScroll:true})};return b;
 }));
 $('article').hidden=!selected;
 if(!selected){leads.textContent=mode===3?'Выберите сделку и поставьте задачу менеджеру.':'Нет сделок в этой группе.';return}
 const x=selected,task=tasks[x.id];
 $('h2').textContent=x.n+' · №'+x.id;
 $('#source').textContent=x.ch+' · '+x.d.split('-').reverse().join('.')+' в '+x.t;
 $('#history').textContent=x.comm.text;
 $('#action').textContent=x.action;
 $('#open').href=Demo.link(x);
 $('#deadline').disabled=!!task;
 $('#deadline').value=task?.split(' — ')[0]||'Сегодня';
 $('#deadline').dispatchEvent(new Event('picker-sync'));
 $('#task').textContent=task?'Отменить задачу':'Поставить задачу';
 $('#task').classList.toggle('remove',!!task);
 $('#status').textContent=task?'В плане менеджера. '+task:'';
}
$('#task').onclick=()=>{
 const id=selected.id,task=tasks[id]?'':$('#deadline').value+' — '+selected.action;
 if(task)tasks[id]=task;else delete tasks[id];
 if((mode===2&&task)||(mode===3&&!task))mode=0;
 if(parent!==window)parent.postMessage({type:'assign',id,task},'*');
 render();
};
$('#open').onclick=e=>{
 if(parent!==window){e.preventDefault();parent.postMessage({type:'open-crm',hash:e.currentTarget.hash},'*')}
};
addEventListener('message',e=>{
 if(e.source!==parent||e.data?.type!=='tasks'||e.data.sample!==Demo.seed)return;
 if(JSON.stringify(tasks)!==JSON.stringify(e.data.assignments)){tasks=e.data.assignments;render()}
});
render();
