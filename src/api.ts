import type { Answers, Uploads } from './types';

const LIVE_ENDPOINT='https://script.google.com/macros/s/AKfycbydIyw4bGiXGsNvW3Ts8Q02RQqll7uKAGoWyS-RfsvEH2vt5-qEin-q7lJ0ZOniQhzb/exec';
const ENDPOINT=import.meta.env.VITE_APPS_SCRIPT_URL || LIVE_ENDPOINT;
export type Payload = {access:string;consent:boolean;answers:Answers;labels:Answers;uploads:Uploads};
type EncodedFile={name:string;type:string;data:string};

export class SubmissionError extends Error {
  constructor(public code: 'invalid_access'|'rejected'|'uncertain'|'configuration'|'file_error',message:string){super(message);}
}

function encodeFile(file:File):Promise<EncodedFile>{
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>{
      if(typeof reader.result!=='string')return reject(new SubmissionError('file_error','مش قادرين نقرا ملف من الملفات.'));
      resolve({name:file.name,type:file.type,data:reader.result.split(',',2)[1]||''});
    };
    reader.onerror=()=>reject(new SubmissionError('file_error','مش قادرين نقرا ملف من الملفات.'));
    reader.onabort=reader.onerror;
    reader.readAsDataURL(file);
  });
}
export async function submitBrief(payload:Payload):Promise<{id:string}>{
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(ENDPOINT))
    throw new SubmissionError('configuration','الفورم لسه مش مربوط بـ Google Drive. تواصل مع صاحب الموقع.');
  const uploads:Record<string,EncodedFile[]>={};
  for(const [id,files] of Object.entries(payload.uploads))uploads[id]=await Promise.all(files.map(encodeFile));
  const body=JSON.stringify({...payload,uploads});
  let response:Response;
  try {
    response=await fetch(ENDPOINT,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'text/plain;charset=UTF-8'},body});
  }catch{
    throw new SubmissionError('uncertain','لم نقدر نأكد الاستلام. تواصل مع صاحب الموقع قبل إعادة المحاولة.');
  }
  let result:unknown;
  try { result=await response.json(); }
  catch { throw new SubmissionError('uncertain','لم نقدر نأكد الاستلام. تواصل مع صاحب الموقع قبل إعادة المحاولة.'); }
  if(!result||typeof result!=='object')throw new SubmissionError('uncertain','لم نقدر نأكد الاستلام. تواصل مع صاحب الموقع.');
  const r=result as Record<string,unknown>;
  if(r.ok===true&&typeof r.id==='string'&&r.id.trim())return{id:r.id};
  if(r.error==='Invalid access code.')throw new SubmissionError('invalid_access','لينك الإرسال أو الكود مش صحيح. تواصل مع صاحب الموقع.');
  throw new SubmissionError('rejected','السيرفر رفض الإرسال. راجع البيانات والملفات أو تواصل مع صاحب الموقع.');
}
