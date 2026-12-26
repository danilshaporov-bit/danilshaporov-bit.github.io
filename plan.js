(()=>{
 const rail=document.querySelector('.rail'),links=[...rail.querySelectorAll('a')],phases=[...document.querySelectorAll('.phase')];
 let active=-1,waiting=false;
 function paint(){
  waiting=false;
  const centers=phases.map(el=>{const box=el.getBoundingClientRect();return box.top+box.height/2});
  const mid=(innerHeight+rail.offsetHeight)/2;
  const progress=Math.min(1,Math.max(0,(mid-centers[0])/(centers[2]-centers[0])));
  rail.style.setProperty('--progress',progress);
  const next=centers.reduce((best,c,i)=>Math.abs(mid-c)<Math.abs(mid-centers[best])?i:best,0);
  if(next===active)return;
  active=next;
  phases.forEach((phase,i)=>{
   phase.classList.toggle('current',i===active);
   if(i===active)links[i].setAttribute('aria-current','step');else links[i].removeAttribute('aria-current')
  });
 }
 function queue(){if(!waiting){waiting=true;requestAnimationFrame(paint)}}
 links.forEach((a,i)=>a.addEventListener('click',e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey)return;
   e.preventDefault();
   phases[i].scrollIntoView({block:'center'});
 }));
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
 new ResizeObserver(queue).observe(document.body);paint()
})();
