import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {readFile} from 'node:fs/promises';
import {seed} from './schema.mjs';
const file='site/content.json';
export async function readContent(){
  const item=process.env.BLOB_READ_WRITE_TOKEN ? await get(file,{access:'private',useCache:false}) : null;
  if(item) return {...await new Response(item.stream).json(),version:item.blob.etag};
  const reviews=JSON.parse(await readFile(process.cwd()+'/dist/feedback.json','utf8'));
  return {...seed,reviews,version:'initial'};
}
export async function writeContent(data,version){
  if(!version||typeof version!=='string')return null;
  try{
    const options=version==='initial'?{allowOverwrite:false}:{allowOverwrite:true,ifMatch:version};
    const result=await put(file,JSON.stringify(data),{access:'private',addRandomSuffix:false,contentType:'application/json',...options});
    return result.etag;
  }catch(error){
    if(error instanceof BlobPreconditionFailedError||/already exists/i.test(error.message))return null;
    throw error;
  }
}
export function send(res,code,body){
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.statusCode=code;
  res.end(JSON.stringify(body));
}
