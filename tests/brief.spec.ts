import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
const KEY='0123456789abcdef0123';
const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/Zr8AAAAASUVORK5CYII=','base64');
const API='https://script.google.com/macros/s/**/exec';
async function start(page:Page,invited=true){
  await page.goto(invited?'./#key='+KEY:'./');
  await expect(page.getByRole('heading',{name:'عرفنا بنفسك'})).toBeVisible();
}
async function identity(page:Page){
  await page.getByLabel('اسمك بالكامل').fill('Demo Media Buyer');
  await page.getByLabel('المسمى الوظيفي').fill('Senior Media Buyer');
}
async function review(page:Page){
  await page.getByRole('navigation').getByRole('button',{name:'مراجعة وإرسال'}).click();
  await page.getByLabel('البريد الإلكتروني').fill('test@example.com');
  await page.getByRole('checkbox',{name:/أوافق على مشاركة البيانات/}).check();
}

test('private invite, color palettes, image upload, review, API and draft clearing',async({page})=>{
  let payload:any;
  await page.route(API,async route=>{
    payload=route.request().postDataJSON();
    await route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({ok:true,id:'test-reference'})});
  });
  await start(page);
  await page.getByRole('button',{name:'التالي ←'}).click();
  await expect(page.getByText('من فضلك اكتب البيانات المطلوبة.').first()).toBeVisible();
  await identity(page);
  await page.locator('#portraits').setInputFiles({name:'portrait.png',mimeType:'image/png',buffer:PNG});
  await expect(page.locator('.filename').getByText('portrait.png',{exact:false})).toBeVisible();
  await page.getByRole('navigation').getByRole('button',{name:'طريقة تفكيرك'}).click();
  const branding=page.getByRole('group',{name:'اللون الأساسي (Brand Color)'});
  const text=page.getByRole('group',{name:'لون الكتابة (Text Color)'});
  await branding.getByRole('button',{name:'فيروزي #14B8A6'}).click();
  await text.getByRole('button',{name:'أبيض #FFFFFF'}).click();
  await expect(branding.getByRole('button',{name:'فيروزي #14B8A6'})).toHaveAttribute('aria-pressed','true');
  await expect(page.getByText('خلفية داكنة',{exact:true})).toBeVisible();
  await expect(page.locator('.brand-preview')).toBeVisible();
  await review(page);
  await expect(page.locator('#access')).toHaveCount(0);
  await expect(page.locator('.review').getByText('#14B8A6',{exact:true})).toBeVisible();
  await expect(page.locator('.review').getByText('#FFFFFF',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'إرسال البيانات',exact:true}).click();
  await expect(page.getByRole('heading',{name:'وصلت بياناتك بنجاح!'})).toBeVisible();
  expect(payload.access).toBe(KEY);
  expect(payload.answers.brand_primary_color).toBe('#14B8A6');
  expect(payload.answers.brand_text_color).toBe('#FFFFFF');
  expect(payload.answers.access).toBeUndefined();
  expect(payload.answers.name).toBe('Demo Media Buyer');
  expect(payload.uploads.portraits[0].name).toBe('portrait.png');
  expect(payload.uploads.portraits[0].data).toBe(PNG.toString('base64'));
  expect(await page.evaluate(()=>localStorage.getItem('portfolio_dark_v1'))).toBeNull();
});

test('conditional fields and persisted draft; colors can be custom or cleared',async({page})=>{
  await start(page);await identity(page);
  await page.getByRole('navigation').getByRole('button',{name:'خبرتك وشغلك'}).click();
  await expect(page.getByLabel('Average ROAS')).toBeVisible();
  await page.getByLabel('Lead Generation',{exact:true}).check();
  await expect(page.getByLabel('متوسط CPL')).toBeVisible();
  await expect(page.getByLabel('Average ROAS')).toHaveCount(0);
  await page.getByLabel('متوسط CPL').fill('45 EGP');
  await page.getByRole('button',{name:'+ إضافة براند'}).click();
  await expect(page.getByRole('heading',{name:'براند 2'})).toBeVisible();
  await page.getByRole('navigation').getByRole('button',{name:'طريقة تفكيرك'}).click();
  await page.locator('#brand_primary_color_custom').fill('#123456');
  await page.getByRole('group',{name:'لون الكتابة (Text Color)'}).getByRole('button',{name:'أبيض #FFFFFF'}).click();
  await page.getByRole('button',{name:'مسح اختيار لون الكتابة (Text Color)'}).click();
  await expect(page.getByRole('group',{name:'لون الكتابة (Text Color)'}).getByRole('button',{name:'أبيض #FFFFFF'})).toHaveAttribute('aria-pressed','false');
  await page.reload();await expect(page.getByLabel('اسمك بالكامل')).toHaveValue('Demo Media Buyer');
  await page.getByRole('navigation').getByRole('button',{name:'طريقة تفكيرك'}).click();
  await expect(page.locator('#brand_primary_color_custom')).toHaveValue('#123456');
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('portfolio_dark_v1')||'{}'));
  expect(saved.brand_primary_color).toBe('#123456');
  expect(saved.access).toBeUndefined();
  expect(saved.brand_text_color||'').toBe('');
});

