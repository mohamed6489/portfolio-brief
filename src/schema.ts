import type { Answers, Draft, FieldSpec, Spec, Step, ActiveField, RowSpec, MetricSpec, OptionalSpec, HeadingSpec } from './types';

const f = (id: string, label: string, props: Partial<FieldSpec> = {}): FieldSpec => ({ kind: 'text', id, label, ...props });
const area = (id: string, label: string, props: Partial<FieldSpec> = {}) => f(id,label,{kind:'textarea',...props});
const choice = (id: string, label: string, options: string[], props: Partial<FieldSpec> = {}) => f(id,label,{kind:'select',options,...props});
const chips = (id: string, label: string, options: string[], hint?: string) => f(id,label,{kind:'chips',options,hint});
const upload = (id: string,label: string, accept='image/*') => f(id,label,{kind:'upload',accept});
const row = (...fields: FieldSpec[]): RowSpec => ({kind:'row',fields});
const heading = (title: string,hint?: string): HeadingSpec => ({kind:'heading',title,hint});
const optional = (title: string, items: Spec[], hint?: string): OptionalSpec => ({kind:'optional',title,hint,items});
const has = (a:Answers,id:string,v:string) => (a[id]||'').split(' | ').includes(v);
const specialties = ['E-commerce','Lead Generation','App Growth','Awareness','Other'];
const platforms = ['Meta Ads','Google Ads','TikTok Ads','Snapchat Ads','LinkedIn Ads','X Ads','Other'];
const skills = ['Media Planning','Creative Strategy','Scaling','Retargeting','Tracking & Attribution','Funnel Optimization','Data Analysis','Budget Management','Account Audit'];
const reports = 'image/*,.pdf,.xlsx,.csv,.pptx';
function metrics(prefix:string, items:[string,string][], when?: (a:Answers)=>boolean):MetricSpec {
  return {kind:'metrics',when,fields:items.map(([key,label])=>({label,before:f(prefix+key+'_before',label+' — قبل',{placeholder:'—'}),after:f(prefix+key+'_after',label+' — بعد',{placeholder:'—'})}))};
}

function brandItems(id:string): Spec[] {
  const p='brand'+id+'_';
  return [
    f(p+'name','اسم البراند / المشروع'), row(f(p+'industry','المجال'),f(p+'market','السوق / الدولة')),
    f(p+'role','دورك والمدة'), f(p+'website','رابط الموقع'),
    choice(p+'permission','مسموح ننشر اسم ولوجو البراند؟',['نعم','لا — بدون ذكر الاسم','محتاج أتأكد']),
    upload(p+'logo','لوجو البراند (لو مسموح)')
  ];
}
function caseItems(id:string):Spec[]{
  const p='case'+id+'_', type=p+'type';
  return [
    f(p+'name','اسم البراند / المشروع'),row(f(p+'industry','المجال'),f(p+'market','السوق / الدولة')),
    row(f(p+'period','مدة وتواريخ المشروع'),f(p+'budget','الميزانية والعملة')),
    choice(type,'نوع المشروع',specialties),f(p+'platforms','المنصات المستخدمة'),
    area(p+'challenge','المشكلة أو الهدف'),area(p+'strategy','عملت إيه وليه؟'),
    area(p+'role','إيه دورك الشخصي في النتيجة؟'),
    area(p+'results','احكيلنا عن النتائج قبل وبعد',{hint:'حدد فترة القياس والعملة، واكتب النتائج الموثقة فقط.'}),
    optional('أرقام قبل وبعد (اختياري)',[
      f(p+'compare','الفترتين والعملة',{placeholder:'يناير مقابل مارس، EGP'}),
      metrics(p,[['spend','Ad Spend']]),
      metrics(p,[['roas','ROAS'],['revenue','Revenue'],['cpa','CPA'],['orders','Orders']],a=>!a[type]||a[type]==='E-commerce'||a[type]==='Other'),
      metrics(p,[['leads','Leads'],['cpl','CPL'],['qualified','Qualified Leads'],['conversion','Lead CVR']],a=>!a[type]||a[type]==='Lead Generation'),
      metrics(p,[['installs','Installs'],['cpi','CPI']],a=>a[type]==='App Growth'),
      metrics(p,[['reach','Reach'],['cpm','CPM']],a=>a[type]==='Awareness'),
      f(p+'source','مصدر القياس / Attribution'),area(p+'learn','إيه الاختبارات أو الدروس اللي طلعت بيها؟')
    ],'استخدم فترتين قابلتين للمقارنة، وحدد التواريخ والعملة.'),
    choice(p+'permission','مسموح ننشر النتائج؟',['نعم بالاسم','نعم بدون ذكر اسم العميل','لا — للاستخدام الداخلي فقط','محتاج أتأكد']),
    upload(p+'files','صور الحملات والتقارير — بعد إخفاء أي بيانات سرية',reports)
  ];
}
const levels:[string,string][]=[['commerce','E-commerce'],['leadgen','Lead Generation'],['planning','Media Planning'],['creative','Creative Strategy'],['scaling','Scaling'],['retarget','Retargeting'],['tracking','Tracking & Attribution'],['funnel','Funnel Optimization'],['analysis','Data Analysis'],['budget','Budget Management']];

