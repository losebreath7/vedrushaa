import {drawReview} from '../paper-crumple/src/layout.js';
'use strict';
const $=id=>document.getElementById(id);
let token='',data=null,dirty=false;
function status(s){$('status').textContent=s;}
const standalone=document.documentElement.dataset.storage==='php';
async function api(url,method='GET',body){
  const headers={'Content-Type':'application/json','X-Vedrushaa-Admin':'1'};
  if(!standalone)headers.Authorization='Bearer '+token;
  const endpoint=standalone?'/school.php?action='+url:'/api/admin/'+url;
  const r=await fetch(endpoint,{
    method:standalone&&method==='PUT'?'POST':method,headers,cache:'no-store',
    ...(body===undefined?{}:{body:JSON.stringify(body)})
  });
  let b;
  try{b=await r.json()}catch{throw Error('API недоступен')}
  if(!r.ok)throw Error(b.error||'Ошибка');
  return b;
}
function el(tag,text){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x;}
function field(parent,obj,key,title,max,multi=false){const label=el('label',title),input=el(multi?'textarea':'input');input.value=obj[key]||'';input.maxLength=max;input.addEventListener('input',()=>{obj[key]=input.value;dirty=true;});label.append(input);parent.append(label);return input;}
const skins=['01-kate','02-neo','03-arin','04-irada','05-polina','06-rima','07-julie','08-liona',
  ...Array.from({length:8},(_,i)=>String(i+9).padStart(2,'0')+'-man')];
