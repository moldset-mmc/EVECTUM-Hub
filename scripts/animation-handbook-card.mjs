const copy = {
  en: {
    browse: 'Open the animation library', walkthrough: 'See the three steps', guide: 'Read the guide',
    alt: 'A fan of silver leaves follows a curved path, like successive frames of a movement.',
    caption: 'Concept illustration: a movement broken into frames.',
    heading: 'From a movement you like to a clear brief',
    intro: 'Choose an effect, adjust it, then give your assistant a specific request.',
    play: 'Play steps', pause: 'Pause', replay: 'Replay', nav: 'Walkthrough steps',
    sample: 'Example settings', duration: 'Duration', delay: 'Delay between items',
    examplePrompt: 'Reveal the service cards as they enter the viewport. Use a small upward movement and a 600 ms transition, with 80 ms between cards. Keep all content visible when JavaScript is unavailable. Respect reduced-motion preferences and check the mobile layout.',
    prompt: 'Example request for your assistant', copy: 'Copy request', copied: 'Copied', select: 'Selected — copy manually',
    note: 'This walkthrough illustrates the workflow. The numbers and request are our example; they are not a result produced by the tool.',
    reveal: 'Cards appear on scroll', stagger: 'Items appear one after another', source: 'Open Reveal on Scroll',
  },
  ru: {
    browse: 'Открыть каталог анимаций', walkthrough: 'Посмотреть три шага', guide: 'Читать руководство',
    alt: 'Серебристые листы раскрываются веером вдоль дуги, словно отдельные кадры движения.',
    caption: 'Концептуальная иллюстрация: движение, разложенное на кадры.',
    heading: 'От понравившегося движения к понятному заданию',
    intro: 'Выберите эффект, настройте его и передайте помощнику конкретный запрос.',
    play: 'Воспроизвести', pause: 'Пауза', replay: 'Повторить', nav: 'Шаги демонстрации',
    sample: 'Настройки для примера', duration: 'Длительность', delay: 'Задержка между элементами',
    examplePrompt: 'Добавь появление карточек услуг при прокрутке. Небольшое движение вверх, длительность 600 мс, задержка между карточками 80 мс. Содержимое должно оставаться видимым без JavaScript. Учти настройку уменьшения движения и проверь мобильную версию.',
    prompt: 'Пример запроса помощнику', copy: 'Копировать запрос', copied: 'Скопировано', select: 'Выделено — скопируйте вручную',
    note: 'Здесь показан порядок работы. Значения и запрос придуманы для примера; это не результат запуска инструмента.',
    reveal: 'Карточки появляются при прокрутке', stagger: 'Элементы появляются по очереди', source: 'Открыть Reveal on Scroll',
  },
};

export function animationHandbookHero({ctx, tool, lang, esc, arrow}) {
  const c = copy[lang];
  return `<section class="ah-hero">
    <div class="ah-intro">
      <h1>${esc(tool.name)}</h1>
      <p class="ah-lead">${esc(tool.lead[lang])}</p>
      <p>${esc(tool.summary[lang])}</p>
      <div class="button-row">
        <a class="primary" href="${esc(tool.url)}">${esc(c.browse)}${arrow}</a>
        <a class="secondary" href="#process">${esc(c.walkthrough)}</a>
      </div>
      <a class="ah-guide-link" href="#practical-guide">${esc(c.guide)}</a>
    </div>
    <figure class="ah-cover">
      <img src="${ctx.asset('platinum/animation-handbook.webp')}" srcset="${ctx.asset('platinum/animation-handbook-768.webp')} 768w, ${ctx.asset('platinum/animation-handbook.webp')} 1536w"
        sizes="(max-width: 750px) 94vw, 52vw" alt="${esc(c.alt)}" width="1536" height="1024" fetchpriority="high">
      <figcaption>${esc(c.caption)}</figcaption>
    </figure>
  </section>`;
}

export function animationHandbookDemo({tool, lang, esc}) {
  const c = copy[lang];
  const base = 'https://matinmonshizadeh.github.io/animation-handbook/animations/01-scroll-based/';
  const scenes = [
    `<ul class="ah-effect-list"><li><a href="${base}reveal-on-scroll/"><strong>Reveal on Scroll</strong><span>${esc(c.reveal)}</span></a></li><li><a href="${base}stagger-reveal/"><strong>Stagger Reveal</strong><span>${esc(c.stagger)}</span></a></li></ul>`,
    `<div class="ah-setting-scene"><p>${esc(c.sample)}</p><dl><div><dt>${esc(c.duration)}</dt><dd>600 ${lang === 'ru' ? 'мс' : 'ms'}</dd></div><div><dt>${esc(c.delay)}</dt><dd>80 ${lang === 'ru' ? 'мс' : 'ms'}</dd></div></dl><div class="ah-frame-strip" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div></div>`,
    `<div class="code-wrap ah-prompt"><div class="code-bar"><span>${esc(c.prompt)}</span><button type="button" class="copy-code" data-copy="${esc(c.copy)}" data-copied="${esc(c.copied)}" data-select="${esc(c.select)}" hidden>${esc(c.copy)}</button></div><pre><code>${esc(c.examplePrompt)}</code></pre></div>`,
  ];
  return `<section id="process" class="ah-process section" aria-labelledby="ah-process-heading">
    <div class="ah-demo" data-demo data-demo-manual>
      <div class="ah-demo-head"><div><h2 id="ah-process-heading">${esc(c.heading)}</h2><p>${esc(c.intro)}</p></div>
        <button type="button" class="secondary" data-demo-play data-play="${esc(c.play)}" data-pause="${esc(c.pause)}" data-replay="${esc(c.replay)}" hidden>${esc(c.play)}</button>
      </div>
      <div class="demo-tabs ah-tabs" role="group" aria-label="${esc(c.nav)}">
        ${tool.guide.demo.map((d,i)=>`<button class="demo-tab" type="button" data-demo-tab aria-controls="ah-step-${i+1}" aria-pressed="false" hidden>${esc(d.title[lang])}</button>`).join('')}
      </div>
      <div class="demo-panels ah-panels">
        ${tool.guide.demo.map((d,i)=>`<article class="ah-panel" data-demo-panel id="ah-step-${i+1}"><div><h3>${esc(d.value[lang])}</h3><p>${esc(d.body[lang])}</p></div><div class="ah-scene">${scenes[i]}</div></article>`).join('')}
      </div>
      <p class="ah-note">${esc(c.note)}</p>
      <a class="ah-guide-link" href="${base}reveal-on-scroll/">${esc(c.source)}</a>
    </div>
  </section>`;
}
