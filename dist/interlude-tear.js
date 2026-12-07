/* Hero animation based on the six selected Figma frames.
 * Three isolated original image layers; all travel is relative to the viewport.
 */
window.createHeroPaperPull = function(root, sheet) {
  const hand = document.createElement('div');
  hand.className = 'intro-pull-hand';
  hand.setAttribute('aria-hidden','true');
  const poses=['open','half','closed'].map(name=>{
    const img=new Image();
    img.src='intro-hand-'+name+'.png';
    img.alt=''; img.decoding='async';
    return img;
  });
  const layers=poses.map(()=>{const canvas=document.createElement('canvas');hand.append(canvas);return canvas;});
  root.append(hand);
  // Preserve the original pose, extending only the bottom of the forearm.
  // Mirrored strips retain its halftone texture and meet without a hard seam.
  function extendArm(img,canvas){
    const w=img.naturalWidth,h=img.naturalHeight;
    const strip=Math.max(2,Math.round(h*.08));
    canvas.width=w;canvas.height=h*4;
    const ctx=canvas.getContext('2d');
    if(!ctx)return false;
    ctx.drawImage(img,0,0);
    for(let y=h,k=0;y<canvas.height;y+=strip,k++){
      ctx.save();
      if(k%2===0){ctx.translate(0,y+strip);ctx.scale(1,-1);}
      else ctx.translate(0,y);
      ctx.drawImage(img,0,h-strip,w,strip,0,0,w,strip);
      ctx.restore();
    }
    return true;
  }
  // Decode all poses before the animation can begin, including on cold cache.
  const ready=Promise.all(poses.map(img=>img.decode ? img.decode() : new Promise((resolve,reject)=>{
    if(img.complete){img.naturalWidth?resolve():reject(new Error('Hand image unavailable'));return;}
    img.addEventListener('load',resolve,{once:true});
    img.addEventListener('error',reject,{once:true});
  }))).then(()=>poses.every((img,i)=>extendArm(img,layers[i]))).catch(()=>false);
  let frame=0,generation=0,timeout=0;
  const clamp=n=>Math.min(1,Math.max(0,n));
  const ease=n=>n*n*(3-2*n);
  const mix=(a,b,t)=>a+(b-a)*t;
  function reset(){
    generation++;
    cancelAnimationFrame(frame); clearTimeout(timeout);
    frame=0;
    root.classList.remove('paper-pulling','paper-gripped');
    sheet.style.transform=''; sheet.style.clipPath='none';
    sheet.style.removeProperty('--paper-bend');
    hand.style.transform='';
    layers.forEach(img=>img.style.opacity='0');
  }
  async function run(done){
    reset();
    const token=generation;
    const loaded=await Promise.race([ready,new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),1800);})]);
    if(token!==generation)return;
    clearTimeout(timeout);
    if(!loaded||poses.some(img=>!img.naturalWidth)){done();return;}
    root.classList.add('paper-pulling');
    const start=performance.now();
    function draw(now){
      if(token!==generation)return;
      const t=now-start, h=root.clientHeight;
      const size=hand.offsetHeight;
      // Open hand rises to the top, then the fingers curl in two stages.
      const rise=ease(clamp(t/680));
      const curl=ease(clamp((t-680)/160));
      const close=ease(clamp((t-840)/160));
      const pull=ease(clamp((t-1000)/850));
      const gripY=-size*.15;
      const openY=mix(h+size*.05,-size*.12,rise);
      const halfY=mix(-size*.12,-size*.23,curl);
      const grabY=mix(-size*.23,gripY,close);
      const offset=pull*(h+size*.24);
      const handY=(t<680?openY:t<840?halfY:t<1000?grabY:gripY)+offset;
      // Never crossfade two transparent silhouettes: one full-opacity pose per frame.
      const active=t<760?0:t<920?1:2;
      layers.forEach((img,i)=>{img.style.opacity=i===active?'1':'0';});
      sheet.style.transform='translate3d(0,'+offset+'px,0)';
      hand.style.transform='translate3d(-50%,'+handY+'px,0)';
      if(t<1850)frame=requestAnimationFrame(draw);else done();
    }
    frame=requestAnimationFrame(draw);
    timeout=setTimeout(()=>{if(token===generation)done();},2200);
  }
  return {run,reset};
};
