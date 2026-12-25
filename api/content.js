import {readContent,send} from '../server/store.mjs';
export default async function handler(req,res){
  if(req.method!=='GET')return send(res,405,{});
  try{
    const {teachers,reviews}=await readContent();
    send(res,200,{teachers:teachers.filter(t=>t.visible!==false),reviews:reviews.filter(r=>r.visible)});
  }catch{send(res,503,{error:'Не удалось загрузить данные сайта'});}
}
