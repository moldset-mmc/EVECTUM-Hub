export const seoResearchRoute = 'guides/seo-competitor-research/';
export const seoResearchTitle = {
  en: 'Competitor SEO research',
  ru: 'Анализ сайтов конкурентов',
};
export const seoResearchIntro = {
  en: 'How to map competing sites, investigate technical issues and compare landing pages with advertools, SEOnaut and Lighthouse.',
  ru: 'Как изучить структуру сайтов конкурентов, разобраться в технических проблемах и сравнить посадочные страницы с advertools, SEOnaut и Lighthouse.',
};

const tools = [
  {
    slug: 'advertools',
    name: 'advertools',
    author: 'Elias Dabbas',
    license: 'MIT',
    repo: 'https://github.com/eliasdabbas/advertools',
    docs: 'https://advertools.readthedocs.io/en/latest/',
    en: {
      title: 'Map the site and track changes',
      lead: 'A Python library for reading XML sitemaps and crawling web pages.',
      example: 'An analyst wants to see which service pages a competitor adds over a month. They take two snapshots of the same sitemap and compare the URL lists. The difference gives them pages to inspect.',
      start: 'With Python installed, run the documented pip installation. Start with sitemap_to_df() on a public sitemap. Use crawl() if you need status codes, page titles or links as well. Save snapshots separately and keep the scope the same.',
      limit: 'A sitemap is a list supplied by the site. It can omit pages and does not show which URLs Google has indexed.',
    },
    ru: {
      title: 'Снять карту сайта и отследить изменения',
      lead: 'Библиотека Python читает XML-карты сайта и обходит веб-страницы.',
      example: 'Аналитик хочет понять, какие услуги конкурент добавил за месяц. Он сохраняет два снимка одной карты сайта и сравнивает списки адресов. По разнице видно, какие страницы стоит открыть.',
      start: 'Установите библиотеку через pip по инструкции. Для первого сравнения передайте адрес открытой карты сайта в sitemap_to_df(). Если нужны коды ответа, заголовки или ссылки, используйте crawl(). Храните снимки отдельно и сравнивайте один и тот же раздел.',
      limit: 'Карту составляет сам сайт. В списке могут отсутствовать страницы. Какие адреса попали в индекс Google, карта не показывает.',
    },
  },
  {
    slug: 'seonaut',
    name: 'SEOnaut',
    author: 'SEOnaut contributors',
    license: 'MIT',
    repo: 'https://github.com/StJudeWasHere/seonaut',
    docs: 'https://github.com/StJudeWasHere/seonaut#quick-start-guide',
    en: {
      title: 'Trace technical issues',
      lead: 'A web app that crawls a site and groups SEO findings by severity.',
      example: 'A site manager wants to find where visitors meet broken links. They open a crawl report, choose an issue and check the source page and target before assigning a fix.',
      start: 'For self-hosting, follow the Docker Compose example in the repository. The app uses MySQL. Start with a site you manage and check a few reported URLs by hand before extending the crawl.',
      limit: 'Findings cover the pages the crawler can reach. A warning points to something to investigate. Its severity does not measure the effect on rankings.',
    },
    ru: {
      title: 'Найти технические проблемы',
      lead: 'Веб-приложение обходит сайт и группирует SEO-находки по серьёзности.',
      example: 'Менеджер сайта хочет понять, где посетитель встретит битую ссылку. В отчёте он открывает проблему, сверяет страницу-источник и адрес назначения. После этого можно поставить конкретную задачу на исправление.',
      start: 'Для запуска на своём сервере возьмите пример Docker Compose из репозитория. Приложению нужна база MySQL. Начните с сайта, которым управляете, и вручную проверьте несколько адресов из отчёта.',
      limit: 'В отчёт попадают страницы, до которых дошёл краулер. Серьёзность находки помогает расставить приоритеты проверки. Влияние на позиции нужно оценивать отдельно.',
    },
  },
  {
    slug: 'lighthouse',
    name: 'Lighthouse',
    author: 'Google Chrome team',
    license: 'Apache-2.0',
    repo: 'https://github.com/GoogleChrome/lighthouse',
    docs: 'https://developer.chrome.com/docs/lighthouse/overview',
    en: {
      title: 'Compare individual pages',
      lead: 'A page audit for performance, accessibility, best practices and basic SEO checks.',
      example: 'A designer compares their own service page with a competing service page on the same mobile preset. They look for which elements delay loading, then test one change on their own page.',
      start: 'Open a page in Chrome DevTools, select Lighthouse and generate a report. Use the same device and network settings on both pages and repeat the run before drawing a conclusion.',
      limit: 'The report describes a test run for one URL. Use field data to assess real visitors’ experience and search data to check rankings.',
    },
    ru: {
      title: 'Сравнить отдельные страницы',
      lead: 'Проверяет скорость, доступность, веб-практики и базовые SEO-параметры страницы.',
      example: 'Дизайнер сравнивает свою страницу услуги с похожей страницей конкурента в одном мобильном режиме. Он смотрит, какие элементы задерживают загрузку, и проверяет одну правку на своей странице.',
      start: 'Откройте страницу в Chrome DevTools, выберите Lighthouse и запустите отчёт. Сравнивайте при одинаковых настройках устройства и сети. Повторите измерение перед выводом.',
      limit: 'Отчёт описывает тестовый запуск для одного адреса. Опыт реальных посетителей сверяют по полевым данным, позиции — по поисковой выдаче.',
    },
  },
];

