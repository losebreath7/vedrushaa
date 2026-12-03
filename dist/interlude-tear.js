/* Adapted from Codrops Interlude, src/transitions/tear.ts (MIT).
 * Copyright (c) 2026 Codrops. See interlude-tear-LICENSE.txt.
 * Native requestAnimationFrame and Web Animations replace Astro/GSAP.
 */
window.createInterludeTear = function(root) {
  const sheets = [root.querySelector('.sheet.left'),root.querySelector('.sheet.right')];
  if(sheets.some(s=>!s) || !Element.prototype.animate) return null;
  const ROWS=80, WANDER=.09, RIM=[3,7], FIBRES=.12, PAPER='#f6f3ec';
  const original=sheets.map(s=>({clip:s.style.clipPath,origin:s.style.transformOrigin,background:s.style.background,overflow:s.style.overflow}));
  const holders=sheets.map(s=>{
    const holder=document.createElement('div');
    Object.assign(holder.style,{position:'absolute',inset:'0',pointerEvents:'none'});
    s.before(holder);holder.append(s);
    const shade=document.createElement('div'),strip=document.createElement('div');
    Object.assign(shade.style,{position:'absolute',inset:'0',filter:'drop-shadow(0 0 1px rgba(0,0,0,.35))',pointerEvents:'none'});
    Object.assign(strip.style,{position:'absolute',inset:'0',background:PAPER,visibility:'hidden'});
    shade.append(strip);holder.append(shade);
    return {holder,strip};
  });
  let raf=0,animations=[],generation=0;
  const px=(x,y)=>x.toFixed(1)+'px '+y.toFixed(1)+'px';
  const rowY=(i,h)=>i/ROWS*h;
  function tearLine(x,width,height){
    const waves=[1,2.3,5.1].map((frequency,i)=>({frequency,phase:Math.random()*Math.PI*2,size:width*WANDER/(i+1)/1.6}));
    const xs=[],rims=[];
    for(let i=0;i<=ROWS;i++){
      const t=i/ROWS;
      xs.push(x+waves.reduce((sum,w)=>sum+Math.sin(t*w.frequency*Math.PI+w.phase)*w.size,0)+(Math.random()-.5)*6);
      rims.push(RIM[0]+Math.random()*(RIM[1]-RIM[0])+(Math.random()<FIBRES?6+Math.random()*6:0));
    }
    return {xs,rims,width,height};
  }
  function half({xs,width,height},side){
    const edge=xs.map((x,i)=>px(x,rowY(i,height)));
    return 'polygon('+[...edge,...(side<0?[px(0,height),px(0,0)]:[px(width,height),px(width,0)])].join(',')+')';
  }
  function rim({xs,rims,height},side,reach){
    const along=xs.map((x,i)=>px(x+side*rims[i]*Math.min(Math.max((reach-i)/3,0),1),rowY(i,height)));
    return 'polygon('+[...along,...xs.map((x,i)=>px(x,rowY(i,height))).reverse()].join(',')+')';
  }
  function reset(){
    generation++;cancelAnimationFrame(raf);raf=0;
    animations.forEach(a=>a.cancel());animations=[];
    holders.forEach(({holder,strip},i)=>{
      holder.style.transformOrigin='';strip.style.visibility='hidden';strip.style.clipPath='';
      sheets[i].style.clipPath=original[i].clip;
      sheets[i].style.transformOrigin=original[i].origin;
    });
    root.classList.remove('interlude-running');
  }
  function run(done){
    reset();root.classList.add('interlude-running');
    const token=generation,w=root.clientWidth,h=root.clientHeight;
    if(!w||!h){done();return;}
    const current=tearLine(w/2,w,h);
    sheets.forEach((s,i)=>s.style.clipPath=half(current,i===0?-1:1));
    holders.forEach(({strip})=>strip.style.visibility='visible');
    const start=performance.now();
    function draw(now){
      if(token!==generation)return;
      const t=Math.min(1,(now-start)/700),reach=(ROWS+3)*t*t;
      holders[0].strip.style.clipPath=rim(current,1,reach);
      holders[1].strip.style.clipPath=rim(current,-1,reach);
      if(t<1){raf=requestAnimationFrame(draw);return;}
      const origin=px(current.xs[ROWS],h);
      const apart=Math.max(Math.max(...current.xs)+80,w-Math.min(...current.xs)+80)+Math.sin(4*Math.PI/180)*h;
      holders.forEach(({holder},i)=>{
        const side=i===0?-1:1;holder.style.transformOrigin=origin;
        animations.push(holder.animate([{transform:'translateX(0) rotate(0deg)'},{transform:'translateX('+side*apart+'px) rotate('+side*4+'deg)'}],{duration:1200,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'}));
        animations.push(holder.animate([{filter:'drop-shadow(0 0 0 rgba(0,0,0,0))'},{filter:'drop-shadow(0 18px 30px rgba(0,0,0,.3))'}],{duration:360,fill:'forwards'}));
      });
      Promise.allSettled(animations.map(a=>a.finished)).then(()=>{if(token===generation)done();});
    }
    raf=requestAnimationFrame(draw);
  }
  return {run,reset};
};
