export const seed={"teachers":[{"id":0,"name":"Кейт","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":1,"name":"NEO","experience":"5+ лет опыта","education":"TKT","level":"C1","style":"Коммуникативный подход","specialization":"Бизнес-английский\nПодготовка к IELTS и Cambridge","students":"Работает со всеми уровнями"},{"id":2,"name":"Арин","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":3,"name":"Ирада","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":4,"name":"Полина","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":5,"name":"Рима","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":6,"name":"Джули","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":7,"name":"Лиона","experience":"","education":"","level":"","style":"","specialization":"","students":""}],"reviews":[]};
const str=(v,max)=>{if(typeof v!=='string'||v.length>max)throw Error('Недопустимый текст');return v.trim();};
// The previous price sheet listed one fixed rate. Never restore a cleared price.
export function withRates(data){
 for(const t of data.teachers){
   if(!('lessonPrice' in t))t.lessonPrice=t.id===2 && /^Максим( |$)/i.test(t.name)?6000:null;
 }
 return data;
}
export function validate(d){
 if(!d||!Array.isArray(d.teachers)||!d.teachers.length||d.teachers.length>seed.teachers.length||!Array.isArray(d.reviews)||d.reviews.length>50)throw Error('Неверные данные');
 const teachers=d.teachers.map(t=>{
   const skin=t.skin??t.id;
   if(!seed.teachers[t.id]||!Number.isInteger(t.id)||!Number.isInteger(skin)||skin<0||skin>=16)throw Error('Неизвестный персонаж');
   const rate=t.lessonPrice;
   if(rate!=null&&(!Number.isSafeInteger(rate)||rate<1||rate>9999999))throw Error('Проверьте цену урока');
   const o={id:t.id,skin,lessonPrice:rate??null,visible:t.visible!==false,about:str(t.about??'',300),results:str(t.results??'',300)};
   for(const k of ['name','experience','education','level','style','specialization','students'])o[k]=str(t[k],k==='name'?40:k==='style'?300:180);if(!o.name)throw Error('Имя обязательно');return o;});
 if(!teachers.some(t=>t.visible)||['id','skin'].some(k=>new Set(teachers.map(t=>t[k])).size!==teachers.length))throw Error('Проверьте состав команды');
 const reviews=d.reviews.map(r=>{const image=str(r.image||'',1400000);if(image&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))throw Error('Допустимы PNG, JPEG, WebP');const text=str(r.text||'',2000);if(!text&&!image)throw Error('Добавьте текст или изображение');return {id:str(r.id,64),author:str(r.author||'',60),text,image,mark:Array.isArray(r.mark)&&r.mark.length===5&&r.mark.slice(0,4).every(Number.isFinite)?[...r.mark.slice(0,4),!!r.mark[4]]:null,visible:r.visible===true};});
 if(new Set(reviews.map(r=>r.id)).size!==reviews.length)throw Error('Повтор ID');
 return {teachers,reviews};
}
