const copy = {
  en: {
    source: 'Open the project', walkthrough: 'See how it works', guide: 'Read the practical guide',
    alt: 'Concept artwork: printed diagram cards arranged on a silver drafting surface.',
    caption: 'Concept illustration of turning a brief into a structured diagram.',
    heading: 'A CRM process, made visible',
    intro: 'Follow a small example from a written brief to a diagram you can check and share.',
    play: 'Play steps', pause: 'Pause', replay: 'Replay', nav: 'Walkthrough steps',
    prompt: 'Example request', copy: 'Copy request', copied: 'Copied', select: 'Selected — copy manually',
    examplePrompt: 'Use Diagram Design to draw this fictional CRM process: a new request arrives. Are the contact details complete? If yes, schedule a call. If no, ask for the missing details. Use a light silver background and blue accents. Write one HTML file with inline SVG. Do not invent customer data.',
    layout: 'Diagram type', layoutValue: 'Flowchart', direction: 'Reading direction', directionValue: 'Top to bottom',
    palette: 'Example brand colors', silver: 'Silver', ink: 'Graphite', blue: 'Blue',
    settingsNote: 'Tell the agent which colors and typefaces to use, or give it your brand reference.',
    chartTitle: 'Example: handling a new CRM request',
    chartDesc: 'A new request is checked for complete contact details. Complete details lead to scheduling a call; missing details lead to a request for more information.',
    incoming: 'New request', contact1: 'Contact details', contact2: 'complete?', yes: 'Yes', no: 'No',
    call1: 'Schedule', call2: 'a call', ask1: 'Ask for', ask2: 'details',
    formats: 'Documented output formats', html: 'Open in a browser', svg: 'Edit vector shapes', png: 'Use as an image',
    note: 'Teaching illustration using fictional steps. This page does not run Diagram Design; the diagram is an example of what to check.',
  },
  ru: {
    source: 'Открыть проект', walkthrough: 'Как это работает', guide: 'Читать практическое руководство',
    alt: 'Концептуальная иллюстрация: карточки со схемами на серебристом чертёжном столе.',
    caption: 'Концептуальная иллюстрация: описание превращается в понятную схему.',
    heading: 'Процесс в CRM на одной схеме',
    intro: 'Пройдите небольшой пример: от текстового задания до схемы, которую можно проверить и показать коллегам.',
    play: 'Воспроизвести', pause: 'Пауза', replay: 'Повторить', nav: 'Шаги демонстрации',
    prompt: 'Пример запроса', copy: 'Копировать запрос', copied: 'Скопировано', select: 'Выделено — скопируйте вручную',
    examplePrompt: 'С помощью Diagram Design нарисуй вымышленный процесс в CRM: поступила заявка. Контакты заполнены? Если да — назначить звонок. Если нет — запросить недостающие данные. Светло-серый фон, синие акценты. Один HTML-файл со встроенной SVG-графикой. Не придумывай данные клиентов.',
    layout: 'Тип схемы', layoutValue: 'Блок-схема', direction: 'Направление чтения', directionValue: 'Сверху вниз',
    palette: 'Пример цветов бренда', silver: 'Серебристый', ink: 'Графитовый', blue: 'Синий',
    settingsNote: 'Укажите агенту цвета и шрифты или дайте образец оформления вашего бренда.',
    chartTitle: 'Пример обработки новой заявки в CRM',
    chartDesc: 'После поступления заявки проверяют контакты. Если всё заполнено, назначают звонок. Если данных не хватает, запрашивают их у клиента.',
    incoming: 'Новая заявка', contact1: 'Контакты', contact2: 'заполнены?', yes: 'Да', no: 'Нет',
    call1: 'Назначить', call2: 'звонок', ask1: 'Запросить', ask2: 'данные',
    formats: 'Форматы по документации', html: 'Открыть в браузере', svg: 'Править элементы схемы', png: 'Использовать как картинку',
    note: 'Учебная иллюстрация с вымышленными этапами. Diagram Design здесь не запущен; схема показывает, что нужно проверить в результате.',
  },
};

function diagram(c, lang, esc) {
  const key = `dd-flow-${lang}`;
  return `<svg class="dd-flow" viewBox="0 0 320 352" role="img" aria-labelledby="${key}-title ${key}-desc">
    <title id="${key}-title">${esc(c.chartTitle)}</title>
    <desc id="${key}-desc">${esc(c.chartDesc)}</desc>
    <defs><marker id="${key}-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" class="dd-arrow"/></marker></defs>
    <g class="dd-connectors" fill="none" marker-end="url(#${key}-arrow)">
      <path class="dd-flow-line" pathLength="1" d="M160 64V105"/>
      <path class="dd-flow-line" pathLength="1" d="M84 170H72V278"/>
      <path class="dd-flow-line" pathLength="1" d="M236 170H248V278"/>
    </g>
    <rect class="dd-node" x="80" y="8" width="160" height="56" rx="12"/>
    <path class="dd-decision" d="M160 110L236 170L160 230L84 170Z"/>
    <rect class="dd-node dd-node-accent" x="0.75" y="284" width="142.5" height="64" rx="12"/>
    <rect class="dd-node" x="176.75" y="284" width="142.5" height="64" rx="12"/>
    <g class="dd-node-text" text-anchor="middle">
      <text x="160" y="43">${esc(c.incoming)}</text>
      <text x="160" y="165"><tspan x="160">${esc(c.contact1)}</tspan><tspan x="160" dy="25">${esc(c.contact2)}</tspan></text>
      <text x="72" y="310"><tspan x="72">${esc(c.call1)}</tspan><tspan x="72" dy="25">${esc(c.call2)}</tspan></text>
      <text x="248" y="310"><tspan x="248">${esc(c.ask1)}</tspan><tspan x="248" dy="25">${esc(c.ask2)}</tspan></text>
    </g>
    <g class="dd-branch-text" text-anchor="middle"><text x="50" y="248">${esc(c.yes)}</text><text x="273" y="248">${esc(c.no)}</text></g>
  </svg>`;
}

