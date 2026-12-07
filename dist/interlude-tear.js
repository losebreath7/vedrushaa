/* Hero intro: an intact paper sheet, pulled down by a pinching hand.
 * Existing project artwork is reused; no video or animation library required.
 */
window.createHeroPaperPull = function(root, sheet) {
  const hand = document.createElement('div');
  hand.className = 'intro-pull-hand';
  hand.setAttribute('aria-hidden','true');
  const open = new Image(), grip = new Image();
  open.src = 'hand0.webp'; grip.src = 'hand1.webp';
  open.alt = grip.alt = '';
  hand.append(open, grip);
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
      const size=hand.offsetWidth;
      const approach=ease(clamp(t/650));
      const pull=clamp((t-800)/1050);
      const travel=ease(pull);
      const bend=Math.sin(Math.PI*pull)*Math.min(18,h*.035);
      const offset=travel*(h+size*.6);
      if(t>=650)root.classList.add('paper-gripped');
      sheet.style.transform='translate3d(0,'+offset+'px,0)';
      sheet.style.clipPath='polygon(0 '+bend+'px, 18% '+(bend*.78)+'px, 38% '+(bend*.26)+'px, 50% 0, 68% '+(bend*.3)+'px, 85% '+(bend*.8)+'px, 100% '+bend+'px,100% 100%,0 100%)';
      sheet.style.setProperty('--paper-bend',bend+'px');
      // Rotated grip tip is approximately 38% across and 37% down the image.
      const gripY=-size*.37;
      const handY=gripY+(1-approach)*(h+size*.6)+offset;
      hand.style.transform='translate3d(-58%, '+handY+'px,0)';
      if(t<1850)frame=requestAnimationFrame(draw);
      else done();
    }
    frame=requestAnimationFrame(draw);
    timeout=setTimeout(()=>{if(token===generation)done();},2200);
  }
  return {run,reset};
};
