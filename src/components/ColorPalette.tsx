import type { CSSProperties } from 'react';

const PRIMARY_COLORS=[
  ['أزرق','#365FEE'],['سماوي','#0EA5E9'],['فيروزي','#14B8A6'],['أخضر','#15803D'],
  ['ليموني','#B9EE59'],['ذهبي','#EAB308'],['برتقالي','#F97316'],['أحمر','#DC4444'],
  ['وردي','#EC4899'],['بنفسجي','#8B5CF6'],['كحلي','#24375B'],['فحمي','#30363D']
] as const;
const TEXT_COLORS=[
  ['أبيض','#FFFFFF'],['أوف وايت','#F5F5F0'],['رمادي فاتح','#CBD5E1'],['رمادي متوسط','#8795A5'],
  ['رمادي غامق','#475569'],['كحلي','#172554'],['فحمي','#22262B'],['أسود','#101110']
] as const;

export function normalizeColor(raw:string): string {
  return /^#[A-Fa-f0-9]{6}$/.test(raw)?raw.toUpperCase():'';
}
function luma(hex:string) {
  const channel=(i:number)=>{const v=parseInt(hex.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;};
  return .2126*channel(1)+.7152*channel(3)+.0722*channel(5);
}
function contrast(a:string,b:string){ const x=luma(a),y=luma(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function readable(bg:string){return contrast(bg,'#FFFFFF')>=contrast(bg,'#101110')?'#FFFFFF':'#101110';}

type PaletteProps={
  id:string;label:string;value:string;
  choices:ReadonlyArray<readonly [string,string]>;
  hint:string;fallback:string;onChange:(v:string)=>void;
};
function Palette({id,label,value:raw,choices,hint,fallback,onChange}:PaletteProps){
  const value=normalizeColor(raw);
  return <div className="field palette-field">
    <div className="palette-top">
      <label id={id+'_label'}>{label}</label>
      <span className="palette-value" aria-live="polite">{value||'لم يتم الاختيار'}</span>
    </div>
    <div className="swatches" role="group" aria-labelledby={id+'_label'} id={id}>
      {choices.map(([name,hex])=><button key={hex} type="button" className="swatch"
        aria-label={name+' '+hex} aria-pressed={value===hex}
        title={name+' '+hex}
        style={{'--chip':hex,'--check':readable(hex)} as CSSProperties}
        onClick={()=>onChange(hex)}/>)}
    </div>
    <div className="palette-tools">
      <label className="custom-color" htmlFor={id+'_custom'}>
        <input type="color" className="color-picker" id={id+'_custom'} aria-label={'لون مخصص — '+label}
          value={value||fallback} onChange={e=>onChange(e.target.value.toUpperCase())}/>
        <span>لون تاني</span>
      </label>
      <button type="button" className="ghost palette-clear" disabled={!value} aria-label={'مسح اختيار '+label} onClick={()=>onChange('')}>مسح الاختيار</button>
    </div>
    <small className="hint">{hint}</small>
  </div>;
}
export function ColorPalette({primary,text,name,setValue}:{primary:string;text:string;name:string;setValue:(id:string,value:string)=>void}){
  const accent=normalizeColor(primary)||'#365FEE',ink=normalizeColor(text)||'#22262B';
  const bg=contrast(ink,'#F5F5F0')>=contrast(ink,'#151815')?'#F5F5F0':'#151815';
  return <div className="brand-colors">
    <h3>ألوان الهوية البصرية</h3>
    <p className="subtle">اختار الألوان اللي بتحبها، أو سيب الاختيار للمصمم.</p>
    <Palette id="brand_primary_color" label="اللون الأساسي (Brand Color)" value={primary}
      choices={PRIMARY_COLORS} hint="للأزرار والتفاصيل المميزة. اختار درجة جاهزة أو لون مخصص." fallback="#365FEE"
      onChange={v=>setValue('brand_primary_color',v)}/>
    <Palette id="brand_text_color" label="لون الكتابة (Text Color)" value={text}
      choices={TEXT_COLORS} hint="لون العناوين والنصوص. هنراعي وضوح القراءة عند تصميم الموقع." fallback="#22262B"
      onChange={v=>setValue('brand_text_color',v)}/>
    <div className="brand-preview" aria-label="معاينة الألوان" style={{'--preview-bg':bg,'--preview-text':ink,'--preview-accent':accent,'--button-text':readable(accent)} as CSSProperties}>
      <div className="preview-label"><span>معاينة سريعة</span><span>{bg==='#F5F5F0'?'خلفية فاتحة':'خلفية داكنة'}</span></div>
      <div className="preview-line"/>
      <div className="preview-name">{name.trim()||'اسمك هنا'}</div>
      <div className="preview-caption">Media Buyer • Performance Marketing</div>
      <span className="preview-cta">شوف شغلي</span>
    </div>
  </div>;
}
