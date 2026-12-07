const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const local = (value, lang) => typeof value === 'string' ? value : value?.[lang] ?? '';

export function guideLabels(lang) {
  return lang === 'ru' ? {
    contents:'В этом руководстве', overview:'Когда пригодится', demo:'Как это работает',
    start:'Практическое руководство', requirements:'Перед началом', installation:'Установка и подключение',
    workflow:'Как работать', example:'Практический пример', troubleshooting:'Если что-то не работает',
    limits:'Ограничения и проверка', sources:'Первоисточники', task:'Задача', outcome:'Ожидаемый результат',
    copy:'Копировать', copied:'Скопировано', selected:'Текст выделен. Скопируйте его вручную.',
    copyFailed:'Не удалось скопировать. Выделите текст команды вручную.', command:'Команда',
    top:'К началу руководства', position:'Положение на странице', facts:'Об инструменте'
  } : {
    contents:'In this guide', overview:'When to use it', demo:'How it works',
    start:'Practical guide', requirements:'Before you begin', installation:'Install and connect',
    workflow:'How to use it', example:'A practical example', troubleshooting:'If something goes wrong',
    limits:'Limits and verification', sources:'Official sources', task:'Task', outcome:'Expected result',
    copy:'Copy', copied:'Copied', selected:'Text selected. Copy it manually.',
    copyFailed:'Could not copy. Select the command text manually.', command:'Command',
    top:'Back to the guide title', position:'Position on this page', facts:'About this tool'
  };
}

export function guideContents(lang, entries, factsMarkup = '') {
  const l = guideLabels(lang);
  return `<aside class="hub-guide-rail"><details class="hub-guide-toc" data-guide-toc open><summary>${l.contents}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><nav aria-label="${l.contents}"><ol class="hub-guide-links">${entries.map(({id,label}) => `<li><a href="#${esc(id)}" data-guide-link>${esc(label)}</a></li>`).join('')}</ol></nav></details>${factsMarkup ? `<details class="hub-guide-facts"><summary>${l.facts}</summary>${factsMarkup}</details>` : ''}<a class="hub-guide-top" href="#guide-top">${l.top}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></a></aside>`;
}

export function guideEntries(lang) {
  const l = guideLabels(lang);
  return ['overview','how-it-works','requirements','installation','workflow','example','troubleshooting','limits','official-sources'].map(id => ({id,label:l[{'how-it-works':'demo','official-sources':'sources'}[id] || id]}));
}

export function guideCode(code, lang) {
  const l = guideLabels(lang);
  return `<div class="code-wrap hub-guide-code"><div class="code-bar"><span>${l.command}</span><button type="button" class="copy-code" data-guide-copy data-copy-label="${l.copy}" data-copied-label="${l.copied}" data-selected-label="${l.selected}" data-failed-label="${l.copyFailed}" hidden>${l.copy}</button></div><pre tabindex="0" aria-label="${l.command}"><code>${esc(code)}</code></pre><span class="hub-guide-copy-status" data-copy-status role="status" aria-live="polite"></span></div>`;
}

export function guideSteps(items, lang) {
  return `<ol class="guide-steps hub-guide-steps">${items.map((s,i) => `<li><span class="num" aria-hidden="true">${i+1}</span><div><h3>${esc(local(s.title,lang))}</h3><p>${esc(local(s.body ?? s.desc,lang))}</p>${s.code ? guideCode(s.code,lang) : ''}</div></li>`).join('')}</ol>`;
}

export function guideSections(tool, lang) {
  const g = tool.guide, l = guideLabels(lang);
  const sourceDomain = url => { try { return new URL(url).hostname.replace(/^www\./,''); } catch { return ''; } };
  return `<section id="practical-guide" class="hub-guide-section"><h2>${l.start}</h2><p class="hub-guide-intro">${esc(local(g.description,lang))}</p></section>
<section id="requirements" class="hub-guide-section"><h2>${l.requirements}</h2><ul class="hub-guide-requirements">${local(g.requirements,lang).map(item => `<li>${esc(item)}</li>`).join('')}</ul></section>
<section id="installation" class="hub-guide-section"><h2>${l.installation}</h2>${guideSteps(g.setup,lang)}</section>
<section id="workflow" class="hub-guide-section"><h2>${l.workflow}</h2>${guideSteps(g.workflow,lang)}</section>
<section id="example" class="hub-guide-section"><h2>${l.example}</h2><div class="example-box hub-guide-example"><h3>${esc(local(g.example.title,lang))}</h3><dl><dt>${l.task}</dt><dd>${esc(local(g.example.task,lang))}</dd><dt>${l.outcome}</dt><dd>${esc(local(g.example.result,lang))}</dd></dl></div></section>
<section id="troubleshooting" class="hub-guide-section"><h2>${l.troubleshooting}</h2><div class="hub-guide-checks">${g.checks.map(item => `<details><summary>${esc(local(item.title,lang))}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary><div><p>${esc(local(item.body,lang))}</p>${item.code ? guideCode(item.code,lang) : ''}</div></details>`).join('')}</div></section>
<section id="limits" class="hub-guide-section"><h2>${l.limits}</h2><p>${esc(local(tool.limits,lang))}</p></section>
<section id="official-sources" class="hub-guide-section"><h2>${l.sources}</h2><ul class="guide-source-list hub-guide-sources">${g.sources.map(source => `<li><a href="${esc(source.url)}"><span>${esc(local(source.label,lang))}</span><span class="hub-guide-domain">${esc(sourceDomain(source.url))}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></span></a></li>`).join('')}</ul></section>`;
}

export function attachGuideAssets(html, {base, lang, image, revision = '20261207-guides'}) {
  const l = guideLabels(lang);
  html = html.replace(/<body([^>]*)>/, (match, attrs) => {
    let next = /\bclass=/.test(attrs) ? attrs.replace(/class="([^"]*)"/, (_, classes) => `class="${[...new Set([...classes.split(/\s+/),'hub-guide'])].join(' ')}"`) : `${attrs} class="hub-unified hub-guide"`;
    if (!/\bdata-guide(?:\s|=|$)/.test(next)) next += ' data-guide';
    return `<body${next}>`;
  });
  html = html.replace('</head>', `<link rel="stylesheet" href="${base}assets/platinum/guide.css?v=${revision}"><script src="${base}assets/platinum/guide.js?v=${revision}" defer></script></head>`);
  if (!/id="guide-top"/.test(html)) html = html.replace(/<h1\b([^>]*)>/, (match, attrs) => /\bid=/.test(attrs) ? `<span id="guide-top" tabindex="-1"></span>${match}` : `<h1${attrs} id="guide-top" tabindex="-1">`);
  if (!/class="(?:hub-)?skip/.test(html)) html = html.replace(/<body([^>]*)>/, `<body$1><a class="hub-skip" href="#main">${lang === 'ru' ? 'К содержанию' : 'Skip to content'}</a>`);
  if (!/id="main"/.test(html)) html = html.replace(/<main\b([^>]*)>/, (match, attrs) => /\bid=/.test(attrs) ? `${match}<span id="main" tabindex="-1"></span>` : `<main${attrs} id="main">`);
  if (image) html = html.replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${esc(image)}">`);
  html = html.replace('</body>', `<div class="hub-guide-progress" data-guide-progress role="progressbar" aria-label="${l.position}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" hidden><span></span></div></body>`);
  return html;
}
