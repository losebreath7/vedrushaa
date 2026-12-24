import {drawReview} from '../paper-crumple/src/layout.js';
'use strict';
const $=id=>document.getElementById(id);
let token='',data=null,dirty=false;
function status(s){$('status').textContent=s;}
async function api(url,method='GET',body){const r=await fetch('/api/admin/'+url,{method,headers:{'Content-Type':'application/json','X-Vedrushaa-Admin':'1',Authorization:'Bearer '+token},...(body===undefined?{}:{body:JSON.stringify(body)})});let b;try{b=await r.json();}catch{throw Error('API недоступен');}if(!r.ok)throw Error(b.error||'Ошибка');return b;}
function el(tag,text){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;return x;}
function field(parent,obj,key,title,max,multi=false){const label=el('label',title),input=el(multi?'textarea':'input');input.value=obj[key]||'';input.maxLength=max;input.addEventListener('input',()=>{obj[key]=input.value;dirty=true;});label.append(input);parent.append(label);return input;}
function renderTeachers(){const root=$('teachers');root.replaceChildren();data.teachers.forEach((t,i)=>{const item=el('details');item.className='item';const title=el('summary',String(i+1).padStart(2,'0')+' / '+t.name);item.append(title);const grid=el('div');grid.className='fields';for(const [key,label,max,multi] of [['name','Имя',40],['level','Уровень английского',180],['experience','Опыт',180],['education','Образование',180],['style','Стиль преподавания',180,true],['specialization','Специализация',180,true],['students','Уровни учеников',180,true]])field(grid,t,key,label,max,multi);item.append(grid);root.append(item);});}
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
function tab(teachers){$('teachers').hidden=!teachers;$('reviews').hidden=teachers;$('teachers-tab').classList.toggle('selected',teachers);$('reviews-tab').classList.toggle('selected',!teachers);}
$('teachers-tab').onclick=()=>tab(true);$('reviews-tab').onclick=()=>tab(false);
$('login-form').onsubmit=async e=>{e.preventDefault();if(location.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(location.hostname)){status('Для входа нужен HTTPS или локальный SSH-туннель.');return;}try{token=(await api('login','POST',{password:$('password').value})).token;$('password').value='';data=await api('content');renderTeachers();renderReviews();tab(location.hash!=='#reviews');$('login').hidden=true;$('editor').hidden=false;$('logout').hidden=false;status('');}catch(e){status(e.message);}};
$('add').onclick=()=>{
  if(data.reviews.length>=50){status('Максимум 50 отзывов');return}
  const id=crypto.randomUUID();
  data.reviews.unshift({id,author:'',text:'',image:'',visible:true});
  dirty=true;status('');renderReviews(id);
};
$('save').onclick=async()=>{
  const empty=data.reviews.find(r=>!r.text.trim()&&!r.image);
  if(empty){tab(false);renderReviews(empty.id);status('Введите текст отзыва или добавьте изображение.');return}
  if(new Blob([JSON.stringify(data)]).size>4300000){status('Общий размер данных слишком большой. Уменьшите изображения.');return}
  $('editor').inert=true;$('logout').disabled=true;status('Сохраняем…');
  try{
    const result=await api('content','PUT',data);
    data.version=result.version;dirty=false;status('Сохранено. Обновите страницу сайта, чтобы увидеть изменения.');
  }catch(e){status(e.message)}
  finally{$('editor').inert=false;$('logout').disabled=false}
};
$('logout').onclick=async()=>{if(dirty&&!confirm('Несохранённые изменения пропадут. Выйти?'))return;try{await api('logout','POST',{});}catch{}token='';data=null;dirty=false;$('editor').hidden=true;$('logout').hidden=true;$('login').hidden=false;status('');};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
