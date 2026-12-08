import {publisherFooter} from './publisher-footer.mjs';
import { guideContents, guideSteps } from './guide-layout.mjs';
const source='https://github.com/xdash/FDE-the-Guidance-Book-of-Forward-Deployed-Engineer';const website='https://fde4.ai/';
const ru = {
  "crumb": "Знания и исследования / Руководства по внедрению / EH-000004",
  "kind": "Книга · метод в пилоте не проверяли",
  "artTitle": "От задачи до проверки результата",
  "illustration": "Учебная схема EVECTUM по мотивам книги. Пилот на этой странице не запускается.",
  "labels": [
    "Задача",
    "Пилот",
    "Проверка"
  ],
  "meta": [
    [
      "Автор",
      "Фань Бин / XDash"
    ],
    [
      "Версия PDF",
      "1.0.26"
    ],
    [
      "Язык",
      "Китайский"
    ],
    [
      "Что проверено",
      "Оригинал книги"
    ]
  ],
  "what": "О чём книга",
  "panels": [
    [
      "Работа с сотрудниками",
      "Узнайте, как сотрудники сейчас решают задачу. Покажите им небольшое изменение и попросите попробовать его в работе."
    ],
    [
      "Проверка пользы",
      "Посмотрите, что изменилось после запуска. Запишите цифры и спросите, где ещё остались трудности."
    ]
  ],
  "flowTitle": "Шесть этапов внедрения",
  "flowIntro": "Этапы по книге. Порядок можно подстроить под работу своей команды.",
  "chapTitle": "Что внутри книги",
  "chapters": [
    [
      "Откуда взялась роль FDE",
      "Почему заказчикам понадобились инженеры, которые внедряют решения на месте."
    ],
    [
      "Выбор задачи",
      "Как понять, стоит ли браться за проблему."
    ],
    [
      "Работа с клиентом",
      "Что обсудить в начале сотрудничества."
    ],
    [
      "Первый запуск",
      "Как довести идею до небольшого рабочего решения."
    ],
    [
      "Работа после запуска",
      "Как понять, пользуются ли решением и нужна ли помощь."
    ],
    [
      "Развитие сотрудничества",
      "Когда обсуждать новые задачи и оплату."
    ],
    [
      "Повторное внедрение",
      "Какие части можно взять в следующий проект."
    ],
    [
      "Примеры автора",
      "В книге заявлено 165 примеров. Мы не проверяли каждый из них."
    ],
    [
      "Приложения",
      "Этика, показатели, роли в команде и ссылки на источники."
    ]
  ],
  "guideTitle": "Пример для сервисной компании",
  "guideText": "Допустим, часть обращений приходит по телефону и в мессенджеры, но не доходит до CRM. Начните с одного канала.",
  "example": [
    [
      "Задача",
      "Выясните, на каком шаге пропадают обращения."
    ],
    [
      "Пилот",
      "С согласия владельца выберите один канал. Проверьте, попадает ли обращение в CRM и назначается ли ответственный."
    ],
    [
      "Проверка",
      "Сравните, сколько обращений зарегистрировали, как быстро ответили и сколько дублей появилось."
    ],
    [
      "Повторное использование",
      "Если пилот сработал, отделите общую часть от настроек и данных клиента."
    ]
  ],
  "metricTitle": "Что измерять",
  "metrics": [
    [
      "TTV",
      "Сколько времени прошло до первого полезного результата."
    ],
    [
      "ROI",
      "Как экономический эффект соотносится с затратами."
    ],
    [
      "Adoption",
      "Какая доля сотрудников пользуется решением."
    ],
    [
      "Reuse",
      "Какую долю решения удалось применить снова."
    ]
  ],
  "limitsTitle": "Стоимость и условия использования",
  "verdictTitle": "Кому пригодится",
  "srcTitle": "Первоисточники",
  "sourceLabels": [
    "README и оглавление",
    "Сайт автора",
    "Глава 2: выбор задачи",
    "Глава 4: внедрение",
    "Приложение A: показатели"
  ],
  "footer": "EVECTUM Hub · EH-000004. Источники повторно сверены 7 декабря 2026 года.",
  "read": "Читать оригинал",
  "subtitle": "Forward Deployed Engineering",
  "lead": "Книга для инженеров, которые внедряют программы у заказчика.",
  "whatText": "Фань Бин объясняет, как инженер внедрения знакомится с работой клиента, собирает небольшое решение и проверяет, помогает ли оно сотрудникам.",
  "demo": [
    [
      "Найдите узкое место",
      "Решите, что хотите поменять и как будете это измерять."
    ],
    [
      "Проверьте одно изменение",
      "Проверьте решение на реальном процессе с теми, кто им пользуется."
    ],
    [
      "Сравните до и после",
      "Посмотрите на согласованные показатели и решите, что можно применить снова."
    ]
  ],
  "steps": [
    [
      "Выберите задачу",
      "Найдите, где теряется время или пропадают обращения. Проверьте доступные данные и запишите исходные показатели."
    ],
    [
      "Согласуйте пилот",
      "Договоритесь о границах теста и о том, какой результат устроит клиента."
    ],
    [
      "Запустите небольшое изменение",
      "Покажите сотрудникам, как пользоваться решением, и посмотрите, что изменилось в их работе."
    ],
    [
      "Проверьте, кто продолжает пользоваться",
      "Выясните, почему сотрудники возвращаются к старому процессу, и устраните причины, на которые можете повлиять."
    ],
    [
      "Решите, стоит ли расширять пилот",
      "Обсудите следующую задачу с учётом результатов и расходов на поддержку."
    ],
    [
      "Выделите то, что можно использовать снова",
      "Отделите общие части решения от настроек клиента и его закрытых данных."
    ]
  ],
  "limits": "Оригинал можно читать бесплатно. Книга в основном на китайском. Автор разрешает некоммерческое распространение с указанием источника. Для коммерческого использования нужно письменное разрешение. Мы пока не проверили все 165 примеров автора и не испытали метод в пилоте.",
  "verdict": "Книга поможет выбрать первую задачу и решить, по каким признакам оценить пилот.",
  "requirementsTitle": "Что подготовить",
  "requirementsIntro": "Для чтения достаточно браузера или программы для PDF. Оригинал на китайском; при машинном переводе сверяйте термины и примеры с текстом автора.",
  "requirements": [
    [
      "Один рабочий процесс",
      "Выберите задачу, которую можно наблюдать: например, как обращение попадает из мессенджера в CRM."
    ],
    [
      "Люди и исходные данные",
      "Для пилота нужны согласие владельца процесса, участие сотрудников и показатели до изменения. Если данных ещё нет, начните с наблюдения."
    ]
  ],
  "readingTitle": "С чего начать чтение",
  "readingIntro": "На сайте автора и в репозитории доступны главы. PDF 1.0.26 можно читать отдельно; при расхождениях автор предлагает сверяться с Markdown-главами.",
  "reading": [
    [
      "Разберитесь в роли",
      "Введение и первая глава объясняют работу инженера у заказчика."
    ],
    [
      "Выберите проблему",
      "Во второй главе найдите критерии выбора задачи и границы первого внедрения."
    ],
    [
      "Наметьте проверку",
      "Четвёртая глава посвящена внедрению, приложение A — показателям. Выпишите, что будете сравнивать в своём процессе."
    ]
  ],
  "expectedTitle": "Что должно остаться после пилота",
  "expectedText": "Запишите исходные и итоговые показатели, найденные ошибки и решение о следующем шаге. Это ожидаемый результат учебного плана, а не отчёт о выполненном внедрении.",
  "troubleshootingTitle": "Если пилот не продвигается",
  "troubleshootingIntro": "Вопросы для разбора по главам о выборе задачи и внедрении. Они помогают найти причину, но не гарантируют успех проекта.",
  "troubleshooting": [
    [
      "Нет исходных цифр",
      "Сначала зафиксируйте, как процесс работает сейчас. Согласуйте, что считать обращением, ответом и дублем."
    ],
    [
      "Сотрудники возвращаются к старому способу",
      "Посмотрите, где новое решение добавляет шаги или даёт непонятный результат. Обсудите это с теми, кто выполняет работу."
    ],
    [
      "Пилот разрастается",
      "Вернитесь к одному процессу и согласованным условиям приёмки. Остальные запросы запишите отдельно."
    ],
    [
      "Результаты нельзя сравнить",
      "Проверьте период, выборку и правила подсчёта. Изменение определения показателя может создать видимость улучшения."
    ]
  ],
  "reviewTitle": "Что мы проверили",
  "reviewText": "Оригинал книги изучили 2 декабря 2026 года. 7 декабря сверили README, главы о выборе задачи и внедрении, а также приложение с показателями. Метод в пилоте не испытывали; все 165 примеров автора отдельно не проверяли.",
  "nav": [
    "Обзор",
    "Как работает подход",
    "Подготовка",
    "Как читать",
    "Этапы внедрения",
    "Оглавление книги",
    "Пример CRM",
    "Показатели",
    "Затруднения",
    "Условия",
    "Проверка и источники"
  ]
};
const en = {
  "crumb": "Knowledge & research / Implementation guides / EH-000004",
  "kind": "Handbook · method not tested in a pilot",
  "artTitle": "From a problem to a measured result",
  "illustration": "An EVECTUM walkthrough based on the book. This page does not run a pilot.",
  "labels": [
    "Problem",
    "Pilot",
    "Check"
  ],
  "meta": [
    [
      "Author",
      "Fan Bing / XDash"
    ],
    [
      "PDF version",
      "1.0.26"
    ],
    [
      "Language",
      "Chinese"
    ],
    [
      "Checked",
      "Original book"
    ]
  ],
  "what": "What the book covers",
  "panels": [
    [
      "Work with the people who use it",
      "Ask staff how they handle the task today. Give them a small change to try in their normal work."
    ],
    [
      "Check what improved",
      "Record what changed after rollout. Compare the numbers and ask where staff still get stuck."
    ]
  ],
  "flowTitle": "Six stages of a rollout",
  "flowIntro": "These stages follow the book. Adapt the order to the way your team works.",
  "chapTitle": "What's in the book",
  "chapters": [
    [
      "Where the FDE role came from",
      "Why customers needed engineers to implement software where it would be used."
    ],
    [
      "Choosing a problem",
      "How to decide whether a project is worth doing."
    ],
    [
      "Working with clients",
      "What to agree on early."
    ],
    [
      "Getting to the first rollout",
      "How to turn an idea into a small working change."
    ],
    [
      "Supporting the rollout",
      "How to see whether staff keep using it."
    ],
    [
      "Growing the work",
      "When to discuss new work and costs."
    ],
    [
      "Using the work again",
      "Which parts you can bring to the next project."
    ],
    [
      "The author's examples",
      "The author lists 165 examples. We haven't checked them all."
    ],
    [
      "Appendices",
      "Ethics, metrics, team roles and references."
    ]
  ],
  "guideTitle": "Try it at a service company",
  "guideText": "Imagine some calls and messages fail to reach the CRM. Pick one channel for a first pilot.",
  "example": [
    [
      "Problem",
      "Find the step where requests go missing."
    ],
    [
      "Pilot",
      "Pick one channel with the owner's permission. Check whether a request reaches the CRM and gets assigned."
    ],
    [
      "Check",
      "Compare how many requests were recorded, how fast staff replied, and how many duplicates appeared."
    ],
    [
      "Reuse",
      "If the pilot works, separate the parts you can reuse from the client's settings and data."
    ]
  ],
  "metricTitle": "What to measure",
  "metrics": [
    [
      "TTV",
      "Time until people get the first useful result."
    ],
    [
      "ROI",
      "Economic benefit compared with the cost."
    ],
    [
      "Adoption",
      "Share of the intended staff who use it."
    ],
    [
      "Reuse",
      "Share of the solution used again elsewhere."
    ]
  ],
  "limitsTitle": "Cost and terms",
  "verdictTitle": "Who may find it useful",
  "srcTitle": "Original sources",
  "sourceLabels": [
    "README and contents",
    "Author’s website",
    "Chapter 2: choosing a problem",
    "Chapter 4: rollout",
    "Appendix A: measures"
  ],
  "footer": "EVECTUM Hub · EH-000004. Sources rechecked on 7 December 2026.",
  "read": "Read the original",
  "subtitle": "Forward Deployed Engineering",
  "lead": "A handbook for engineers who put software to work at a client's company.",
  "whatText": "Fan Bing explains how a forward deployed engineer learns the client's workflow, builds a small solution and checks whether it helps the people doing the work.",
  "demo": [
    [
      "Find the bottleneck",
      "Decide what to change and how you'll measure it."
    ],
    [
      "Test one change",
      "Try it in a real workflow with the people who use it."
    ],
    [
      "Compare before and after",
      "Look at the measures you agreed on and decide what you can reuse."
    ]
  ],
  "steps": [
    [
      "Pick the problem",
      "Find where time or requests are lost. Check the data you can use and write down the starting figures."
    ],
    [
      "Agree on the pilot",
      "Decide what the test will cover and what the client will accept as a success."
    ],
    [
      "Put a small change into use",
      "Show staff how to use it and see what changes in their day-to-day work."
    ],
    [
      "Check who keeps using it",
      "Find out why people return to the old process and address the obstacles you can change."
    ],
    [
      "Decide whether to expand",
      "Use the measured results and expected support costs to discuss the next task."
    ],
    [
      "Reuse what you can",
      "Separate reusable parts from each client's settings and confidential data."
    ]
  ],
  "limits": "The original is free to read and mostly in Chinese. The author allows noncommercial sharing with attribution and requires written permission for commercial use. We haven't independently checked all 165 reported examples or tested the method in a pilot.",
  "verdict": "Use it when you need to decide what to tackle first and how to tell whether the pilot was worth doing.",
  "requirementsTitle": "What to prepare",
  "requirementsIntro": "Read in a browser or PDF reader. The original is in Chinese; if you use machine translation, check terms and examples against the author’s text.",
  "requirements": [
    [
      "One workflow",
      "Choose a task you can observe, such as how a message becomes a CRM request."
    ],
    [
      "People and starting data",
      "A pilot needs the process owner’s agreement, staff participation and figures from before the change. If those figures do not exist, start by observing the work."
    ]
  ],
  "readingTitle": "Where to start reading",
  "readingIntro": "The author’s website and repository offer the chapters. PDF 1.0.26 is also available; the author says to use the Markdown chapters when versions differ.",
  "reading": [
    [
      "Understand the role",
      "The introduction and first chapter explain the engineer’s work at the client’s company."
    ],
    [
      "Choose the problem",
      "Chapter 2 covers task selection and the boundaries of a first rollout."
    ],
    [
      "Plan the check",
      "Chapter 4 covers rollout, and Appendix A explains measures. Write down what you will compare in your workflow."
    ]
  ],
  "expectedTitle": "What the pilot should leave you with",
  "expectedText": "Record the starting and final figures, the problems you found and the next decision. This is the intended output of the sample plan, not a report of a completed rollout.",
  "troubleshootingTitle": "When the pilot gets stuck",
  "troubleshootingIntro": "Questions adapted from the chapters on problem selection and rollout. They can help locate a cause; they do not guarantee a successful project.",
  "troubleshooting": [
    [
      "No starting figures",
      "Record how the process works now. Agree on what counts as a request, a reply and a duplicate."
    ],
    [
      "Staff return to their old method",
      "Look for extra steps or unclear results in the new solution. Discuss them with the people doing the work."
    ],
    [
      "The pilot keeps growing",
      "Return to one workflow and the agreed acceptance criteria. Record other requests separately."
    ],
    [
      "The results cannot be compared",
      "Check the period, sample and counting rules. A changed definition can make a measure look better without improving the process."
    ]
  ],
  "reviewTitle": "What we checked",
  "reviewText": "We reviewed the original book on 2 December 2026. On 7 December, we rechecked the README, the chapters on problem selection and rollout, and the metrics appendix. We have not tested the method in a pilot or independently checked all 165 examples.",
  "nav": [
    "Overview",
    "How the approach works",
    "Preparation",
    "How to read",
    "Rollout stages",
    "Book contents",
    "CRM example",
    "Measures",
    "Troubleshooting",
    "Terms",
    "Review and sources"
  ]
};