function thumb(skin){
  const img=el('img');img.alt='';img.src='/team-fast/team-'+skins[skin]+(skin<8?'-480.webp':'-thumb.webp');return img;
}
function renderTeachers(openId){
  const root=$('teachers'),all=data.teachers;
  for(const t of all){t.skin??=t.id;t.visible??=true}
  const shown=all.filter(t=>t.visible);
  $('teachers-tab').textContent='Преподаватели / '+shown.length;
  root.replaceChildren();
  const head=el('div'),select=el('select'),lineup=el('div');
  head.className='top roster-head';lineup.className='lineup';
  head.append(el('h2','Команда на главной'));
  const label=el('label','Количество ');
  for(let n=1;n<=all.length;n++)select.add(new Option(n,n,false,n===shown.length));
  label.append(select);head.append(label);
  root.append(head,lineup,el('p','Нажмите на персонажа, чтобы изменить анкету или образ. Скрытые анкеты сохраняются.'));
  function change(id,message){
    dirty=true;renderTeachers(id);status(message||'Изменения появятся на сайте после сохранения.');
  }
  select.onchange=()=>{
    const order=[...shown,...all.filter(t=>!t.visible)];
    order.forEach((t,i)=>t.visible=i<Number(select.value));
    change();
  };
  function action(text,fn){
    const button=el('button',text);button.type='button';button.onclick=fn;return button;
  }
  function move(t,by){
    const other=shown[shown.indexOf(t)+by];
    if(!other)return;
    const i=all.indexOf(t),j=all.indexOf(other);
    [all[i],all[j]]=[other,t];change(t.id);
  }
  for(const t of [...shown,...all.filter(t=>!t.visible)]){
    const pos=shown.indexOf(t);
    const item=el('details'),summary=el('summary'),title=el('span',t.name);
    item.className='item teacher';item.open=t.id===openId;
    summary.append(thumb(t.skin),title,el('small',t.visible?'№ '+(pos+1):'Скрыт'));
    item.append(summary);root.append(item);
    const caption=el('span',t.name);
    if(t.visible){
      const pick=action('',()=>{item.open=true;item.scrollIntoView({block:'start'});summary.focus({preventScroll:true})});
      pick.append(thumb(t.skin),caption);lineup.append(pick);
    }
    const bar=el('div');bar.className='teacher-actions';
    if(t.visible){
      const earlier=action('← Раньше',()=>move(t,-1)),later=action('Позже →',()=>move(t,1));
      earlier.disabled=!pos;later.disabled=pos===shown.length-1;bar.append(earlier,later);
    }
    const toggle=action(t.visible?'Скрыть':'Показать на главной',()=>{t.visible=!t.visible;change(t.id)});
    toggle.disabled=t.visible&&shown.length===1;
    bar.append(toggle);item.append(bar,el('h3','Персонаж'));
    const choices=el('div');choices.className='skins';item.append(choices);
    skins.forEach((slug,i)=>{
      const owner=all.find(x=>x.skin===i);
      const pick=action('',()=>{
        if(t.skin===i)return;
        if(owner){
          if(owner.visible&&!confirm('Обменять персонажей у «'+t.name+'» и «'+owner.name+'»?'))return;
          owner.skin=t.skin;
        }
        t.skin=i;change(t.id);
      });
      const text=i===t.skin?'Выбран':owner?.visible?owner.name:'Свободен';
      pick.setAttribute('aria-pressed',String(i===t.skin));
      pick.title='Образ '+(i+1)+' · '+text;
      pick.setAttribute('aria-label',pick.title);
      pick.append(thumb(i),el('span',text));choices.append(pick);
    });
    const grid=el('div');grid.className='fields';
    for(const [key,text,max,multi] of [['name','Имя',40],['lessonPrice','Цена за урок, ₽',12],['level','Уровень английского',180],['experience','Опыт',180],['education','Образование',180],['about','О себе',300,true],['style','Стиль преподавания',300,true],['specialization','Специализация',180,true],['students','Уровни учеников',180,true],['results','Результаты учеников',300,true]]){
      const input=field(grid,t,key,text,max,multi);
      if(key==='lessonPrice'){
        input.inputMode='numeric';
        input.name=key;
        input.placeholder='Без отдельной цены';
        input.parentElement.append(el('small','Оставьте пустым, чтобы убрать цену из прайса.'));
      }
      input.oninput=()=>{status('');if(key==='name')title.textContent=caption.textContent=input.value};
    }
    item.append(grid);
  }
}
function renderReviews(openId){
  const root=$('review-list');
  root.replaceChildren();
  $('reviews-tab').textContent='Отзывы / '+data.reviews.length;
  if(!data.reviews.length)root.append(el('p','Отзывов пока нет.'));
  data.reviews.forEach((r,i)=>{
    const item=el('details'),summary=el('summary'),title=el('span');
    item.className='item review';
    summary.append(el('b',String(i+1).padStart(2,'0')),title);
    item.append(summary);root.append(item);
    const grid=el('div'),form=el('div'),preview=el('div'),canvas=el('canvas');
    grid.className='review-grid';grid.append(form,preview);item.append(grid);
    const input=field(form,r,'text','Текст отзыва',2000,true);
    const count=el('div');count.className='count';form.append(count);
    const label=el('label'),check=el('input');
    check.type='checkbox';check.checked=r.visible;label.append(check,' Показывать на сайте');form.append(label);
    const extra=el('details');extra.className='extra';extra.append(el('summary','Дополнительно'));
    field(extra,r,'author','Имя ученика (необязательно)',60);
    const upload=el('input');upload.type='file';upload.accept='image/png,image/jpeg,image/webp';
    const clear=el('button','Убрать изображение');
    extra.append(el('p','Скриншот заменит текст на бумажке. До 1 МБ.'),upload,clear);form.append(extra);
    const img=el('img');img.className='thumb';img.alt='Скриншот отзыва';
    preview.append(canvas,img);
    function refresh(){
      title.textContent=(r.visible?'':'Скрыт · ')+(r.text.trim()||(r.image?'Скриншот':'Новый отзыв'));
      count.textContent=r.text.length+' / 2000';
      if(!item.open)return;
      img.hidden=clear.hidden=!r.image;canvas.hidden=!!r.image;
      if(r.image){img.src=r.image;return}
      if(canvas.width!==1024){canvas.width=1024;canvas.height=1400}
      drawReview(canvas.getContext('2d'),r,i+1);
    }
    item.ontoggle=refresh;
    form.oninput=()=>{r.visible=check.checked;dirty=true;status('');refresh()};
    upload.onchange=async()=>{
      const f=upload.files[0];if(!f)return;
      if(f.size>1000000||!['image/png','image/jpeg','image/webp'].includes(f.type)){status('PNG, JPEG или WebP до 1 МБ');upload.value='';return}
      const reader=new FileReader();
      reader.onload=()=>{r.image=reader.result;r.mark=null;dirty=true;refresh()};
      reader.readAsDataURL(f);
    };
    clear.onclick=()=>{r.image='';r.mark=null;upload.value='';dirty=true;refresh()};
    const remove=el('button','Удалить отзыв');remove.className='remove';
    remove.onclick=()=>{
      if(!confirm('Удалить отзыв «'+title.textContent.slice(0,60)+'»?'))return;
      data.reviews.splice(i,1);dirty=true;renderReviews();status('Отзыв удалён из списка. Нажмите «Сохранить», чтобы обновить сайт.');
    };
    form.append(remove);refresh();
    if(r.id===openId){item.open=true;input.focus()}
  });
}
function renderPricing(){
  const root=$('pricing'),p=data.pricing;
  root.replaceChildren();
  function section(title){
    const box=el('section');box.className='item';
    box.append(el('h3',title));root.append(box);return box;
  }
  function fields(box,obj,spec){
    const grid=el('div');grid.className='price-grid';box.append(grid);
    const controls={};
    for(const [key,text,max] of spec){
      const label=el('label',text),numeric=typeof obj[key]==='number';
      const input=el(key==='currency'?'select':key==='desc'?'textarea':'input');
      if(key==='currency')for(const c of ['₽','$','€'])input.add(new Option(c,c));
      else if(numeric){
        input.type='number';input.inputMode='numeric';input.min=1;input.max=max;input.step=1;
      }else input.maxLength=max;
      input.name=key;input.required=key!=='extra';input.value=obj[key];
      input.oninput=()=>{
        obj[key]=numeric?input.valueAsNumber:input.value;
        input.setCustomValidity(!numeric&&input.required&&!input.value.trim()?'Заполните поле':'');
        dirty=true;status('');
      };
      controls[key]=input;label.append(input);grid.append(label);
    }
    return controls;
  }
  const time=['minutes','Минут в уроке',999],amount=['price','Стоимость',9999999],unit=['currency','Валюта'],format=['format','Формат',20];
  fields(section('01 · Пробное занятие'),p.trial,[time,amount,unit,format]);
  fields(section('02 · Индивидуальные с Кейт'),p.kate,[time,amount,unit,format]);
  const groups=section('03 · Мини-группы');
  fields(groups,p.groups,[['count','Занятий',999],['period','Срок',20],format,['zone','Часовой пояс',25]]);
  p.courses.forEach((g,i)=>{
    groups.append(el('h4','Группа '+(i+1)));
    fields(groups,g,[['name','Уровень / преподаватель',32],['desc','Тема',64],['schedule','Расписание',32],['limit','До скольких человек',999],amount,unit,['extra','Рассрочка (если есть)',26]]);
  });
  const team=section('04 · Индивидуальные с учителем команды');
  fields(team,p.team,[time,['frequency','Частота',24],format]);
  const teachers=el('button','Изменить личные ставки преподавателей');
  teachers.type='button';teachers.onclick=()=>tab(true);team.append(teachers);
  team.append(el('h4','Пакеты занятий'),el('p','Укажите количество занятий и полную стоимость пакета. Цена за урок рассчитается автоматически.'));
  p.packages.forEach((pkg,i)=>{
    const row=el('div');row.className='package-editor';team.append(row);
    const controls=fields(row,pkg,[['count','Занятий в пакете № '+(i+1),999],['total','За пакет, ₽',99999999]]);
    const result=el('output');row.firstChild.append(result);
    function update(){
      result.textContent=Object.values(controls).every(x=>x.validity.valid)?
        (pkg.total/pkg.count).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽ за урок':'Проверьте значения';
    }
    row.addEventListener('input',update);update();
  });
}
function tab(value){
  const current=value===true?'teachers':value===false?'reviews':'pricing';
  for(const name of ['teachers','reviews','pricing']){
    $(name).hidden=name!==current;
    $(name+'-tab').classList.toggle('selected',name===current);
  }
}
$('pricing-tab').onclick=()=>tab('pricing');
$('teachers-tab').onclick=()=>tab(true);$('reviews-tab').onclick=()=>tab(false);
function showEditor(){
  renderTeachers();renderReviews();renderPricing();
  tab(location.hash==='#pricing'?'pricing':location.hash!=='#reviews');
  $('login').hidden=true;$('editor').hidden=false;$('logout').hidden=false;
}
const login=$('login-form');
if(standalone){
  login.querySelector('button').disabled=true;
  api('status').then(({setup})=>{
    if(setup){
      const label=el('label','Код из файла activation.txt');
      const code=el('input');code.type='password';code.id='activation';code.required=true;code.autocomplete='off';
      label.append(code);login.prepend(label);
      $('password').parentElement.firstChild.textContent='Новый пароль, минимум 16 символов';
      $('password').autocomplete='new-password';
      login.querySelector('button').textContent='Создать пароль и войти';
    }
    login.querySelector('button').disabled=false;
  }).catch(e=>status(e.message));
}
login.onsubmit=async e=>{
  e.preventDefault();
  if(location.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(location.hostname)){status('Для входа нужен HTTPS или локальный SSH-туннель.');return}
  try{
    const auth=await api('login','POST',{password:$('password').value,activation:$('activation')?.value});
    token=auth.token||'';login.reset();
    if($('activation')){
      $('activation').parentElement.remove();$('password').parentElement.firstChild.textContent='Пароль';
      $('password').autocomplete='current-password';login.querySelector('button').textContent='Войти';
    }
    data=await api('content');dirty=false;showEditor();status('');
  }catch(e){status(e.message)}
};
const actions=$('editor').querySelector('nav');
const backup=el('button','Экспорт JSON');
actions.append(backup);
backup.onclick=async()=>{
  if(dirty){status('Сначала сохраните изменения.');return}
  try{
    const {teachers,reviews,pricing}=await api('content');
    const link=el('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify({teachers,reviews,pricing})],{type:'application/json'}));
    link.download='vedrushaa-'+new Date().toISOString().slice(0,10)+'.json';
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    status('В копию входят все анкеты, отзывы и прайс. Храните её в закрытой папке.');
  }catch(e){status(e.message)}
};
if(standalone){
  const restore=el('button','Импорт JSON'),file=el('input');
  file.type='file';file.accept='.json';file.hidden=true;actions.append(restore,file);
  restore.onclick=()=>{
    if(dirty){status('Сначала сохраните изменения.');return}
    file.value='';file.click();
  };
  file.onchange=async()=>{
    const source=file.files[0];if(!source)return;
    $('editor').inert=true;$('logout').disabled=true;
    try{
      if(source.size>4300000)throw Error('Размер файла превышает 4,3 МБ.');
      const {teachers,reviews,pricing}=JSON.parse(await source.text());
      if(!Array.isArray(teachers)||!Array.isArray(reviews)||!pricing)throw Error('Выберите файл из раздела «Экспорт JSON».');
      if(!confirm('Заменить текущие данные сайта? Анкет в копии — '+teachers.length+', отзывов — '+reviews.length+'. Прайс также будет заменён.'))return;
      await api('content','PUT',{teachers,reviews,pricing,version:data.version});
      data=await api('content');showEditor();status('Данные перенесены.');
    }catch(e){status(e.message)}
    finally{$('editor').inert=false;$('logout').disabled=false}
  };
}

$('add').onclick=()=>{
  if(data.reviews.length>=50){status('Максимум 50 отзывов');return}
  const id=crypto.randomUUID();
  data.reviews.unshift({id,author:'',text:'',image:'',visible:true});
  dirty=true;status('');renderReviews(id);
};
$('save').onclick=async()=>{
  const pricingError=$('pricing').querySelector(':invalid');
  if(pricingError){tab('pricing');pricingError.focus();pricingError.reportValidity();status('Проверьте выделенное поле в прайсе.');return}
  const invalid=data.teachers.find(t=>!t.name.trim());
  if(invalid){tab(true);renderTeachers(invalid.id);$('teachers').querySelector('[open] input').focus();status('Укажите имя преподавателя.');return}
  const teachers=data.teachers.map(t=>{
    const value=String(t.lessonPrice??'').replace(/\s/g,'');
    return {...t,lessonPrice:value===''?null:/^[1-9]\d{0,6}$/.test(value)?Number(value):NaN};
  });
  const badRate=teachers.find(t=>Number.isNaN(t.lessonPrice));
  if(badRate){
    tab(true);renderTeachers(badRate.id);
    $('teachers').querySelector('[open] [name=lessonPrice]').focus();
    status('Укажите цену от 1 до 9 999 999 ₽ целыми рублями или оставьте поле пустым.');return;
  }
  const empty=data.reviews.find(r=>!r.text.trim()&&!r.image);
  if(empty){tab(false);renderReviews(empty.id);status('Введите текст отзыва или добавьте изображение.');return}
  if(new Blob([JSON.stringify(data)]).size>4300000){status('Общий размер данных слишком большой. Уменьшите изображения.');return}
  $('editor').inert=true;$('logout').disabled=true;status('Сохраняем…');
  try{
    const result=await api('content','PUT',{...data,teachers});
    data.version=result.version;dirty=false;status('Сохранено. Обновите страницу сайта, чтобы увидеть изменения.');
  }catch(e){status(e.message)}
  finally{$('editor').inert=false;$('logout').disabled=false}
};
$('logout').onclick=async()=>{if(dirty&&!confirm('Несохранённые изменения пропадут. Выйти?'))return;try{await api('logout','POST',{});}catch(e){if(standalone){status('Выход не подтверждён. Закройте браузер.');return}}token='';data=null;dirty=false;$('editor').hidden=true;$('logout').hidden=true;$('login').hidden=false;status('');};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
