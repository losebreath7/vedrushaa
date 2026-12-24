import {reviewLine} from "./emoji.js";
const TEX_W=1024,TEX_H=1400;
export function drawReview(ctx,design,number){
  ctx.fillStyle='#faf8ed';ctx.fillRect(0,0,TEX_W,TEX_H);
  ctx.fillStyle='#c9d5df';
  for(let n=0;n<TEX_H;n+=41){ctx.fillRect(0,n,TEX_W,1.5);ctx.fillRect(n,0,1.5,TEX_H)}
  ctx.fillStyle='#151515';ctx.font='900 48px Arial';ctx.fillText('VEDRUSHAA.',50,95);
  ctx.font='bold 28px monospace';ctx.fillText('FEEDBACK / '+String(number).padStart(2,'0'),730,90);
  ctx.fillRect(50,112,924,4);
  if(!design.image){
    const text=[design.author,design.text].filter(Boolean).join(' — ');
    let size=68,lines,step;
    do{
      ctx.font=size+'px Arial, "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji"';
      step=size*1.22;lines=[];
      for(const paragraph of text.split(/\r?\n/)){
        let line='';
        for(const word of paragraph.split(' ')){
          const joined=line?line+' '+word:word;
          if(line&&reviewLine(ctx,joined,size)>838){lines.push(line);line=word}
          else line=joined;
          if(reviewLine(ctx,line,size)>838){
            const parts=Array.from(line);line='';
            for(const ch of parts){
              if(reviewLine(ctx,line+ch,size)>838){lines.push(line);line=''}
              line+=ch;
            }
          }
        }
        lines.push(line);
      }
      size--;
    }while(lines.length*step>1080&&size>=15);
    step=Math.min(step,1080/lines.length);
    const height=lines.length*step+90,top=740-height/2;
    ctx.save();ctx.beginPath();ctx.roundRect(54,top,916,height,[48,48,48,0]);
    ctx.fillStyle='white';ctx.fill();ctx.strokeStyle='#151515';ctx.lineWidth=4;ctx.stroke();
    ctx.textBaseline='middle';
    lines.forEach((line,i)=>{
      const y=top+45+(i+.5)*step;
      if(line&&i===Math.floor(lines.length/2)){
        ctx.fillStyle='#edff36';ctx.fillRect(86,y-step*.31,Math.min(852,reviewLine(ctx,line,size+1)+14),step*.69);
      }
      ctx.fillStyle='#171717';reviewLine(ctx,line,size+1,y);
    });
    ctx.restore();
  }
}
