async function load(){
  try{
    const r=await fetch('/api/content',{cache:'no-store',signal:AbortSignal.timeout(3500)});
    if(r.ok){
      const data=await r.json();
      if(Array.isArray(data.reviews))return data.reviews.filter(r=>r.visible!==false&&(r.image||r.text));
    }
  }catch{}
  return (await fetch('/feedback.json')).json();
}
export const reviews=await load();
for(let i=reviews.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [reviews[i],reviews[j]]=[reviews[j],reviews[i]];
}
