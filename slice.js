(() => {
 const box=document.querySelector('.hero .art'),canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const tau=Math.PI*2, duration=8200;
 let seed=217, time=0,visible=true,last=0,frame=0;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const disks=[];
 for(const [a,b,n,side] of [[-.999,-.36,26,-1],[-.206,.206,17,0],[.36,.999,26,1]]){
  for(let i=0;i<n;i++){
   const x=a+(b-a)*i/(n-1);
   disks.push({x,r:Math.sqrt(1-x*x),side,grain:.82+.18*rand(),edge:i===0});
  }
 }
 const smooth=x=>x<=0?0:x>=1?1:x*x*x*(10+x*(6*x-15));
 const ramp=(t,a,b)=>smooth((t-a)/(b-a));
 function draw(){
  const t=time/1000,w=canvas.width,h=canvas.height,R=Math.min(w*.34,h*.365);
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
  ctx.translate(w*.5,h*.494);ctx.scale(R,R);
  // Fine fixed scale around the moving sections.
  ctx.save();
  ctx.rotate(-.92);
  for(let i=0;i<120;i++){
    const major=i%15===0;
    ctx.fillStyle=major?'#c6cfc460':'#d5e0d13d';
    ctx.fillRect(1.265,-.002,major?.044:.013,.004);
    ctx.rotate(tau/120);
  }
  ctx.beginPath();ctx.arc(0,0,1.225,0,tau);
  ctx.strokeStyle='#e2f5df16';ctx.lineWidth=.003;ctx.stroke();
  ctx.rotate(tau*t*1000/duration);
  ctx.beginPath();ctx.arc(1.225,0,.014,0,tau);
  ctx.fillStyle='#caff38';ctx.fill();ctx.restore();
  const spread=ramp(t,.1,2.7)-ramp(t,4.35,7.8);
  const yaw=.37+.53*(ramp(t,.32,3.8)-ramp(t,4,7.75));
  ctx.rotate((38-24*spread)*Math.PI/180);
  const light=Math.sin(t*tau*1000/duration);
  // Orthographic stack of circular sections. Paint the far rim first.
  for(const {x,r,side,grain,edge} of disks){
   const lag=(x+1)*.34;
   const lift=ramp(t,lag,2.45+lag)-ramp(t,4.1+lag,7.25+lag);
   const cx=x*Math.cos(yaw)+side*(.04+lift*.25)+x*.14*lift;
   const k=Math.sin(yaw),rx=r*k;
   const central=side===0;
   const gloss=Math.pow(Math.max(0,1-Math.abs(x+.63-.47*light)),4);
   const tint=Math.exp(-Math.abs(Math.abs(x)-.35)*11);
   ctx.save();ctx.translate(cx,0);
   const ellipse=(offset,rad=1)=>{ctx.beginPath();ctx.ellipse(offset,0,rx*rad,r*rad,0,0,tau)};
   const shade=(colors)=>{
    const g=ctx.createLinearGradient(-rx*.72,-r,rx*.72,r);
    for(const [p,c] of colors)g.addColorStop(p,c);
    return g;
   };
   const metal=v=>{
    const level=v*grain*(.62+gloss*.58);
    return 'rgb('+[level+20*tint,level*1.04+30*tint,level*1.08+1].map(Math.round).join(',')+')';
   };
   const band=.32+.12*light+.16*x;
   const lime=central&&Math.abs(x)<.20;
   ctx.fillStyle=lime?shade([[0,'#eaff91'],[band,'#bdff16'],[.56,'#44680b'],[.82,'#a8ee0c'],[1,'#365306']]):shade([[0,metal(240)],[band,metal(75)],[.51,metal(18)],[.78,metal(215)],[1,metal(39)]]);
   ellipse(.016);ctx.fill();
   ctx.fillStyle=lime?shade([[0,'#a4de14'],[.18,'#578307'],[.43,'#192604'],[.81,'#567604'],[1,'#caff38']]):shade([[0,metal(70)],[.12,metal(31)],[.41,'#0d1012'],[.6,metal(19)],[.88,metal(41)],[1,'#101415']]);
   ellipse(0);ctx.fill();
   ctx.strokeStyle=central?shade([[0,'#edffad'],[.35,'#caff38'],[.6,'#679107'],[.86,'#daff60'],[1,'#9cc71a']]):shade([[0,metal(188)],[band,metal(314)],[.46,metal(68)],[.63,metal(32)],[.83,metal(239)],[1,metal(48)]]);
   ctx.lineWidth=edge ? .009 : .004;ctx.stroke();
   if(edge){
    ctx.save();ctx.clip();
    const gloss=ctx.createRadialGradient(-rx*.53,-r*.76,0,0,0,r*1.23);
    gloss.addColorStop(0,central?'#dcff6575':'#e2e8ef4a');
    gloss.addColorStop(.6,'#10121300');gloss.addColorStop(1,'#0006');
    ctx.fillStyle=gloss;ctx.fillRect(-rx,-r,rx*2,r*2);ctx.restore();
    for(let i=1;i<75;i++){
     ellipse(0,1-i/76);ctx.lineWidth=.0011;ctx.strokeStyle=central?'#d6ff4630':'#eefaff19';ctx.stroke()
    }
   }
   ctx.restore();
  }
 }
 function tick(now){
  if(last)time=(time+now-last)%duration;
  last=now;draw();
  frame=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(frame);last=0;
  if(!reduce.matches&&visible&&!document.hidden)frame=requestAnimationFrame(tick);
 }
 document.addEventListener('visibilitychange',sync);
 reduce.addEventListener('change',()=>{time=0;draw();sync()});
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(box);
 new ResizeObserver(()=>{
  const scale=Math.min(Math.max(1.5,devicePixelRatio),2,1600/box.clientWidth);
  canvas.width=Math.round(box.clientWidth*scale);canvas.height=Math.round(box.clientHeight*scale);draw();
 }).observe(box);
 sync();
})();
