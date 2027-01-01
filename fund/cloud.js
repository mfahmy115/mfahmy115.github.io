// نسخة الموقع: الدخول بكلمة سر، والحفظ في Supabase، ثم تشغيل البرنامج
(()=>{
const $=i=>document.getElementById(i),C=window.FUND_CONFIG||{},MG=window.SANDOQ_M,T='fund_docs';
if(top!==self){document.body.textContent='';return}
const screen=(t,h)=>{$('nav').innerHTML='';$('app').innerHTML=`<div class="top"><div class="w" style="padding-bottom:28px"><h1>صندوق العمارة</h1><p>${t}</p></div></div><div class="w">${h}</div>`};
if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(C.url)||!C.key)return screen('لم يكتمل الإعداد','<p>لم يُربط البرنامج بقاعدة البيانات بعد.</p>');
if(/^sb_secret_/.test(C.key))return screen('مفتاح خطأ','<p>المفتاح الموضوع سري ولا يصلح هنا. استخدم المفتاح الذي يبدأ بـ sb_publishable.</p>');
const sb=supabase.createClient(C.url,C.key,{auth:{storageKey:'fund-auth',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
let D={settings:{},units:{},months:{}},last='',subs=[],running=false,leaving=false;
const err=e=>{const c=String(e?.code||''),m=String(e?.message||'');return{raw:e,code:/^PGRST30[0-3]$/.test(c)||e?.status==401||e?.name=='AuthSessionMissingError'?'auth':c=='42P01'||c=='PGRST205'?'nosql':c=='42501'?'denied':/fetch|network|load failed|abort/i.test(m)||e?.status>=500||e?.name=='AuthRetryableFetchError'?'unavailable':c||'error'}};
const ck=async q=>{let r;try{r=await q}catch(e){throw err(e)}if(r.error)throw err({...r.error,message:r.error.message,name:r.error.name,status:r.error.status||r.status});return r.data};
const put=(p,d)=>{const[c,i,e]=p.split('/');if(c=='months')D.months[i]={e:{...D.months[i]?.e,[e]:d}};else D[c]={...D[c],[i]:d}};
// يقرأ كل الصفوف، أو ما تغير فقط منذ آخر قراءة
async function pull(all){const since=!all&&last?new Date(Date.parse(last)-60000).toISOString():'';let n=0;
for(let i=0;;){let q=sb.from(T).select('path,data,updated_at').order('path').range(i,i+999);if(since)q=q.gte('updated_at',since);const a=await ck(q);if(!a.length)break;
for(const r of a){const[c,k,e]=r.path.split('/'),o=c=='months'?D.months[k]?.e[e]:D[c]?.[k];if(JSON.stringify(o)!=JSON.stringify(r.data)){put(r.path,r.data);n++}if(r.updated_at>last)last=r.updated_at}i+=a.length}
return n}
const push=async rows=>{for(let i=0;i<rows.length;i+=200)await ck(sb.from(T).upsert(rows.slice(i,i+200),{onConflict:'path'}));rows.forEach(r=>put(r.path,r.data))};
const fire=()=>subs.forEach(f=>f());
let busy=0;const sync=async()=>{if(!running||busy||document.hidden)return;busy=1;try{if(await pull())fire()}catch(e){if(e.code=='auth')again()}finally{busy=0}};
const again=()=>{if(!leaving){leaving=true;location.reload()}};
const md={metadata:{fromCache:false}},snap=(c,i)=>({...md,id:i,exists:!!D[c][i],data:()=>D[c][i]}),sub=f=>{subs.push(f);setTimeout(f,0)};
const write=async(p,d)=>{const[c,i]=p.split('/');await push(c=='months'?Object.entries(d.e).map(([k,e])=>({path:p+'/'+k,data:{...D.months[i]?.e[k],...e}})):[{path:p,data:d}]);fire()};
const db={doc:p=>({set:d=>write(p,d),update:d=>write(p,d),onSnapshot:n=>sub(()=>n(snap(...p.split('/'))))}),collection:c=>({limit(){return this},onSnapshot:n=>sub(()=>n({...md,docs:Object.keys(D[c]).map(i=>snap(c,i))}))})};
const down=(name,data,type)=>{const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
const save=async({filename,data})=>{const pdf=filename.endsWith('.pdf'),type=pdf?'application/pdf':'text/csv';
if(pdf&&matchMedia('(pointer:coarse)').matches)try{const f=new File([data],filename,{type});if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name=='AbortError')throw{code:'declined'}}
down(filename,data,type)};
function run(){running=true;window.SANDOQ_CLOUD={aux:D.settings.aux,out:async()=>{leaving=true;try{await sb.auth.signOut({scope:'local'})}finally{location.reload()}},
backup:d=>{const t=new Date(),p=n=>String(n).padStart(2,'0');down(`نسخة احتياطية ${t.getFullYear()}-${p(t.getMonth()+1)}-${p(t.getDate())}.html`,'<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>نسخة احتياطية</title><p>نسخة احتياطية من حسابات الصندوق. لا ترسلها لأحد. لاستعادتها: افتح البرنامج، ثم الإعدادات، ثم "اختيار النسخة".</p><script id="data" type="application/json">'+JSON.stringify({...d,aux:D.settings.aux}).replace(/</g,'\\u003c')+'<\/script></html>','text/html')}};
window.claude={use:async n=>n=='db'?db:n=='downloads'?{save}:null};
const s=document.createElement('script');s.src='app.js?v=53faed7a';s.onerror=()=>screen('تعذر فتح البرنامج','<button class="main" id="re">حاول مرة أخرى</button>');document.body.append(s);
addEventListener('focus',sync);addEventListener('online',sync);document.addEventListener('visibilitychange',sync);setInterval(sync,60000)}
const WHY={unavailable:['تعذر الاتصال','تأكد من الإنترنت ثم حاول مرة أخرى. لو الإنترنت يعمل، فقد يكون Supabase أوقف المشروع لقلة الاستخدام: افتح لوحة Supabase واضغط Resume project، وبياناتك لن تضيع.'],nosql:['لم يكتمل الإعداد','شغّل ملف SQL في Supabase أولًا، ثم حاول مرة أخرى.'],denied:['هذا الحساب غير مسموح له','ادخل بالحساب الذي حددته في ملف SQL.']};
const stop=e=>{if(e.code=='auth')return login('انتهى الدخول. ادخل من جديد.');const[a,b]=WHY[e.code]||['حدث خطأ','حاول مرة أخرى.'];screen(a,`<p>${b}</p><div class="acts"><button class="main" id="re">حاول مرة أخرى</button><button id="lo">الدخول بحساب آخر</button></div>`)};
async function enter(){screen('جارٍ فتح الحسابات…','');try{
if(!(await ck(sb.from('fund_members').select('uid'))).length)throw{code:'denied'};
await pull(true);if(D.settings.main&&D.settings.aux)run();else first()}catch(e){stop(e?.code?e:err(e))}}
const first=(m='')=>screen('خطوة واحدة باقية: نقل بياناتك',`<p>على اللابتوب: افتح أحدث ملف للبرنامج، ومن الإعدادات اضغط "حفظ نسخة محدثة". ثم اختر هذه النسخة هنا.</p><p class="err" role="alert">${m}</p><div class="acts"><button class="main" id="pf">اختيار النسخة</button><button id="lo">تسجيل الخروج</button></div><input type="file" id="mf0" accept=".html,.htm,text/html" hidden>`);
async function bring(f){let b;try{b=MG.clean(MG.block(await f.text()))}catch{return first('هذا الملف ليس نسخة من البرنامج.')}
if(!b.aux)return first('هذه نسخة قديمة. افتح أحدث ملف وصلك من Claude على اللابتوب، واحفظ منه نسخة محدثة، ثم اخترها هنا.');
screen('جارٍ نقل البيانات… لا تغلق الصفحة','');
// الإعدادات آخر شيء: لو انقطع النقل تظهر هذه الشاشة من جديد، والإعادة لا تكرر شيئًا
const rows=[...Object.entries(b.months).flatMap(([m,x])=>Object.entries(x.e).map(([i,e])=>({path:`months/${m}/${i}`,data:e}))),...Object.entries(b.units).map(([u,x])=>({path:'units/'+u,data:x})),{path:'settings/aux',data:b.aux},{path:'settings/main',data:b.settings}];
try{await push(rows);D={settings:{},units:{},months:{}};last='';await pull(true);const n=Object.values(D.months).reduce((t,m)=>t+Object.keys(m.e).length,0)+Object.keys(D.units).length+Object.keys(D.settings).length;if(n<rows.length)throw{code:'error'};run()}catch(e){first(e?.code=='unavailable'?'انقطع الاتصال. اختر النسخة مرة أخرى، ولن يتكرر شيء.':'لم يكتمل النقل. اختر النسخة مرة أخرى.')}}
function login(m=''){screen('ادخل بحسابك',`<form id="lf"><label>البريد الإلكتروني<input id="em" type="email" dir="ltr" autocomplete="username" required></label><label>كلمة السر<input id="pw" type="password" dir="ltr" autocomplete="current-password" required></label><p class="err" id="le" role="alert">${m}</p><div class="acts"><button class="main" id="lg">دخول</button><button type="button" id="fg">نسيت كلمة السر</button></div></form>`)}
const newpw=(m='')=>screen('كلمة سر جديدة',`<form id="nf"><label>اكتب كلمة السر الجديدة (10 أحرف على الأقل)<input id="np" type="password" dir="ltr" minlength="10" autocomplete="new-password" required></label><p class="err" role="alert">${m}</p><div class="acts"><button class="main">حفظ</button></div></form>`);
document.addEventListener('click',async e=>{const i=e.target.id;if(i=='re')location.reload();if(i=='pf')$('mf0').click();if(i=='lo'){leaving=true;try{await sb.auth.signOut({scope:'local'})}finally{location.reload()}}
if(i=='fg'){const em=$('em').value.trim();if(!em)return $('le').textContent='اكتب البريد الإلكتروني أولًا.';const{error}=await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});$('le').textContent=error?'تعذر إرسال الرسالة. حاول بعد قليل.':'لو البريد صحيح، ستصلك رسالة فيها رابط لتغيير كلمة السر.'}});
document.addEventListener('change',e=>{if(e.target.id=='mf0'&&e.target.files[0])bring(e.target.files[0])});
document.addEventListener('submit',async e=>{const i=e.target.id;if(i!='lf'&&i!='nf')return;e.preventDefault();
if(i=='lf'){$('lg').disabled=true;$('le').textContent='';try{await ck(sb.auth.signInWithPassword({email:$('em').value.trim(),password:$('pw').value}));enter()}catch(x){$('lg').disabled=false;$('le').textContent=x.code=='unavailable'?'تعذر الاتصال. تأكد من الإنترنت.':x.code=='over_request_rate_limit'?'محاولات كثيرة. انتظر قليلًا ثم حاول.':'البريد أو كلمة السر غير صحيحة.'}}
if(i=='nf')try{await ck(sb.auth.updateUser({password:$('np').value}));enter()}catch(x){newpw('تعذر حفظ كلمة السر. جرّب كلمة أطول ومختلفة.')}});
let rec=false;sb.auth.onAuthStateChange(ev=>{if(ev=='PASSWORD_RECOVERY'){rec=true;setTimeout(newpw,0)}if(ev=='SIGNED_OUT'&&running)again()});
sb.auth.getSession().then(({data})=>{if(!rec)data.session?enter():login()}).catch(()=>login());
})();
