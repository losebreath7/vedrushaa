import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {readFile} from 'node:fs/promises';
import {seed,withRates} from './schema.mjs';
const file='site/content.json';
// Compression may turn the quoted Blob ETag into a weak HTTP validator.
const revision=tag=>tag.replace(/^W\//,'').replace(/^"|"$/g,'');
export async function readContent(){
  const item=process.env.BLOB_READ_WRITE_TOKEN ? await get(file,{access:'private',useCache:false}) : null;
  if(item) return {...withRates(await new Response(item.stream).json()),version:revision(item.blob.etag)};
  const reviews=JSON.parse(await readFile(process.cwd()+'/dist/feedback.json','utf8'));
  return withRates({...seed,reviews,version:'initial'});
}
export async function writeContent(data,version){
  if(!version||typeof version!=='string')return null;
  try{
    const options=version==='initial'?{allowOverwrite:false}:{allowOverwrite:true,ifMatch:revision(version)};
    const result=await put(file,JSON.stringify(data),{access:'private',addRandomSuffix:false,contentType:'application/json',...options});
    return revision(result.etag);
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
