(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const steel=['#42474b','#dce2e5','#656b70','#15191c','#858e94','#24282a','#bac2c8','#40474c'];
 const lime=['#688d10','#efffb2','#bdff25','#53700a','#d2ff43','#769809','#e5ff86','#88b212'];
 function render(c,i,t){
  const g=c.getContext('2d'),tau=2*Math.PI;
  g.setTransform(c.width/360,0,0,c.height/210,0,0);
  g.clearRect(0,0,360,210);g.translate(180,105);
  const wave=Math.sin(t),open=.5-.5*Math.cos(t);
  function gradient(x,y,u,v,colors){
   const f=g.createLinearGradient(x,y,u,v);
   colors.forEach((s,j)=>f.addColorStop(j/(colors.length-1),s));return f
  }
  function finish(fill,rim,w=.6){
   g.fillStyle=fill;g.fill();
   if(rim){g.strokeStyle=rim;g.lineWidth=w;g.stroke()}
  }
  const face=gradient(-70,-68,55,72,['#929ba0','#42494e','#1b2024','#0e1012','#363d41']);
  const edge=gradient(-88,0,90,8,steel);
  if(i===0){
   g.rotate(-.43+.06*wave);
   const k=.58+.055*wave;
   function circle(x,r){
    g.beginPath();g.ellipse(x,0,k*r,r,0,0,tau)
   }
   for(let j=0;j<35;j++){
    const x=(j-17)*(2.35+open*.55)+(j<13?-8:j>19?8:0);
    const r=j<13?64+j*.8:j>19?73-(j-20)*.4:61;
    const accent=j>=13&&j<=19;
    const shine=gradient(0,-r,8*wave,r,accent?lime:steel);
    circle(x-2,r);finish(shine);
    circle(x,r);finish(accent?'#415809':'#171b1e',shine,.85);
   }
   const x=17*(2.35+open*.55)+8;
   circle(x,66);finish(face,edge);
   for(let j=0;j<9;j++){
    circle(x,63-j*1.6);finish('#111417',j===7?'#caff38':'#4c5256',.55)
   }
   g.save();g.translate(x,0);g.scale(k,1);
   const lens=g.createRadialGradient(-13+wave*8,-23,0,0,0,49);
   ['#cee6cb','#557469','#1d332c','#0a1112','#152218','#83ae21'].forEach((a,b)=>lens.addColorStop(b/5,a));
   g.beginPath();g.arc(0,0,48,0,tau);finish(lens);
   g.beginPath();g.arc(0,0,20,0,tau);finish('#050a0ac9','#baff4466');
   g.beginPath();g.arc(-6,-8,4,0,tau);finish('#ddff96');
   g.restore();
  }else{
   // Project rounded slabs along two horizontal axes, then extrude vertically.
   function plate(x,y,w,d,h,lit){
    const a=.72+.085*wave,b=Math.cos(a),s=Math.sin(a),z=.46;
    function contour(offset){
     g.save();g.transform(b,s*z,-s,b*z,x,y+offset);
     g.beginPath();g.roundRect(-w/2,-d/2,w,d,Math.min(w,d)*.085);g.restore()
    }
    const l=(w*b+d*s)/2;
    const side=gradient(x-l,y,x+l,y,lit?lime:steel);
    for(let n=h;n>0;n-=.65){contour(n);finish(side)}
    contour(0);
    finish(lit?gradient(x-l,y-23,x+l,y+23,['#739b13','#d2ff51','#a5d81f','#ecff9d']):face,lit?'#efffac':side,.95);
    if(w>60){
     g.save();g.clip();g.globalAlpha=.22;
     g.fillStyle=gradient(x-l+wave*30,y,x+l+wave*30,y+50,['#fff0','#fff0','#fff','#fff0','#fff0']);
     g.fillRect(x-l,y-60,l*2,120);g.restore()
    }
   }
   if(i===1){
    for(let j=-3;j<=3;j++)plate(0,-j*(13+open*4)-4,149,149,8,j===0);
   }else{
    for(let j=0;j<5;j++){
     const n=3+j*3, gap=7.6+Math.sin(t-j*.45)*.55;
     for(let q=0;q<n;q++)plate((j-2)*42,61-(j-2)*8-q*gap,27,54,6,j===4||q===n-1);
    }
   }
  }
 }
 document.querySelectorAll('.phase').forEach((el,i)=>{
  const canvas=document.createElement('canvas');
  canvas.className='etch volume';canvas.setAttribute('aria-hidden','true');
  canvas.width=1080;canvas.height=630;
  if(!canvas.getContext('2d'))return;
  el.querySelector('svg.etch').replaceWith(canvas);
  let frame=0,last=0,time=0,visible=false;
  function tick(now){
   if(now-last>=32){
    if(last)time+=Math.min(70,now-last);
    last=now;render(canvas,i,time*.00088)
   }
   frame=requestAnimationFrame(tick)
  }
  function sync(){
   cancelAnimationFrame(frame);last=0;
   if(visible&&!reduce.matches&&!document.hidden&&el.classList.contains('current'))frame=requestAnimationFrame(tick)
  }
  render(canvas,i,0);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(el);
  new MutationObserver(sync).observe(el,{attributes:true,attributeFilter:['class']});
  reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 })
})();
