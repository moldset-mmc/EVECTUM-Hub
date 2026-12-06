const content = {
  en: {
    demo: 'See how it works', guide: 'Read the guide', gallery: 'Open Radiant gallery',
    art: 'A translucent ribbon of silver silk catches the light as it folds.',
    caption: 'Cover illustration inspired by Silk Cascade',
    heading: 'From effect to website',
    intro: 'See where the file comes from, what to adjust and how to place it beside your text.',
    controls: ['Play steps', 'Pause', 'Replay'],
    nav: 'Walkthrough steps',
    choices: ['Flowing silk', 'Rain on glass', 'A black hole'],
    setting: 'Flow speed',
    palette: 'Mono palette',
    label: 'Studio website',
    example: 'A studio for your next idea',
    note: 'The three steps illustrate the workflow. Open the live example to see the actual animation.',
    live: 'Open live Silk Cascade',
    source: 'Original HTML',
  },
  ru: {
    demo: 'Как это работает', guide: 'Читать руководство', gallery: 'Открыть галерею Radiant',
    art: 'Полупрозрачная серебристая ткань изгибается и ловит свет на складках.',
    caption: 'Иллюстрация по мотивам Silk Cascade',
    heading: 'От эффекта к сайту',
    intro: 'Посмотрите, где взять файл, что в нём настроить и как разместить его рядом с текстом.',
    controls: ['Воспроизвести', 'Пауза', 'Повторить'],
    nav: 'Шаги демонстрации',
    choices: ['Струящаяся ткань', 'Дождь на стекле', 'Чёрная дыра'],
    setting: 'Скорость движения',
    palette: 'Палитра Mono',
    label: 'Сайт студии',
    example: 'Студия для вашей следующей идеи',
    note: 'Три шага показывают, как подключить эффект. Саму анимацию можно открыть по кнопке ниже.',
    live: 'Открыть живой пример',
    source: 'Скачать исходный HTML',
  },
};

export function radiantHero({ctx, tool, lang, esc, arrow}) {
  const copy = content[lang];
  return `<section class="radiant-hero">
    <div class="radiant-intro">
      <h1>${esc(tool.name)}</h1>
      <p class="radiant-lead">${esc(tool.lead[lang])}</p>
      <p>${esc(tool.summary[lang])}</p>
      <div class="button-row">
        <a class="primary" href="#process">${esc(copy.demo)}${arrow}</a>
        <a class="secondary" href="#practical-guide">${esc(copy.guide)}</a>
      </div>
      <a class="radiant-link" href="${esc(tool.url)}">${esc(copy.gallery)}</a>
    </div>
    <figure class="radiant-cover">
      <img src="${ctx.asset('platinum/radiant.webp')}" srcset="${ctx.asset('platinum/radiant-768.webp')} 768w, ${ctx.asset('platinum/radiant.webp')} 1536w"
        sizes="(max-width: 750px) 94vw, 52vw" alt="${esc(copy.art)}" width="1536" height="1024" fetchpriority="high">
      <figcaption>${esc(copy.caption)}</figcaption>
    </figure>
  </section>`;
}

export function radiantDemo({ctx, tool, lang, esc}) {
  const copy = content[lang];
  const cover = ctx.asset('platinum/radiant-768.webp');
  const examples = [
    `<ol class="radiant-choices"><li><strong>Silk Cascade</strong><span>${esc(copy.choices[0])}</span></li>
      <li><strong>Rain on Glass</strong><span>${esc(copy.choices[1])}</span></li>
      <li><strong>Event Horizon</strong><span>${esc(copy.choices[2])}</span></li></ol>`,
    `<div class="radiant-settings"><img src="${cover}" alt="" width="768" height="512" loading="lazy">
      <dl><div><dt>${esc(copy.setting)}</dt><dd>0.20</dd></div><div><dt>${esc(copy.palette)}</dt><dd class="radiant-swatch" aria-hidden="true"></dd></div></dl>
      </div>`,
    `<div class="radiant-mock"><div><span>${esc(copy.label)}</span><strong>${esc(copy.example)}</strong><code>silk-cascade.html</code></div>
      <img src="${cover}" alt="" width="768" height="512" loading="lazy"></div>`,
  ];
  return `<section id="process" class="radiant-process section" aria-labelledby="radiant-process-heading">
    <div class="radiant-demo" data-demo data-demo-manual>
      <div class="radiant-demo-head"><div><h2 id="radiant-process-heading">${esc(copy.heading)}</h2><p>${esc(copy.intro)}</p></div>
        <button type="button" class="secondary" data-demo-play data-play="${esc(copy.controls[0])}" data-pause="${esc(copy.controls[1])}" data-replay="${esc(copy.controls[2])}" hidden>${esc(copy.controls[0])}</button>
      </div>
      <div class="demo-tabs radiant-tabs" role="group" aria-label="${esc(copy.nav)}">
        ${tool.guide.demo.map((d,i)=>`<button class="demo-tab" type="button" data-demo-tab aria-controls="radiant-step-${i+1}" aria-pressed="false" hidden>${esc(d.title[lang])}</button>`).join('')}
      </div>
      <div class="demo-panels radiant-panels">
        ${tool.guide.demo.map((d,i)=>`<article class="radiant-panel" data-demo-panel id="radiant-step-${i+1}">
          <div><h3>${esc(d.value[lang])}</h3><p>${esc(d.body[lang])}</p></div>
          <div class="radiant-scene">${examples[i]}</div>
        </article>`).join('')}
      </div>
      <p class="radiant-note">${esc(copy.note)}</p>
      <div class="button-row radiant-actions">
        <a class="primary" href="${ctx.asset('radiant/example-' + lang + '.html')}">${esc(copy.live)}</a>
        <a class="secondary" href="${ctx.asset('radiant/silk-cascade.html')}" download="silk-cascade.html">${esc(copy.source)}</a>
      </div>
    </div>
  </section>`;
}
