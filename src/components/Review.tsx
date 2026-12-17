import type { ActiveField,Answers,Step,Uploads } from '../types';
import { allSize,allCount,formatBytes } from '../uploads';
import { normalizeColor } from './ColorPalette';

export function Review({steps,fields,answers,uploads,onEdit}:{steps:Step[];fields:ActiveField[];answers:Answers;uploads:Uploads;onEdit:(step:number)=>void}){
  return <div className="review" aria-label="مراجعة إجاباتك">
    <h3>راجع إجاباتك</h3>
    {steps.map((step,i)=>{
      const entries=fields.filter(f=>f.step===i&&f.field.kind!=='upload'&&answers[f.id]?.trim());
      const files=fields.filter(f=>f.step===i&&f.field.kind==='upload'&&uploads[f.id]?.length);
      return <div key={step.title}>
        <div className="reviewsection"><h3>{step.title}</h3>{i<4&&<button className="ghost" type="button" onClick={()=>onEdit(i)}>تعديل</button>}</div>
        {!entries.length&&!files.length&&<p className="empty-note">مفيش بيانات مضافة</p>}
        {entries.map(f=>{
          const value=answers[f.id],hex=f.field.kind==='colors'?normalizeColor(value):'';
          return <div key={f.id} className="reviewrow"><small>{f.label}</small>
            <div className="answer-text">{hex?<><span className="review-swatch" aria-hidden="true" style={{background:hex}}/><span className="review-color-code">{hex}</span></>:value}</div></div>;
        })}
        {files.map(f=><div key={f.id} className="reviewrow"><small>{f.label}</small><div>{uploads[f.id].map(x=>x.name).join('، ')}</div></div>)}
      </div>;
    })}
    <p className="notice">{allCount(uploads)} ملف جاهز للإرسال{allCount(uploads)>0?' • '+formatBytes(allSize(uploads)):''} — تقدر ترجع لأي خطوة وتعدل.</p>
  </div>;
}
