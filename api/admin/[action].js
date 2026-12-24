import {randomBytes,timingSafeEqual,createHash,createHmac} from 'node:crypto';
import {validate} from '../../server/schema.mjs';
import {readContent,writeContent,send} from '../../server/store.mjs';
const password=process.env.ADMIN_PASSWORD;
const hash=x=>createHash('sha256').update(x).digest();
const matches=(a,b)=>typeof a==='string'&&timingSafeEqual(hash(a),hash(b));
const sign=x=>createHmac('sha256',password).update('vedrushaa:session:'+x).digest('hex');
let attempts=[];
export default async function handler(req,res){
  const error=(code,message)=>send(res,code,{error:message});
  if(!password||password.length<16||!process.env.BLOB_READ_WRITE_TOKEN)return error(503,'Вход не настроен для этой версии сайта');
  if(req.headers['x-vedrushaa-admin']!=='1'||!req.headers['content-type']?.startsWith('application/json'))return error(403,'Доступ запрещён');
  const action=req.query.action;
  if(action==='login'&&req.method==='POST'){
    attempts=attempts.filter(t=>t>Date.now()-60000);
    if(attempts.length>=8)return error(429,'Попробуйте через минуту');
    if(!matches(req.body?.password,password)){attempts.push(Date.now());return error(401,'Неверный пароль')}
    const id=(Date.now()+3600000)+'-'+randomBytes(24).toString('hex');
    return send(res,200,{token:id+'.'+sign(id)});
  }
  const [id,sig]=(req.headers.authorization||'').replace(/^Bearer /,'').split('.');
  if(!matches(sig,sign(id))||!(Number(id.split('-')[0])>Date.now()))return error(401,'Сессия истекла. Войдите снова');
  if(action==='logout'&&req.method==='POST')return send(res,200,{ok:true});
  if(action!=='content')return error(404,'Не найдено');
  try{
    if(req.method==='GET')return send(res,200,await readContent());
    if(req.method!=='PUT')return error(405,'Метод недоступен');
    let data;
    try{data=validate(req.body)}catch{return error(400,'Проверьте поля и размер файлов')}
    const version=await writeContent(data,req.body.version);
    if(!version)return error(409,'Данные уже изменены. Скопируйте свои правки и обновите страницу.');
    send(res,200,{ok:true,version});
  }catch{error(503,'Хранилище недоступно. Повторите сохранение позже.')}
}
