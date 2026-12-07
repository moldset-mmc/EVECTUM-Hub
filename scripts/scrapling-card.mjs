const content = {
  en: {
    label: "Scrapling walkthrough",
    heading: "From a web page to a CSV",
    description: "Follow three entries from a sample HTML catalog into a table you can check.",
    nav: "Walkthrough steps",
    play: "Play steps",
    pause: "Pause",
    replay: "Replay",
    note: "The walkthrough uses sample data.",
    poster: "An optical reader picks out fields on glass panels.",
    caption: "Concept illustration",
    link: "How it works",
    columnTitle: "Title",
    columnPrice: "Price",
    columnPath: "Path",
    scene: ["Source HTML", "CSS rules for choosing fields", "Expected CSV"],
  },
  ru: {
    label: "Демонстрация Scrapling",
    heading: "От веб-страницы до CSV",
    description: "Посмотрите, как три позиции из учебного каталога превращаются в строки таблицы.",
    nav: "Шаги демонстрации",
    play: "Воспроизвести",
    pause: "Пауза",
    replay: "Повторить",
    note: "Демонстрация использует учебные данные.",
    poster: "Оптическая головка выделяет поля на стеклянных пластинах.",
    caption: "Иллюстрация",
    link: "Как это работает",
    columnTitle: "Название",
    columnPrice: "Цена",
    columnPath: "Путь",
    scene: ["Исходный HTML", "Выбор полей по CSS", "Ожидаемый CSV"],
  },
};

export function scraplingHero({ctx, tool, lang, esc, primaryText, guideText, arrow}) {
  const copy = content[lang];
  const image = ctx.asset("platinum/scrapling.webp");
  const smaller = ctx.asset("platinum/scrapling-768.webp");
  return `<section class="detail-hero sc-hero" style="padding-bottom:clamp(1.5rem,3.8vw,3.75rem)">
    <div class="sc-intro">
      <h1>${esc(tool.name)}</h1>
      <p class="sc-lead">${esc(tool.lead[lang])}</p>
      <p>${esc(tool.summary[lang])}</p>
      <div class="button-row">
        <a class="primary" href="#process">${esc(copy.link)}${arrow}</a>
        <a class="secondary" href="#practical-guide">${esc(guideText)}</a>
      </div>
      <a class="sc-source" href="${esc(tool.url)}">${esc(primaryText)}</a>
    </div>
    <figure class="sc-poster"><img src="${image}" srcset="${smaller} 768w, ${image} 1536w"
      sizes="(max-width: 700px) 94vw, (max-width: 1200px) 52vw, 620px"
      alt="${esc(copy.poster)}" width="1536" height="1024" fetchpriority="high"><figcaption>${esc(copy.caption)}</figcaption></figure>
  </section>`;
}

export function scraplingDemo({tool, lang, esc}) {
  const copy = content[lang];
  const headings = [copy.columnTitle, copy.columnPrice, copy.columnPath];
  const rows = [["Atlas A4", "19", "/atlas"], ["Nova A5", "27", "/nova"], ["Mira A6", "34", "/mira"]];
  const input = `&lt;article class="item"&gt;
  &lt;a href="/atlas"&gt;Atlas A4&lt;/a&gt;
  &lt;span class="price"&gt;19&lt;/span&gt;
&lt;/article&gt;

&lt;article class="item"&gt;…&lt;/article&gt;
&lt;article class="item"&gt;…&lt;/article&gt;`;
  const example = [
    `<pre><code>${input}</code></pre>`,
    `<dl class="sc-fields">
      <div><dt><code>.item</code></dt><dd>${lang === "ru" ? "Одна карточка" : "One listing"}</dd></div>
      <div><dt><code>a::text</code></dt><dd>${esc(copy.columnTitle)}</dd></div>
      <div><dt><code>.price::text</code></dt><dd>${esc(copy.columnPrice)}</dd></div>
      <div><dt><code>a::attr(href)</code></dt><dd>${esc(copy.columnPath)}</dd></div>
    </dl>`,
    `<table class="sc-csv"><thead><tr>${headings.map(a => `<th scope="col">${esc(a)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(row => `<tr>${row.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`,
  ];
  const panels = tool.guide.demo.map((step, i) => `<article class="demo-panel sc-panel" id="scrapling-stage-${i + 1}" data-demo-panel>
    <div class="sc-step"><h3>${esc(step.value[lang])}</h3><p>${esc(step.body[lang])}</p></div>
    <div class="sc-example"><div class="sc-file">${esc(copy.scene[i])}</div>${example[i]}</div>
  </article>`).join("");
  return `<section class="section sc-process" id="process" aria-labelledby="sc-process-heading">
    <div class="sc-demo" style="padding-inline:clamp(1.05rem,3.1vw,2.65rem)" data-demo data-demo-manual aria-label="${esc(copy.label)}">
      <div class="sc-demo-header"><div><h2 id="sc-process-heading">${esc(copy.heading)}</h2><p>${esc(copy.description)}</p></div>
        <button type="button" class="secondary sc-play" data-demo-play data-play="${esc(copy.play)}"
          data-pause="${esc(copy.pause)}" data-replay="${esc(copy.replay)}" hidden>${esc(copy.play)}</button>
      </div>
      <div class="demo-tabs sc-tabs" role="group" aria-label="${esc(copy.nav)}">${tool.guide.demo.map((step, i) =>
        `<button type="button" class="demo-tab" data-demo-tab aria-controls="scrapling-stage-${i + 1}" aria-pressed="false" hidden>${esc(step.title[lang])}</button>`).join("")}</div>
      <div class="demo-panels sc-panels">${panels}</div>
      <p class="sc-note">${esc(copy.note)}</p>
    </div>
  </section>`;
}
