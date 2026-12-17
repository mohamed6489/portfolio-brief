import { useEffect,useRef,useState } from 'react';
import { formatBytes } from '../uploads';

function Preview({file}:{file:File}) {
  const [url,setUrl]=useState('');
  useEffect(()=>{
    if(!file.type.startsWith('image/'))return;
    const objectUrl=URL.createObjectURL(file);
    setUrl(objectUrl);
    return()=>URL.revokeObjectURL(objectUrl);
  },[file]);
  return url?<img src={url} alt="" loading="lazy"/>:null;
}
type Props={id:string;label:string;accept:string;files:File[];error?:string;onPick:(files:File[])=>void;onRemove:(index:number)=>void};
export function FileUpload({id,label,accept,files,error,onPick,onRemove}:Props){
  const input=useRef<HTMLInputElement>(null);
  const [drag,setDrag]=useState(false);
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    <div className={'drop'+(drag?' over':'')} onDragOver={e=>{e.preventDefault();setDrag(true);}}
      onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);onPick(Array.from(e.dataTransfer.files));}}>
      <input className="upload-input" type="file" id={id} aria-label={label} accept={accept} ref={input} multiple
        onChange={e=>{onPick(Array.from(e.target.files||[]));e.target.value='';}}/>
      <label htmlFor={id} tabIndex={0} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.current?.click();}}}>
        <span className="uploadicon" aria-hidden="true">↑</span>
        <strong>اختار الملفات أو اسحبها هنا</strong>
        <small className="hint">10 MB للملف • 20 MB إجمالي الإرسال</small>
      </label>
    </div>
    {files.length>0&&<div className="files">
      {files.map((file,i)=><div key={file.name+'_'+file.size+'_'+file.lastModified} className="file">
        <Preview file={file}/><div className="filename">{file.name}<small>{formatBytes(file.size)}</small></div>
        <button type="button" className="ghost" aria-label={'حذف '+file.name} onClick={()=>onRemove(i)}>حذف</button>
      </div>)}
    </div>}
    {error&&<div className="error" role="alert">{error}</div>}
  </div>;
}
