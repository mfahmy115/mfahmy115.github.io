// دمج النسخ: مشترك بين الملف ونسخة الرابط
window.SANDOQ_M=(()=>{const KEY='sandoq288';
const clean=j=>{ // يرفض أي ملف ليس من البرنامج
if(j?.app!==KEY||!j.settings||!j.units||!j.months)throw 0;
const s=x=>typeof x=='string',n=Number.isFinite,bad=c=>{if(c)throw 0};
bad(!/^\d{4}-\d\d$/.test(j.settings.start)||!n(j.settings.units)||!n(j.settings.opening)||!Array.isArray(j.settings.rates)||!Array.isArray(j.settings.items));
for(const[k,u]of Object.entries(j.units)){bad(!/^\d+$/.test(k));(u.dues||[]).forEach(d=>bad(!s(d.id)||!n(d.a)))}
for(const[k,m]of Object.entries(j.months)){bad(!/^\d{4}-\d\d$/.test(k));for(const e of Object.values(m.e||{}))bad(!['in','out'].includes(e.t)||!n(e.a)||!n(e.u)||!/^\d{4}-\d\d-\d\d$/.test(e.d)||e.d.slice(0,7)!=k)}
const x=j.aux;if(x){const o=v=>v&&typeof v=='object'&&!Array.isArray(v);bad(!o(x.cm)||!o(x.fix)||!o(x.spl)||!/^data:image\/[a-z+]+;base64,[\w+/=]+$/.test(x.logo));
for(const c of Object.values(x.cm))bad(!Array.isArray(c)||!s(c[0])||!c.slice(1).every(p=>Array.isArray(p)&&/^\d{4}-\d\d$/.test(p[0])&&n(p[1])&&(p[2]===undefined||s(p[2]))));bad(![...Object.values(x.fix),...Object.values(x.spl)].every(s))}
return j};
const hit=[];
// الأحدث يكسب، حركة بحركة، ولا يُحذف شيء
const merge=(a,b)=>{const r={app:KEY,copyAt:a.copyAt||0,settings:a.settings,units:{...a.units},months:{...a.months}},nw=(x,y)=>!x||(y.up||0)>(x.up||0);hit.length=0;
if(nw(a.settings,b.settings)){r.settings=b.settings;hit.push('settings/main')}
for(const k in b.units){const x=a.units[k]||{},y=b.units[k],w=nw(a.units[k],y)?y:x,gone={...x.gone,...y.gone},m=new Map();[...(x.dues||[]),...(y.dues||[])].forEach(d=>{if(!gone[d.id])m.set(d.id,d)});
// نسخة قديمة بدون حقلي المالك والمستأجر: تأخذهما من النسخة الأخرى، والاسم الذي عدلته بيدك يبقى
const o=w===y?x:y,add=w.owner===undefined&&o.owner!==undefined?{owner:o.owner,tenant:o.tenant||'',...((w.up||0)>0&&w.name&&w.name!=o.name&&!o.prev?.includes(w.name)?{[o.tenant?'tenant':'owner']:w.name}:{})}:{};
const z={...w,...add,gone,dues:[...m.values()]};for(const f of['owner','tenant'])if(z[f+'T']===undefined&&o[f+'T']!==undefined&&z[f]==o[f])z[f+'T']=o[f+'T'];if(w===y||z.dues.map(d=>d.id).sort().join()!=(x.dues||[]).map(d=>d.id).sort().join())hit.push('units/'+k);r.units[k]=z}
for(const k in b.months){const e={...a.months[k]?.e};for(const i in b.months[k].e)if(nw(e[i],b.months[k].e[i])){e[i]=b.months[k].e[i];hit.push('months/'+k+'/'+i)}r.months[k]={e}}return r};
const block=t=>JSON.parse(new DOMParser().parseFromString(t,'text/html').getElementById('data').textContent);
return{clean,merge,block,hit}})();