const copy = {
  en: {
    source: 'Original project', guide: 'Read the guide', demo: 'Explore the workflow',
    alt: 'A modular metal assembly under an inspection lens, illustrating how software components are built and checked.',
    caption: 'Concept artwork. Not a screenshot of the tool.',
    status: 'Documentation reviewed · Practical run not tested',
    heading: 'From an enquiry form to evidence',
    note: 'An illustrative example. These steps explain what to ask for and inspect; 100x is not running on this page.',
    play: 'Play steps', pause: 'Pause', replay: 'Replay', navigation: 'Workflow steps',
    briefTitle: 'Define what must happen',
    requirements: ['Required details are present.', 'A failed send can be retried.', 'A repeated click does not create a second enquiry.'],
    checksTitle: 'Checks to run', states: ['Ready', 'Sending', 'Saved'],
    checks: ['Required field missing', 'Connection failure', 'Repeated submission'],
    outputTitle: 'Expected report contents',
    outputs: [['Tests', 'Commands and their real output'], ['Screenshots', 'The page at different widths'], ['Review', 'Findings, fixes and open questions']],
    outcome: 'Inspect the evidence before accepting the result.',
    credit: 'Dead Internet Studios · MIT'
  },
  ru: {
    source: 'Оригинальный проект', guide: 'Читать руководство', demo: 'Посмотреть порядок работы',
    alt: 'Сборная металлическая конструкция под оптическим прибором — иллюстрация разработки и проверки частей программы.',
    caption: 'Концептуальная иллюстрация. Это не снимок программы.',
    status: 'Документация изучена · Практический запуск не проверен',
    heading: 'От формы заявки к результатам проверок',
    note: 'Учебный пример. Шаги объясняют, что поручить помощнику и как принять результат. Сам 100x на этой странице не работает.',
    play: 'Воспроизвести', pause: 'Пауза', replay: 'Повторить', navigation: 'Этапы работы',
    briefTitle: 'Что должна делать форма',
    requirements: ['Обязательные данные заполнены.', 'После ошибки можно повторить отправку.', 'Повторный клик не создаёт вторую заявку.'],
    checksTitle: 'Что предстоит проверить', states: ['Готово к отправке', 'Отправляется', 'Сохранено'],
    checks: ['Пропущено обязательное поле', 'Соединение прервалось', 'Отправку повторили'],
    outputTitle: 'Что должно быть в отчёте',
    outputs: [['Тесты', 'Команды и фактические результаты'], ['Снимки', 'Страница на экранах разной ширины'], ['Рецензия', 'Замечания, исправления и открытые вопросы']],
    outcome: 'Сверьте требования с тестами и снимками экрана перед приёмкой.',
    credit: 'Dead Internet Studios · MIT'
  }
};

export function hundredxHero({ctx,tool,lang,esc,arrow}) {
  const c=copy[lang];
  return '<section class="hx-intro">' +
    '<div class="hx-intro-copy"><h1>'+esc(tool.name)+'</h1>' +
    '<p class="hx-lead">'+esc(tool.lead[lang])+'</p>' +
    '<p class="hx-summary">'+esc(tool.summary[lang])+'</p>' +
    '<div class="button-row"><a class="primary" href="#process">'+esc(c.demo)+arrow+'</a>' +
    '<a class="secondary" href="'+esc(tool.url)+'">'+esc(c.source)+'</a></div>' +
    '<p class="hx-status">'+esc(c.status)+'</p><p class="hx-credit">'+esc(c.credit)+'</p></div>' +
    '<figure class="hx-cover"><img src="'+ctx.asset('platinum/100x-engineer.webp')+'" ' +
    'srcset="'+ctx.asset('platinum/100x-engineer-768.webp')+' 768w, '+ctx.asset('platinum/100x-engineer.webp')+' 1536w" ' +
    'sizes="(max-width: 760px) 94vw, 52vw" width="1536" height="1024" fetchpriority="high" alt="'+esc(c.alt)+'">' +
    '<figcaption>'+esc(c.caption)+'</figcaption></figure></section>';
}

export function hundredxDemo({tool,lang,esc}) {
  const c=copy[lang], steps=tool.guide.demo;
  const scenes=[
    '<div class="hx-brief"><h4>'+esc(c.briefTitle)+'</h4><ol>'+c.requirements.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></div>',
    '<div class="hx-checks"><h4>'+esc(c.checksTitle)+'</h4><ol class="hx-states">'+c.states.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>' +
    '<ul class="hx-cases">'+c.checks.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></div>',
    '<div class="hx-report"><h4>'+esc(c.outputTitle)+'</h4><p class="hx-filename"><code>.100x/REPORT.html</code></p><dl>'+
    c.outputs.map(s=>'<div><dt>'+esc(s[0])+'</dt><dd>'+esc(s[1])+'</dd></div>').join('')+'</dl><p class="hx-outcome">'+esc(c.outcome)+'</p></div>'
  ];
  return '<section class="hx-process" id="process" data-demo data-demo-manual aria-labelledby="hx-title">' +
    '<div class="hx-process-head"><h2 id="hx-title">'+esc(c.heading)+'</h2>' +
    '<button class="demo-control" type="button" data-demo-play data-play="'+esc(c.play)+'" data-pause="'+esc(c.pause)+'" data-replay="'+esc(c.replay)+'" hidden>'+esc(c.play)+'</button></div>' +
    '<p class="hx-note">'+esc(c.note)+'</p>' +
    '<div class="demo-tabs hx-tabs" role="group" aria-label="'+esc(c.navigation)+'">'+steps.map((s,i)=>
      '<button type="button" class="demo-tab" data-demo-tab aria-pressed="false" aria-controls="hx-step-'+(i+1)+'" hidden>'+
      '<span aria-hidden="true">'+(i+1)+'</span>'+esc(s.title[lang])+'</button>').join('')+'</div>' +
    '<div class="hx-panels">'+steps.map((s,i)=>'<article class="hx-stage" id="hx-step-'+(i+1)+'" data-demo-panel>'+
      '<div class="hx-stage-copy"><h3>'+esc(s.value[lang])+'</h3><p>'+esc(s.body[lang])+'</p></div>'+
      '<div class="hx-specimen">'+scenes[i]+'</div></article>').join('')+'</div>'+
    '<a class="hx-guide-link" href="#practical-guide">'+esc(c.guide)+'</a></section>';
}

