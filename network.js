(() => {
  const canvas=document.getElementById('network'), ctx=canvas.getContext('2d');
  const source=document.getElementById('source'), model=document.getElementById('model');
  const code=document.getElementById('code'), motion=document.getElementById('motion');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let running=!reduced.matches, visible=true, showing=true, animation, last=0, time=0;
  let azimuth=.2, elevation=-.35, drag=null, ox=0, oy=0, mouseX=0,mouseY=0;
  const PI=Math.PI,T=PI*2, sin=Math.sin, cos=Math.cos;
  let seed=1823;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  // Lines of latitude define a rippling, asymmetric surface.
  const rows=86, cols=156, mesh=[];
  for(let i=0;i<=rows;i++){
    let lat=PI*(i/rows-.5);
    for(let j=0;j<cols;j++){
      let lon=T*j/cols;
      const x=cos(lat)*cos(lon),y=sin(lat),z=cos(lat)*sin(lon);
      mesh.push({x,y,z,lat,lon,warp:sin(lon*3+lat*4)*cos(lat),v:rnd(),px:0,py:0,d:0});
    }
  }
  const dust=Array.from({length:610},()=>({x:rnd()*2-1,y:rnd()*2-1,z:rnd(),v:rnd()}));
  const stars=Array.from({length:91},()=>({p:rnd()*T,t:rnd()*2-1,r:1.08+rnd()*.36,size:rnd()}));
  function halo(x,y,r,alpha){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,209,112,'+alpha+')');
    g.addColorStop(.22,'rgba(255,175,48,'+alpha*.3+')');
    g.addColorStop(1,'rgba(250,165,38,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function sparkle(x,y,r,a){
    halo(x,y,r*7,a*.71);
    ctx.fillStyle='rgba(255,224,146,'+a+')';
    ctx.beginPath();ctx.arc(x,y,r,0,T);ctx.fill();
  }
  let w,h,unit;
  function resize(){
    const box=canvas.getBoundingClientRect(); if(!box.width)return;
    w=box.width;h=box.height;
    const d=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    ctx.setTransform(d,0,0,d,0,0);unit=Math.min(w*.323,h*.332);
    draw();
  }
  function draw(){
    if(!w||!showing)return;
    ctx.clearRect(0,0,w,h);ctx.save();ctx.translate(w*.5,h*.465);
    const a=azimuth+time*.1+ox,b=elevation+oy+.08*sin(time*.4),ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
    const rad=unit,tilt=-.42,ct=cos(tilt),st=sin(tilt);
    const beam=ctx.createRadialGradient(0,0,rad*.4,0,0,rad*1.46);
    beam.addColorStop(0,'rgba(11,33,21,.8)');beam.addColorStop(.66,'rgba(83,116,62,.075)');beam.addColorStop(1,'rgba(30,54,40,0)');
    ctx.fillStyle=beam;ctx.fillRect(-w/2,-h*.46,w,h);
    for(const p of dust){
      let f=1.6-p.x*p.x-p.y*p.y;if(f<.1)continue;
      ctx.fillStyle=p.z>.35?'#efc578':'#89b393';
      ctx.globalAlpha=(.09+.52*p.v)*Math.min(f,1);
      let s=.6+p.z*p.v*1.6;ctx.fillRect(p.x*w*.45+ox*22*p.z,p.y*h*.44+oy*22*p.z,s,s)
    }
    ctx.globalAlpha=1;
    // Sparse outer network and two inclined orbits.
    for(const [angle,rx,ry,alpha] of [[-.54,1.45,.66,.36],[.64,1.33,.81,.21],[-.24,1.22,1.18,.13]]){
      ctx.strokeStyle='rgba(236,193,101,'+alpha+')';ctx.lineWidth=.75;
      ctx.beginPath();ctx.ellipse(0,0,rx*rad,ry*rad,angle,0,T);ctx.stroke();
      let u=angle*5+time*.18;
      sparkle(rad*(rx*cos(u)*cos(angle)-ry*sin(u)*sin(angle)),rad*(rx*cos(u)*sin(angle)+ry*sin(u)*cos(angle)),2.5,.96);
    }
    stars.forEach(p=>{
      const k=p.p-a*.54,l=Math.sqrt(1-p.t*p.t), r=p.r*rad;
      p.x=sin(k)*l*r;p.y=(p.t*cb+cos(k)*l*sb)*r;
    });
    ctx.lineWidth=.65;ctx.strokeStyle='rgba(203,189,103,.23)';ctx.beginPath();
    for(let i=0;i<stars.length;i++){
      const p=stars[i];
      for(let j=i+1;j<stars.length;j++){
        const q=stars[j];
        if((p.x-q.x)**2+(p.y-q.y)**2<rad*rad*.16){
          ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y)
        }
      }
    }
    ctx.stroke();
    // Project the mesh to screen, preserving the depth of each point for shading.
    const bands=[[],[],[],[],[],[]];
    for(let i=0;i<mesh.length;i++){
      const p=mesh[i];
      const k=p.x*sa+p.z*ca;
      const x=p.x*ca-p.z*sa,y=p.y*cb-k*sb,z=p.y*sb+k*cb;
      const r=rad*(1+.11*p.warp+.08*sin(5*p.y+3*p.x+time*.62)+.04*cos(p.z*8+p.x*3-time*.45));
      p.px=(x*ct-y*st)*r;p.py=(x*st+y*ct)*r;p.d=z;
      const lum=z<0?0:Math.min(5,1+Math.floor(3*(.5+.5*sin(p.lat*7+p.x*3+p.z*2+time*.33))+.9*p.v+1.5*(1-z)));
      bands[lum].push(i);
    }
    const colors=['#58966d','#71ad81','#83ac73','#acb05c','#ffc45c','#ffdf8f'];
    for(let l=0;l<bands.length;l++){
      ctx.strokeStyle=ctx.fillStyle=colors[l];ctx.lineWidth=.55;ctx.globalAlpha=[.12,.2,.28,.33,.42,.58][l];
      ctx.beginPath();
      for(const index of bands[l]){
        const p=mesh[index],q=mesh[index%cols===cols-1?index-cols+1:index+1];
        ctx.moveTo(p.px,p.py);ctx.lineTo(q.px,q.py);
        if(index>=cols&&index%3===0&&l>0){const v=mesh[index-cols];ctx.moveTo(p.px,p.py);ctx.lineTo(v.px,v.py)}
      }
      ctx.stroke();
      ctx.globalAlpha=[.24,.6,.75,.85,.94,1][l];
      for(const i of bands[l]){
        const p=mesh[i],s=(.52+p.v*1.15+l*.11)*Math.min(1,rad/165);
        ctx.fillRect(p.px-s*.5,p.py-s*.5,s,s);
      }
    }
    ctx.globalAlpha=1;
    for(const p of stars)if(p.size>.57)sparkle(p.x,p.y,.8+p.size**6*2.2,p.size);
    for(let i=100;i<mesh.length;i+=223){let p=mesh[i];if(p.d>.05)sparkle(p.px,p.py,1.2+p.v*1.7,.95)}
    ctx.restore();
  }
  function tick(now){
    if(!visible||!showing||!running||document.hidden){animation=0;return}
    if(now-last>40){if(!drag)time+=Math.min(.08,(now-last)*.001);last=now;
      ox+=(mouseX-ox)*.07;oy+=(mouseY-oy)*.07;draw()}
    animation=requestAnimationFrame(tick)
  }
  function sync(){
    if(!animation&&running&&visible&&showing&&!document.hidden)animation=requestAnimationFrame(tick);
    motion.setAttribute('aria-label',running?'Pause animation':'Play animation');
    motion.title=motion.getAttribute('aria-label');
    motion.querySelector('path').setAttribute('d',running?'M8 5v14m8-14v14':'M6 4v16l13-8z')
  }
  function mode(is3d){
    showing=is3d;canvas.hidden=!is3d;source.hidden=is3d;motion.hidden=!is3d;
    model.setAttribute('aria-pressed',is3d);code.setAttribute('aria-pressed',!is3d);
    if(is3d)resize();sync()
  }
  motion.onclick=()=>{running=!running;sync()};code.onclick=()=>mode(false);model.onclick=()=>mode(true);
  canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,azimuth,elevation];canvas.setPointerCapture(e.pointerId)};
  canvas.onpointermove=e=>{
    if(drag){azimuth=drag[2]+(e.clientX-drag[0])*.012;elevation=drag[3]+(e.clientY-drag[1])*.012;draw()}
    else if(e.pointerType==='mouse'){mouseX=(e.offsetX/w-.5)*.65;mouseY=(e.offsetY/h-.5)*.45}
  };
  canvas.onpointerleave=()=>{mouseX=mouseY=0};
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
  canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();azimuth+=e.key==='ArrowLeft'?-.18:e.key==='ArrowRight'?.18:0;elevation+=e.key==='ArrowUp'?-.18:e.key==='ArrowDown'?.18:0;draw()}};
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()}).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  reduced.onchange=()=>{running=!reduced.matches;sync()};
  resize();sync();
})();
