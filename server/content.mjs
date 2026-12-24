import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
const dir=process.env.CONTENT_DIR||path.join(process.env.HOME,'.vedrushaa-content');
const file=path.join(dir,'content.json');
const password=process.env.ADMIN_PASSWORD;
if(!password||password.length<16)throw Error('Set ADMIN_PASSWORD (at least 16 characters)');
const seed={"teachers":[{"id":0,"name":"Кейт","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":1,"name":"NEO","experience":"5+ лет опыта","education":"TKT","level":"C1","style":"Коммуникативный подход","specialization":"Бизнес-английский\nПодготовка к IELTS и Cambridge","students":"Работает со всеми уровнями"},{"id":2,"name":"Арин","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":3,"name":"Ирада","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":4,"name":"Полина","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":5,"name":"Рима","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":6,"name":"Джули","experience":"","education":"","level":"","style":"","specialization":"","students":""},{"id":7,"name":"Лиона","experience":"","education":"","level":"","style":"","specialization":"","students":""}],"reviews":[]};
await fs.mkdir(dir,{recursive:true,mode:0o700});
let data;
try{data=JSON.parse(await fs.readFile(file,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;seed.reviews=JSON.parse(await fs.readFile(new URL('../dist/feedback.json',import.meta.url),'utf8'));data=seed;await fs.writeFile(file,JSON.stringify(data),{mode:0o600,flag:'wx'});}
const sessions=new Map();let attempts=[];
const hash=x=>crypto.createHash('sha256').update(x).digest();
const validPassword=x=>typeof x==='string'&&crypto.timingSafeEqual(hash(x),hash(password));
function send(res,code,value){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}
async function body(req,limit){let n=0,buf=[];for await(const chunk of req){n+=chunk.length;if(n>limit)throw Error('Слишком большой запрос');buf.push(chunk);}return JSON.parse(Buffer.concat(buf).toString());}
const str=(v,max)=>{if(typeof v!=='string'||v.length>max)throw Error('Недопустимый текст');return v.trim();};
function validate(d){
 if(!d||!Array.isArray(d.teachers)||d.teachers.length!==8||!Array.isArray(d.reviews)||d.reviews.length>50)throw Error('Неверные данные');
 const teachers=seed.teachers.map(s=>{const t=d.teachers.find(x=>x.id===s.id);if(!t)throw Error('Нет преподавателя');const o={id:s.id};for(const k of ['name','experience','education','level','style','specialization','students'])o[k]=str(t[k],k==='name'?40:180);if(!o.name)throw Error('Имя обязательно');return o;});
 const reviews=d.reviews.map(r=>{const image=str(r.image||'',1400000);if(image&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(image))throw Error('Допустимы PNG, JPEG, WebP');const text=str(r.text||'',600);if(!text&&!image)throw Error('Добавьте текст или изображение');return {id:str(r.id,64),author:str(r.author||'',60),text,image,note:str(r.note||'',80),mark:Array.isArray(r.mark)&&r.mark.length===5&&r.mark.slice(0,4).every(Number.isFinite)?[...r.mark.slice(0,4),!!r.mark[4]]:null,visible:r.visible===true};});
 if(new Set(reviews.map(r=>r.id)).size!==reviews.length)throw Error('Повтор ID');
 return {teachers,reviews};
}
let queue=Promise.resolve();
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost').pathname;
 try{
 if(req.method==='GET'&&url==='/api/content')return send(res,200,{teachers:data.teachers,reviews:data.reviews.filter(r=>r.visible)});
 if(!url.startsWith('/api/admin/'))return send(res,404,{error:'Not found'});
 if(req.method!=='GET'&&(req.headers['x-vedrushaa-admin']!=='1'||!req.headers['content-type']?.startsWith('application/json')))return send(res,403,{error:'Forbidden'});
 if(url==='/api/admin/login'&&req.method==='POST'){
  attempts=attempts.filter(t=>Date.now()-t<60000);if(attempts.length>=8)return send(res,429,{error:'Попробуйте через минуту'});
  attempts.push(Date.now());const b=await body(req,4096);if(!validPassword(b.password))return send(res,401,{error:'Неверный пароль'});
  for(const [k,v] of sessions)if(v<Date.now())sessions.delete(k);
  if(sessions.size>=100)sessions.delete(sessions.keys().next().value);
  const token=crypto.randomBytes(32).toString('hex');sessions.set(token,Date.now()+3600000);return send(res,200,{token});
 }
 const token=(req.headers.authorization||'').replace(/^Bearer /,'');
 if(!(sessions.get(token)>Date.now()))return send(res,401,{error:'Войдите снова'});
 if(url==='/api/admin/content'&&req.method==='GET')return send(res,200,data);
 if(url==='/api/admin/logout'&&req.method==='POST'){sessions.delete(token);return send(res,200,{ok:true});}
 if(url==='/api/admin/content'&&req.method==='PUT'){
  const next=validate(await body(req,75*1024*1024));
  const task=queue.then(async()=>{const tmp=file+'.tmp';await fs.writeFile(tmp,JSON.stringify(next),{mode:0o600});await fs.rename(tmp,file);data=next;});
  queue=task.catch(()=>{});await task;return send(res,200,{ok:true});
 }
 return send(res,404,{error:'Not found'});
 }catch(e){return send(res,400,{error:'Не удалось обработать запрос. Проверьте поля и размер файлов.'});}
});
server.requestTimeout=30000;server.listen(Number(process.env.PORT||8096),'127.0.0.1',()=>console.log('Content API ready'));