const css = `
:root{color-scheme:light;--paper:#f4f5f7;--ink:#182129;--muted:#56636f;--line:#d5dce2;--signal:#15564f;--surface:#fff}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:24px}body{margin:0;font:16px/1.65 'Golos Text',sans-serif;color:var(--ink);background:var(--paper)}a{color:inherit;text-underline-offset:4px}button{font:inherit;cursor:pointer}button:focus-visible,a:focus-visible{outline:3px solid #236cce;outline-offset:4px}button,a{touch-action:manipulation}[hidden]{display:none!important}::selection{background:#d6e4ec;color:var(--ink)}
.hub-shell{width:min(100% - 48px,1248px);margin-inline:auto}.hub-header{background:#fff;border-bottom:1px solid var(--line)}.hub-header-inner{min-height:80px;display:flex;align-items:center;justify-content:space-between;gap:24px}.hub-brand{display:inline-flex;align-items:center;gap:10px;white-space:nowrap;text-decoration:none;font-size:20px;letter-spacing:-.03em}.hub-brand svg{width:36px;height:28px}.hub-brand span{font-weight:400}.hub-nav{display:flex;align-items:center;gap:24px}.hub-nav a{text-decoration:none;font-size:14px;white-space:nowrap}.hub-nav a:hover{text-decoration:underline}.hub-language{display:flex;gap:4px}.hub-language a{display:grid;place-items:center;min-width:44px;min-height:44px;padding:8px;text-decoration:none;border-radius:8px;font-size:13px}.hub-language a[aria-current=true]{background:var(--ink);color:#fff}
.crumb{font-size:13px;color:var(--muted);padding-top:28px;display:flex;flex-wrap:wrap;gap:4px 8px}.hero{padding:32px 0 40px;display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center}h1,h2,h3,p{margin:0}h1,h2,h3{text-wrap:balance}h1{font-size:clamp(40px,5vw,64px);letter-spacing:-.035em;font-weight:680;line-height:1.05}h2{font-size:clamp(26px,3vw,36px);letter-spacing:-.03em;line-height:1.2;margin-bottom:16px}h3{font-size:19px;letter-spacing:-.02em;line-height:1.35;margin-bottom:8px}.subtitle{font-size:clamp(20px,2.3vw,28px);font-weight:580;letter-spacing:-.025em;line-height:1.25;margin-top:16px}.lede{margin-top:20px;color:var(--muted);max-width:56ch;font-size:18px;line-height:1.6}.hero-kind{font-size:13px;color:var(--muted);margin-top:16px}.hero-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:24px}.btn{display:inline-flex;text-decoration:none;background:var(--ink);color:#fff;border:1px solid var(--ink);border-radius:8px;padding:11px 18px;font-size:14px;font-weight:600;min-height:48px;align-items:center}.btn:hover{background:var(--signal);border-color:var(--signal)}.btn.secondary{background:#fff;color:var(--ink);border-color:var(--line)}.btn.secondary:hover{background:#e8efed}.fde-art{margin:0;min-width:0}.fde-art img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:16px}.fde-art figcaption{margin-top:10px;font-size:12px;color:var(--muted)}
.meta{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border-block:1px solid var(--line);padding:20px 0;gap:20px}.meta div{min-width:0}.meta span{display:block;font-size:13px;color:var(--muted)}.meta strong{font-size:15px;display:block;overflow-wrap:anywhere}.process{padding:48px 0}.process>p{color:var(--muted);max-width:72ch}.process-demo{margin-top:24px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:32px}.process-diagram{display:grid;grid-template-columns:1fr 28px 1fr 28px 1fr;align-items:center;gap:16px}.process-node{min-width:0;background:#f4f6f8;border:1px solid var(--line);border-radius:12px;padding:24px 20px;display:flex;align-items:center;gap:16px;transition:background .3s cubic-bezier(.16,1,.3,1),border-color .3s cubic-bezier(.16,1,.3,1)}.process-node svg{width:40px;height:40px;flex:none;stroke-width:1.8;color:var(--muted)}.process-node strong{font-size:16px;line-height:1.3}.process-node.active{background:#e7efed;border-color:var(--signal)}.process-node.active svg{color:var(--signal)}.process-link{width:28px;height:24px;color:#657b87}.demo-meta{margin-top:28px;padding-top:24px;border-top:1px solid var(--line);min-height:112px}.demo-meta strong{font-size:22px;letter-spacing:-.025em;line-height:1.25;display:block;margin-bottom:8px}.demo-meta p{color:var(--muted);max-width:72ch}.controls{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}.controls button{min-height:44px;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:8px;padding:9px 14px;font-size:14px;font-weight:600}.controls button:hover{background:#eef2f4}.controls button[aria-pressed=true]{background:#e7efed;border-color:var(--signal);color:var(--signal)}.controls .play{background:var(--ink);border-color:var(--ink);color:#fff}.controls .play:hover{background:#314251}.demo-count{margin-left:auto;align-self:center;white-space:nowrap;color:var(--muted);font-size:13px;font-variant-numeric:tabular-nums}.demo-note{font-size:13px;color:var(--muted);margin-top:20px}.noscript-stages{padding-left:24px;color:var(--muted);margin-top:20px}.noscript-stages li+li{margin-top:12px}
.fde-reading{background:#fff;border-radius:16px;padding:0 40px}.guide-nav{display:flex;flex-wrap:wrap;gap:8px 24px;padding:28px 0;border-bottom:1px solid var(--line);font-size:14px}.section{padding:40px 0;border-bottom:1px solid var(--line)}.section:last-child{border-bottom:0}.section>p{max-width:72ch;color:var(--muted)}.twocol{display:grid;grid-template-columns:1fr 1fr;gap:20px 32px;margin-top:28px}.panel{padding:20px 0 0;border-top:1px solid var(--line)}.panel p{font-size:15px;color:var(--muted);max-width:72ch}.flow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px 32px;margin-top:28px}.step{padding-top:20px;border-top:1px solid var(--line)}.step small{font-size:13px;color:var(--signal);font-variant-numeric:tabular-nums}.step h3{margin:8px 0}.step p{color:var(--muted);font-size:15px;line-height:1.6}.chapter{display:grid;grid-template-columns:32px 1fr;gap:8px 16px;padding:20px 0;border-bottom:1px solid var(--line)}.chapter:last-child{border:0;padding-bottom:0}.chapter b{color:var(--signal);font-variant-numeric:tabular-nums}.chapter p{font-size:15px;color:var(--muted);max-width:72ch;margin-top:4px}.chapter strong{display:block}.note{padding:24px;background:#e8efed;border-radius:12px;margin-top:28px}.note p{font-size:15px;color:#395b54;max-width:72ch}.sources{display:flex;flex-wrap:wrap;gap:12px 24px;margin-top:20px}.sources a{font-weight:600;font-size:15px}.footer{padding:32px 0 40px;color:var(--muted);font-size:13px}.footer a{display:inline-block;margin-top:8px}.skip{position:absolute;left:-9999px}.skip:focus{left:12px;top:8px;z-index:99;padding:12px;background:#fff}
@media(max-width:1000px){.hero{gap:32px}.process-node{padding:20px 14px;gap:10px}.process-node svg{width:32px;height:32px}.process-diagram{gap:10px}}
@media(max-width:760px){.hub-shell{width:min(100% - 40px,1248px)}.hero{grid-template-columns:1fr;gap:28px;padding:28px 0 32px}.meta{grid-template-columns:repeat(2,minmax(0,1fr))}.process{padding:36px 0}.process-demo{padding:24px}.process-diagram{grid-template-columns:1fr;gap:8px}.process-node{padding:18px;gap:16px}.process-link{justify-self:center;transform:rotate(90deg)}.demo-meta{min-height:0}.demo-count{margin-left:0}.fde-reading{padding:0 24px}.twocol,.flow{grid-template-columns:1fr;gap:20px}.section{padding:32px 0}.guide-nav{gap:8px 20px}.hub-nav{gap:8px 20px}.hub-nav a{font-size:13px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}.process-node{transition:none}}
`;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pairs=a=>a.map(([h,b])=>`<div class="panel"><h3>${esc(h)}</h3><p>${esc(b)}</p></div>`).join('');
const icons=[
  '<path d="M7 4h15l7 7v25H7zM22 4v8h7M12 18h12m-12 6h12m-12 6h8"/>',
  '<path d="M5 7h30v25H5zM5 14h30m-20 5-4 4 4 4m10-8 4 4-4 4m-11 2 4-10"/>',
  '<path d="M6 34h29M10 30V20m9 10V13m9 17V6M8 11l7-5 7 4 11-7"/>'
];
const renderContent=(d,lang,base)=>{
  const isRu=lang==='ru',play=isRu?'Воспроизвести':'Play',pause=isRu?'Пауза':'Pause',replay=isRu?'Повторить':'Replay';
  const artAlt=isRu?'Открытая книга, металлический мост с отдельным модулем и штангенциркуль: идея, внедрение и проверка результата.':'An open book, a metal bridge with a removable module, and a caliper: an idea, implementation, and measurement.';
  const artCaption=isRu?'Иллюстрация EVECTUM к книге FDE.':'EVECTUM concept artwork for the FDE guide.';
  const ids=['overview','process','requirements','installation','workflow','chapters','example','metrics','troubleshooting','limits','official-sources'];
  const facts='<dl class="facts">'+d.meta.map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join('')+'</dl>';
  const pinned=source+'/blob/d733312218653dff819a8c9e1fad49ced2f53266/';
  const sourceUrls=[pinned+'README.md',website,pinned+encodeURIComponent('02-第2章-解决正确的问题.md'),pinned+encodeURIComponent('04-第4章-激活部署.md'),pinned+encodeURIComponent('10-附录A-FDE应当关注的常用指标.md')];
  return `<div class="crumb">${d.crumb}</div>
<section class="hero hub-product-hero"><div class="hub-product-copy"><h1 id="guide-top" tabindex="-1">FDE</h1><div class="subtitle">${d.subtitle}</div><p class="lede hub-product-lead">${d.lead}</p><p class="hero-kind hub-product-meta">${d.kind}</p><div class="hero-actions hub-actions"><a class="btn hub-primary" href="#process">${isRu?'Посмотреть пример':'See the example'}</a><a class="btn secondary hub-secondary" href="${website}">${d.read}</a></div></div><figure class="fde-art hub-product-art"><img src="${base}assets/platinum/fde.webp" srcset="${base}assets/platinum/fde-768.webp 768w, ${base}assets/platinum/fde.webp 1536w" sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1280px) 46vw, 600px" width="1536" height="1024" alt="${esc(artAlt)}" decoding="async" fetchpriority="high"><figcaption>${artCaption}</figcaption></figure></section>
<div class="hub-guide-layout">${guideContents(lang,ids.map((id,i)=>({id,label:d.nav[i]})),facts)}<article class="hub-guide-content fde-reading" id="practical-guide">
<section class="hub-guide-section" id="overview"><h2>${d.what}</h2><p>${d.whatText}</p><div class="twocol">${pairs(d.panels)}</div></section>
<section class="hub-guide-section hub-guide-demo" id="process" aria-labelledby="process-title"><h2 id="process-title">${d.artTitle}</h2><p>${d.illustration}</p><div class="process-demo" id="fde-demo"><div class="process-diagram" aria-hidden="true">${d.labels.map((label,i)=>`${i?'<svg class="process-link" viewBox="0 0 28 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2 12h23m-6-6 6 6-6 6"/></svg>':''}<div class="process-node${i===0?' active':''}" data-node="${i}"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${icons[i]}</svg><strong>${esc(label)}</strong></div>`).join('')}</div><div class="demo-meta" aria-live="polite"><strong id="demo-title">${esc(d.demo[0][0])}</strong><p id="demo-body">${esc(d.demo[0][1])}</p></div><div class="controls" hidden><button class="play" id="fde-play" type="button" data-play="${play}" data-pause="${pause}" data-replay="${replay}">${play}</button><button id="fde-replay" type="button">${replay}</button>${d.labels.map((s,i)=>`<button type="button" data-stage="${i}" aria-pressed="${i===0}" aria-controls="demo-title demo-body">0${i+1} · ${esc(s)}</button>`).join('')}<span class="demo-count" id="demo-count">01 / 03</span></div><noscript><ol class="noscript-stages">${d.demo.map(([a,b])=>`<li><strong>${esc(a)}</strong> — ${esc(b)}</li>`).join('')}</ol></noscript></div></section>
<section class="hub-guide-section" id="requirements"><h2>${d.requirementsTitle}</h2><p>${d.requirementsIntro}</p><div class="twocol">${pairs(d.requirements)}</div></section>
<section class="hub-guide-section" id="installation"><h2>${d.readingTitle}</h2><p>${d.readingIntro}</p>${guideSteps(d.reading.map(([title,body])=>({title,body})),lang)}</section>
<section class="hub-guide-section" id="workflow"><h2>${d.flowTitle}</h2><p>${d.flowIntro}</p><div class="flow">${d.steps.map(([a,b],i)=>`<div class="step"><small>0${i+1}</small><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div></section>
<section class="hub-guide-section" id="chapters"><h2>${d.chapTitle}</h2>${d.chapters.map(([a,b],i)=>`<div class="chapter"><b>${String(i+1).padStart(2,'0')}</b><div><strong>${esc(a)}</strong><p>${esc(b)}</p></div></div>`).join('')}</section>
<section class="hub-guide-section" id="example"><h2>${d.guideTitle}</h2><p>${d.guideText}</p><div class="twocol">${pairs(d.example)}</div><div class="note"><h3>${d.expectedTitle}</h3><p>${d.expectedText}</p></div></section>
<section class="hub-guide-section" id="metrics"><h2>${d.metricTitle}</h2><div class="twocol">${pairs(d.metrics)}</div></section>
<section class="hub-guide-section" id="troubleshooting"><h2>${d.troubleshootingTitle}</h2><p>${d.troubleshootingIntro}</p><div class="hub-guide-checks">${d.troubleshooting.map(([h,b])=>`<details><summary>${esc(h)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></summary><div><p>${esc(b)}</p></div></details>`).join('')}</div></section>
<section class="hub-guide-section" id="limits"><h2>${d.limitsTitle}</h2><p>${d.limits}</p><div class="note"><h3>${d.verdictTitle}</h3><p>${d.verdict}</p></div></section>
<section class="hub-guide-section" id="review-status"><h2>${d.reviewTitle}</h2><p>${d.reviewText}</p></section>
<section class="hub-guide-section" id="official-sources"><h2>${d.srcTitle}</h2><ul class="hub-guide-sources">${sourceUrls.map((href,i)=>`<li><a href="${href}"><span>${esc(d.sourceLabels[i])}</span><span class="hub-guide-domain">${new URL(href).hostname}</span></a></li>`).join('')}</ul></section></article></div>`;
};
function activate(stages){
  const controls=document.querySelector('.controls'),root=document.getElementById('fde-demo');if(!controls||!root)return;
  const play=document.getElementById('fde-play'),replay=document.getElementById('fde-replay'),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let index=0,playing=false,timer;
  controls.hidden=false;
  function render(){root.querySelectorAll('[data-node]').forEach(x=>x.classList.toggle('active',+x.dataset.node===index));root.querySelectorAll('[data-stage]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.stage===index)));document.getElementById('demo-title').textContent=stages[index][0];document.getElementById('demo-body').textContent=stages[index][1];document.getElementById('demo-count').textContent='0'+(index+1)+' / 03';play.textContent=playing?play.dataset.pause:index===stages.length-1?play.dataset.replay:play.dataset.play;}
  function pause(){playing=false;clearTimeout(timer);render();}
  function schedule(){clearTimeout(timer);timer=setTimeout(()=>{if(!playing)return;if(index===stages.length-1){pause();return;}index++;render();schedule();},4000);}
  function start(reset=false){if(reset||index===stages.length-1)index=0;playing=true;render();schedule();}
  play.addEventListener('click',()=>playing?pause():start());replay.addEventListener('click',()=>start(true));root.querySelectorAll('[data-stage]').forEach(x=>x.addEventListener('click',()=>{pause();index=+x.dataset.stage;render();}));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});if('IntersectionObserver'in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&playing)pause();},{threshold:.15}).observe(root);reduced.addEventListener?.('change',()=>{if(reduced.matches)pause();});render();
}
export function renderFdeCard(lang,base){
  const d=lang==='ru'?ru:en,route='collections/knowledge/implementation-methods/fde/',root=base+(lang==='ru'?'ru/':''),canonical=root+route,eng=base+route,rus=base+'ru/'+route,back=root+'collections/knowledge/implementation-methods/';
  const links=lang==='ru'?['Главная','Коллекции','Все инструменты','О проекте']:['Home','Collections','All tools','About'];
  const content=renderContent(d,lang,base).replace(`<div class="crumb">${d.crumb}</div>`,`<nav class="crumb" aria-label="${lang==='ru'?'Хлебные крошки':'Breadcrumb'}"><a href="${root}">${links[0]}</a><span>/</span><a href="${root}collections/knowledge/">${lang==='ru'?'Знания и исследования':'Knowledge & research'}</a><span>/</span><a href="${back}">${lang==='ru'?'Руководства по внедрению':'Implementation guides'}</a><span>/ EH-000004</span></nav>`);
  const script='('+activate.toString()+')('+JSON.stringify(d.demo).replace(/</g,'\\u003c')+');';
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>FDE · EVECTUM Hub — EH-000004</title><meta name="description" content="${esc(d.lead)}"><link rel="canonical" href="${canonical}"><link rel="alternate" hreflang="en" href="${eng}"><link rel="alternate" hreflang="ru" href="${rus}"><link rel="alternate" hreflang="x-default" href="${eng}"><link rel="icon" href="${base}assets/mark.svg" type="image/svg+xml"><meta property="og:image" content="${base}assets/platinum/fde.webp"><link rel="preload" href="${base}assets/golos-text.ttf" as="font" type="font/ttf" crossorigin><style>@font-face{font-family:'Golos Text';src:url('${base}assets/golos-text.ttf') format('truetype');font-style:normal;font-weight:400 900;font-display:swap}${css}</style><link rel="stylesheet" href="${base}assets/platinum/catalog-unified.css?v=20261207"></head><body class="hub-unified hub-guide" data-guide="fde" data-guide-id="fde"><a class="skip" href="#main">${lang==='ru'?'Перейти к содержанию':'Skip to content'}</a><header class="hub-header"><div class="hub-shell hub-header-inner"><a class="hub-brand" href="${root}" aria-label="EVECTUM Hub"><svg class="brand-mark" viewBox="0 0 44 30" fill="none" stroke="currentColor" stroke-width="2.8" aria-hidden="true"><path d="M22 15C12 0 3 6 3 15s9 15 19 0 19-15 19 0-9 15-19 0Z"/></svg><strong>EVECTUM <span>Hub</span></strong></a><nav class="hub-nav" aria-label="${lang==='ru'?'Основная навигация':'Main navigation'}">${[root,root+'#catalog',root+'tools/',root+'about/'].map((href,i)=>`<a href="${href}">${links[i]}</a>`).join('')}</nav><nav class="hub-language" aria-label="${lang==='ru'?'Язык':'Language'}"><a href="${eng}" hreflang="en" lang="en" aria-current="${lang==='en'}">EN</a><a href="${rus}" hreflang="ru" lang="ru" aria-current="${lang==='ru'}">RU</a></nav></div></header><main class="hub-shell" id="main">${content}</main>${publisherFooter(lang,base,{note:d.footer,links:[[back,lang==='ru'?'Назад к руководствам по внедрению':'Back to implementation guides']]})}<script>${script}</script></body></html>`;
}
