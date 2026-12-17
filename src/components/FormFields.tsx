import type { ChangeEvent, ReactNode } from 'react';
import type { Answers, FieldSpec, Spec, Uploads } from '../types';
import { isActive } from '../schema';
import { FileUpload } from './FileUpload';
import { ColorPalette } from './ColorPalette';

export type FieldActions = {
  answers:Answers;uploads:Uploads;errors:Record<string,string>;uploadErrors:Record<string,string>;
  setValue:(id:string,value:string)=>void;
  onPick:(field:FieldSpec,files:File[])=>void;
  onRemoveFile:(id:string,index:number)=>void;
  addRepeat:(type:'brands'|'cases')=>void;
  removeRepeat:(type:'brands'|'cases',id:string)=>void;
  repeatCounts:{brands:number;cases:number};
};
function TextField({field,actions}:{field:FieldSpec;actions:FieldActions}) {
  const value=actions.answers[field.id]||'',error=actions.errors[field.id],hintId=field.hint?field.id+'_hint':undefined;
  const errorId=error?field.id+'_error':undefined;
  const description=[hintId,errorId].filter(Boolean).join(' ')||undefined;
  const onChange=(e:ChangeEvent<HTMLInputElement|HTMLTextAreaElement|HTMLSelectElement>)=>actions.setValue(field.id,e.target.value);
  const common={id:field.id,value,onChange,required:field.required,'aria-invalid':error?true:undefined,'aria-describedby':description};
  return <div className="field">
    <label htmlFor={field.id}>{field.label}{field.required&&<span className="req"> *</span>}</label>
    {field.kind==='textarea'?<textarea {...common} placeholder={field.placeholder} maxLength={15000}/>:
      field.kind==='select'?<select {...common}><option value="">اختار لو حابب</option>{field.options?.map(v=><option key={v} value={v}>{v}</option>)}</select>:
      <input {...common} type={['email','tel'].includes(field.kind)?field.kind:'text'} placeholder={field.placeholder} maxLength={15000} dir={['email','tel'].includes(field.kind)?'ltr':undefined}/>}
    {field.hint&&<small className="hint" id={hintId}>{field.hint}</small>}
    {error&&<div className="form-error" id={errorId} role="alert">{error}</div>}
  </div>;
}
function Chips({field,actions}:{field:FieldSpec;actions:FieldActions}){
  const selected=(actions.answers[field.id]||'').split(' | ').filter(Boolean);
  return <div className="field">
    <label id={field.id+'_label'}>{field.label}</label>
    <div className="chips" role="group" aria-labelledby={field.id+'_label'} id={field.id}>
      {field.options?.map(v=><label key={v}><input type="checkbox" checked={selected.includes(v)}
        onChange={e=>actions.setValue(field.id,e.target.checked?[...selected,v].join(' | '):selected.filter(x=>x!==v).join(' | '))}/><span>{v}</span></label>)}
    </div>
    {field.hint&&<small className="hint">{field.hint}</small>}
  </div>;
}
function Field({field,actions}:{field:FieldSpec;actions:FieldActions}){
  if(!isActive(field,actions.answers))return null;
  if(field.kind==='upload')return <FileUpload id={field.id} label={field.label} accept={field.accept||'image/*'} files={actions.uploads[field.id]||[]}
    error={actions.uploadErrors[field.id]} onPick={files=>actions.onPick(field,files)} onRemove={index=>actions.onRemoveFile(field.id,index)}/>;
  if(field.kind==='chips')return <Chips field={field} actions={actions}/>;
  if(field.kind==='colors')return null;
  return <TextField field={field} actions={actions}/>;
}
function renderItem(item:Spec,actions:FieldActions):ReactNode{
  if(!isActive(item,actions.answers))return null;
  switch(item.kind){
    case 'row':return <div className="grid">{item.fields.filter(f=>isActive(f,actions.answers)).map(f=><Field key={f.id} field={f} actions={actions}/>)}</div>;
    case 'heading':return <><h3 className="group-title">{item.title}</h3>{item.hint&&<p className="subtle">{item.hint}</p>}</>;
    case 'optional':return <details className="optional"><summary>{item.title}</summary><div>{item.hint&&<p className="subtle">{item.hint}</p>}<FormFields items={item.items} actions={actions}/></div></details>;
    case 'repeat':return <div className="repeat">
      <div className="repeathead"><h3>{item.repeatType==='brands'?'براند':'مشروع'} {item.index+1}</h3>
        <button type="button" className="ghost" aria-label={'حذف '+(item.repeatType==='brands'?'براند':'مشروع')+' '+(item.index+1)} onClick={()=>actions.removeRepeat(item.repeatType,item.id)}>حذف</button></div>
      <FormFields items={item.items} actions={actions}/>
    </div>;
    case 'add':return <button type="button" className="add" disabled={actions.repeatCounts[item.repeatType]>=8} onClick={()=>actions.addRepeat(item.repeatType)}>+ إضافة {item.repeatType==='brands'?'براند':'مشروع'}</button>;
    case 'metrics':return <div className="metric-grid">
      <small>المؤشر</small><small>قبل</small><small>بعد</small>
      {item.fields.map(m=><MetricRow key={m.before.id} label={m.label} before={m.before} after={m.after} actions={actions}/>)}
    </div>;
    case 'branding':return <ColorPalette primary={actions.answers.brand_primary_color||''} text={actions.answers.brand_text_color||''}
      name={actions.answers.name||''} setValue={actions.setValue}/>;
    default:return <Field field={item} actions={actions}/>;
  }
}
function MetricRow({label,before,after,actions}:{label:string;before:FieldSpec;after:FieldSpec;actions:FieldActions}){
  return <><span className="metric-name">{label}</span><Field field={before} actions={actions}/><Field field={after} actions={actions}/></>;
}
function itemKey(item:Spec,i:number){
  if(item.kind==='repeat')return item.repeatType+'_'+item.id;
  if('id' in item)return item.id;
  if(item.kind==='optional'||item.kind==='heading')return item.kind+item.title;
  if(item.kind==='row'||item.kind==='branding')return item.kind+item.fields.map(x=>x.id).join('_');
  if(item.kind==='metrics')return item.kind+item.fields.map(x=>x.before.id).join('_');
  return item.kind+'_'+i;
}
export function FormFields({items,actions}:{items:Spec[];actions:FieldActions}){
  return <>{items.map((item,i)=><Item key={itemKey(item,i)} item={item} actions={actions}/>)}</>;
}
function Item({item,actions}:{item:Spec;actions:FieldActions}){return renderItem(item,actions);}