export function diagramDesignHero({ctx, tool, lang, esc, arrow}) {
  const c = copy[lang];
  return `<section class="dd-hero">
    <div class="dd-intro">
      <h1>${esc(tool.name)}</h1>
      <p class="dd-lead">${esc(tool.lead[lang])}</p>
      <p>${esc(tool.summary[lang])}</p>
      <div class="button-row">
        <a class="primary" href="${esc(tool.url)}">${esc(c.source)}${arrow}</a>
        <a class="secondary" href="#process">${esc(c.walkthrough)}</a>
      </div>
      <a class="dd-guide-link" href="#practical-guide">${esc(c.guide)}</a>
    </div>
    <figure class="dd-cover">
      <img src="${ctx.asset('platinum/diagram-design.webp')}" srcset="${ctx.asset('platinum/diagram-design-768.webp')} 768w, ${ctx.asset('platinum/diagram-design.webp')} 1536w"
        sizes="(max-width: 750px) 94vw, 52vw" alt="${esc(c.alt)}" width="1536" height="1024" fetchpriority="high">
      <figcaption>${esc(c.caption)}</figcaption>
    </figure>
  </section>`;
}

export function diagramDesignDemo({tool, lang, esc}) {
  const c = copy[lang];
  const scenes = [
    `<div class="code-wrap dd-prompt"><div class="code-bar"><span>${esc(c.prompt)}</span><button type="button" class="copy-code" data-copy="${esc(c.copy)}" data-copied="${esc(c.copied)}" data-select="${esc(c.select)}" hidden>${esc(c.copy)}</button></div><pre><code>${esc(c.examplePrompt)}</code></pre></div>`,
    `<div class="dd-settings"><dl><div><dt>${esc(c.layout)}</dt><dd>${esc(c.layoutValue)}</dd></div><div><dt>${esc(c.direction)}</dt><dd>${esc(c.directionValue)}</dd></div></dl><p class="dd-palette-heading">${esc(c.palette)}</p><ul class="dd-palette"><li><span class="dd-swatch dd-swatch-silver" aria-hidden="true"></span>${esc(c.silver)}</li><li><span class="dd-swatch dd-swatch-ink" aria-hidden="true"></span>${esc(c.ink)}</li><li><span class="dd-swatch dd-swatch-blue" aria-hidden="true"></span>${esc(c.blue)}</li></ul><p class="dd-settings-note">${esc(c.settingsNote)}</p></div>`,
    `<div class="dd-result">${diagram(c,lang,esc)}<div class="dd-formats"><p>${esc(c.formats)}</p><dl><div><dt>HTML</dt><dd>${esc(c.html)}</dd></div><div><dt>SVG</dt><dd>${esc(c.svg)}</dd></div><div><dt>PNG</dt><dd>${esc(c.png)}</dd></div></dl></div></div>`,
  ];
  return `<section id="process" class="dd-process section" aria-labelledby="dd-process-heading">
    <div class="dd-demo" data-demo data-demo-manual>
      <div class="dd-demo-head"><div><h2 id="dd-process-heading">${esc(c.heading)}</h2><p>${esc(c.intro)}</p></div>
        <button type="button" class="secondary" data-demo-play data-play="${esc(c.play)}" data-pause="${esc(c.pause)}" data-replay="${esc(c.replay)}" hidden>${esc(c.play)}</button>
      </div>
      <div class="demo-tabs dd-tabs" role="group" aria-label="${esc(c.nav)}">
        ${tool.guide.demo.map((d,i)=>`<button class="demo-tab" type="button" data-demo-tab aria-controls="dd-step-${i+1}" aria-pressed="false" hidden>${esc(d.title[lang])}</button>`).join('')}
      </div>
      <div class="demo-panels dd-panels">
        ${tool.guide.demo.map((d,i)=>`<article class="dd-panel" data-demo-panel id="dd-step-${i+1}"><div class="dd-step-copy"><h3>${esc(d.value[lang])}</h3><p>${esc(d.body[lang])}</p></div><div class="dd-scene">${scenes[i]}</div></article>`).join('')}
      </div>
      <p class="dd-note">${esc(c.note)}</p>
    </div>
  </section>`;
}
