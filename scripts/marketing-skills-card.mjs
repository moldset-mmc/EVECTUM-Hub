const copy = {
  en: {
    by: 'By Corey Haines', demoLink: 'Try the booking example', source: 'Original on GitHub',
    alt: 'Two printed layouts in a proofing clamp. A pencil circle marks the button in the revised layout.',
    heading: 'One button on a booking page', note: 'A fictional body shop. This walkthrough shows how to plan a test. It contains no campaign results.',
    play: 'Play steps', pause: 'Pause', replay: 'Replay', nav: 'Example steps',
    service: 'Bodywork inspection', buttonA: 'Learn more', buttonB: 'Request an inspection',
    linkTo: 'Opens an inspection request form', original: 'Original label', proposed: 'Proposed label',
    measure: 'Share of visitors who send a request', numerator: 'Visitors who successfully submitted a request', denominator: 'Visitors who saw this version',
    guide: 'Read the practical guide'
  },
  ru: {
    by: 'Автор — Кори Хейнс', demoLink: 'Разобрать пример записи', source: 'Оригинал на GitHub',
    alt: 'Два бумажных макета в зажиме. На втором карандашом обведена кнопка записи.',
    heading: 'Одна кнопка на странице записи', note: 'Учебный пример на странице вымышленного автосервиса. Здесь показан план проверки. Данных рекламной кампании нет.',
    play: 'Воспроизвести', pause: 'Пауза', replay: 'Повторить', nav: 'Шаги примера',
    service: 'Осмотр кузова', buttonA: 'Подробнее', buttonB: 'Запросить осмотр',
    linkTo: 'Открывает форму заявки на осмотр', original: 'Сейчас', proposed: 'Предлагаем',
    measure: 'Доля посетителей, отправивших заявку', numerator: 'Посетители, успешно отправившие заявку', denominator: 'Посетители, видевшие этот вариант',
    guide: 'Читать практическое руководство'
  }
};

export function marketingHero({ctx,tool,lang,esc,arrow}) {
  const c = copy[lang];
  return `<section class="ms-intro">
    <div class="ms-intro-text">
      <p class="ms-by">${esc(c.by)}</p>
      <h1>${esc(tool.name)}</h1>
      <p class="ms-lead">${esc(tool.lead[lang])}</p>
      <p class="ms-summary">${esc(tool.summary[lang])}</p>
      <div class="button-row"><a class="primary" href="#process">${esc(c.demoLink)}${arrow}</a><a class="secondary" href="${esc(tool.url)}">${esc(c.source)}</a></div>
    </div>
    <figure class="ms-cover"><img src="${ctx.asset('platinum/marketing-skills.webp')}" srcset="${ctx.asset('platinum/marketing-skills-768.webp')} 768w, ${ctx.asset('platinum/marketing-skills.webp')} 1536w" sizes="(max-width: 760px) 94vw, 52vw" alt="${esc(c.alt)}" width="1536" height="1024" fetchpriority="high"></figure>
  </section>`;
}

export function marketingDemo({tool,lang,esc}) {
  const c = copy[lang];
  const steps = tool.guide.demo;
  const scenes = [
    `<div class="ms-proof"><strong>${esc(c.service)}</strong><span class="ms-label">${esc(c.buttonA)}</span><small>${esc(c.linkTo)}</small></div>`,
    `<dl class="ms-edits"><div><dt>${esc(c.original)}</dt><dd>${esc(c.buttonA)}</dd></div><div><dt>${esc(c.proposed)}</dt><dd>${esc(c.buttonB)}</dd></div></dl>`,
    `<dl class="ms-ratio"><dt>${esc(c.measure)}</dt><dd><span>${esc(c.numerator)}</span><span>${esc(c.denominator)}</span></dd></dl>`
  ];
  return `<section class="ms-example" id="process" data-demo data-demo-manual aria-labelledby="ms-title">
    <div class="ms-demo-head"><h2 id="ms-title">${esc(c.heading)}</h2>
      <button class="demo-control" type="button" data-demo-play data-play="${esc(c.play)}" data-pause="${esc(c.pause)}" data-replay="${esc(c.replay)}" hidden>${esc(c.play)}</button></div>
    <p class="ms-note">${esc(c.note)}</p>
    <div class="demo-tabs ms-tabs" role="group" aria-label="${esc(c.nav)}">${steps.map((s,i)=>`<button type="button" class="demo-tab" data-demo-tab aria-pressed="false" aria-controls="ms-step-${i+1}" hidden>${esc(s.title[lang])}</button>`).join('')}</div>
    <div class="ms-panels">${steps.map((s,i)=>`<article class="ms-stage" id="ms-step-${i+1}" data-demo-panel><div class="ms-stage-copy"><h3>${esc(s.value[lang])}</h3><p>${esc(s.body[lang])}</p></div><div class="ms-specimen">${scenes[i]}</div></article>`).join('')}</div>
    <a class="ms-guide-link" href="#practical-guide">${esc(c.guide)}</a>
  </section>`;
}
