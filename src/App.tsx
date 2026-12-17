import { useEffect,useMemo,useRef,useState } from 'react';
import type { FormEvent } from 'react';
import { loadDraft,persistDraft,clearDraft,makeId,readInviteKey } from './draft';
import { activeFields,buildSteps } from './schema';
import { appendFiles,filterUploads } from './uploads';
import { SubmissionError,submitBrief } from './api';
import { FormFields } from './components/FormFields';
import type { FieldActions } from './components/FormFields';
import { Review } from './components/Review';
import { Progress } from './components/Progress';
import type { Answers,FieldSpec,Uploads } from './types';
import { normalizeColor } from './components/ColorPalette';

export default function App(){
  const [draft,setDraft]=useState(loadDraft),[uploads,setUploads]=useState<Uploads>({});
  const [step,setStep]=useState(0),[errors,setErrors]=useState<Record<string,string>>({}),[uploadErrors,setUploadErrors]=useState<Record<string,string>>({});
  const [dirty,setDirty]=useState(false),[storageOk,setStorageOk]=useState(true);
  const [inviteKey]=useState(readInviteKey),[manualAccess,setManualAccess]=useState(''),[showAccess,setShowAccess]=useState(!inviteKey);
  const [consent,setConsent]=useState(false),[busy,setBusy]=useState(false),[status,setStatus]=useState(''),[statusError,setStatusError]=useState(false);
  const [submitted,setSubmitted]=useState<string|null>(null);
  const pendingSubmit=useRef(false),focusId=useRef<string|null>(null),stepHeading=useRef<HTMLHeadingElement>(null),lastStep=useRef(0);
  const steps=useMemo(()=>buildSteps(draft),[draft]);
  const fields=useMemo(()=>activeFields(steps,draft),[steps,draft]);
  const allowedUploads=useMemo(()=>new Set(fields.filter(f=>f.field.kind==='upload').map(f=>f.id)),[fields]);
  const activeUploads=useMemo(()=>filterUploads(uploads,allowedUploads),[uploads,allowedUploads]);
  useEffect(()=>{if(dirty&&!submitted)setStorageOk(persistDraft(draft));},[draft,dirty,submitted]);
  useEffect(()=>{
    if(focusId.current){const el=document.getElementById(focusId.current);if(el){el.closest('details')?.setAttribute('open','');el.focus();el.scrollIntoView({block:'center',behavior:'auto'});}focusId.current=null;}
    else if(lastStep.current!==step){stepHeading.current?.focus({preventScroll:true});if(window.scrollY>100)stepHeading.current?.scrollIntoView({block:'start',behavior:'auto'});}
    lastStep.current=step;
  },[step,errors]);
  function setValue(id:string,value:string){
    setDirty(true);
    setDraft(d=>({ ...d,answers:{...d.answers,[id]:value} }));
    setErrors(e=>{if(!e[id])return e;const n={...e};delete n[id];return n;});
  }
  function onPick(field:FieldSpec,files:File[]){
    // All uploads remain on the device until the final submit.
    const result=appendFiles(activeUploads,field.id,files,field.accept||'image/*');
    setUploads(result.uploads);setUploadErrors(e=>({...e,[field.id]:result.error}));
  }
  function onRemoveFile(id:string,index:number){
    setUploads(u=>({...u,[id]:(u[id]||[]).filter((_,i)=>i!==index)}));
    setUploadErrors(e=>({...e,[id]:''}));
  }
  function addRepeat(type:'brands'|'cases'){
    setDirty(true);setDraft(d=>d[type].length>=8?d:{...d,[type]:[...d[type],makeId()]});
  }
  function removeRepeat(type:'brands'|'cases',id:string){
    if(!window.confirm('حذف البيانات والملفات الخاصة بالعنصر؟'))return;
    const prefix=(type==='brands'?'brand':'case')+id+'_';
    setDirty(true);
    setDraft(d=>({...d,[type]:d[type].filter(x=>x!==id),answers:Object.fromEntries(Object.entries(d.answers).filter(([k])=>!k.startsWith(prefix)))}));
    setUploads(u=>Object.fromEntries(Object.entries(u).filter(([k])=>!k.startsWith(prefix))));
  }
  const actions:FieldActions={answers:draft.answers,uploads:activeUploads,errors,uploadErrors,setValue,onPick,onRemoveFile,addRepeat,removeRepeat,repeatCounts:{brands:draft.brands.length,cases:draft.cases.length}};
  function validate(through:number,includeSubmit=false){
    const next:Record<string,string>={};let invalidStep:number|null=null;
    for(const f of fields){
      if(f.step>through || f.field.kind==='upload')continue;
      const value=(draft.answers[f.id]||'').trim();
      let message='';
      if(f.field.required&&!value)message='من فضلك اكتب البيانات المطلوبة.';
      else if(f.field.kind==='email'&&value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))message='اكتب بريد إلكتروني صحيح.';
      else if(f.field.kind==='colors'&&value&&!normalizeColor(value))message='اختار لون صحيح من اللوحة.';
      if(message){next[f.id]=message;invalidStep??=f.step;}
    }
    if(includeSubmit){
      if(showAccess&&!manualAccess.trim()){next.access='اكتب كود الإرسال اللي وصلك.';invalidStep??=4;}
      if(!consent){next.consent='لازم توافق على مشاركة البيانات قبل الإرسال.';invalidStep??=4;}
    }
    if(Object.keys(next).length){
      focusId.current=Object.keys(next)[0];setErrors(next);setStep(invalidStep??step);
      setStatus('من فضلك راجع الحقول المطلوبة.');setStatusError(true);return false;
    }
    setErrors({});return true;
  }
  function navigate(index:number){
    if(busy||submitted||index<0||index>=steps.length)return;
    if(index>step&&!validate(index-1))return;
    setStep(index);setStatus('');setStatusError(false);
  }
  async function send(){
    if(pendingSubmit.current||!validate(steps.length-1,true))return;
    pendingSubmit.current=true;setBusy(true);setStatus('جاري إرسال البيانات والملفات…');setStatusError(false);
    const answers:Answers={},labels:Answers={};
    for(const f of fields){
      if(f.field.kind==='upload')continue;
      const value=(draft.answers[f.id]||'').trim();
      if(value){answers[f.id]=value;labels[f.id]=f.label;}
    }
    try {
      const result=await submitBrief({access:showAccess?manualAccess.trim():inviteKey,consent,answers,labels,uploads:activeUploads});
      setSubmitted(result.id);clearDraft();setStatus('');setUploads({});
    }catch(err){
      if(err instanceof SubmissionError){
        if(err.code==='invalid_access'){setShowAccess(true);setManualAccess('');focusId.current='access';setErrors({access:'استخدم لينك دعوة صحيح أو كود الإرسال.'});}
        setStatus(err.message);
      }else setStatus('لم نقدر نأكد الاستلام. تواصل مع صاحب الموقع قبل إعادة المحاولة.');
      setStatusError(true);
    }finally {pendingSubmit.current=false;setBusy(false);}
  }
  function handleSubmit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(busy||submitted)return;
    if(step===steps.length-1)void send();else navigate(step+1);
  }
  const current=steps[step];
  const savedStatus=submitted?'تم الإرسال':dirty?(storageOk?'✓ المسودة محفوظة':'الحفظ المحلي غير متاح'):'مسودة على جهازك';
  return <main className="shell">
    <header><div className="brand"><span className="mark">P.</span><span>تجهيز الموقع الشخصي<br/><span className="eyebrow">PORTFOLIO BRIEF</span></span></div><small role="status">{savedStatus}</small></header>
    <div className="intro"><div className="eyebrow">THE PERSON BEHIND THE NUMBERS</div><h1>خلينا نعرفك أكتر<span style={{color:'var(--accent)'}}>.</span></h1><p className="muted">احكيلنا عن نفسك وشغلك بطريقتك. الأسئلة اللي عليها نجمة بس هي المطلوبة، والباقي حسب المتاح.</p></div>
    <div className="layout">
      <Progress steps={steps} current={step} busy={busy||!!submitted} onNavigate={navigate}/>
      {submitted?<section className="panel success-screen" role="status">
        <div className="success-icon" aria-hidden="true">✓</div><div className="eyebrow">SUBMISSION COMPLETE</div>
        <h2>وصلت بياناتك بنجاح!</h2><p>شكرًا ليك. رقم الإرسال:</p><span className="reference-id">{submitted}</span>
      </section>:<form className="panel" noValidate onSubmit={handleSubmit} aria-busy={busy}>
        <fieldset disabled={busy} className="form-fieldset">
          <section>
            <div className="eyebrow">STEP {String(step+1).padStart(2,'0')} / {String(steps.length).padStart(2,'0')}</div>
            <h2 tabIndex={-1} ref={stepHeading}>{current.title}</h2><p className="desc">{current.description}</p>
            <FormFields items={current.items} actions={actions}/>
            {step===steps.length-1&&<>
              <Review steps={steps} fields={fields} answers={draft.answers} uploads={activeUploads} onEdit={navigate}/>
              {showAccess&&<div className="field"><label htmlFor="access">كود الإرسال <span className="req">*</span></label>
                <input id="access" type="password" autoComplete="off" value={manualAccess} onChange={e=>setManualAccess(e.target.value)} required aria-invalid={!!errors.access}/>
                <small className="hint">الكود هتاخده من صاحب الموقع.</small>{errors.access&&<p className="form-error" role="alert">{errors.access}</p>}</div>}
              <label className="check"><input type="checkbox" id="consent" checked={consent} onChange={e=>{setConsent(e.target.checked);if(e.target.checked)setErrors(old=>({...old,consent:''}));}} aria-invalid={!!errors.consent} required/><span>أوافق على مشاركة البيانات لتجهيز موقعي، وعندي إذن بمشاركة ملفات العملاء.</span></label>
              {errors.consent&&<p className="form-error" role="alert">{errors.consent}</p>}
            </>}
          </section>
        </fieldset>
        <div id="status" className={statusError?'status-error':''} role="status" aria-live="polite">{status}</div>
        <div className="actions"><button type="button" className="ghost" disabled={busy||step===0} onClick={()=>navigate(step-1)}>السابق</button>
          <button type="submit" className="primary" disabled={busy}>{busy?'جاري الإرسال…':step===steps.length-1?'إرسال البيانات':'التالي ←'}</button></div>
      </form>}
    </div>
    <div className="footer">استبيان خاص • البيانات لتجهيز موقعك فقط</div>
  </main>;
}
