import type { Step } from '../types';

export function Progress({steps,current,busy,onNavigate}:{steps:Step[];current:number;busy:boolean;onNavigate:(index:number)=>void}){
  const percent=Math.round((current+1)/steps.length*100);
  return <aside>
    <div className="progress-wrap"><div className="muted">الخطوة {current+1} من {steps.length}</div><small>{percent}%</small></div>
    <div className="progress" role="progressbar" aria-label="التقدم" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={current+1}><i style={{width:percent+'%'}}/></div>
    <nav className="stepnav" aria-label="خطوات الاستبيان">
      {steps.map((s,i)=><button type="button" key={s.title} aria-label={s.title}
        aria-current={i===current?'step':undefined} className={i===current?'active':i<current?'done':''}
        disabled={busy} onClick={()=>onNavigate(i)}>
          <span className="num">{String(i+1).padStart(2,'0')}</span><span className="navlabel">{s.title}</span>
      </button>)}
    </nav>
    <p className="footer">الملفات مش بتتحفظ في المسودة. اختارها من جديد لو قفلت الصفحة.</p>
  </aside>;
}
