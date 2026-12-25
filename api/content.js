import {publicContent} from '../server/schema.mjs';
import {readContent,send} from '../server/store.mjs';
export default async function handler(req,res){
  if(req.method!=='GET')return send(res,405,{});
  try{
    send(res,200,publicContent(await readContent()));
  }catch{send(res,503,{error:'Не удалось загрузить данные сайта'});}
}
