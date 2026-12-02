import {readFileSync} from 'node:fs';
// This renderer preserves the owner-approved laptop dashboard. The editorial manifest stores the three-stage visual stories; the canonical public catalog owns existing product routes.
function renderDarkHomeFromModel(lang,catalog,model,template) {
 if(!["en","ru"].includes(lang))throw Error("Unsupported locale: "+lang);
 const base=catalog.base,esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 if(base!=="https://moldset-mmc.github.io/EVECTUM-Hub/")throw Error("Unexpected public site base");
 const routes=new Set();
 for(const c of catalog.collections){routes.add(c.slug);for(const s of c.subcollections){routes.add(c.slug+"/"+s.slug);for(const slug of s.tools)routes.add(c.slug+"/"+s.slug+"/"+slug)}}
 const represented=new Set(model.products.filter(p=>p.route).map(p=>p.route));
 const required=[...routes].filter(p=>p.split("/").length===3);
 if(required.some(p=>!represented.has(p)))throw Error("Update dark-home-data.json for new catalog routes: "+required.filter(p=>!represented.has(p)).join(", "));
 if(model.products.some(p=>p.route&&!routes.has(p.route)))throw Error("Unresolved product route");
 if(model.categories.some(c=>!routes.has(c.route)))throw Error("Unresolved direction route");
 if(model.categories.some(c=>c.tools.some(id=>!model.products.some(p=>p.id===id))))throw Error("Unknown direction item");
 for(const p of model.products){for(const k of ["overview","setup","settings","example"]){if(!Array.isArray(p[k])||p[k].length!==3)throw Error("Missing three-stage "+k+" for "+p.id)}}
 const prefix=lang==="ru"?"../":"./";
 const data={...model,base,art:Object.fromEntries(Object.entries(model.art).map(([k,v])=>[k,prefix+"assets/dark/"+v]))};
 const canon=base+(lang==="ru"?"ru/":"");
 const desc=lang==="ru"?"EVECTUM Hub — библиотека программ, навыков агентов и инструментов разработки с практическими интерактивными демонстрациями.":"EVECTUM Hub — a curated library of software, agent skills and developer tools with practical interactive demonstrations.";
 const head=`<title>EVECTUM Hub — ${lang==="ru"?"Библиотека инструментов":"Tools worth keeping"}</title><meta name="description" content="${esc(desc)}"><meta name="evectum-release" content="dark-interactive-20261202"><link rel="canonical" href="${canon}"><link rel="alternate" hreflang="en" href="${base}"><link rel="alternate" hreflang="ru" href="${base}ru/"><link rel="alternate" hreflang="x-default" href="${base}"><link rel="icon" href="${prefix}assets/dark/logo.webp" type="image/webp"><meta property="og:title" content="EVECTUM Hub"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta property="og:url" content="${canon}"><meta property="og:image" content="${base}assets/dark/hero.webp">`;
 const productHref=p=>p.url?p.url+(lang==="ru"?"ru/":""):canon+"collections/"+p.route+"/";
 const fallback=`<main class="shell" style="padding:36px 20px"><h1>EVECTUM Hub</h1><p>${lang==="ru"?"Интерактивная демонстрация требует JavaScript. Полный каталог и руководства доступны по ссылкам ниже.":"Interactive demonstrations require JavaScript. The full catalog and practical guides are available below."}</p><p><a href="${base}">English</a> · <a href="${base}ru/">Русский</a> · <a href="${canon}tools/">${lang==="ru"?"Все инструменты":"All tools"}</a></p><h2>${lang==="ru"?"Коллекции":"Collections"}</h2><ul>${catalog.collections.map(c=>`<li><a href="${canon}collections/${esc(c.slug)}/">${esc(c.name[lang])}</a></li>`).join("")}</ul><h2>${lang==="ru"?"Руководства":"Guides"}</h2><ul>${model.products.map(p=>`<li><a href="${esc(productHref(p))}">${esc(p.name)}</a></li>`).join("")}</ul></main>`;
 return template.replaceAll("__LANG__",lang).replace("__HEAD__",()=>head).replace("__FALLBACK__",()=>fallback).replace("__DATA__",()=>JSON.stringify(data).replace(/</g,"\\u003c"));
}
export function renderDarkHome(lang,catalog){const model=JSON.parse(readFileSync(new URL('./dark-home-data.json',import.meta.url),'utf8'));const template=readFileSync(new URL('./dark-home-template.html',import.meta.url),'utf8');return renderDarkHomeFromModel(lang,catalog,model,template);}
