import {readFileSync, existsSync} from 'node:fs';
import {guideScene} from './guide-scenes.mjs';

export const visualModel = JSON.parse(readFileSync(new URL('./platinum-data.json', import.meta.url), 'utf8'));
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local = (value, lang) => typeof value === 'string' ? value : value?.[lang] ?? '';
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
const infinity = '<svg viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="2.8" aria-hidden="true"><path d="M22 15C12 0 3 6 3 15s9 15 19 0 19-15 19 0-9 15-19 0Z"/></svg>';
export const productForTool = tool => visualModel.products.find(p => p.route?.split('/').at(-1) === tool.slug || p.id === tool.slug);
export const productPath = (product, lang) => (lang === 'ru' ? 'ru/' : '') + (product.id === 'voice' ? 'products/e-voice/' : 'collections/' + product.route + '/');
export const assetPath = value => value.replace(/^https:\/\/moldset-mmc\.github\.io\/EVECTUM-Hub\//, '').replace(/^assets\//, '');

export function hubHeader({lang, base, route = '', current = ''}) {
  const root = base + (lang === 'ru' ? 'ru/' : '');
  const links = [['home', root, 'Home', 'Главная'], ['collections', root + '#catalog', 'Collections', 'Коллекции'], ['tools', root + 'tools/', 'All tools', 'Все инструменты'], ['about', root + 'about/', 'About', 'О проекте']];
  return `<header class="hub-header"><div class="hub-shell hub-header-inner"><a class="hub-brand" href="${root}" aria-label="EVECTUM Hub">${infinity}<strong>EVECTUM <span>Hub</span></strong></a><nav class="hub-nav" aria-label="${lang === 'ru' ? 'Навигация по сайту' : 'Site navigation'}">${links.map(([key, href, en, ru]) => `<a href="${href}"${key === current ? ' aria-current="page"' : ''}>${lang === 'ru' ? ru : en}</a>`).join('')}</nav><nav class="hub-language" aria-label="${lang === 'ru' ? 'Язык' : 'Language'}">${['en','ru'].map(l => `<a href="${base + (l === 'ru' ? 'ru/' : '') + route}" lang="${l}" hreflang="${l}" aria-current="${lang === l}">${l.toUpperCase()}</a>`).join('')}</nav></div></header>`;
}

export function visualImage({product, lang, asset, eager = false, className = ''}) {
  if (!product?.visual?.src) throw new Error(`Missing product visual: ${product?.id}`);
  const v = product.visual;
  const src = asset(assetPath(v.src)), small = asset(assetPath(v.small || v.src));
  return `<img class="${className}" src="${esc(eager ? src : small)}"${v.small ? ` srcset="${esc(small)} 768w, ${esc(src)} 1536w" sizes="(max-width: 700px) calc(100vw - 32px), (max-width: 1100px) 48vw, 560px"` : ''} width="${v.width || 1536}" height="${v.height || 1024}" alt="${esc(local(v.alt, lang))}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>`;
}

export function unifiedHero({ctx, tool, lang}) {
  const product = productForTool(tool), ru = lang === 'ru';
  const tone = visualModel.categories.find(c => c.id === product.categories[0])?.tone || '#355b83';
  return `<section class="hub-product-hero" style="--hub-tone:${tone}"><div class="hub-product-copy"><h1>${esc(tool.name)}</h1><p class="hub-product-lead">${esc(local(tool.lead, lang))}</p><p class="hub-product-description">${esc(local(tool.summary, lang))}</p><div class="hub-product-meta"><span>${esc(local(product.status, lang))}</span><span>${esc(tool.license || local(product.type, lang))}</span></div><div class="hub-actions"><a class="hub-primary" href="${esc(tool.url)}">${ru ? 'Первоисточник' : 'Official source'}${arrow}</a><a class="hub-secondary" href="#practical-guide">${ru ? 'Практическое руководство' : 'Practical guide'}${arrow}</a></div></div><figure class="hub-product-art">${visualImage({product, lang, asset:ctx.asset, eager:true})}<figcaption>${ru ? 'Концептуальная иллюстрация EVECTUM' : 'Concept artwork by EVECTUM'}</figcaption></figure></section>`;
}

function exampleSpecimen(sample, lang) {
  const title = esc(local(sample.title, lang));
  const label = esc(local(sample.label, lang));
  const value = esc(local(sample.value, lang));
  return `<figure class="hub-guide-scene"><figcaption class="hub-guide-scene-title">${title}</figcaption><dl class="labs-example-facts"><div><dt>${label}</dt><dd>${value}</dd></div></dl></figure>`;
}

export function unifiedBasicDemo({tool, lang}) {
  const ru = lang === 'ru', steps = tool.guide.demo;
  return `<section class="hub-walkthrough demo" data-demo data-demo-manual aria-label="${ru ? 'Иллюстрация рабочего процесса' : 'Illustrative workflow'}"><div class="demo-top"><div><h2>${ru ? 'Как это работает' : 'How it works'}</h2><p>${ru ? 'Три шага на учебном примере. Инструмент на этой странице не запускается.' : 'Three steps using an illustrative example. The tool does not run on this page.'}</p></div><button class="demo-control" type="button" data-demo-play data-play="${ru ? 'Воспроизвести' : 'Play steps'}" data-pause="${ru ? 'Пауза' : 'Pause'}" data-replay="${ru ? 'Повторить' : 'Replay'}" hidden>${ru ? 'Воспроизвести' : 'Play steps'}</button></div><div class="hub-workflow-map" aria-hidden="true">${steps.map((p, i) => `<span data-map-step="${i}"><b>${i + 1}</b>${esc(local(p.title, lang))}</span>`).join('')}</div><div class="demo-tabs" aria-label="${ru ? 'Шаги процесса' : 'Workflow steps'}">${steps.map((p, i) => `<button class="demo-tab" type="button" data-demo-tab aria-pressed="false" aria-controls="phase-${i+1}" hidden>${esc(local(p.title, lang))}</button>`).join('')}</div><div class="demo-panels" aria-live="polite">${steps.map((p, i) => `<article class="demo-panel" id="phase-${i+1}" data-demo-panel>${p.sample ? exampleSpecimen(p.sample, lang) : guideScene(tool.slug,lang,i)}<span class="phase-number">${i+1} / ${steps.length}</span><h3>${esc(local(p.value, lang))}</h3><p>${esc(local(p.body, lang))}</p></article>`).join('')}</div></section>`;
}

export function directoryCard(product, lang, base) {
  const ru = lang === 'ru';
  const search = [product.name, local(product.type, lang), local(product.lead, lang), local(product.desc, lang), ...product.categories.map(id => local(visualModel.categories.find(c => c.id === id)?.name, lang))].join(' ');
  const tone = visualModel.categories.find(c => c.id === product.categories[0])?.tone || '#355b83';
  return `<a class="hub-tool-tile hub-orbit-card" data-orbit-card data-orbit-id="${product.id}" data-orbit-title="${esc(product.name)}" href="${base + productPath(product, lang)}" data-directory-item data-categories="${product.categories.join(' ')}" data-search="${esc(search)}" style="--hub-tone:${tone}"><div class="hub-tile-art">${visualImage({product, lang, asset:p => base + 'assets/' + p})}</div><div class="hub-tile-copy"><h2>${esc(product.name)}</h2><p>${esc(local(product.lead, lang))}</p><div class="hub-tile-bottom"><span>${esc(local(product.status, lang))}</span><span class="hub-tile-open">${ru ? 'Руководство' : 'Guide'}${arrow}</span></div></div></a>`;
}

export function directoryOrbit(cards,lang) {
  const ru=lang==='ru';
  return '<section class="hub-orbit" id="directory-orbit" data-orbit data-orbit-kind="products" data-orbit-play-label="'+(ru?'Автопрокрутка':'Auto rotate')+'" data-orbit-pause-label="'+(ru?'Пауза':'Pause')+'" data-orbit-empty-label="'+(ru?'Нет карточек':'No items')+'"><div class="hub-orbit-viewport" data-orbit-viewport tabindex="0" role="region" aria-roledescription="'+(ru?'карусель':'carousel')+'" aria-label="'+(ru?'Инструменты каталога':'Tools in the catalog')+'"><div class="hub-orbit-ring" data-orbit-ring>'+cards+'</div></div><div class="hub-orbit-controls"><button type="button" class="hub-orbit-arrow" data-orbit-prev aria-label="'+(ru?'Предыдущий инструмент':'Previous tool')+'">'+arrow+'</button><span class="hub-orbit-status" data-orbit-status aria-live="polite" aria-atomic="true"></span><button type="button" class="hub-orbit-arrow" data-orbit-next aria-label="'+(ru?'Следующий инструмент':'Next tool')+'">'+arrow+'</button><button type="button" class="hub-orbit-toggle" data-orbit-toggle aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg><span data-orbit-toggle-label>'+(ru?'Автопрокрутка':'Auto rotate')+'</span></button></div><p class="hub-orbit-hint">'+(ru?'Крутите карточки пальцем, мышью или стрелками. Нажмите на карточку впереди, чтобы открыть руководство.':'Drag the cards or use the arrows. Open the card in front to read the guide.')+'</p></section>';
}

export function renderDirectory(lang, base) {
  const ru = lang === 'ru', prefix = ru ? 'ru/' : '', title = ru ? 'Все инструменты' : 'All tools';
  const description = ru ? 'Выберите задачу, рассмотрите инструмент и откройте руководство с примерами.' : 'Choose a task, explore a tool and open a guide with practical examples.';
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | EVECTUM Hub</title><meta name="description" content="${description}"><link rel="canonical" href="${base + prefix}tools/"><link rel="alternate" hreflang="en" href="${base}tools/"><link rel="alternate" hreflang="ru" href="${base}ru/tools/"><link rel="alternate" hreflang="x-default" href="${base}tools/"><meta property="og:title" content="${title} | EVECTUM Hub"><meta property="og:image" content="${base}assets/platinum/catalog-library.webp"><link rel="icon" href="${base}assets/mark.svg"><link rel="stylesheet" href="${base}assets/platinum/catalog-unified.css?v=20261207"><link rel="stylesheet" href="${base}assets/platinum/catalog-orbit.css?v=20261207-mobile"><script src="${base}assets/platinum/catalog-orbit.js?v=touch-697dc2581f" defer></script><script src="${base}assets/platinum/catalog-directory.js?v=touch-8b1dcb2b24" defer></script></head><body class="hub-unified hub-directory" data-language="${lang}"><a class="hub-skip" href="#main">${ru ? 'К содержанию' : 'Skip to content'}</a>${hubHeader({lang,base,route:'tools/',current:'tools'})}<main id="main" class="hub-shell"><header class="hub-directory-intro"><h1>${title}</h1><p>${description}</p><a href="${base + prefix}#catalog">${ru ? 'Посмотреть коллекции' : 'Explore the collections'}${arrow}</a></header><section class="hub-directory-controls" aria-label="${ru ? 'Поиск и фильтры' : 'Search and filters'}"><label for="directory-search">${ru ? 'Найти инструмент' : 'Find a tool'}</label><div class="hub-search-field"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg><input id="directory-search" type="search" placeholder="${ru ? 'Название, задача или тема' : 'Name, task or topic'}" autocomplete="off"><button id="directory-clear" type="button" disabled>${ru ? 'Очистить' : 'Clear'}</button></div><div class="hub-filter-row" role="group" aria-label="${ru ? 'Коллекции' : 'Collections'}"><button data-filter="all" aria-pressed="true">${ru ? 'Все' : 'All'}</button>${visualModel.categories.map(c => `<button data-filter="${c.id}" aria-pressed="false" style="--hub-tone:${c.tone}">${esc(local(c.name,lang))}</button>`).join('')}</div><p id="directory-count" class="hub-directory-count" aria-live="polite">${ru ? 'Инструментов' : 'Tools'}: ${visualModel.products.length}</p></section><p class="hub-directory-count"><a href="${base + prefix}guides/ai-labs/">${ru ? 'Подборка AI LABS — 11 инструментов с примерами' : 'AI LABS selection — 11 tools with practical examples'}</a></p>${directoryOrbit(visualModel.products.map(p => directoryCard(p,lang,base)).join(''),lang)}<section id="directory-empty" class="hub-directory-empty" hidden><h2>${ru ? 'Пока нет подходящего инструмента' : 'No matching tool yet'}</h2><p>${ru ? 'Попробуйте другое название или откройте весь каталог.' : 'Try a different search or browse the full catalog.'}</p><button type="button" class="hub-primary" id="directory-reset">${ru ? 'Показать всё' : 'Show all tools'}</button></section></main><footer class="hub-footer hub-shell"><p>${ru ? 'EVECTUM ведёт независимый каталог. Инструменты принадлежат их авторам.' : 'EVECTUM maintains this independent catalog. The tools belong to their creators.'}</p><a href="${base + prefix}about/">${ru ? 'Как мы готовим руководства' : 'How we write our guides'}${arrow}</a></footer></body></html>`;
}

export function validateVisualCoverage() {
  const errors = [];
  for (const p of visualModel.products) {
    if (!p.visual?.src || !p.visual?.alt?.en || !p.visual?.alt?.ru) errors.push(`Product has no complete visual: ${p.id}`);
    for (const path of [p.visual?.src,p.visual?.small].filter(Boolean)) if (!existsSync(new URL('../docs/' + path, import.meta.url))) errors.push(`Missing image: ${path}`);
    if (!visualModel.art[p.art]) errors.push(`Undefined art key: ${p.id}/${p.art}`);
    if (!visualModel.art[p.poster]) errors.push(`Undefined poster key: ${p.id}/${p.poster}`);
  }
  for (const c of visualModel.categories) if (!visualModel.art[c.cover] || !/\.webp$/.test(visualModel.art[c.cover])) errors.push(`Collection cover missing: ${c.id}`);
  if (errors.length) throw new Error(errors.join('\n'));
}
