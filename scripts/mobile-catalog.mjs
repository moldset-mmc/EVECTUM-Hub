import {existsSync, readFileSync} from 'node:fs';
import {infinity, productPath, visualModel} from './catalog-visuals.mjs';
import {seoResearchRoute, seoResearchTitle} from './seo-research-guide.mjs';

const actions = JSON.parse(readFileSync(new URL('./mobile-actions.json', import.meta.url), 'utf8'));
const products = visualModel.products;
const folders = visualModel.categories;
const folderCovers = new Map(folders.map(folder => {
  const cover = visualModel.art[folder.cover];
  const small = cover.replace(/(?:-768)?\.webp$/, '-768.webp');
  return [folder.id, existsSync(new URL('../docs/' + small, import.meta.url)) ? small : cover];
}));
const byRoute = new Map(products.map(p => [productPath(p, 'en'), p]));
const thumbnails = new Map(products.map(({id}) => {
  const sources = [104, 156].map(width => `assets/platinum/thumbs/${id}-${width}.webp`);
  return [id, sources.every(src => existsSync(new URL('../docs/' + src, import.meta.url))) ? sources : null];
}));
const stories = ['voice', 'drama', 'radiant'];
const compactMedia = '(max-width: 1100px), (pointer: coarse)';
const compactVersion = 'quick-2';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {
  left:'m14 6-6 6 6 6', right:'m10 6 6 6-6 6', arrow:'M5 12h14m-6-6 6 6-6 6',
  play:'m8 5 11 7-11 7z', pause:'M9 5v14m6-14v14', search:'M16 16l4.5 4.5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
  copy:'M8 8h12v13H8zM16 5V2H4v14h2', down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  folder:'M3 6a1 1 0 0 1 1-1h5l2 3h9a1 1 0 0 1 1 1v10H3z'
};
const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const folderNames = {
  development:['Сайты и приложения','Websites and apps'], agents:['Работа с ИИ','Working with AI'], design:['Дизайн и интерфейсы','Design and interfaces'],
  automation:['Повседневные задачи','Everyday tasks'], knowledge:['Книги и статьи','Books and papers'], security:['Мои публичные профили','My public profiles'],
  mcp:['Связать программы','Connect your apps'], media:['Видео и звук','Video and sound'], data:['Таблицы и данные','Tables and data'],
  infrastructure:['Серверы и размещение','Servers and hosting'], applications:['Готовые программы','Ready-to-use apps']
};
const folderName = (f, lang) => folderNames[f.id]?.[lang==='ru'?0:1] || f.name[lang];

function resolvePage(route, catalog) {
  if (route === '') return {kind:'home'};
  if (route === 'tools/') return {kind:'directory', items:products};
  const product = byRoute.get(route);
  if (product) return {kind:'tool', product};
  const [area, group, section] = route.split('/');
  if (area === 'topics') {
    const folder = folders.find(f => f.id === group);
    const sub = section && folder?.subs.find(s => s.id === section);
    if (folder) return {kind:'folder', folder, title:sub?.name, items:products.filter(p => (sub || folder).tools.includes(p.id))};
  }
  if (area === 'collections') {
    const groupData = catalog.collections.find(c => c.slug === group);
    if (!groupData) return;
    const sub = section && groupData.subcollections.find(s => s.slug === section);
    const ids = new Set((sub ? [sub] : groupData.subcollections).flatMap(s=>s.tools));
    return {kind:'folder', title:(sub || groupData).name, items:products.filter(p=> ids.has(p.route?.split('/').at(-1) || 'e-voice'))};
  }
}

function context(lang, base) {
  const ru = lang === 'ru', root = base + (ru ? 'ru/' : '');
  const tr = (r,e) => ru ? r:e;
  const number = (n,forms,singular,plural) => ru
    ? n+' '+forms[n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2]
    : n+' '+(n===1?singular:plural);
  return {lang,base,root,tr,tool:p=>base+productPath(p,lang),count:n=>number(n,['инструмент','инструмента','инструментов'],'tool','tools'),
    url:u=>u.startsWith('@')?base+u.slice(1).replace('{lang}',lang):u};
}