const steps = {
  en: [
    ['Pick comparable pages', 'Find the same service in search, then write down a competitor’s page and your own. Record the query, country, device and date.', 'Search query', 'Landing-page pair'],
    ['Check what each tool can see', 'Use advertools for the inventory, SEOnaut to trace link problems, and Lighthouse to inspect the two pages under the same test conditions.', 'Page list', 'Findings and source URLs'],
    ['Keep a finding you can verify', 'Save the evidence and its limitation. Choose one change to try on your own site, then check it again under the same conditions.', 'Finding', 'Evidence and next check'],
  ],
  ru: [
    ['Выберите сопоставимые страницы', 'Найдите в поиске одну услугу и запишите две страницы: конкурента и свою. Зафиксируйте запрос, регион, устройство и дату.', 'Поисковый запрос', 'Пара страниц'],
    ['Сверьте данные инструментов', 'Возьмите список адресов из advertools, проследите проблемные ссылки в SEOnaut и проверьте обе страницы в Lighthouse в одинаковых условиях.', 'Список страниц', 'Находки и исходные адреса'],
    ['Оставьте наблюдение, которое можно повторить', 'Сохраните источник и границы наблюдения. Выберите одну правку на своём сайте и повторите проверку в тех же условиях.', 'Наблюдение', 'Доказательство и повторная проверка'],
  ],
};

