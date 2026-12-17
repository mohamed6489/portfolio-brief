import type { Uploads } from './types';

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_TOTAL_BYTES = 20 * 1024 * 1024;
export const MAX_GROUP_FILES = 10;
const ALLOWED = /\.(jpe?g|png|webp|gif|heic|heif|avif|svg|pdf|docx?|xlsx|csv|pptx)$/i;
const IMAGES = /\.(jpe?g|png|webp|gif|heic|heif|avif|svg)$/i;

export const allSize = (uploads: Uploads) => Object.values(uploads).flat().reduce((sum,file)=>sum+file.size,0);
export const allCount = (uploads: Uploads) => Object.values(uploads).flat().length;
export const formatBytes = (bytes: number) => bytes < 1024*1024 ? `${Math.max(1,Math.round(bytes/1024))} KB` : `${(bytes/1024/1024).toFixed(1)} MB`;
function isAccepted(file:File,accept:string){
  if(!ALLOWED.test(file.name))return false;
  return accept.split(',').some(raw=>{
    const type=raw.trim().toLowerCase();
    return type==='image/*'?IMAGES.test(file.name):file.name.toLowerCase().endsWith(type);
  });
}
export function appendFiles(uploads:Uploads,id:string,files:File[],accept:string): {uploads:Uploads; error:string} {
  const existing=[...(uploads[id]||[])];let total=allSize(uploads);const errors=new Set<string>();
  for(const file of files){
    if(!isAccepted(file,accept)){errors.add('نوع ملف غير مناسب.');continue;}
    if(file.size>MAX_FILE_BYTES){errors.add('الحد الأقصى 10 MB للملف.');continue;}
    if(existing.some(x=>x.name===file.name&&x.size===file.size&&x.lastModified===file.lastModified))continue;
    if(existing.length>=MAX_GROUP_FILES){errors.add('الحد الأقصى 10 ملفات في المجموعة.');continue;}
    if(total+file.size>MAX_TOTAL_BYTES){errors.add('الحد الأقصى لجميع الملفات 20 MB.');continue;}
    total+=file.size;existing.push(file);
  }
  return{uploads:{...uploads,[id]:existing},error:[...errors].join(' ')};
}
export function filterUploads(uploads:Uploads,allowed:Set<string>):Uploads{
  return Object.fromEntries(Object.entries(uploads).filter(([id,files])=>allowed.has(id)&&files.length));
}