function row(p, c, searchable=false) {
  const a=actions[p.id]; const caption=a?.task[c.lang] || p.lead[c.lang];
  const search=searchable?` data-quick-row data-tool="${esc(p.id)}" data-terms="${esc([p.name,caption,a?.description[c.lang],p.lead[c.lang],...p.categories.map(id=>{const f=folders.find(f=>f.id===id);return f?folderName(f,c.lang):''})].join(' '))}" data-groups="${esc(p.categories.join(' '))}"`:'';
  const thumb = thumbnails.get(p.id);
  const src = c.base + (thumb?.[0] || p.visual.small || p.visual.src);
  const srcset = thumb ? ` srcset="${esc(src)} 104w, ${esc(c.base+thumb[1])} 156w" sizes="52px"` : '';
  return `<a class="qc-row" href="${c.tool(p)}"${search}><img src="${esc(src)}"${srcset} alt="" width="52" height="46" loading="lazy" decoding="async"><span><strong>${esc(caption)}</strong><small>${esc(p.name)}</small></span>${icon('right')}</a>`;
}
function searchBox(c, inFolder=false) {
  const scope = c.tr('Поиск в этой папке','Search this folder');
  const label = inFolder ? scope : c.tr('Поиск по задачам и названиям','Search by task or name');
  const placeholder = inFolder ? scope : c.tr('Например, ролик или текст','Try video or writing');
  return `<label class="qc-search">${icon('search')}<span class="qc-sr">${label}</span><input type="search" data-quick-search placeholder="${placeholder}" autocomplete="off" enterkeyhint="search"></label>`;
}
function directory(list,c,home=false,all=false) {
  const filters=all?`<label class="qc-filter"><span>${c.tr('Тема','Topic')}</span><select data-quick-filter><option value="">${c.tr('Все темы','All topics')}</option>${folders.filter(f=>f.tools.length).map(f=>`<option value="${esc(f.id)}">${esc(folderName(f,c.lang))}</option>`).join('')}</select></label>`:'';
  const empty = home || all
    ? `<p>${c.tr('По этому запросу ничего не нашлось. Попробуйте другое слово.','No results for that search. Try another word.')}</p>`
    : `<p>${c.tr('В этой папке ничего не нашлось.','No results in this folder.')}</p><a class="qc-link-button" data-search-catalog href="${c.root}">${c.tr('Искать по всему каталогу','Search the whole catalog')}${icon('arrow')}</a>`;
  return `<section class="qc-results" data-results ${home?'hidden':''}>${filters}<p class="qc-result-count" role="status" data-found>${c.count(list.length)}</p><div class="qc-rows">${list.map(p=>row(p,c,true)).join('')}</div><div class="qc-empty" data-no-results ${list.length?'hidden':''}>${empty}</div></section>`;
}
function carousel(c) {
  const card=(f,i)=>`<a class="qc-slide" data-folder="${esc(f.id)}" href="${c.root}topics/${f.id}/"><div class="qc-face"><div class="qc-cover"><img src="${esc(c.base+folderCovers.get(f.id))}" alt="" width="640" height="340" decoding="async" loading="${i<2?'eager':'lazy'}"></div><div class="qc-slide-copy"><span><strong>${esc(folderName(f,c.lang))}</strong><small>${c.count(f.tools.length)}</small></span>${icon('arrow')}</div></div></a>`;
  return `<section id="quick-folders" class="qc-folders qc-carousel" data-deck aria-labelledby="quick-folder-title" aria-roledescription="${c.tr('карусель','carousel')}">
    <div class="qc-controls">
      <div class="qc-carousel-heading"><h2 id="quick-folder-title">${c.tr('Папки каталога','Browse folders')}</h2><span data-deck-status hidden>1 / ${folders.length}</span></div>
      <div class="qc-buttons" data-deck-controls hidden>
        <button type="button" data-play aria-label="${c.tr('Включить автопрокрутку','Start autoplay')}">${icon('play')}</button>
        <button type="button" data-prev aria-label="${c.tr('Предыдущая папка','Previous folder')}">${icon('left')}</button>
        <button type="button" data-next aria-label="${c.tr('Следующая папка','Next folder')}">${icon('right')}</button>
      </div>
    </div>
    <div class="qc-track" data-track tabindex="0" role="group" aria-labelledby="quick-folder-title">${folders.map(card).join('')}</div>
  </section>`;
}
function home(c) {
  return `<div class="qc-home"><div class="qc-home-intro"><h1>${c.tr('Что хотите сделать?','What would you like to do?')}</h1>${searchBox(c)}<section class="qc-choices" data-home-section aria-label="${c.tr('Выбрать задачу','Choose a task')}">${stories.map(id=>row(products.find(p=>p.id===id),c)).join('')}<a class="qc-all" href="${c.root}tools/">${c.tr('Все инструменты','All tools')} <span>${products.length}</span>${icon('arrow')}</a></section>${directory(products,c,true)}</div><div data-home-section>${carousel(c)}</div></div>`;
}
function productPage(p,c) {
  const a=actions[p.id] || {
    task:p.lead, description:p.desc,
    prompt:{
      ru:`Хочу попробовать ${p.name}. Спроси, какую задачу я хочу решить. Посмотри инструкцию по ссылке и предложи один небольшой пример, который я смогу проверить.`,
      en:`I would like to try ${p.name}. Ask what I want to do. Use the linked instructions to suggest one small example I can check.`
    }
  };
  const prompt=a.prompt[c.lang]+'\n\n'+c.tr('Инструмент','Tool')+' — '+p.name+'\n'+p.repo;
  const button=(text,attr)=>`<button type="button" class="qc-action" ${attr}>${icon('copy')}<span>${esc(text)}</span></button>`;
  let primary='';
  if(a.platforms){
    primary=`<div class="qc-download"><label>${c.tr('На какой компьютер?','Which computer?')}<select data-platform>${a.platforms.map(z=>`<option value="${esc(z.url)}">${esc(z.system)}</option>`).join('')}</select></label><a class="qc-action" data-download href="${esc(a.platforms[0].url)}">${icon('down')}<span>${c.tr('Скачать для','Download for')} ${a.platforms[0].system.split(' 64-bit')[0]}</span></a><button class="qc-link-button" type="button" data-copy-link>${c.tr('Скопировать ссылку для компьютера','Copy the link for your computer')}</button><noscript>${a.platforms.slice(1).map(z=>`<a href="${esc(z.url)}">${esc(z.system)}</a>`).join(' · ')}</noscript></div>`;
  }else if(a.open){
    primary=`<a class="qc-action" href="${esc(c.url(a.open.url))}">${icon(p.id==='zotero'?'down':'arrow')}<span>${esc(a.open.label[c.lang])}</span></a>`;
  }
  if(a.file && p.id==='radiant')primary+=`<a class="qc-link-button" download="silk-cascade.html" href="${esc(c.url(a.file.url))}">${icon('down')}${esc(a.file.label[c.lang])}</a>`;
  if(p.id==='voice') primary+=`<a class="qc-link-button" href="${c.tool(p)}?view=guide#feature">${icon('play')}${c.tr('Посмотреть, как работают три щелчка','See how three clicks work')}</a>`;
  const copy=button(c.tr('Скопировать задание','Copy the request'),'data-copy-task');
  const tip=c.tr('Вставьте в чат с ИИ и ответьте на первый вопрос.','Paste it into your AI chat and answer its first question.');
  const task=`<div class="qc-task"><${primary?'summary':'h2'}>${c.tr('Задание для ИИ','A request for your AI assistant')}</${primary?'summary':'h2'}><blockquote data-task-text>${esc(a.prompt[c.lang])}</blockquote><textarea class="qc-manual" data-copy-value hidden readonly aria-label="${c.tr('Полный текст для копирования','Full text to copy')}">${esc(prompt)}</textarea>${copy}<p class="qc-tip">${tip}</p></div>`;
  const request=primary ? task.replace('<div class="qc-task">','<details class="qc-task qc-optional">').replace('</div>','</details>') : task;
  const secondary=a.file && p.id!=='radiant'?`<a href="${esc(c.url(a.file.url))}">${esc(a.file.label[c.lang])}</a>`:'';
  const full=c.tool(p)+'?view=guide#guide-top';
  return `<div class="qc-product"><div class="qc-product-lead"><p class="qc-product-name">${esc(p.name)}</p><h1>${esc(a.task[c.lang])}</h1><p class="qc-description">${esc(a.description[c.lang])}</p><img class="qc-product-art" src="${esc(c.base+(p.visual.small||p.visual.src))}" width="640" height="320" alt=""></div><div class="qc-product-do">${primary}${request}<p role="status" class="qc-feedback" data-feedback></p><textarea class="qc-manual" data-link-fallback hidden readonly aria-label="${c.tr('Ссылка для копирования','Link to copy')}"></textarea><details class="qc-more"><summary>${c.tr('Руководство и файлы','Guide and files')}</summary><div><a href="${esc(full)}">${c.tr('Читать подробное руководство','Read the full guide')}</a>${secondary}<a href="${esc(p.repo)}">${c.tr('Страница автора','Creator’s website')}</a></div></details></div></div>`;
}
function listPage(page,c) {
  const isAll=page.kind==='directory', title=page.title?.[c.lang] || (page.folder?folderName(page.folder,c.lang):c.tr('Все инструменты','All tools'));
  const seoGuide = isAll ? `<a class="qc-action" href="${c.root + seoResearchRoute}">${esc(seoResearchTitle[c.lang])}${icon('arrow')}</a>` : '';
  return `<div class="qc-list-page"><h1>${esc(title)}</h1>${seoGuide}${page.items.length?searchBox(c,!isAll)+directory(page.items,c,false,isAll):`<p>${c.tr('В этой папке пока нет инструментов.','This folder has no tools yet.')}</p><a class="qc-action" href="${c.root}tools/">${c.tr('Посмотреть все инструменты','Browse all tools')}</a>`}</div>`;
}
export function enhanceMobile(html, path, catalog) {
  if(!path.endsWith('/index.html'))return html;
  const lang=path.startsWith('docs/ru/')?'ru':'en', route=path.replace(/^docs\/(?:ru\/)?/,'').replace(/index\.html$/,'');
  const page=resolvePage(route,catalog);if(!page)return html;
  const c=context(lang,catalog.base), other=lang==='ru'?'en':'ru';
  const otherUrl=catalog.base+(other==='ru'?'ru/':'')+route;
  const fromTool = page.kind === 'tool';
  const backFolder = page.folder ? `?collection=${encodeURIComponent(page.folder.id)}&autoplay=0#catalog` : '#catalog';
  const back=page.kind==='home'?'':`<a class="qc-back" href="${esc(c.root+(fromTool?'tools/':backFolder))}" data-quick-back>${icon('left')}${fromTool?c.tr('К инструментам','Back to tools'):c.tr('К папкам','Back to folders')}</a>`;
  const body=`<div id="quick-catalog" lang="${lang}" data-kind="${page.kind}" data-base="${esc(catalog.base)}"><a class="qc-skip" href="#quick-main">${c.tr('К содержанию','Skip to content')}</a><header class="qc-header"><div><a class="qc-brand" href="${c.root}" aria-label="EVECTUM Hub">${infinity}<strong>EVECTUM <span>Hub</span></strong></a><a class="qc-language" href="${otherUrl}" lang="${other}" hreflang="${other}" aria-label="${other==='en'?'English':'Русский'}">${other.toUpperCase()}</a></div></header><main id="quick-main" class="qc-shell" tabindex="-1">${back}${page.kind==='home'?home(c):page.kind==='tool'?productPage(page.product,c):listPage(page,c)}</main></div>`;
  const assets=c.base+'assets/platinum/';
  const head=`<script>if(new URLSearchParams(location.search).get('view')==='guide'||${page.kind==='tool'?'true':'false'}&&location.hash&&!['#quick-main','#catalog'].includes(location.hash))document.documentElement.setAttribute('data-full-guide','');</script><link rel="stylesheet" href="${assets}mobile-catalog.css?v=${compactVersion}">`;
  // Keep the original IDs and deep links in the complete reading view. Only one main is displayed.
  html=html.replace(/(name="viewport" content=")([^"]+)(")/,(_,a,b,end)=>a+(b.includes('viewport-fit=')?b:b+',viewport-fit=cover')+end).replace('</head>',head+'</head>').replace(/<body[^>]*>/,match=>match+body+'<div class="qc-original">').replace('<footer class="ev-publisher">','</div><footer class="ev-publisher">');
  html=html.replace(/<script src="([^"]*\/assets\/(?:app|platinum\/(?:data|catalog-orbit|site|guide|catalog-directory))\.js[^"]*)"[^>]*><\/script>/g,'<script type="application/x-catalog-script" data-reading-src="$1"></script>');
  return html.replace('</body>',`<script src="${assets}mobile-catalog.js?v=${compactVersion}" data-compact="${compactMedia}"></script></body>`);
}
