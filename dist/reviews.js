async function load(){
  const r=await fetch('/api/content',{cache:'no-store'});
  if(r.status===404)return (await fetch('/feedback.json')).json();
  if(!r.ok)throw Error('Отзывы временно недоступны');
  const data=await r.json();
  return data.reviews.filter(r=>r.visible!==false&&(r.image||r.text));
}
export const reviews=await load();
for(let i=reviews.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [reviews[i],reviews[j]]=[reviews[j],reviews[i]];
}