export function buildSteps(d: Draft): Step[] {
  const commerce=(a:Answers)=>!a.specialty||has(a,'specialty','E-commerce');
  const leadGen=(a:Answers)=>has(a,'specialty','Lead Generation');
  return [
    {title:'عرفنا بنفسك',description:'نبدأ بالشخص اللي ورا الشغل.',items:[
      row(f('name','اسمك بالكامل',{required:true,placeholder:'الاسم اللي تحب يظهر على الموقع'}),f('title','المسمى الوظيفي',{required:true,placeholder:'Senior Media Buyer'})),
      row(f('experience','سنين الخبرة',{placeholder:'مثلاً 5 سنين'}),f('location','المدينة / الدولة')),
      area('bio','عرف نفسك في كام سطر',{placeholder:'أنا ... وبساعد البراندات في ...'}),
      area('difference','إيه اللي بيميزك عن غيرك؟'),
      upload('portraits','صورك الشخصية — صور أصلية للوجه، الجسم بالكامل وصور طبيعية'),
      optional('حكايتك وشخصيتك (اختياري)',[
        area('origin','دخلت مجال الـ Media Buying إزاي؟'),area('proud','أكبر إنجاز أنت فخور بيه؟'),
        f('motto','جملة أو مبدأ مؤمن بيه'),f('interests','اهتماماتك وهواياتك'),f('languages','اللغات اللي بتتكلمها')
      ])
    ]},
    {title:'خبرتك وشغلك',description:'احكيلنا عن خبرتك والنتائج اللي حققتها.',items:[
      chips('specialty','تخصصك الأساسي',specialties,'اختار كل اللي ينطبق عليك.'),
      chips('platform_choices','المنصات اللي بتشتغل عليها',platforms),
      f('platforms','منصات تانية أو تفاصيل خبرتك فيها'),area('services','الخدمات اللي بتقدمها',{placeholder:'Media Buying، Performance Marketing، Consultation...'}),
      f('industries','المجالات والأسواق',{placeholder:'Fashion، Real Estate، مصر، الخليج...'}),
      optional('مهاراتك وأدواتك',[
        chips('skills','المهارات',skills),chips('tools','الأدوات',['GA4','GTM','Looker Studio','Clarity','Shopify','WooCommerce','Google Sheets','Meta CAPI','Triple Whale']),
        f('other_tools','أدوات تانية'),f('skill_strength','أقوى تخصص عندك وإيه مستوى خبرتك فيه؟'),
        optional('مستوى الخبرة في كل مهارة',levels.map(([key,v])=>choice('level_'+key,v,['مبتدئ','متوسط','محترف'],{when:a=>has(a,key==='commerce'||key==='leadgen'?'specialty':'skills',v)})))
      ],'اختار المهارات اللي تقدر تقدمها للعملاء بشكل مستقل.'),
      heading('خبرتك بالأرقام','اكتب الأرقام اللي تقدر توثقها وتنشرها فقط. لو مش متاحة سيبها فاضية.'),
      row(f('metric_spend','إجمالي Ad Spend'),f('metric_currency','العملة / الفترة',{placeholder:'EGP، 2023–2026'}),f('metric_brands','عدد البراندات'),f('metric_maxbudget','أكبر ميزانية شهرية')),
      {...row(f('metric_revenue','Attributed Revenue'),f('metric_roas','Average ROAS'),f('metric_best_roas','أفضل ROAS'),f('metric_cpa','تقليل CPA %')),when:commerce},
      f('attribution','مصدر وطريقة حساب النتائج',{when:commerce,hint:'مثلاً Ads Manager، GA4 أو Shopify؛ اذكر نافذة Attribution لو متاحة.'}),
      {...row(f('metric_leads','عدد الـ Leads'),f('metric_cpl','متوسط CPL'),f('metric_qualified','نسبة الـ Qualified Leads'),f('metric_lead_conversion','نسبة تحويل الـ Leads لعملاء')),when:leadGen},
      area('results','إنجازات تانية أو تفاصيل الأرقام'),upload('performance','تقارير أو صور إثبات النتائج',reports),
      heading('البراندات اللي اشتغلت معاها'),
      ...d.brands.map((id,index):Spec=>({kind:'repeat',repeatType:'brands',id,index,items:brandItems(id)})),
      {kind:'add',repeatType:'brands'}
    ]},
    {title:'أهم مشاريعك',description:'اختار المشاريع اللي بتوضح شطارتك، حتى لو مشروع واحد.',items:[
      ...d.cases.map((id,index):Spec=>({kind:'repeat',repeatType:'cases',id,index,items:caseItems(id)})),
      {kind:'add',repeatType:'cases'}
    ]},
    {title:'طريقة تفكيرك',description:'عايزين نفهم شخصيتك وأسلوبك في الشغل.',items:[
      area('method','بتبدأ إزاي مع عميل جديد؟'),area('goal','هدفك من الموقع ومين العميل اللي بتستهدفه؟'),
      {kind:'branding',fields:[f('brand_primary_color','اللون الأساسي (Brand Color)',{kind:'colors'}),f('brand_text_color','لون الكتابة (Text Color)',{kind:'colors'})]},
      chips('availability','نوع الشغل اللي بتدور عليه',['Freelance','Full-time','Consultation','Agency Partnerships']),
      optional('طريقة اتخاذ القرارات',[
        area('stop','إمتى بتوقف إعلان؟'),area('scale','إمتى بتزود الميزانية؟'),area('roas_drop','لو الأداء قل فجأة بتعمل إيه؟'),
        area('testing','إزاي بتختبر إعلان جديد؟'),area('failure','احكيلنا عن تجربة فشلت واتعلمت منها'),area('diagnosis','إزاي بتفرق بين مشكلة الإعلان ومشكلة المنتج أو الموقع؟')
      ],'جاوب على اللي عندك فيه تجربة حقيقية.'),
      optional('Creative Strategy',[
        chips('creative_role','دورك في صناعة الإعلانات',['Creative Brief','Hooks','تحليل الفيديوهات','توجيه المصممين','Creative Testing','إدارة الحملات فقط']),
        area('creative_examples','احكي عن إعلان ناجح ودورك فيه'),
        upload('creatives','أمثلة إعلانات أو Creative Briefs','image/*,.pdf,.pptx'),f('creative_links','روابط فيديوهات الإعلانات (لو متاحة)')
      ]),
      optional('الخبرة والشهادات',[
        area('career','مسيرتك المهنية بالتواريخ',{placeholder:'الشركة – المسمى – الفترة – الإنجازات'}),
        choice('leadership','هل أدرت فريق قبل كده؟',['نعم','لا']),
        area('team','عدد أفراد الفريق ودورك',{when:a=>a.leadership==='نعم'}),
        area('certifications','الشهادات والكورسات وتواريخها وروابطها'),upload('cv','CV والشهادات','image/*,.pdf,.doc,.docx')
      ]),
      upload('workphotos','صور أثناء الشغل أو الفعاليات'),f('video','رابط فيديو تعريفي (لو عندك)'),
      optional('آراء العملاء والمراجع',[
        area('testimonials','توصيات العملاء مع الاسم، الوظيفة، الشركة والإذن بالنشر'),upload('testimonial_files','صور أو ملفات التوصيات','image/*,.pdf'),
        area('references','مواقع أو ستايلات بتحبها')
      ])
    ]},
    {title:'مراجعة وإرسال',description:'راجع بياناتك قبل ما تبعتها.',items:[
      row(f('email','البريد الإلكتروني',{kind:'email',required:true}),f('phone','واتساب',{kind:'tel'})),
      f('linkedin','LinkedIn'),f('social','روابط تانية'),area('notes','أي حاجة تحب تضيفها')
    ]}
  ];
}

export function isActive(spec: Spec, answers: Answers): boolean {
  return !('when' in spec && spec.when) || spec.when(answers);
}
export function activeFields(steps:Step[],d:Draft):ActiveField[] {
  const result:ActiveField[]=[];
  const walk=(items:Spec[],step:number,prefix='')=>{
    for(const item of items){
      if(!isActive(item,d.answers))continue;
      if(item.kind==='row'||item.kind==='branding')walk(item.fields,step,prefix);
      else if(item.kind==='optional')walk(item.items,step,prefix);
      else if(item.kind==='repeat'){
        const key=(item.repeatType==='brands'?'brand':'case')+item.id+'_name';
        const title=d.answers[key]?.trim()||((item.repeatType==='brands'?'براند ':'مشروع ')+(item.index+1));
        walk(item.items,step,title+' — ');
      }else if(item.kind==='metrics')for(const m of item.fields)walk([m.before,m.after],step,prefix);
      else if('id' in item)result.push({id:item.id,label:prefix+item.label,step,field:item});
    }
  };
  steps.forEach((s,i)=>walk(s.items,i));return result;
}
