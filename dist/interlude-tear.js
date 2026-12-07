/* Hero intro: an intact paper sheet, pulled down by a pinching hand.
 * Front-facing halftone cutout from supplied reference.
 */
window.createHeroPaperPull = function(root, sheet) {
  const hand = document.createElement('div');
  hand.className = 'intro-pull-hand';
  hand.setAttribute('aria-hidden','true');
  const grip = new Image();
  grip.src = 'data:image/webp;base64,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';
  grip.alt = '';
  hand.append(grip);
  root.append(hand);
  let frame=0, generation=0, timeout=0;
  const clamp = n => Math.min(1,Math.max(0,n));
  const ease = n => n*n*(3-2*n);
  function reset(){
    generation++;
    cancelAnimationFrame(frame);
    clearTimeout(timeout);
    frame=0;
    root.classList.remove('paper-pulling','paper-gripped');
    sheet.style.transform='';
    sheet.style.clipPath='none';
    sheet.style.removeProperty('--paper-bend');
    hand.style.transform='';
  }
  function run(done){
    reset();
    const token=generation;
    root.classList.add('paper-pulling');
    const start=performance.now();
    function draw(now){
      if(token!==generation)return;
      const t=now-start;
      const h=root.clientHeight;
      const size=hand.offsetHeight;
      const approach=ease(clamp(t/650));
      const pull=clamp((t-800)/1050);
      const travel=ease(pull);
      const bend=Math.sin(Math.PI*pull)*Math.min(18,h*.035);
      const offset=travel*(h+size*.6);
      if(t>=650)root.classList.add('paper-gripped');
      sheet.style.transform='translate3d(0,'+offset+'px,0)';
      sheet.style.clipPath='polygon(0 '+bend+'px, 18% '+(bend*.78)+'px, 38% '+(bend*.26)+'px, 50% 0, 68% '+(bend*.3)+'px, 85% '+(bend*.8)+'px, 100% '+bend+'px,100% 100%,0 100%)';
      sheet.style.setProperty('--paper-bend',bend+'px');
      // Front-facing fingers overlap the paper edge.
      const gripY=-size*.20;
      const handY=gripY+(1-approach)*(h+size*.6)+offset;
      hand.style.transform='translate3d(-50%, '+handY+'px,0)';
      if(t<1850)frame=requestAnimationFrame(draw);
      else done();
    }
    frame=requestAnimationFrame(draw);
    timeout=setTimeout(()=>{if(token===generation)done();},2200);
  }
  return {run,reset};
};
