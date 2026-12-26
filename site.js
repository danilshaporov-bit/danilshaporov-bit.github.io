'use strict';
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const fmt = (n, digits=0) => n.toLocaleString('ru-RU', {maximumFractionDigits:digits});
const money = n => fmt(n, 2) + ' ₽';
const menu = one('#menu');
const burger = one('.burger');

const phoneMenu = matchMedia('(max-width:640px)');
const telegramLink = document.createElement('a');
telegramLink.className = 'btn primary menu-telegram';
telegramLink.href = 'https://t.me/becknam07';
telegramLink.target = '_blank';
telegramLink.rel = 'noopener noreferrer';
telegramLink.textContent = 'Написать в Telegram';
telegramLink.append(one('header .outline svg').cloneNode(true));
menu.append(telegramLink);

function setMenu(open) {
  if (open === menu.classList.contains('open')) return;
  document.documentElement.classList.toggle('phone-menu-open', open && phoneMenu.matches);
  burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.querySelector('use').setAttribute('href', open ? '#close' : '#bars');
  if (open) menu.querySelector('a').focus({preventScroll:true});
}
burger.onclick = () => setMenu(!menu.classList.contains('open'));
document.addEventListener('click', event => {
  if (!burger.contains(event.target) && (!menu.contains(event.target) || event.target.closest('a'))) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !burger.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key==='Escape' && menu.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});
phoneMenu.addEventListener('change',()=>setMenu(false));
window.addEventListener('pageshow',()=>setMenu(false));
matchMedia('(max-width:920px)').addEventListener('change',()=>setMenu(false));
const chooser=one('.choose');
function toggleTools(open){
  if(!chooser)return;
  chooser.setAttribute('aria-expanded',open);
  if(open)one('#tool-list [aria-selected=true]').focus({preventScroll:true});
}
if(chooser){
  chooser.onclick=()=>toggleTools(chooser.getAttribute('aria-expanded')!=='true');
  document.addEventListener('click',e=>{if(!e.target.closest('.chooser'))toggleTools(false)});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.chooser'))toggleTools(false)});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&chooser.getAttribute('aria-expanded')==='true'){
      toggleTools(false);chooser.focus({preventScroll:true})
    }
  });
  one('#tool-list').addEventListener('click',e=>{
    if(!e.target.closest('button'))return;
    if(chooser.offsetWidth)chooser.focus({preventScroll:true});
    toggleTools(false);
  });
}
function activate(tab){
  for(const btn of tab.parentElement.children){
    const show=btn===tab;
    btn.setAttribute('aria-selected',show);
    btn.tabIndex=show?0:-1;
    document.getElementById(btn.getAttribute('aria-controls')).hidden=!show;
  }
  if(tab.closest('#crm')){
    if(chooser)chooser.firstElementChild.textContent=tab.textContent;
    const panel=document.getElementById(tab.getAttribute('aria-controls'));
    one('.demo-info').textContent=panel.dataset.caption;
    one('.question').textContent=panel.dataset.question;
    const frame=panel.querySelector('iframe');
    if(!frame.hasAttribute('src')) frame.src=''+frame.dataset.page;
  }
}
all('[role=tablist]').forEach(list=>{
  const tabs=[...list.children];
  tabs.forEach((tab,i)=>{
    tab.onclick=()=>activate(tab);
    tab.onkeydown=e=>{
      const n=({Home:0,End:tabs.length-1,ArrowLeft:i-1,ArrowRight:i+1})[e.key];
      if(n===undefined)return;
      e.preventDefault();
      const next=tabs[(n+tabs.length)%tabs.length];
      activate(next); next.focus();
    };
  });
  activate(tabs[0]);
});
all('.graph .switch').forEach(group=>{
  const slides=group.nextElementSibling.children;
  const buttons=[...group.children];
  buttons.forEach((btn,i)=>btn.onclick=()=>buttons.forEach((b,j)=>{
    b.setAttribute('aria-pressed',j===i);slides[j].hidden=j!==i;
  }));
});
if(one('#crm')){
function followHash(){
 const target=document.getElementById(location.hash.slice(1));
 if(!target)return;
 if(target.id==='crm')activate(one('#tab-pipeline'));
 if(target.matches('[role=tabpanel]')){
   activate(document.getElementById(target.getAttribute('aria-labelledby')));
   const point=target.matches('.viewer')&&chooser ? chooser.parentElement : target.closest('.block');
   point.scrollIntoView({behavior:'instant',block:'start'});
 }
 if(target.matches('.phase'))target.scrollIntoView({behavior:'instant',block:'center'});
 if(target.matches('details')){target.open=true;target.scrollIntoView({behavior:'instant'})}
}
one('a[href="#crm"]').addEventListener('click',()=>activate(one('#tab-pipeline')));
all('a[href^="#"]').forEach(a=>a.addEventListener('click',event=>{
  if(a.hash===location.hash && document.getElementById(a.hash.slice(1))?.matches('[role=tabpanel]')){
    event.preventDefault();followHash();
  }
}));
addEventListener('hashchange',followHash);
followHash();
const desk=one('.desk'), frames=all('.viewer iframe'), crmFrame=one('#pipeline iframe');
const sample=271903;
const assignments={};
function enlarge(expand){
  desk.classList.toggle('maximized',expand);
  for(const button of all('.expand')){
    button.textContent=expand?'Свернуть ⤡':'Развернуть ⤢';
    button.setAttribute('aria-expanded',expand);
  }
  if('inert' in desk){
    all('body>header,body>footer,main>section:not(#crm),#crm>.heading,#crm>.demo-info').forEach(el=>el.inert=expand);
  }
}
all('.expand').forEach(button=>button.onclick=()=>enlarge(!desk.classList.contains('maximized')));
addEventListener('keydown',event=>{if(event.key==='Escape')enlarge(false)});
function sendTasks(){
 frames.filter(f=>f.closest('#sales,#agent,#pipeline')).forEach(f=>f.contentWindow?.postMessage({type:'tasks',assignments,sample},'*'));
}
frames.forEach(f=>f.addEventListener('load',sendTasks));
addEventListener('message',event=>{
  const frame=frames.find(f=>f.contentWindow===event.source);
  if(!frame)return;
  const {type,hash,id,task}=event.data||{};
  if(type==='minimize')enlarge(false);
  if(type==='assign'&&frame.closest('#agent')&&/^81\d{4}$/.test(id)){
    if(task)assignments[id]=task;else delete assignments[id];
    sendTasks();
  }
  if(type==='open-crm'&&/^#(lead-\d{6}|crm)$/.test(hash)){
    activate(one('#tab-pipeline'));
    crmFrame.src='period.html?sample='+sample+hash;
    if(!desk.classList.contains('maximized'))one('#crm .heading').scrollIntoView({block:'start'});
    crmFrame.focus({preventScroll:true});
  }
});
}
