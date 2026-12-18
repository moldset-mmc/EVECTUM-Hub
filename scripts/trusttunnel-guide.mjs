import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {publisherFooter} from './publisher-footer.mjs';

const base='https://moldset-mmc.github.io/EVECTUM-Hub/';
const path='collections/infrastructure/hosting/trusttunnel/';
const langs=['en','ru','ro'];
const url=lang=>base+(lang==='en'?'':lang+'/')+path;
const title={en:'Your own VPN endpoint',ru:'VPN на своём сервере',ro:'VPN pe propriul server'};
const description={en:'TrustTunnel setup and connection checks. Documentation reviewed; software not tested.',ru:'Настройка TrustTunnel и проверка соединения. Документация проверена; программа не тестировалась.',ro:'Configurarea TrustTunnel și verificarea conexiunii. Documentație verificată; programul nu a fost testat.'};
const template=readFileSync(new URL('./trusttunnel-template.html',import.meta.url),'utf8');
for(const lang of langs){
  let html=template.replaceAll('@@BASE@@',base).replace('<html lang="en">',`<html lang="${lang}">`)
    .replace(/<title>.*?<\/title>/,`<title>TrustTunnel · ${title[lang]} · EVECTUM Hub</title>`)
    .replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${description[lang]}">`)
    .replace(/<article class="locale" id="locale-(en|ru|ro)"[\s\S]*?<\/article>/g,(article,locale)=>locale===lang?article.replace(' hidden',''):'')
    .replace(/<footer>[\s\S]*?<\/footer>/,publisherFooter(lang,base))
    .replace(/<nav class="languages"[\s\S]*?<\/nav>/,`<nav class="languages" aria-label="${lang==='ru'?'Выбрать язык':lang==='ro'?'Alege limba':'Choose language'}">${langs.map(l=>`<a href="${url(l)}" lang="${l}" hreflang="${l}"${l===lang?' aria-current="page"':''}>${l.toUpperCase()}</a>`).join('')}</nav>`)
    .replace("let current='en'",`let current='${lang}'`)
    .replace("const initial=location.hash.slice(1);language(['en','ru','ro'].includes(initial)?initial:'en',false);",`language('${lang}',false);`);
  const meta=`<link rel="canonical" href="${url(lang)}">${langs.map(l=>`<link rel="alternate" hreflang="${l}" href="${url(l)}">`).join('')}<link rel="alternate" hreflang="x-default" href="${url('en')}"><link rel="stylesheet" href="${base}assets/platinum/publisher.css?v=signature-1"><meta name="evectum-release" content="trusttunnel-EH-000059">`;
  const styles='<style>.languages a{display:inline-flex;align-items:center;justify-content:center;min-width:48px;min-height:44px;border-radius:8px;color:var(--muted);text-decoration:none}.languages a[aria-current=page]{background:var(--ink);color:var(--surface)}.ev-publisher{display:block}.ev-publisher p{margin:0}</style>';
  html=html.replace('</head>',meta+styles+'</head>');
  const dest=new URL('../docs/'+(lang==='en'?'':lang+'/')+path,import.meta.url);
  mkdirSync(dest,{recursive:true});writeFileSync(new URL('index.html',dest),html);
}