export function seoResearchGuide(ctx, lang, esc, arrow) {
  const ru = lang === 'ru';
  const T = (en, ruText) => ru ? ruText : en;
  const art = (slug, eager = false) => `<img src="${ctx.asset('platinum/seo-research-' + slug + '.webp')}" alt="" width="768" height="512" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const cards = tools.map(tool => {
    const copy = tool[lang];
    return `<article class="seo-card" id="${tool.slug}">
      ${art(tool.slug)}
      <div class="seo-card-copy">
        <h3>${tool.name}</h3><p class="seo-tool-job">${esc(copy.title)}</p><p>${esc(copy.lead)}</p>
        <details><summary>${T('Example, setup and limits','Пример, запуск и ограничения')}</summary>
          <p>${esc(copy.example)}</p><h4>${T('First run','С чего начать')}</h4><p>${esc(copy.start)}</p>
          <h4>${T('What the data covers','Что показывают данные')}</h4><p>${esc(copy.limit)}</p>
        </details>
        <p class="seo-credit">${tool.author} · ${tool.license}</p>
        <div class="seo-card-links"><a href="${tool.repo}" aria-label="${esc(T('GitHub repository for ','Репозиторий GitHub ') + tool.name)}">GitHub ${arrow}</a><a href="${tool.docs}" aria-label="${esc(T('Documentation for ','Документация ') + tool.name)}">${T('Docs','Документация')}</a></div>
      </div>
    </article>`;
  }).join('');

  const workflow = steps[lang];
  return `<div class="wrap seo-guide">
    <nav class="crumbs" aria-label="${T('Breadcrumb','Хлебные крошки')}"><a href="${ctx.href('')}">${T('Home','Главная')}</a>${arrow}<a href="${ctx.href('tools/')}">${T('All tools','Все инструменты')}</a>${arrow}<span aria-current="page">${seoResearchTitle[lang]}</span></nav>
    <header class="seo-hero">
      <div><h1>${seoResearchTitle[lang]}</h1><p>${seoResearchIntro[lang]}</p>
      <nav class="seo-hero-links" aria-label="${T('On this page','На этой странице')}"><a class="primary" href="#repositories">${T('Compare the tools','Сравнить инструменты')}${arrow}</a><a href="#workflow">${T('See the first audit','Посмотреть первый аудит')}</a></nav></div>
      <figure>${art('hero', true)}<figcaption>${T('EVECTUM editorial illustration','Концептуальная иллюстрация EVECTUM')}</figcaption></figure>
    </header>
    <section class="seo-section" id="repositories"><h2>${T('Three open-source tools','Три инструмента с открытым кодом')}</h2>
      <p>${T('Start with advertools for a list you can compare over time. Choose SEOnaut for a site-wide report or Lighthouse for two specific pages.','Для сравнения сайта по датам начните с advertools. Для отчёта по всему сайту подойдёт SEOnaut. Если сравниваете конкретные страницы, откройте Lighthouse.')}</p>
      <div class="seo-cards">${cards}</div>
      <p class="seo-note">${T('Descriptions and licenses were checked against the original sources. EVECTUM has not run these tools for this guide. The covers are illustrations.','Описания и лицензии сверены с первоисточниками. Для этого обзора EVECTUM не запускал инструменты. На обложках — иллюстрации.')}</p>
    </section>
    <section id="workflow" class="seo-section seo-walkthrough demo" data-demo data-demo-manual>
      <div class="demo-top"><div><h2>${T('A first audit of competing pages','Первый аудит страниц конкурентов')}</h2><p>${T('An illustrative workflow for the same service on two sites.','Учебный сценарий для одной услуги на двух сайтах.')}</p></div>
      <button class="demo-control" type="button" data-demo-play data-play="${T('Play steps','Воспроизвести')}" data-pause="${T('Pause','Пауза')}" data-replay="${T('Replay','Повторить')}" hidden>${T('Play steps','Воспроизвести')}</button></div>
      <div class="demo-tabs" aria-label="${T('Audit steps','Шаги аудита')}">${workflow.map((_, i) => `<button class="demo-tab" type="button" data-demo-tab aria-pressed="false" aria-controls="seo-phase-${i+1}" hidden>${[T('What to compare','Что сравнить'), T('What to inspect','Что проверить'), T('What to keep','Что сохранить')][i]}</button>`).join('')}</div>
      <div class="demo-panels" aria-live="polite">${workflow.map(([title, body, from, to], i) => `<article class="demo-panel" id="seo-phase-${i+1}" data-demo-panel><div class="seo-step-map"><span>${esc(from)}</span>${arrow}<span>${esc(to)}</span></div><h3>${esc(title)}</h3><p>${esc(body)}</p></article>`).join('')}</div>
      <div class="demo-pulse" aria-hidden="true"><span></span></div>
    </section>
  </div>`;
}