test('invalid token shows manual code and retains answers',async({page})=>{
  await page.route(API,route=>route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({ok:false,error:'Invalid access code.'})}));
  await start(page);await identity(page);await review(page);
  await expect(page.locator('#access')).toHaveCount(0);
  await page.getByRole('button',{name:'إرسال البيانات',exact:true}).click();
  await expect(page.getByLabel('كود الإرسال')).toBeVisible();
  await expect(page.getByText('لينك الإرسال أو الكود مش صحيح. تواصل مع صاحب الموقع.')).toBeVisible();
  await expect(page.getByLabel('البريد الإلكتروني')).toHaveValue('test@example.com');
  expect(await page.evaluate(()=>localStorage.getItem('portfolio_dark_v1'))).toContain('Demo Media Buyer');
});

test('public link requires code and validates email and consent',async({page})=>{
  await start(page,false);await identity(page);
  await page.getByRole('navigation').getByRole('button',{name:'مراجعة وإرسال'}).click();
  await expect(page.getByLabel('كود الإرسال')).toBeVisible();
  await page.getByLabel('البريد الإلكتروني').fill('invalid');
  await page.getByRole('button',{name:'إرسال البيانات',exact:true}).click();
  await expect(page.getByText('اكتب بريد إلكتروني صحيح.')).toBeVisible();
  await expect(page.getByText('اكتب كود الإرسال اللي وصلك.')).toBeVisible();
  await expect(page.getByText('لازم توافق على مشاركة البيانات قبل الإرسال.')).toBeVisible();
});

test('file type and size limits; mobile layout; no horizontal overflow',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await start(page);await identity(page);
  await page.locator('#portraits').setInputFiles({name:'wrong.exe',mimeType:'application/octet-stream',buffer:Buffer.from('no')});
  await expect(page.getByText('نوع ملف غير مناسب.')).toBeVisible();
  await page.locator('#portraits').setInputFiles({name:'big.png',mimeType:'image/png',buffer:Buffer.alloc(10*1024*1024+1)});
  await expect(page.getByText('الحد الأقصى 10 MB للملف.')).toBeVisible();
  await page.getByRole('navigation').getByRole('button',{name:'طريقة تفكيرك'}).click();
  await expect(page.getByText('ألوان الهوية البصرية')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBeTruthy();
  await page.locator('.brand-colors').screenshot({path:'test-results/palette-mobile.png'});
});

test('only active conditional answers and surviving repeats are sent',async({page})=>{
  let payload:any;
  await page.route(API,async route=>{
    payload=route.request().postDataJSON();
    await route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify({ok:true,id:'test-active-fields'})});
  });
  await start(page);await identity(page);
  await page.getByRole('navigation').getByRole('button',{name:'خبرتك وشغلك'}).click();
  await page.getByLabel('Average ROAS').fill('4.5');
  await page.getByLabel('Lead Generation',{exact:true}).check();
  await page.getByLabel('متوسط CPL').fill('35');
  await page.getByLabel('اسم البراند / المشروع').fill('Brand to remove');
  page.once('dialog',d=>d.accept());
  await page.getByRole('button',{name:'حذف براند 1'}).click();
  await expect(page.getByLabel('اسم البراند / المشروع')).toHaveCount(0);
  await review(page);
  await expect(page.locator('.review').getByText('4.5',{exact:true})).toHaveCount(0);
  await page.getByRole('button',{name:'إرسال البيانات',exact:true}).click();
  await expect(page.getByRole('heading',{name:'وصلت بياناتك بنجاح!'})).toBeVisible();
  expect(payload.answers.metric_roas).toBeUndefined();
  expect(payload.answers.metric_cpl).toBe('35');
  expect(Object.values(payload.answers)).not.toContain('Brand to remove');
});

test('network failure retains draft and blocks repeat clicks while pending',async({page})=>{
  let requests=0;
  await page.route(API,async route=>{
    requests++;
    await new Promise(resolve=>setTimeout(resolve,800));
    await route.abort();
  });
  await start(page);await identity(page);await review(page);
  const send=page.getByRole('button',{name:'إرسال البيانات',exact:true});
  await send.click();
  await expect(page.getByRole('button',{name:'جاري الإرسال…'})).toBeDisabled();
  await expect(page.getByText('لم نقدر نأكد الاستلام. تواصل مع صاحب الموقع قبل إعادة المحاولة.')).toBeVisible();
  expect(requests).toBe(1);
  await expect(page.getByLabel('البريد الإلكتروني')).toHaveValue('test@example.com');
  expect(await page.evaluate(()=>localStorage.getItem('portfolio_dark_v1'))).toContain('Demo Media Buyer');
});
