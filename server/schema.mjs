export const seed={"teachers":[{"id":0,"name":"Кейт","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":1,"name":"NEO","experience":"5+ лет опыта","education":"TKT","level":"C1","style":"Коммуникативный подход","specialization":"Бизнес-английский\nПодготовка к IELTS и Cambridge","students":"Работает со всеми уровнями"},{"id":2,"name":"Арин","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":3,"name":"Ирада","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":4,"name":"Полина","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":5,"name":"Рима","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":6,"name":"Джули","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":7,"name":"Лиона","experience":"","education":"","level":"","style":"","specialization":"","students":""}],"reviews":[]};
const str=(v,max)=>{if(typeof v!=='string'||v.length>max)throw Error('Недопустимый текст');return v.trim();};
// The previous price sheet listed one fixed rate. Never restore a cleared price.
export function withRates(data){
 data.pricing??=defaultPricing();
 for(const t of data.teachers){
   if(!('lessonPrice' in t))t.lessonPrice=t.id===2 && /^Максим( |$)/i.test(t.name)?6000:null;
 }
 // Migrate only the original three-person roster. Once saved, respect all edits,
 // including hiding or replacing Maya.
 if(!data.rosterRevision && data.teachers.filter(t=>t.visible!==false).map(t=>t.id).join(',')==='2,1,4'){
   let slot=data.teachers.find(t=>t.id===3);
   if(!slot && data.teachers.length===3 && !data.teachers.some(t=>t.skin===3)){
     slot={...seed.teachers[3],skin:3,visible:false,results:''};
     data.teachers.push(slot);
   }
   if(slot?.visible===false && slot.skin===3 && slot.name==='Ирада' &&
      !['experience','education','about','results','style','level','students','specialization','lessonPrice'].some(k=>slot[k])){
     Object.assign(slot,{
       name:'MAYA',visible:true,lessonPrice:null,experience:'5 лет преподавания',level:'Родной язык',
       specialization:'Разговорный английский и подготовка к собеседованиям в международные университеты и компании.',
       students:'От Pre-Intermediate до Advanced (A2–C1).',
       about:'Я выросла в двуязычной семье. Уже 9 лет работаю с английским, из них 8 лет готовлю к собеседованиям и 6 лет веду разговорные клубы.',
       style:'Мне правда интересно, какой у тебя любимый цвет, что ты планируешь на выходные и каково было впервые влюбиться. Обо всём этом мы будем говорить на английском. Главное — включаться в разговор, даже если пока не хватает слов. You never try, you never learn!'
     });
   }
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
 return {rosterRevision:1,teachers,reviews,pricing:validatePricing(d.pricing)};
}

export function defaultPricing(){
  return {
    trial:{minutes:60,price:1900,currency:'₽',format:'Online / Zoom'},
    kate:{minutes:60,price:100,currency:'$',format:'Online / Zoom'},
    groups:{count:24,period:'3 месяца',format:'Online / Zoom',zone:'расписание по мск'},
    courses:[
      {name:'A1–A2 / Neo',desc:'Грамматика\nдо автоматизма',schedule:'Пн / Ср — 10:00',limit:8,price:456,currency:'$',extra:'или 3 × 200 $'},
      {name:'A2 / Кейт',desc:'Говорю, но хромает\nграмматика',schedule:'Вт / Чт — 14:00',limit:6,price:600,currency:'$',extra:''},
      {name:'B2 / Кейт',desc:'Говорю свободно,\nнужна практика',schedule:'Вт / Пт — 12:00',limit:6,price:600,currency:'$',extra:''}
    ],
    team:{minutes:60,frequency:'2 раза в неделю',format:'Online / Zoom'},
    packages:[{count:12,total:44400},{count:24,total:77520},{count:50,total:155000},{count:100,total:290000}]
  };
}
function validatePricing(input,template=defaultPricing()){
  if(Array.isArray(template)){
    if(!Array.isArray(input)||input.length!==template.length)throw Error('Проверьте количество тарифов');
    return template.map((item,i)=>validatePricing(input[i],item));
  }
  const limits={name:32,desc:64,schedule:32,period:20,format:20,zone:25,frequency:24,extra:26,currency:1};
  const result={};
  for(const [key,fallback] of Object.entries(template)){
    const value=input?.[key];
    if(typeof fallback==='object')result[key]=validatePricing(value,fallback);
    else if(typeof fallback==='number'){
      const max={count:999,minutes:999,limit:999,total:99999999,price:9999999}[key];
      if(!Number.isSafeInteger(value)||value<1||value>max)throw Error('Проверьте числа в прайсе');
      result[key]=value;
    }else{
      const text=str(value,limits[key]);
      if((!text&&key!=='extra')||(key==='currency'&&!['₽','$','€'].includes(text)))throw Error('Проверьте прайс');
      result[key]=text;
    }
  }
  return result;
}

export function publicContent(data){
  const teachers=data.teachers.filter(t=>t.visible!==false);
  const pricing=data.pricing??defaultPricing();
  // Installed REG.RU sync copies only teachers and reviews. Keep price data in that snapshot too.
  if(teachers.length)teachers[0]={...teachers[0],pricing};
  return {teachers,pricing,reviews:data.reviews.filter(r=>r.visible)};
}
