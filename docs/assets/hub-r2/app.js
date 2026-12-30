'use strict';

(()=>{
/* Browser script. Local, deterministic recommendations from the public catalog. */
function matchStack(query, items, lang) {
  if (typeof query !== 'string' || !Array.isArray(items)) return [];
  const language = ['ru','ro','en'].includes(lang) ? lang : 'en';
  const tr = (ru, ro, en) => ({ru,ro,en})[language];
  const norm = s => String(s || '').toLowerCase().normalize('NFD')
    .replace(/и\u0306/g,'й').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const q = norm(query.slice(0,3000));
  if (q.length < 2) return [];
  const byId = new Map(items.filter(x => x && x.id && x.name).map(x => [x.id,x]));
  const compact = s => norm(s).replace(/ /g,'');
  const code = q.match(/(?:^| )(?:eh|ен|ех) *(\d{1,6})(?: |$)/) || q.match(/^(\d{1,6})$/);
  const requested = code && [...byId.values()].find(x => compact(x.catalogId) === 'eh'+code[1].padStart(6,'0'));
  if (code && !requested && /^(?:(?:eh|ен|ех) *)?\d+$/.test(q)) return [];
  const key=compact(q), full=' '+q+' ';
  let direct=requested, named, longest=0, caption;
  for (const x of byId.values()) {
    const name=norm(x.name);
    if (!direct && (compact(x.name)===key || compact(x.id)===key ||
        (x.aliases || []).some(a => compact(a)===key && norm(a)!=='skills'))) direct=x;
    if ((name.length>=5 || x.stackProfile && name.length>=2) && name.length>longest && full.includes(' '+name+' ')) {
      named=x; longest=name.length;
    }
    if (!caption && Object.values(x.tasks || {}).flat().some(s => norm(s)===q)) caption=x;
  }
  // New tools bring their own multilingual queries. Never treat catalog text as a regexp.
  // Prefer an exact task to an incidental name. Longer text needs a complete distinctive phrase.
  let phrase, score=0, tied=false;
  if (!direct && !caption) for (const x of byId.values()) {
    if (!x.stackProfile) continue;
    for (const source of [x.stackProfile.queries,x.tasks]) {
      for (const raw of Object.values(source || {}).flat()) {
        const term=norm(raw);
        if (!term || !full.includes(' '+term+' ')) continue;
        if (q!==term && (!term.includes(' ') || term.length<6)) continue;
        if (term.length>score) {
          phrase=x; score=term.length; tied=false;
        } else if (term.length===score && phrase!==x) tied=true;
      }
    }
  }
  const exactTask=caption || (!tied && score===q.length ? phrase : undefined);
  const selected=direct || exactTask || named || (!tied && phrase);
  const web=/сайт|лендинг|веб|интернет магазин|вебстраниц|страниц[ауые]|\b(?:website|web|webpage|site|siteul|landing|pagina|magazin online|ecommerce|homepage)\b/.test(q);
  const mobile=/мобильн|телефон|смартфон|айфон|iphone|mobile|mobil|telefon|smartphone/.test(q);
  const redesign=/редизайн|дизайн|обновить|передел|переработ|redesign|design|revamp|refac|moderniz|reproiect/.test(q);
  const booking=/автосервис|автомастер|шиномонтаж|(?:^| )сто(?: |$)|мастерск|запис[ьи]|бронир|service auto|atelier auto|programari|programare (?:la|auto)|rezervar|car repair|auto repair|garage|mechanic|booking|appointment/.test(q);
  const telegram=/telegram|телеграм|\btg\b/.test(q);
  const captions=/субтитр|титр|subtitr|captions?|subtitles?/.test(q);
  const movie=/виде|ролик|фильм|клип|рилс|монтаж|video|film|clip|reels|shorts|montaj/.test(q);
  const dictates=/диктов|диктат|надикт|речь в текст|голос в текст|распознавани[ея] речи|голосов.*ввод|микрофон|голосом|дикту|dictat|dictar|dictez|dicte[az]|voce in text|speech to text|voice to text|voice typing|microfon|microphone/.test(q);
  const test=/тест|провер.*(?:ошиб|сайт|форм|код|прилож|заявк)|регресси|баг|исправ.*ошиб|\bqa\b|\btests?\b|testing|testar|testez|testa |verific.*(?:site|formular|cod)|debug|fix.*bug|regression/.test(q);
  const motion=/анимац|переход|анимир|движени|animation|animat|motion|transition|tranziti/.test(q);
  const polish = language==='ru' ? 'humanizer-ru' : language==='ro' ? 'romanian-humanizer' : 'caveman';
  const kits = {
    booking:'build-web-apps product-design marketing-skills impeccable reticle',
    web:'build-web-apps product-design impeccable marketing-skills reticle',
    redesign:'impeccable product-design taste-skill build-web-apps reticle',
    motion:'animation-handbook rossark-motion reanimate impeccable',
    crm:'diagram-design 100x-engineer superpowers reticle data-analytics',
    bot:'diagram-design 100x-engineer openai-developers superpowers',
    captions:'remotion drama voicebox video-director',
    movie:'drama cinetic remotion video-director',
    short:'autoclip take-one remotion video-director',
    demo:'argo huashu-motion remotion video-director',
    speak:'voicebox drama remotion video-director',
    dictate:'voice '+polish+' voicebox',
    voice:'voice voicebox '+polish,
    test:'superpowers reticle 100x-engineer context-mode',
    errors:'context-mode chisle superpowers 100x-engineer',
    plugin:'plugin-eval caliper superpowers',
    review:'codex-security claude-bughunter superpowers',
    ios:'fwc-swiftui-skills build-ios-apps product-design ui-skills',
    mac:'build-macos-apps fwc-swiftui-skills superpowers',
    design:'product-design pencil impeccable ui-skills awesome-design-md',
    diagram:'diagram-design fde ouroboros',
    numbers:'data-analytics diagram-design fde',
    extract:'scrapling data-analytics superpowers',
    docs:'autorag zotero diagram-design',
    article:'zotero autorag diagram-design',
    visibility:'openaeo last30days marketing-skills',
    campaign:'marketing-skills last30days product-design impeccable',
    network:'trusttunnel crossdesk tunnel-client',
    desktop:'optimizerduck crossdesk',
    mcp:'mcp-use tunnel-client openai-developers superpowers',
    assistant:'openai-developers mcp-use autorag caliper',
    plan:'ouroboros ponytail fde 100x-engineer',
    coding:'100x-engineer superpowers anti-slop context-mode',
    three:'img2threejs sculta rossark-motion',
    workout:'talktofit product-design build-web-apps',
    audio:'earshot voicebox video-director',
    teaching:'explainroo diagram-design voicebox video-director',
    text:polish+' marketing-skills',
    profile:'sherlock openaeo last30days',
    lesson:'omniget zotero autorag'
  };
  // More specific combinations take priority over a single word such as "site".
  const cases=[
    ['crm',/\bcrm\b|срм|црм|воронк|клиентск.*баз|баз.*клиент|customer relationship|relatii cu clientii/.test(q) || telegram && /заяв|лид|lead|cerer|заказ|order|comenz/.test(q)],
    ['captions',captions],
    ['demo',movie && /экран|инструк|демонстрац|tutorial|screencast|screen|ecran|demo/.test(q)],
    ['short',/нарез|вырез.*ролик|репурпоз|decup|extrage.*clip|cut.*clip|split.*video/.test(q)],
    ['dictate',dictates],
    ['speak',/озвуч|диктор|синтез реч|voice ?over|text to speech|naratiune|citeste.*voce|voce pentru|text in voce/.test(q)],
    ['movie',movie],
    ['review',/безопасност|security|securitat|уязвим|vulnerab/.test(q)],
    ['plugin',/навык|плагин|skills?|plugin/.test(q) && /провер|тест|оцен|evalu|test|verific|check/.test(q)],
    ['errors',/журнал|логи\b|логах|loguri|\blogs?\b|stack trace/.test(q)],
    ['test',test],
    ['bot',telegram || /чат бот|чатбот|chatbot|chat bot|\bbot\b/.test(q)],
    ['visibility',/\bseo\b|\baeo\b|поисков.*продвиж|упоминает ли|vizibilitat|search ranking|ai visibility/.test(q)],
    ['extract',/собрать цен|сбор цен|парсинг|выгруз.*цен|скрейп|scrap(?:e|ing)|collect prices|extrag.*pret/.test(q)],
    ['numbers',/аналитик|анализ.*данн|таблиц|отчет.*заяв|статистик|выручк|продаж|analytics?|spreadsheet|csv|excel|data analysis|analiz.*dat|tabel|vanzari|raport lunar/.test(q)],
    ['article',/\bpdf\b|цитат|научн.*стать|citation|cite.*paper|research paper|citat|articol stiintific/.test(q)],
    ['docs',/документ|баз[аеуы] знаний|поиск.*файл|documents?|knowledge base|\brag\b|documente|baza de cunostinte/.test(q)],
    ['motion',motion || /движущийся фон|animated background|fundal animat/.test(q)],
    ['redesign',web && (redesign || mobile || /аудит|audit|ux|ui/.test(q))],
    ['booking',web && booking],
    ['web',web],
    ['ios',/\bios\b|iphone|айфон|swift|apple|эпл|айос/.test(q)],
    ['mac',/macos|макос|\bmac\b|macbook/.test(q)],
    ['workout',/упражнен|трениров|fitness|exercis|exerciti|antrenament/.test(q)],
    ['three',/3d|объемн.*модел|трехмер|modelare|модель.*фото/.test(q)],
    ['diagram',/схем|диаграмм|diagram|flowchart|schema proces/.test(q)],
    ['audio',/звуков|звук|sound|sunet|audio/.test(q)],
    ['voice',/голос|\bvoice\b|\bvoce\b/.test(q)],
    ['campaign',/маркет|реклам|конверс|advert|marketing|campaign|campanie|reclama|конкурент|отзыв|reviews|recenzi/.test(q)],
    ['design',redesign || /макет|прототип|интерфейс|\bui\b|\bux\b|interface|interfat|protot|wireframe|mockup/.test(q)],
    ['mcp',/\bmcp\b|интеграц|integrat|integrare/.test(q)],
    ['assistant',/помощник|агент|chatgpt|assistant|asistent|agent|openai/.test(q)],
    ['plan',/техзадан|техническ.*задан|требован|технич.*спецификац|plan.*project|requirements|cerinte/.test(q)],
    ['text',/письмо|редакт.*текст|упрост.*текст|rewrite|email|copywriting|scrisoare|rescrie/.test(q)],
    ['profile',/профил|пользовател.*имя|username|online profile|profiluri/.test(q)],
    ['network',/vpn|туннел|удаленн.*доступ|remote access|acces la distanta/.test(q)],
    ['desktop',/windows|автозагруз|startup apps/.test(q)],
    ['booking',booking],
    ['coding',/программи|разработ.*прилож|написать код|рефактор|coding|refactor|build.*app|dezvolt.*aplicat/.test(q)]
  ];
  let scenario = cases.find(([,hit]) => hit)?.[0];
  const extension=selected?.stackProfile;
  const lead=extension ? selected : direct || named || (!scenario && caption);
  const preferred = {
    'humanizer-ru':'text','romanian-humanizer':'text',caveman:'text', radiant:'motion',
    'awesome-rea':'review',decepticon:'review', openui:'design','stitch-skills':'design',
    hyperframes:'movie',deskdive:'desktop', orca:'coding',voice:'dictate',voicebox:'speak',remotion:'captions',
    impeccable:'redesign',pencil:'design',reticle:'test',superpowers:'test',fde:'plan',
    zotero:'article','data-analytics':'numbers','product-design':'design', '100x-engineer':'coding',
    'openai-developers':'assistant','tunnel-client':'mcp','diagram-design':'diagram',
    'video-director':'movie', 'marketing-skills':'campaign','fwc-swiftui-skills':'ios'
  };
  if (lead && (!scenario || key===compact(lead.name) || key===compact(lead.id) || code && requested && /^\D*\d+$/.test(q))) {
    scenario=preferred[lead.id] || Object.keys(kits).find(k=>kits[k].split(' ').includes(lead.id)) || scenario;
  }
  let ids;
  if (extension) {
    if (!Array.isArray(extension.partners)) return [];
    ids=[lead.id,...extension.partners];
    if (ids.length>5 || new Set(ids).size!==ids.length || ids.some(id=>!byId.has(id))) return [];
  } else {
    if (!scenario) return [];
    const pool=kits[scenario].split(' ');
    if (scenario==='motion' && /(?:^| )фон(?:а|ы|ом)?(?: |$)|background|fundal/.test(q)) pool.unshift('radiant');
    if (scenario==='three' && /размер|dimens|measure/.test(q)) pool.unshift('sculta');
    if (scenario==='text' && /румын|romanian|romana/.test(q)) pool[0]='romanian-humanizer';
    if (scenario==='text' && /русск|russian|rusa/.test(q)) pool[0]='humanizer-ru';
    if (lead) pool.unshift(lead.id);
    ids=[...new Set(pool)].filter(id=>byId.has(id)).slice(0,5);
  }
  if(ids.length<2) return [];
  const roles={};
  function role(ids,ru,ro,en){for(const id of ids.split(' ')) roles[id]=tr(ru,ro,en)}
  role('impeccable','Аудит интерфейса','Audit de interfață','UI audit');
  role('pencil stitch-skills product-design','Прототип','Prototip','Prototype');
  role('taste-skill','Мобильная вёрстка','Aspect pe mobil','Mobile layout');
  role('build-web-apps','Веб-разработка','Dezvoltare web','Web development');
  role('fwc-swiftui-skills ui-skills openui','Интерфейс','Interfață','Interface');
  role('build-ios-apps build-macos-apps 100x-engineer','Разработка','Dezvoltare','Implementation');
  role('reticle','Проверка сценария','Test de utilizare','User flow test');
  role('superpowers caliper','Тесты','Teste','Tests');
  role('diagram-design','Схема','Diagramă','Diagram');
  role('data-analytics','Анализ данных','Analiza datelor','Data analysis');
  role('marketing-skills','Текст предложения','Mesaj comercial','Copywriting');
  role('voice','Диктовка','Dictare','Dictation');
  role('voicebox','Озвучка','Narațiune','Voice-over');
  role('drama','Сценарий','Scenariu','Script');
  role('remotion','Титры','Subtitrări','Captions');
  role('cinetic take-one autoclip hyperframes','Монтаж','Montaj','Editing');
  role('video-director','Проверка видео','Control video','Video review');
  role('animation-handbook rossark-motion radiant reanimate','Анимация','Animație','Motion');
  role('caveman humanizer-ru romanian-humanizer','Редактура','Redactare','Editing');
  role('context-mode chisle','Разбор ошибок','Diagnostic','Diagnostics');
  role('openai-developers mcp-use tunnel-client','Интеграция','Integrare','Integration');
  role('zotero autorag','Поиск источников','Căutare în surse','Source retrieval');
  role('fde ouroboros ponytail','Планирование','Planificare','Planning');
  role('awesome-design-md','Стиль','Stil','Style');
  role('earshot','Звук','Sunet','Audio');
  role('argo huashu-motion explainroo','Демонстрация','Demonstrație','Demo');
  role('crossdesk deskdive optimizerduck','Рабочий стол','Desktop','Desktop');
  role('trusttunnel','Сеть','Rețea','Network');
  role('last30days openaeo sherlock','Исследование','Cercetare','Research');
  role('scrapling','Сбор данных','Colectarea datelor','Data collection');
  role('img2threejs sculta talktofit','3D-модель','Model 3D','3D model');
  role('omniget','Загрузка урока','Descărcare','Download');
  role('awesome-rea','Подбор материалов','Selectarea surselor','Reading list');
  role('decepticon','Разбор отчёта','Analiza raportului','Report review');
  role('orca','Распределение задач','Alocarea sarcinilor','Task allocation');
  role('plugin-eval codex-security claude-bughunter anti-slop','Проверка','Verificare','Review');
  const crm=scenario==='crm'||scenario==='bot';
  const copy={
    'build-web-apps':booking?tr('Собрать страницу услуг и форму записи на удобное время.','Creează pagina de servicii și formularul de programare.','Build the service page and appointment form.'):tr('Собрать рабочую страницу и проверить форму в браузере.','Creează pagina și testează formularul în browser.','Build the page and test its form in the browser.'),
    'product-design':booking?tr('Сравнить два пути от выбора услуги до записи.','Compară două moduri de a alege un serviciu și de a face o programare.','Compare two paths from choosing a service to booking it.'):tr('Проверить на прототипе путь до главного действия.','Încearcă pe prototip pașii care duc la acțiunea principală.','Try the main user flow in a clickable prototype.'),
    impeccable:mobile?tr('Проверить читаемость и доступность кнопок на узком экране.','Verifică lizibilitatea și accesul la butoane pe un ecran îngust.','Check readability and button reach on a narrow screen.'):tr('Найти места, где легко пропустить главное действие.','Identifică locurile unde acțiunea principală trece neobservată.','Identify where visitors might miss the main action.'),
    'taste-skill':tr('Сверить отступы, переносы строк и расположение кнопок на телефоне.','Verifică spațierea, rândurile și butoanele pe telefon.','Review spacing, line breaks and button placement on a phone.'),
    'marketing-skills':booking?tr('Понятно назвать услуги и кнопку записи.','Formulează clar serviciile și textul butonului de programare.','Write clear service names and booking button text.'):tr('Уточнить предложение и объяснить посетителю следующий шаг.','Clarifică oferta și pasul următor pentru vizitator.','Clarify the offer and the next step for visitors.'),
    reticle:crm?tr('Проверить, появилась ли тестовая заявка у менеджера.','Verifică dacă solicitarea de test apare la manager.','Check whether the manager can see the test request.'):booking?tr('Пройти запись как клиент и сверить её с расписанием мастера.','Fă o programare de probă și verifică agenda specialistului.','Make a test booking and check the technician’s schedule.'):tr('Повторить действия пользователя и сверить результат.','Repetă pașii utilizatorului și verifică rezultatul.','Replay user actions and verify the outcome.'),
    'diagram-design':crm?(telegram?tr('Схематично показать путь сообщения из Telegram до ответственного.','Schitează traseul mesajului din Telegram până la responsabil.','Map the path of a Telegram message to its assignee.'):tr('Показать этапы обработки заявки и ответственных.','Arată etapele cererii și cine răspunde de fiecare.','Map request processing stages and owners.')):tr('Показать связи и последовательность шагов на одной схеме.','Arată legăturile și pașii într-o diagramă.','Show relationships and steps in one diagram.'),
    '100x-engineer':crm?tr('Спланировать код интеграции. Понадобятся доступные API обоих сервисов.','Planifică integrarea prin cod. Ai nevoie de API-urile ambelor servicii.','Plan the integration code. Both services must provide API access.'):tr('Внести исправление и собрать отчёт о проверках.','Aplică modificarea și pregătește raportul de testare.','Implement the fix and document the checks.'),
    superpowers:crm?tr('Проверить, что повторное сообщение не создаёт дубль.','Testează ca mesajul repetat să nu creeze dubluri.','Test that replaying a message does not create a duplicate.'):tr('Воспроизвести сбой тестом и повторить его после исправления.','Reprodu eroarea printr-un test și repetă testul după remediere.','Reproduce the issue with a test and rerun it after the fix.'),
    'data-analytics':crm?tr('Сверить число заявок с исходными сообщениями и найти повторы.','Compară cererile cu mesajele inițiale și caută dubluri.','Reconcile requests with incoming messages and check duplicates.'):undefined,
    remotion:tr('Задать время появления каждой строки готовых субтитров.','Stabilește când apare fiecare rând de subtitrare pregătit.','Time each line of prepared captions to the video.'),
    drama:tr('Разбить рассказ на сцены и короткие реплики.','Împarte povestea în scene și replici scurte.','Break the story into scenes and short lines.'),
    'video-director':tr('Проверить смену кадров, звук и читаемость надписей.','Verifică tranzițiile, sunetul și lizibilitatea textului.','Review cuts, audio and text readability.'),
    voice:tr('Продиктовать текст в Windows. В стабильной версии доступны русский и английский.','Dictează în Windows. Versiunea stabilă acceptă rusa și engleza.','Dictate in Windows. The stable release supports Russian and English.'),
    voicebox:['dictate','voice'].includes(scenario)?tr('Прослушать готовый текст и заметить пропущенные слова.','Ascultă textul pentru a depista cuvinte omise.','Play back the text to listen for missing words.'):tr('Озвучить подготовленные реплики и сохранить удачный дубль.','Înregistrează replicile pregătite și salvează varianta aleasă.','Render the scripted lines as speech and save a take.'),
    'humanizer-ru':tr('Упростить русский текст, сохранив имена и числа.','Simplifică textul în rusă fără a schimba numele și cifrele.','Polish the Russian text while preserving names and numbers.'),
    'romanian-humanizer':tr('Сделать румынский текст естественнее.','Fă textul în română mai firesc.','Polish the wording in Romanian.'),
    caveman:tr('Сжать длинный ответ ИИ до основных пунктов.','Redu răspunsul AI la ideile principale.','Condense the AI response to essential points.')
  };
  return ids.map(id=>{
    const item=byId.get(id);
    return {id,role:item.stackProfile?.role?.[language] || roles[id] || tr('Инструмент','Instrument','Tool'),
      why:item.stackProfile?.why?.[language] || (!extension && copy[id]) || item.tasks?.[language]?.[0] || item.tasks?.en?.[0] || item.name};
  });
}

// Suggestions are local. Catalog IDs must resolve in the current validated snapshot.
function smartMatch(query,items,lang,choice){
 const rows=matchStack(query,items,lang);
 const tr=(ru,ro,en)=>({ru,ro,en})[lang];
 const clean=s=>String(s).toLowerCase().normalize('NFD').replace(/и\u0306/g,'й').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const q=clean(query), words=q.split(' '), key=q.replaceAll(' ','');
 if(!q||/^(?:(?:eh|ен|ех) *)?\d+$/.test(q))return rows;
 const dictionary=new Map(items.map(x=>[x.id,x]));
 const exact=x=>[x.name,x.id,...(x.aliases||[])].some(s=>clean(s).replaceAll(' ','')===key);
 if(rows.length && (items.some(exact)||rows.some(r=>dictionary.get(r.id)?.stackProfile)||/(?:^| )(?:eh|ен|ех) *\d+/.test(q)))return rows;
 const hit=pattern=>words.some(w=>pattern.test(w));
 const memory=hit(/^(памят|запомн|помни|забыва|контекст|воспомин|memory|memori|remember|context|retin|amint)/);
 const zip=hit(/^(zip$|rar$|7z$|unzip|разархив|заархив|архивир|распак|упакова|сжат|сжать|сжима|архиватор|dezarhiv|comprim|compress|unpack)/);
 const archive=hit(/^(архив|архивы|arhiv|archiv)/);
 const pc=hit(/^(озу$|ram$|оперативн|компьют|ноутбук|windows|виндов|диск|пк$|laptop|computer|calculator|disk|storage)/);
 const study=hit(/^(учеб|учить|запомнить|урок|экзамен|школ|студент|study|learn|exam|invat)/);
 const fallbackTitle=tr('С чего начать','Primii pași','Where to start');
 const sets={
  docs:[tr('Документы','Documente','Documents'),tr('Архив документов','Arhivă de documente','Document archive'),[
   ['autorag',tr('Поиск в архиве','Căutare în arhivă','Archive search'),tr('Найти нужный фрагмент и указать источник.','Găsește pasajul relevant și indică sursa.','Find a relevant passage and cite its source.')],
   ['zotero',tr('Библиотека PDF','Bibliotecă PDF','PDF library'),tr('Проверить цитату по оригиналу PDF.','Verifică citatul în PDF-ul original.','Check a quote against the original PDF.')],
   ['diagram-design',tr('Структура','Structură','Structure'),tr('Показать на схеме, как разложить материалы.','Propune o schemă de organizare a materialelor.','Map out how to organize the files.')]
  ]],
  zip:['ZIP / RAR',tr('ZIP и RAR','ZIP și RAR','ZIP and RAR'),[
   ['ponytail',tr('Выбор способа','Metodă','Method'),tr('Уточнить формат и проверить, хватит ли средств системы.','Verifică formatul și opțiunile sistemului.','Check the format and built-in options.')],
   ['superpowers',tr('Проверка','Test','Test'),tr('Проверить распаковку на копии, сохранив оригиналы.','Testează pe o copie și păstrează originalele.','Test on a copy and keep all originals.')]
  ],tr('Это план работы. Нужен отдельный архиватор или функция системы.','Este un plan. Folosește un arhivator sau o funcție a sistemului.','This is a plan. Use a separate archive utility or a built-in feature.')],
  project:[tr('Проект','Proiect','Project'),tr('Память проекта','Memoria proiectului','Project memory'),[
   ['autorag',tr('Поиск по проекту','Căutare în proiect','Project search'),tr('Найти прошлые решения в сохранённых документах.','Caută deciziile anterioare în documentele salvate.','Find past decisions in saved documents.')],
   ['context-mode',tr('Контекст ИИ','Context AI','AI context'),tr('Выбрать нужные строки из длинных журналов для ИИ.','Selectează pentru AI fragmente relevante din jurnale.','Extract relevant log entries for the AI.')]
  ],tr('Уточни, где хранится история. Эти инструменты сами по себе не обеспечивают постоянную память.','Întreabă unde se păstrează istoricul. Aceste instrumente nu asigură singure memorie persistentă.','Check where history is stored. These tools alone do not provide persistent memory.')],
  pc:[tr('Компьютер','PC','Computer'),tr('Память компьютера','Memoria PC-ului','Computer memory'),[
   ['ponytail',tr('Диагностика','Diagnostic','Diagnosis'),tr('Уточнить, не хватает ОЗУ или места на диске.','Verifică dacă lipsește RAM sau spațiu pe disc.','Check whether RAM or disk space is low.')],
   ['optimizerduck',tr('Windows','Windows','Windows'),tr('Проверить список автозагрузки Windows.','Verifică aplicațiile care pornesc cu Windows.','Review Windows startup apps.')]
  ]],
  study:[tr('Учёба','Studiu','Study'),tr('Как запомнить','Cum să reții','Study aids'),[
   ['explainroo',tr('Объяснение','Explicație','Explanation'),tr('Объяснить тему на наглядном примере.','Explică subiectul printr-un exemplu vizual.','Explain with a visual example.')],
   ['diagram-design',tr('Схема','Diagramă','Diagram'),tr('Связать ключевые понятия на одной схеме.','Leagă ideile principale într-o diagramă.','Connect key concepts in one diagram.')]
  ]],
  start:['',fallbackTitle,[
   ['ouroboros',tr('Цель','Obiectiv','Goal'),tr('Уточнить одним вопросом, какой результат нужен.','Clarifică rezultatul dorit cu o întrebare.','Ask one question about the desired outcome.')],
   ['ponytail',tr('Первый шаг','Primul pas','First step'),tr('Предложить простой первый шаг с тем, что уже есть.','Propune un prim pas cu resursele disponibile.','Suggest a first step using existing resources.')]
  ],tr('Подбор предварительный. Сначала уточни цель.','Recomandare preliminară. Clarifică scopul.','These are starting points. Clarify the goal first.')]
 };
 function group(k,choices=[]){
  const [label,topic,steps,note]=sets[k];
  const out=steps.filter(([id])=>dictionary.has(id)).map(([id,role,why])=>({id,role,why}));
  return Object.assign(out,{kind:k==='start'?'starter':'related',topic,note,selected:k,choices:choices.filter(x=>sets[x][2].some(([id])=>dictionary.has(id))).map(x=>[x,sets[x][0]])});
 }
 const archiveKeys=['docs','zip'],memoryKeys=['project','pc','study'];
 if(zip||archive && !memory){
  const k=archiveKeys.includes(choice)?choice:zip?'zip':'docs';
  if(!rows.length||choice||zip||rows[0].id==='autorag')return group(k,archiveKeys);
 }
 if(memory||hit(/^(озу|ram)$/)){
  const k=memoryKeys.includes(choice)?choice:pc?'pc':study&&!hit(/^(проект|project|proiect)/)?'study':'project';
  if(!rows.length||choice||pc||study||['openai-developers','autorag','optimizerduck','diagram-design'].includes(rows[0].id))return group(k,memoryKeys);
 }
 if(rows[0]?.id==='animation-handbook'&&/продвиж.*(?:соц|сет|канал|бренд|инстаграм)/.test(q))return related(matchStack('реклама',items,lang));
 if(rows.length)return rows;
 if(/^(?:eh|ех|ен)\s*\d/.test(q)||!/[\p{L}]{2}/u.test(q)||/(.)\1{8}/u.test(q)||(!q.includes(' ') && !/[аеёиоуыэюяaeiou]/.test(q)&&q.length>5))return [];
 // Recognize everyday tasks even without a tool name. Reuse existing, localized stacks.
 const topics=[
  [/^(кино|мульт|съемк|снимать|сня[лть]|виде|видос|сценар|риелс|шортс|тикток|ютуб|movie|cinema|shoot|filma|youtube|tiktok|reel)/,'фильм'],
  [/^(записать|разговор|расшифр|диктофон|продикт|транскри|transcri|dicta|dictio)/,'диктовка'],
  [/^(речь|читать|прочита|начита|озвуч|дубляж|narrat|dublaj)/,'озвучка'],
  [/^(песн|мелоди|музык|шум|music|muzic|podcast|подкаст)/,'звук'],
  [/^(визитк|магазин|витрин|портфолио|страничк|визиточ|лендос|businesscard|portofoliu|portfolio|magazin)/,'сайт для телефона'],
  [/^(фото|картин|рисун|изображ|логотип|баннер|афиш|красив|красот|оформ|photo|imagin|image|picture|foto|logo|poster)/,'дизайн'],
  [/^(заявк|заказ|звонк|звонок|лид|заказчик|контакт|дилер|база|учет|orders?|leads?|comenz|cerer|evident)/,'CRM'],
  [/^(продвиж|рекла|покупател|клиент|привле|пост|контент|соцсет|инстаг|прода|продав|продам|бренд|раскрут|промо|smm|insta|facebook|brand|promov|social|customers?|client|sell|attract|promot)/,'реклама'],
  [/^(бот|чат|мессендж|ватсап|вотсап|телег|отвеч|ответы|сообщени|переписк|поддержк|консультант|whats|chat|mesaj|raspund|reply)/,'чат бот'],
  [/^(робот|автоматиз|автоматич|рутин|соедин|связать|синхрон|автоответ|automat|connect|sync|conect)/,'интеграция'],
  [/^(цен[аыу]|деньг|бюджет|бухгал|табли|цифр|прибыл|смет|трат|затрат|стоимост|доход|расход|оплат|отчет|отч[её]т|график|счет|анализ|посчита|расчет|зарплат|выгод|cost|pret|financ|budget|buget|price|report|raport|sales|bani|money)/,'анализ данных'],
  [/^(презентац|слайд|доклад|показать|демонстр|presentation|prezentar|slide|demo)/,'демонстрация видео'],
  [/^(текст|письм|написа|сочин|редакт|перевод|перевес|объявлен|почт|рассыл|формулир|резюме|описан|стать|книг|поздрав|напиш|mail|text|write|writin|scrie|traduc|translat|letter)/,'письмо'],
  [/^(файл|папк|каталог|хран|сохран|поиск|найти|договор|библиотек|бэкап|бекап|копи|истори|знани|заметк|пдф|отскан|file|folder|backup|library|bibliotec|fisier|dosar|notes?|search|caut)/,'документы'],
  [/^(план|бизнес|идеи|идея|запуск|придум|организ|проект|нача|стратег|поряд|разобр|сложн|процесс|управл|расписан|работ|улучш|productiv|plan|project|proiect|ordine|business|afacer|organiz|idea|idee)/,'техническое задание'],
  [/^(компьютер|виндо|пк$|ноутбук|тормоз|ускорить|завис|чистка|очистить|computer|pc$|laptop)/,'windows'],
  [/^(исправ|почин|полом|баг|ошиб|сбой|провер|broken|bug|error|eroar|repar)/,'тест'],
  [/^(програм|прилож|код$|сервис|софт|разработ|app$|aplicati|code|software)/,'написать код'],
  [/^(ии$|нейросет|искусствен|интеллект|модель|ассист|ai$|gpt|llm)/,'помощник']
 ];
 function related(result){
  if(!result.length)return group('start');
  return Object.assign(result,{kind:'related',topic:tr('По вашей теме','Pe această temă','Related tools'),note:tr('Подбор по близкой теме. Перед началом проверь, подходят ли инструменты для этой задачи.','Verifică dacă instrumentele sugerate se potrivesc sarcinii.','Check that the related tools suit the actual task first.')});
 }
 if(/карт[ау] де визит|carte de vizita|business card|визитн.*карточ/.test(q))return related(matchStack('сайт для телефона',items,lang));
 if(/больше клиент|больше заказ|новых клиент|привле.*лид|more clients|mai multi clienti/.test(q))return related(matchStack('реклама',items,lang));
 if(study||hit(/^(учиться|объясн|обуч|изуч|науч|понять|курс|school|explain|explic)/))return group('study');
 for(const [pattern,seed] of topics)if(hit(pattern))return related(matchStack(seed,items,lang));
 // One insertion, deletion, substitution or adjacent swap, restricted to comparable terms.
 function near(a,b){
  if(a===b)return true;
  if(Math.min(a.length,b.length)<4||Math.max(a.length,b.length)<5||Math.abs(a.length-b.length)>1||Math.max(a.length,b.length)>32)return false;
  if(a.length>b.length)return near(b,a);
  let i=0;while(i<a.length&&a[i]===b[i])i++;
  if(a.length!==b.length)return a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
 }
 const tokens=[...new Set(words.filter(w=>w.length>=3&&!/^(хочу|нужно|надо|сдела|созда|помог|пожалуй|чтобы|мне|как$|для$|или$|из$|это$|нужн|можно|какой|нибудь|совет|какая|свою|будет|есть|мой$|моя$|мои$|какой|через|make|want|help|create|with|the$|for$|how$|vreau|pentru|fac$)/.test(w)))].slice(0,28);
 for(const w of tokens)for(const term of ['архив','память','фильм','видео','диктовка','реклама','таблица','дизайн','документы','интеграция','маркетинг','текст','презентация','archive','memory','movie','film','memorie','arhiva','website']){
  if(w!==term&&near(w,term))return smartMatch(term,items,lang);
 }
 const stem=w=>w.replace(/(?:иями|ами|ями|ого|ому|ой|ей|ах|ях|ов|ев|ом|ем|ая|ые|ый|ие|ую|ть|а|у|ом|ы|и|е|я|ing|ed|s)$/,'');
 const scores=[];
 if(tokens.length)for(const x of items){
  const titles=[x.name,x.id,...(x.aliases||[])].map(clean), hints=[...Object.values(x.tasks||{}).flat(),...Object.values(x.stackProfile?.queries||{}).flat()].map(clean);
  const names=titles.flatMap(s=>s.split(' ')),terms=hints.flatMap(s=>s.split(' '));
  let score=0;
  for(const w of tokens){
   const base=stem(w);
   if(titles.some(s=>near(w,s))&&w.length>=5)score+=12;
   else if(names.includes(w))score+=7;
   else if(terms.includes(w))score+=w.length>=5?4:2;
   else if(base.length>=4&&terms.some(t=>stem(t)===base))score+=4;
   else if(w.length>=6&&terms.some(t=>near(w,t)))score+=3;
  }
  if(score>=4)scores.push({x,score});
 }
 scores.sort((a,b)=>b.score-a.score);
 if(scores.length){
  const chosen=scores.filter(v=>v.score>=.7*scores[0].score).slice(0,3);
  return related(chosen.map(({x})=>({id:x.id,role:x.stackProfile?.role?.[lang]||tr('По теме','Sugestie','Related tool'),why:x.stackProfile?.why?.[lang]||x.tasks?.[lang]?.[0]||x.name})));
 }
 return group('start');
}

const {items,topics,nav,promptTemplate,artwork,logo}=window.EH_PUBLIC;
const params=new URLSearchParams(location.search);
const live=location.protocol.startsWith('http')&&location.pathname.startsWith('/EVECTUM-Hub/');
const localeAtLoad=['ru','en','ro'].includes(params.get('lang'))?params.get('lang'):document.documentElement.lang;
const storageKey='evectum.hub.saved.v1', previewKey='evectum.optics.saved.v1';

// Cache the embedded media once. Route changes reuse the same short URLs.
function compactMedia(url){
 if(!url.startsWith('data:'))return url;
 try{const bytes=Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0));
 return URL.createObjectURL(new Blob([bytes],{type:url.slice(5,url.indexOf(';'))}))}catch{return url}
}
for(const a of items.concat(topics))a.cover=compactMedia(a.cover);
const sculpture=compactMedia(artwork),wordmark=compactMedia(logo);
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)),main=$('#main'),topbar=$('#top');
const esc=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const map=new Map(items.map(t=>[t.id,t])),topic=k=>topics.find(c=>c.id===k),mobile=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
let initialLang=localeAtLoad;
if(!live&&!params.has('lang'))try{const l=localStorage.getItem('optics.lang');if(['ru','ro','en'].includes(l))initialLang=l}catch{}
let L=initialLang,saved=new Set(),task='',noticeTimer,flowTimer,flow=0,playing=false,storeOk=true,heroValue='',shelfX=0,moveTimer,view=mobile.matches?'list':'grid',sort='best';
try{saved=new Set(JSON.parse(localStorage.getItem(live?storageKey:previewKey)||'[]').filter(v=>map.has(v)))}catch{storeOk=false}
const stepKey=(live?storageKey:previewKey)+'.steps.v2';
let steps={};
try{const data=JSON.parse(localStorage.getItem(stepKey)||'{}');for(const id of saved){if([0,1,2].includes(data?.[id]))steps[id]=data[id]}}catch{}
function rememberStep(){if(state.page==='guide'&&saved.has(state.id)&&steps[state.id]!==flow){steps[state.id]=flow;writeSteps()}}
function writeSteps(){try{localStorage.setItem(stepKey,JSON.stringify(steps))}catch{storeOk=false}}
const t=(ru,en,ro)=>({ru,en,ro})[L], val=o=>o[L]||o.en;
const paths={
home:'M3 10l9-7.5 9 7.5v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
search:'M18.4 10.5a7.9 7.9 0 1 1-15.8 0 7.9 7.9 0 1 1 15.8 0M16.4 16.4L22 22',
bookmark:'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.8L5 21Z',
right:'M4 12h16m-7-7 7 7-7 7',left:'M20 12H4m7 7-7-7 7-7',next:'m9 5 7 7-7 7',prev:'m15 5-7 7 7 7',down:'m6 9 6 6 6-6',close:'M5 5l14 14M19 5 5 19',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5.4 5.8-5.4 14.2 0 20 5.4-5.8 5.4-14.2 0-20Z',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
topics:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
list:'M4 5h.5M4 12h.5M4 19h.5M9 5h12M9 12h12M9 19h12',
prompt:'M4 20l-1-3L15 5l4 4L7 21l-3-1Zm8-12 4 4M6 2v6M3 5h6m10 10v6m-3-3h6',
mic:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6',
video:'M3 5h13v14H3zM16 10l6-4v12l-6-4',
pen:'m3 3 13 4 2 8-3 3-8-2zM3 3l7 7m0 1.5a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0M13 20l7-7 2 2-7 7z',
ext:'M14 3h7v7M21 3 10 14M9 5H4v15h15v-5',
play:'m7 4 12 8-12 8Z',pause:'M8 4v16m8-16v16',copy:'M9 8h12v13H9zM5 16H3V3h12v1.5',
check:'m4 12 5 5L20 6',up:'M12 21V3m-7 7 7-7 7 7'};
const icon=(k)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const ids=['home','catalog','topics','saved','prompt'];
const names=()=>({home:t('Задача','Task','Sarcină'),catalog:t('Каталог','Catalog','Catalog'),topics:t('Коллекции','Collections','Colecții'),saved:t('Закладки','Saved','Salvate'),prompt:t('Промпт','Prompt','Prompt')});
const navIcons=['home','search','topics','bookmark','prompt'];
const openLabel=()=>t('Все инструменты','All tools','Toate instrumentele');
const backLabel=()=>t('Назад','Back','Înapoi');
const foundLabel=()=>t('Найдено','Results','Rezultate');
const favorite=()=>t('Сохранить инструкцию','Save guide','Salvează ghidul');
const unfav=()=>t('Убрать из закладок','Remove from saved','Șterge din salvate');
const label=(txt)=>`aria-label="${esc(txt)}" title="${esc(txt)}"`;
const counter=()=>`<span class="counter" ${saved.size?'':'hidden'}>${saved.size}</span>`;
const brand=()=>`<a href="#home" class="brand" data-route="home"><img alt="EVECTUM" src="${wordmark}"><span>Hub</span></a>`;
const routeBtn=(key,txt,cls='link')=>`<button class="${cls}" data-route="${key}">${txt}</button>`;
let state={page:'home',cat:'',q:'',id:'',scroll:0},trail=[],position=0;
const navItem=(k,dock)=>{const active=k===(state.page==='stack'?'home':state.page==='guide'?[...trail.slice(0,position)].reverse().find(x=>x&&x.page!=='guide')?.page||'catalog':state.page).replace(/^stack$/,'home');
return `<button class="${active?'active':''}" data-route="${k}" ${active?'aria-current="page"':''}>${dock||k==='prompt'?icon(navIcons[ids.indexOf(k)]):''}${dock&&k==='topics'?t('Темы','Topics','Teme'):dock&&k==='saved'?t('Закладки','Saved','Salvate'):names()[k]}${k==='saved'?counter():''}</button>`};
function chrome(){
 document.documentElement.lang=L;
 if(live){
  const cur=new URL(location.href);cur.pathname=new URL(nav[0].pages[L]).pathname;
  cur.searchParams.delete('lang');
  try{history.replaceState(history.state,'',cur.href)}catch{}
  const canonical=$('link[rel=canonical]');if(canonical)canonical.href=nav[0].pages[L];
 }
 $('.skip').textContent=t('К содержанию','Skip to content','La conținut');
 topbar.innerHTML=`<div class="head wrap">${brand()}<nav class="topnav">${ids.filter(k=>k!=='saved').map(k=>navItem(k,false)).join('')}</nav><div class="tools"><button class="round bookmark ${state.page==='saved'?'filled':''}" data-route="saved" ${label(names().saved)}>${icon('bookmark')}${counter()}</button><label class="lang">${icon('globe')}${L.toUpperCase()}${icon('down')}<select id="lang" data-control="language" aria-label="${t('Язык','Language','Limba')}">${[['ru','Русский'],['ro','Română'],['en','English']].map(([k,v])=>`<option value="${k}" ${k===L?'selected':''}>${v}</option>`).join('')}</select></label></div></div>`;
 $('#dock').innerHTML=ids.map(k=>navItem(k,true)).join('');
 $('footer').innerHTML=`<div class="wrap foot">${brand()}<div class="footlinks">${nav.slice(1).map(n=>`<a href="${esc(val(n.pages))}">${esc(val(n.name))}</a>`).join('')}</div><button data-act="up">${t('Наверх','Back to top','Sus')} ${icon('up')}</button></div><div class="wrap credit"><a href="https://evectum.online/">evectum.online</a> <span>${t('EVECTUM выпускает каталог и разрабатывает E-Voice. Остальные инструменты принадлежат их авторам.','EVECTUM publishes the catalog and develops E-Voice. Other tools belong to their respective authors.','EVECTUM publică acest catalog și dezvoltă E-Voice. Celelalte instrumente aparțin autorilor lor.')}</span></div>`;
}
function toast(s){clearTimeout(noticeTimer);const m=$('#msg');m.textContent=s;m.classList.add('visible');noticeTimer=setTimeout(()=>m.classList.remove('visible'),2400)}
const findStack=()=>t('Подобрать стек','Build my stack','Alege instrumentele');
const placeholder=()=>t('Задача, программа или EH','Task, tool or EH number','Sarcină, nume sau EH');
function searchBox(q,home=false){
 if(home)return `<form class="search taskSearch" role="search" id="search">
 <div class="queryBox">${icon('search')}<input type="search" maxlength="1200" autocomplete="off" enterkeyhint="go" id="q" data-control="query" value="${esc(q)}" placeholder="${placeholder()}" aria-label="${placeholder()}" aria-describedby="hint"><button type="button" class="clear" data-act="clear" ${q?'':'hidden'} ${label(t('Очистить','Clear','Șterge'))}>${icon('close')}</button></div>
 <button class="go" type="submit" data-control="search">${findStack()} ${icon('right')}</button><div id="suggest" class="suggest" hidden></div></form>`;

 const ph=matchMedia('(max-width:385px)').matches?t('Задача или EH','Task or EH','Sarcină sau EH'):t('Задача, название или EH','Task, tool or EH number','Sarcină, nume sau EH');
 return `<form class="search" role="search" id="search">${icon('search')}<input autocomplete="off" spellcheck="false" enterkeyhint="search" type="search" id="q" data-control="query" maxlength="1200" value="${esc(q)}" placeholder="${ph}" aria-label="${ph}"><button type="button" class="clear" data-act="clear" ${q?'':'hidden'} ${label(t('Очистить','Clear','Șterge'))}>${icon('close')}</button><button class="go" data-control="search" type="submit" ${label(t('Найти','Find','Caută'))}>${icon('right')}</button>${home?'<div class="suggest" id="suggest" hidden></div>':''}</form>`;
}
const featured=['voice','impeccable','pencil','cinetic','animation-handbook','zotero','product-design','remotion','diagram-design','fwc-swiftui-skills','voicebox','ui-skills'].filter(id=>map.has(id));
const caption=a=>val(a.tasks)[0];
function categoryCaption(kind){return ({
 documented:t('Документация','Documented','Documentat'),
 experimental:t('Экспериментальный','Experimental','Experimental'),
 candidate:t('На оценке','Under review','În evaluare'),
 product:t('Продукт','Product','Produs')
})[kind]}
function recordFacts(a){
 const fields=[[t('Зрелость','Maturity','Maturitate'),categoryCaption(a.stage)],[t('Публикация','Publication','Publicare'),t('В каталоге','Listed','În catalog')]];
 if(a.version)fields.push([t('Версия','Version','Versiune'),a.version]);
 if(a.license)fields.push([t('Лицензия','License','Licență'),a.license]);
 const note=a.verification?val(a.verification):t('В этой записи нет отдельного подтверждения запуска.','This entry does not separately confirm a test run.','Această fișă nu confirmă separat testarea programului.');
 return `<section class="facts" id="facts" tabindex="-1"><h2>${t('Сведения о программе','Tool details','Detalii despre instrument')}</h2><dl>${fields.map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><h3>${t('Что проверено','Verification','Ce s-a verificat')}</h3><p id="proof">${esc(note)}</p>
 ${a.requirements?`<h3>${t('Требования','Requirements','Cerințe')}</h3><ul>${val(a.requirements).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</section>`
}
function saveButton(a){
 const on=saved.has(a.id);
 return `<button data-save="${a.id}" class="round save ${on?'filled':''}" aria-pressed="${on}" ${label((on?unfav():favorite())+' · '+a.name)}>${icon('bookmark')}</button>`
}
const art=a=>`<div class="art"><img loading="lazy" decoding="async" src="${a.cover}" alt=""></div>`;
function card(a){
 return `<article class="card"><a href="#guide/${a.id}" data-guide="${a.id}">${art(a)}<h3>${esc(a.name)}</h3>${a.stage==='experimental'?`<span class="experimental">${categoryCaption(a.stage)}</span>`:''}<p>${esc(caption(a))}</p></a>${saveButton(a)}</article>`
}
function topicList(){return `<div class="topics">${topics.map(c=>`<button class="topic" data-cat="${c.id}"><img src="${c.cover}" alt="" loading="lazy"><b>${esc(val(c.name))}</b><small>${c.tools.length}</small>${icon('next')}</button>`).join('')}</div>`}
function home(){
 const examples=[['pen',t('Сайт для iPhone','iPhone site','Site mobil')],['video',t('Видео','Video','Video')],['mic',t('Диктовка','Dictation','Dictare')]];
 return `<div class="hero"><div class="stage" aria-hidden="true"><div class="sculpt"><img fetchpriority="high" alt="" src="${sculpture}"></div></div>
 <div class="wrap"><div class="lead"><h1>${t('Что хотите','What will','Ce vrei')} <span>${t('сделать?','you create?','să creezi?')}</span></h1>
 <p class="info" id="hint">${t('Подберём стек из '+items.length+' программ и составим промпт для агента.','Find your stack from '+items.length+' tools and get a prompt for your agent.','Alegem din '+items.length+' de instrumente și pregătim un prompt pentru agent.')}</p>
 ${searchBox(heroValue,true)}
 <div class="tagrow">${examples.map(([i,v])=>`<button class="chip" data-query="${v}">${icon(i)}${v}</button>`).join('')}</div></div></div></div>
 <div class="wrap"><section class="block"><div class="heading"><h2>${t('Выбор EVECTUM','EVECTUM picks','Selecția EVECTUM')}</h2><div class="buttons">${routeBtn('catalog',t('Все ','All ','Toate ')+items.length+icon('right'))}<button class="round" data-act="prev" ${label(t('Предыдущие','Previous','Înapoi'))}>${icon('prev')}</button><button class="round" data-act="next" ${label(t('Следующие','Next','Înainte'))}>${icon('next')}</button></div></div>
 <div class="shelf" tabindex="0" role="region" aria-label="EVECTUM">${featured.map(id=>card(map.get(id))).join('')}</div></section>
 <div class="section-break"></div><section class="block"><div class="heading"><h2>${names().topics}</h2>${routeBtn('topics',t('Все ','All ','Toate ')+topics.length+icon('right'))}</div>${topicList()}</section></div>`
}
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/и\u0306/g,'й').replace(/\p{M}/gu,'').replace(/ё/g,'е').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const packed=s=>norm(s).replaceAll(' ','');
const terms=items.map(x=>({x,key:packed(x.name),code:packed(x.catalogId),aliases:x.aliases.map(packed),profile:x.stackProfile?[...Object.values(x.stackProfile.queries),...Object.values(x.tasks)].flat().map(norm):[],txt:norm([x.name,...x.aliases,...Object.values(x.tasks).flat(),...Object.values(x.description)].join(' '))}));
const intents=[
 [/диктов|надикт|голос в текст|расшифров|voice to text|dictat|dictar|диктовать|микрофон|распозна.*реч|speech to text/,['voice','voicebox']],
 [/сайт|лендинг|веб дизайн|web design|design web|website|landing|редизайн|интерфейс|design site/,['impeccable','product-design','awesome-design-md','pencil','ui-skills','build-web-apps','animation-handbook','taste-skill','stitch-skills']],
 [/iphone|swift|айфон|\bios\b/,['fwc-swiftui-skills','build-ios-apps','product-design','impeccable']],
 [/видео|ролик|video|film|clip/,['cinetic','remotion','hyperframes','drama','video-director','autoclip','huashu-motion']],
 [/анимаци|motion|animat/,['animation-handbook','cinetic','rossark-motion','remotion','radiant']],
 [/pdf|стать|citat/,['zotero','explainroo']],
 [/диза[ий]н|design/,['impeccable','pencil','product-design','awesome-design-md','ui-skills','taste-skill']]
];
function results(q,cat,onlySaved=false){
 let query=norm(q),tight=packed(q),words=query.split(' ').filter(s=>s.length>1);
 const code=tight.match(/^(?:eh|ен|ех)?(\d{1,6})$/),lookup=code?'eh'+code[1].padStart(6,'0'):'';
 let goal=intents.find(([r])=>r.test(query))?.[1]||[];
 const filtered=terms.filter(a=>(!onlySaved||saved.has(a.x.id))&&(!cat||a.x.categories.includes(cat)));
 return filtered.map((a,i)=>{
 let rank=goal.indexOf(a.x.id),score=!query?1:lookup?(a.code===lookup?100:0):a.key===tight?150:a.aliases.includes(tight)?135:a.profile.includes(query)?130:a.key.startsWith(tight)?120:rank>=0?110-rank:a.key.includes(tight)?90:a.txt.includes(query)?75:words.length&&words.every(w=>a.txt.includes(w))?45:0;
 return {a:a.x,score,i}}).filter(e=>e.score).sort((a,b)=>sort==='az'?a.a.name.localeCompare(b.a.name,L):sort==='id'?a.a.catalogId.localeCompare(b.a.catalogId):b.score-a.score||a.i-b.i).map(e=>e.a)
}
function suggest(){
 const el=$('#suggest');if(!el)return;
 let str=$('#q').value;heroValue=str;el.hidden=!str.trim();if(el.hidden)return;
 const v=packed(str),matches=v?results(str,'').filter(a=>packed(a.name).startsWith(v)||/^(?:eh|ен|ех)?\d{1,6}$/.test(v)):[];
 if(!matches.length){el.hidden=true;return}
 el.innerHTML=matches.slice(0,3).map(a=>`<button type="button" data-guide="${a.id}"><img alt="" src="${a.cover}">${esc(a.name)}<small>${a.catalogId}</small></button>`).join('')
}
function catalog(isSaved){
 let c=topic(state.cat);
 const title=c?val(c.name):isSaved?names().saved:openLabel();
 return `<div class="wrap page">${c?back():''}<h1 id="listTitle">${esc(title)}</h1>${c?`<p class="info">${esc(val(c.description))}</p><a class="stageLink" href="${esc(val(c.pages))}">${t('Открыть коллекцию','Full collection','Colecția completă')} ${icon('ext')}</a>`:''}
 ${searchBox(state.q)}
 <div class="chips">${[{id:'',name:{ru:'Все',ro:'Toate',en:'All'}},...topics].map(x=>`<button data-filter="${x.id}" class="${state.cat===x.id?'active':''}" aria-pressed="${state.cat===x.id}">${esc(val(x.name))}</button>`).join('')}</div>
 <div class="filterline"><span id="total" role="status"></span><div class="tools"><select id="sort" aria-label="${t('Сортировка','Sort','Sortează')}">${[['best',t('По запросу','Relevance','Relevanță')],['az',t('По алфавиту','Name','Alfabetic')],['id',t('По номеру EH','EH number','Număr EH')]].map(([id,name])=>`<option value="${id}" ${id===sort?'selected':''}>${name}</option>`).join('')}</select>
 ${['grid','list'].map(k=>`<button data-view="${k}" class="round ${view===k?'active':''}" aria-pressed="${view===k}" ${label(k==='grid'?t('Плитка','Grid','Grilă'):t('Список','List','Listă'))}>${icon(k)}</button>`).join('')}</div></div>
 <div id="matches"></div></div>`
}
function syncFilters(){
 if(!live||!['catalog','saved'].includes(state.page))return;
 const u=new URL(location.href);
 for(const [k,v] of Object.entries({q:state.q,collection:state.cat,saved:state.page==='saved'?'1':'',layout:view,product:'',section:'',returnTo:'',limit:''})){
  if(v)u.searchParams.set(k,v);else u.searchParams.delete(k)
 }
 if(u.href!==location.href)try{history.replaceState(history.state,'',u.href)}catch{}
}
function fill(){
 if(!$('#matches'))return;
 syncFilters();
 const isSaved=state.page==='saved',emptySaved=isSaved&&!saved.size,arr=results(state.q,state.cat,isSaved);
 // Preserve filters and bookmarks, never substitute a missing literal EH number.
 let heading=foundLabel(),action='';
 const request=state.q.trim();
 if(request && !isSaved && !state.cat){
  const picks=smartMatch(request,items,L);
  if(picks.length){
   const allPicks=picks.map(row=>map.get(row.id)).filter(Boolean);
   if(!arr.length || picks.choices?.length){
    const combined=[...new Set([...allPicks,...arr])];
    if(sort==='az')combined.sort((a,b)=>a.name.localeCompare(b.name,L));
    if(sort==='id')combined.sort((a,b)=>a.catalogId.localeCompare(b.catalogId));
    arr.splice(0,arr.length,...combined);
    heading=picks.topic||t('По вашей теме','Related tools','Pe această temă');
   }
   action=`<div class="tagrow"><button type="button" class="chip" data-query="${esc(request)}">${findStack()} ${icon('right')}</button></div>`;
  }
 }
 $('#total').textContent=heading+' · '+arr.length;
 $('#matches').innerHTML=arr.length?`${action}<div class="grid ${view}">${arr.map(card).join('')}</div>`:`<div class="empty">${icon(emptySaved?'bookmark':'search')}<h2>${emptySaved?t('Пока ничего не сохранено','Nothing saved yet','Nu ai salvat nimic încă'):t('Ничего не найдено','No results','Niciun rezultat')}</h2><p>${emptySaved?t('Нажмите на закладку на обложке, чтобы вернуться к инструменту позже.','Use the bookmark on a cover to keep a tool here.','Apasă pe marcajul de pe copertă ca să salvezi un instrument.'):t('Попробуйте другое название или сбросьте фильтры.','Try a different name or clear the filters.','Încearcă alt nume sau elimină filtrele.')}</p>${emptySaved?routeBtn('catalog',openLabel(),'primary'):`<button class="primary" data-act="reset">${t('Сбросить фильтры','Reset filters','Șterge filtrele')}</button>`}</div>`
}
function back(){return `<button class="back" data-act="back">${icon('left')}${backLabel()}</button>`}
function collections(){return `<section class="wrap page"><h1>${names().topics}</h1><p class="info">${t('Выберите направление, чтобы увидеть подходящие инструменты.','Choose a topic to see the tools in it.','Alege un domeniu ca să vezi instrumentele potrivite.')}</p>${topicList()}</section>`}
function detail(a){
 const f=val(a.firstUse),cat=topic(a.categories.includes(state.cat)?state.cat:a.categories[0]);
 const full=t('Полное руководство','Full guide','Ghid complet'),source=t('Первоисточник','Original source','Sursa oficială');
 const block=(title,body)=>`<details><summary>${title}${icon('down')}</summary><p>${esc(body)}</p></details>`;
 return `<div class="wrap page detail">${back()}
 <section class="split"><div style="position:relative">${art(a)}${saveButton(a)}</div>
 <div><h1>${esc(a.name)}</h1><div class="sub"><span>${a.catalogId}</span><button data-cat="${cat.id}">${esc(val(cat.name))}</button></div>
 <p class="description">${esc(val(a.description))}</p><a class="stageLink" href="#facts" data-act="facts">${categoryCaption(a.stage)} · ${t('Что проверено','Verification','Verificare')} ${icon('down')}</a>
 <div class="actions"><button class="primary" data-act="start">${t('Как начать','Get started','Primii pași')}${icon('down')}</button><a class="ghost btn" rel="noopener noreferrer" target="_blank" href="${esc(a.source.url)}">${source}${icon('ext')}</a></div></div></section>
 <article class="article" id="guide" tabindex="-1">
 <div class="guidehead">${back()}<span>${a.catalogId}</span></div>
 <h2>${esc(a.name)}</h2>
 ${guideControls(a)}${a.id==='voice'?voiceDemo():''}<h3>${t('Что понадобится','What you need','De ce ai nevoie')}</h3><p>${esc(f.needs)}</p>
 <h3>${t('Подготовка','Setup','Pregătire')}</h3><p>${esc(f.start)}</p>
 <div class="example"><h3>${t('По шагам','Walkthrough','Pas cu pas')}</h3><div class="track">${f.steps.map((s,i)=>`<button data-step="${i}" aria-label="${t('Шаг','Step','Pasul')} ${i+1}">${i+1}</button>`).join('')}<button data-act="play"></button></div><div class="step" aria-live="polite"></div><p class="disclaimer">${t('Демонстрация действий. Программа не запускается.','Illustrative steps only. This does not run the software.','Exemplu ilustrativ. Programul nu pornește.')}</p></div>
 <div class="example"><h3>${t('Пример задачи','Example','Exemplu')}</h3><p>${esc(f.input)}</p><h3>${t('Ожидаемый результат','Expected result','Rezultatul așteptat')}</h3><p>${esc(f.expected)}</p></div>
 ${recordFacts(a)}
 ${block(t('Как проверить готовность','Check your setup','Cum verifici dacă este gata'),f.ready)}
 ${block(t('Если не получилось','Troubleshooting','Dacă nu funcționează'),f.help)}
 ${block(t('Совет','Tip','Sfat'),val(a.advice))}
 <div class="actions"><a class="btn primary" target="_blank" rel="noopener noreferrer" href="${esc(val(a.pages))}">${full}${icon('ext')}</a><button class="ghost" data-act="back">${backLabel()}</button></div></article>
 <section class="block"><div class="heading"><h2>${t('По этой теме','Related tools','Din aceeași colecție')}</h2></div><div class="shelf">${cat.tools.filter(x=>x!==a.id&&map.has(x)).slice(0,4).map(x=>card(map.get(x))).join('')}</div></section></div>`
}
function showStep(){
 clearTimeout(flowTimer);
 if(!$('.step'))return;
 const a=map.get(state.id),f=val(a.firstUse);
 all('[data-step]').forEach((el,i)=>{el.classList.toggle('active',i===flow);el.setAttribute('aria-pressed',String(i===flow))});
 let play=$('[data-act=play]'),txt=playing?t('Пауза','Pause','Pauză'):t('Показать шаги','Play steps','Arată pașii');
 play.innerHTML=icon(playing?'pause':'play');play.title=txt;play.setAttribute('aria-label',txt);
 rememberStep();const p=$('.step');p.innerHTML=`<p>${esc(f.steps[flow])}</p>`;
 if(!reduced.matches)p.firstElementChild.animate([{opacity:.3,transform:'translateX(12px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
 if(playing)flowTimer=setTimeout(()=>{if(flow<2)flow++;else playing=false;showStep()},Math.max(4400,f.steps[flow].length*57));
}
function stackTitle(){return t('Ваш стек','Your stack','Setul tău')}
function instruction(on){return on?t('Инструкция сохранена','Guide saved','Ghid salvat'):t('Сохранить инструкцию','Save guide','Salvează ghidul')}
function downloadLabel(){return t('Скачать TXT','Download TXT','Descarcă TXT')}
function guideControls(a){
 const on=saved.has(a.id);
 return `<div class="guideTools"><button class="primary keep" data-save="${a.id}" aria-pressed="${on}">${icon(on?'check':'bookmark')}${instruction(on)}</button><button class="ghost" data-act="download">${downloadLabel()}</button></div>`
}
function downloadGuide(){
 const a=map.get(state.id),f=val(a.firstUse);
 const text=['EVECTUM Hub   /   '+a.catalogId+'   /   '+a.name,val(a.description),t('Что понадобится','What you need','De ce ai nevoie'),f.needs,t('Подготовка','Setup','Pregătire'),f.start,...f.steps.map((s,i)=>(i+1)+'. '+s),t('Пример','Example','Exemplu'),f.input,f.expected,t('Проверка','Check','Verificare'),f.ready,t('Если не получилось','Troubleshooting','Dacă nu funcționează'),f.help,val(a.advice),val(a.pages),a.source.url].join('\n\n');
 try{
 const aLink=document.createElement('a'),url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}));
 aLink.href=url;aLink.download=a.catalogId+'-'+a.id+'-'+L+'.txt';
 document.body.append(aLink);aLink.click();aLink.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
 }catch{toast(t('Не удалось скачать файл. Добавьте инструкцию в закладки.','Download failed. Save the guide instead.','Descărcarea a eșuat. Salvează ghidul.'))}
}
function agentCommand(q,rows){
 const tools=rows.map(({id,role,why},i)=>{
 const a=map.get(id);return (i+1)+'. '+a.name+' ('+a.catalogId+') — '+role+'\n'+why+'\n'+val(a.pages)+'\n'+a.source.url
 }).join('\n\n');
 return [
 t('ЗАДАЧА','TASK','SARCINĂ')+'\n'+q,
 t('Помоги выполнить задачу. Ниже предложены программы из EVECTUM Hub. Сначала проверь документацию авторов и доступность каждого инструмента. Замени недоступные подходящими аналогами и объясни выбор.','Help me complete this task. These tools are suggestions from EVECTUM Hub. Check the official documentation and availability of each one. Explain any substitutions.','Ajută-mă să îndeplinesc sarcina. Instrumentele de mai jos sunt sugestii din EVECTUM Hub. Verifică documentația autorilor și disponibilitatea fiecăruia. Explică orice înlocuire.'),
 tools,
 t('Собери рабочий результат по шагам. Проверь основной сценарий, ошибки и возврат. Покажи результат, способ проверки и ограничения. Отдели реальные запуски от предположений.','Build the requested result step by step. Check the core flow, error handling and return path. Show the result, verification steps and limitations. Distinguish actual runs from assumptions.','Realizează sarcina pas cu pas. Verifică fluxul principal, erorile și revenirea. Arată rezultatul, verificările și limitele. Separă testele efectuate de presupuneri.'),
 t('Без моего отдельного согласия не устанавливай программы, не публикуй, не отправляй данные и не меняй рабочие системы. Прежде чем что-либо менять вовне, покажи точное превью и дождись подтверждения. После выполнения проверь результат.','Do not install software, publish, send data or modify live systems without my separate approval. Show an exact preview and wait for confirmation before external changes. Verify the result afterwards.','Nu instala aplicații, nu publica, nu trimite date și nu modifica sistemele active fără acordul meu separat. Arată o previzualizare exactă și așteaptă confirmarea înainte de schimbări externe. Verifică rezultatul după aceea.')
 ].join('\n\n')
}
function stackView(){
 const q=state.q,rows=smartMatch(q,items,L,state.meaning);
 const goBack=`<button class="back" data-act="back">${icon('left')}${t('К задаче','Back to task','La sarcină')}</button>`;
 if(!rows.length)return `<section class="wrap page stackpage">${goBack}<h1>${t('Стек не найден','No stack found','Nu am găsit un set')}</h1><p class="info">${esc(q)}</p><p>${t('Опишите, что должно получиться. Например, «Сайт для автосервиса» или «Видео с субтитрами».','Name the result you need. Try “Car repair website” or “Video with subtitles”.','Descrie rezultatul dorit. Încearcă „Site pentru service auto” sau „Video cu subtitrări”.')}</p><div class="actions"><button class="primary" data-act="back">${t('Изменить задачу','Edit task','Modifică sarcina')}</button>${routeBtn('catalog',openLabel())}</div></section>`;
 const n=rows.length;
 const li=rows.map(({id,role,why},i)=>{
 const a=map.get(id);
 return `<li class="stackitem"><a href="#guide/${id}" data-guide="${id}" data-instruction="1"><img src="${a.cover}" alt=""><span class="stackmeta"><span class="stackrole">${String(i+1).padStart(2,'0')} · ${esc(role)}</span><strong>${esc(a.name)}</strong></span><span class="reason">${esc(why)}</span><span class="readguide">${t('Инструкция','Open guide','Deschide ghidul')} ${icon('next')}</span></a>${saveButton(a)}</li>`
 }).join('');
 return `<section class="wrap page stackpage">${goBack}
 <div class="stackgrid"><div class="brief"><h1>${esc(rows.topic||stackTitle())}</h1><p class="briefq">${esc(q)}</p>
 ${rows.choices?.length>1?`<div class="tagrow">${rows.choices.map(([key,label])=>`<button class="chip" data-meaning="${key}" aria-pressed="${key===rows.selected}">${key===rows.selected?'✓ ':''}${esc(label)}</button>`).join('')}</div>`:''}
 ${rows.selected==='zip'?`<p class="info">${esc(rows.note)}</p>`:''}
 <div class="composer"><button class="primary promptcopy" data-act="copy">${icon('copy')}${t('Скопировать промпт','Copy prompt','Copiază promptul')}</button>
 <details id="generated" ${state.expanded?'open':''}><summary>${t('Команда для агента','Agent instructions','Comanda pentru agent')} ${icon('down')}</summary><textarea readonly id="output" lang="${L}" aria-label="${t('Промпт','Prompt','Prompt')}">${esc(agentCommand([q,rows.topic,rows.note].filter(Boolean).join('\n'),rows))}</textarea><button class="ghost" data-act="select">${t('Выделить весь текст','Select all','Selectează tot')}</button></details></div>
 <p class="privacy">${t('Вставьте промпт в чат с агентом. Он проверит, какие программы доступны.','Paste the prompt into your agent chat to check which tools are available.','Lipește promptul în chatul cu agentul ca să verifice ce instrumente sunt disponibile.')}</p>
 </div>
 <div class="stackresults"><h2>${t('Программы','Tools','Instrumente')} <span>${n}</span></h2><ol class="stacklist">${li}</ol>
 <div class="actions">${routeBtn('catalog',openLabel()+icon('right'))}</div></div></div></section>`
}

const sample=()=>t('Переделай главную EVECTUM Hub для iPhone. Посетитель описывает задачу, получает стек программ и промпт для агента, открывает и сохраняет инструкцию.','Redesign EVECTUM Hub for iPhone. Help visitors get a tool stack and agent prompt for their task, then open and save a guide.','Refă pagina EVECTUM Hub pentru iPhone. Ajută vizitatorii să aleagă instrumentele și să obțină o comandă pentru agent, să consulte ghidul și să îl salveze.');
function compose(){
 return `<section class="wrap page comp"><h1>${t('Промпт для дизайна','Design prompt','Prompt pentru design')}</h1>
 <p class="info">${t('Опишите задачу. Скопируйте готовый промпт и вставьте в чат с ИИ.','Describe the task, then copy the complete Russian prompt to your AI chat.','Descrie sarcina și copiază promptul în rusă în conversația cu IA.')}</p>
 <label for="task"><strong>${t('Ваша задача','Your task','Sarcina ta')}</strong></label>
 <textarea id="task" rows="4" placeholder="${esc(sample())}">${esc(task)}</textarea>
 <div class="actions"><button class="primary promptcopy" data-act="copy">${icon('copy')}${t('Скопировать промпт','Copy prompt','Copiază promptul')}</button>
 <button class="ghost" data-act="example">${t('Взять пример','Use example','Folosește exemplul')}</button><button class="link" data-act="clean">${t('Очистить','Clear','Șterge')}</button></div>
 <p class="disclaimer">${t('Задача остаётся в этой вкладке. Данные никуда не отправляются.','Your task stays in this tab. No data is sent.','Sarcina rămâne în această filă. Nu se trimite nimic.')}</p>
 <details id="generated"><summary>${t('Текст промпта','Full prompt','Textul promptului')} · RU ${icon('down')}</summary><textarea readonly id="output" lang="ru" aria-label="Prompt"></textarea><button class="ghost" data-act="select">${t('Выделить весь текст','Select all','Selectează tot')}</button></details>
 <section class="block"><div class="heading"><h2>${t('Инструменты из промпта','Tools in the prompt','Instrumente din prompt')}</h2></div><div class="grid list">${['impeccable','product-design','animation-handbook','awesome-design-md','fwc-swiftui-skills'].filter(id=>map.has(id)).map(id=>card(map.get(id))).join('')}</div></section></section>`
}
function updateTask(){
 task=$('#task').value;$('#output').value=task.trim()?promptTemplate.replace('{{ЗАДАЧА}}',()=>task.trim()):promptTemplate;
 $('[data-act=copy]').disabled=!task.trim();$('[data-act=clean]').disabled=!task.length;
 $('[data-act=example]').hidden=!!task.trim()
}
function selectPrompt(){$('#generated').open=true;$('#output').focus();$('#output').select();$('#output').setSelectionRange(0,$('#output').value.length)}
async function copyTask(){
 const str=$('#output').value;let copied=false;
 try{await navigator.clipboard.writeText(str);copied=true}catch{if(!$('#output'))return;selectPrompt();try{copied=document.execCommand('copy')}catch{}}
 if(copied&&$('[data-act=copy]')){
 const btn=$('[data-act=copy]'),prev=btn.innerHTML;
 if(!btn.dataset.copied){btn.dataset.copied='1';btn.innerHTML=icon('check')+t('Скопировано','Copied','Copiat');setTimeout(()=>{btn.innerHTML=prev;delete btn.dataset.copied},1900)}
 }
 toast(copied?t('Промпт скопирован','Prompt copied','Prompt copiat'):t('Текст выделен. Выберите «Скопировать».','Text selected. Choose Copy.','Text selectat. Alege Copiază.'))
}
function fit(){if($('#q'))$('#q').placeholder=state.page==='home'?placeholder():matchMedia('(max-width:385px)').matches?t('Задача или EH','Task or EH','Sarcină sau EH'):t('Задача, название или EH','Task, tool or EH number','Sarcină, nume sau EH');if($('.hero'))document.body.style.setProperty('--sky',Math.ceil(topbar.offsetHeight+$('.hero').offsetHeight+52)+'px')}
function shelfButtons(){
 let s=$('.home .shelf');if(!s)return;
 $('[data-act=prev]').disabled=s.scrollLeft<=2;
 $('[data-act=next]').disabled=s.scrollLeft>=s.scrollWidth-s.clientWidth-2;
}
function render(animate=true,restore=false){
 cancelDemo();
 clearTimeout(flowTimer);playing=false;
 document.body.classList.toggle('home',state.page==='home');
 const a=map.get(state.id);document.title=(a?a.name:names()[state.page]||stackTitle())+' · EVECTUM Hub';
 chrome();
 switch(state.page){
 case 'home':main.innerHTML=home();break;
 case 'stack':main.innerHTML=stackView();break;
 case 'topics':main.innerHTML=collections();break;
 case 'catalog':case 'saved':main.innerHTML=catalog(state.page==='saved');fill();break;
 case 'guide':main.innerHTML=detail(a);if(a.id==='voice')setDemo(0);flow=state.step??steps[a.id]??0;showStep();break;
 case 'prompt':main.innerHTML=compose();updateTask();break
 }
 fit();
 const rail=$('.home .shelf');if(rail){rail.scrollLeft=restore?shelfX:0;shelfButtons();rail.addEventListener('scroll',()=>{shelfX=rail.scrollLeft;shelfButtons()},{passive:true})}
 const filter=$('.chips .active');if(filter)filter.parentElement.scrollLeft=filter.offsetLeft-filter.parentElement.offsetLeft-5;
 if(animate&&!reduced.matches&&main.querySelector('.page')){
 const section=main.querySelector('.split')||main.querySelector('.page');
 const distance=Math.max(0,section.offsetLeft-8);
 section.animate([{transform:'translateX('+(restore?-Math.min(14,distance):Math.min(26,distance))+'px)',opacity:.62},{transform:'translateX(0)',opacity:1}],{duration:state.page==='guide'?320:230,easing:'cubic-bezier(.2,.8,.16,1)'})
 }
 main.focus({preventScroll:true});scrollTo({top:restore?state.scroll:0,behavior:'instant'});
 if(state.page==='guide'&&state.instruction&&!restore){
 const guide=$('#guide');guide.focus({preventScroll:true});guide.scrollIntoView({block:'start',behavior:'instant'})
 }
 if(restore&&state.focus==='@query')$('#q')?.focus({preventScroll:true});else if(restore&&state.focus){const link=document.getElementById('main').querySelector('[data-guide="'+state.focus+'"]');if(link)link.focus({preventScroll:true})}
}
function snapshot(focus=''){
 trail[position]={...state,scroll:scrollY,step:flow,focus,heroValue,shelfX,sort,view,expanded:!!$('#generated')?.open};
}
function go(page,extra={}){
 snapshot(extra.origin==='query'||document.activeElement?.closest('#suggest')?'@query':extra.id||'');
 position++;trail.length=position;
 state={page,q:'',cat:'',scroll:0,id:'',...extra};
 if(page==='home'){shelfX=0}
 if(page==='catalog')sort='best';
 try{
  const u=new URL(location.href);
  for(const k of ['product','section','collection','q','saved','layout','returnTo','limit','view'])u.searchParams.delete(k);
  u.hash=state.id?'guide/'+state.id:page;
  history.pushState({hub:true,position},'',u.href)
 }catch{try{history.pushState({hub:true,position},'','#'+(state.id?'guide/'+state.id:page))}catch{}}
 render()
}
function restore(pos){
 
 snapshot();
 position=pos;
 state=trail[pos]||{page:'home',scroll:0,cat:'',q:'',id:''};
 heroValue=state.heroValue||'';shelfX=state.shelfX||0;sort=state.sort||'best';view=state.view||view;
 render(true,true)
}
function backOne(){
 if(state.page==='stack'&&trail[position-1]?.page==='guide'){
 go('home');$('#q').focus({preventScroll:true});return
 }
 if(position>0&&history.state?.hub&&history.state.position===position)history.back();
 else if(position>0)restore(position-1);
 else go('home')
}
addEventListener('popstate',ev=>{if(ev.state?.hub&&Number.isInteger(ev.state.position)&&trail[ev.state.position])restore(ev.state.position);else if(location.hash!=='#main')restore(0)});
try{history.scrollRestoration='manual';history.replaceState({hub:true,position:0},'')}catch{}
function save(id){
 const a=map.get(id),on=!saved.has(id);
 if(on){saved.add(id);steps[id]=state.page==='guide'&&id===state.id?flow:0}else{saved.delete(id);delete steps[id]}
 writeSteps();
 try{localStorage.setItem(live?storageKey:previewKey,JSON.stringify([...saved]))}catch{storeOk=false}
 all('.counter').forEach(el=>{el.textContent=saved.size;el.hidden=!saved.size});
 all('[data-save="'+id+'"]').forEach(el=>{
 if(el.classList.contains('keep'))el.innerHTML=icon(on?'check':'bookmark')+instruction(on);
 el.setAttribute('aria-pressed',String(on));el.classList.toggle('filled',on);el.title=(on?unfav():favorite())+' · '+a.name;el.setAttribute('aria-label',el.title);
 if(!reduced.matches)el.animate([{transform:'scale(.86)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:240})
 });
 if(state.page==='saved'){const i=all('#matches [data-save]').findIndex(el=>el.dataset.save===id);fill();const btns=all('#matches [data-save]');(btns[Math.min(i,btns.length-1)]||$('#q'))?.focus({preventScroll:true})}
 toast(on?storeOk?instruction(true):t('Сохранено в этой вкладке','Saved in this tab','Salvat în această filă'):t('Убрано из закладок','Removed from saved','Eliminat din salvate'));
}
function setCategory(k){
 state.cat=k;state.scroll=0;render(false);
 const btn=all('[data-filter]').find(el=>el.dataset.filter===k);if(btn)btn.focus({preventScroll:true})
}
function turn(dir){
 const s=$('.home .shelf');if(!s||s.children.length<2)return;const step=s.children[1].offsetLeft-s.children[0].offsetLeft;
 const dest=(Math.round(s.scrollLeft/step)+dir)*step;
 s.scrollTo({left:dest,behavior:reduced.matches?'instant':'smooth'})
}
document.addEventListener('click',e=>{
 if($('#suggest')&&!e.target.closest('.search'))$('#suggest').hidden=true;
 const b=e.target.closest('button,a');if(!b||e.metaKey||e.ctrlKey||e.shiftKey)return;
 const d=b.dataset;
 if(b.classList.contains('skip')){e.preventDefault();main.focus();return}
 if(d.route){
 e.preventDefault();
 if(d.route==='prompt'&&(state.page==='stack'||state.page==='guide'&&trail[position-1]?.page==='stack'||state.page==='home'&&heroValue.trim())){
 const v=state.page==='stack'?state.q:state.page==='guide'?trail[position-1].q:heroValue.trim();
 if(smartMatch(v,items,L).length){
 if(state.page!=='stack')go('stack',{q:v,origin:state.page==='home'?'query':''});
 const box=$('#generated');box.open=true;box.querySelector('summary').focus({preventScroll:true});box.scrollIntoView({block:'start',behavior:'instant'});return
 }}
 go(d.route);return
 }
 if(d.guide){
 e.preventDefault();const instruction=!!d.instruction||state.page==='saved';
 const enter=()=>go('guide',{id:d.guide,cat:state.cat,instruction,step:steps[d.guide]||0});
 const cover=b.querySelector('.art');
 if(!instruction&&cover&&document.startViewTransition&&!reduced.matches&&!document.hidden&&e.isTrusted){
 cover.style.viewTransitionName='cover';
 let entered=false;
 const visit=()=>{if(entered)return;entered=true;enter();$('.split .art').style.viewTransitionName='cover'};
 try{const vt=document.startViewTransition(visit);vt.finished.catch(()=>visit()).finally(()=>{const card=$('.split .art');if(card)card.style.viewTransitionName=''})}catch{visit()}
 }else enter();return
}
 if(d.save){save(d.save);return}
 if(d.cat){go('catalog',{cat:d.cat});return}
 if(d.meaning && state.page==='stack'){
  state.meaning=d.meaning; main.innerHTML=stackView();
  all('[data-meaning]').find(el=>el.dataset.meaning===d.meaning)?.focus({preventScroll:true});return
 }
 if(d.query){heroValue=d.query;go('stack',{q:d.query,origin:'query'});return}
 if('filter' in d){setCategory(d.filter);return}
 if(d.view){view=d.view;all('[data-view]').forEach(v=>{v.classList.toggle('active',v===b);v.setAttribute('aria-pressed',String(v===b))});fill();return}
 if('step' in d){playing=false;flow=Number(d.step);showStep();return}
 if(['auto','restart','settings','tap','record'].includes(d.act)){demoAction(d.act);return}
 switch(d.act){
 case 'up':scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});$('.brand').focus({preventScroll:true});break;
 case 'back':backOne();break;
 case 'clear':$('#q').value='';$('#q').dispatchEvent(new Event('input',{bubbles:true}));$('#q').focus();break;
 case 'reset':state.q='';setCategory('');break;
 case 'next':turn(1);break;
 case 'prev':turn(-1);break;
 case 'facts':e.preventDefault();$('#facts').focus({preventScroll:true});$('#facts').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});break;
 case 'start':$('#guide').focus({preventScroll:true});$('#guide').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});break;
 case 'play':if(!playing&&flow===2)flow=0;playing=!playing;showStep();break;
 case 'example':$('#task').value=sample();updateTask();$('#task').focus();break;
 case 'clean':$('#task').value='';updateTask();$('#task').focus();break;
 case 'copy':copyTask();break;
 case 'download':downloadGuide();break;
 case 'select':selectPrompt();break
 }
});
document.addEventListener('input',e=>{
 if(e.target.id==='q'){
 $('.clear').hidden=!e.target.value;
 if(state.page==='home')suggest();else{state.q=e.target.value;fill()}
 }
 if(e.target.id==='task')updateTask()
});
document.addEventListener('change',e=>{
 if(e.target.id==='lang'){
 state.expanded=!!$('#generated')?.open;state.scroll=scrollY;state.step=flow;L=e.target.value;
 if(!live)try{localStorage.setItem('optics.lang',L)}catch{}
 render(false,true);$('#lang').focus({preventScroll:true})
 }
 if(e.target.id==='sort'){sort=e.target.value;fill()}
});
document.addEventListener('submit',e=>{
 e.preventDefault();if(e.target.id!=='search')return;
 const q=$('#q').value.trim(),exact=results(q,state.cat,state.page==='saved');
 if(q&&exact[0]&&(packed(q)===packed(exact[0].name)||/^(?:eh|ен|ех)?\d{1,6}$/.test(packed(q)))){
  go('guide',{id:exact[0].id,cat:state.cat,origin:'query'});return
 }
 if(state.page==='home'){
 if(!q){$('#q').focus();toast(t('Введите задачу или выберите пример','Enter a task or choose an example','Scrie o sarcină sau alege un exemplu'));return}
 heroValue=q;go('stack',{q,origin:'query'})
 }
 else{state.q=$('#q').value.trim();fill();$('#matches').tabIndex=-1;$('#matches').focus({preventScroll:true});$('#matches').scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})}
});
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;const pop=$('#suggest');
 if(e.key==='Escape'&&pop&&!pop.hidden){e.preventDefault();pop.hidden=true;$('#q').focus();return}
 if(pop&&!pop.hidden&&e.target.closest('.search')&&['ArrowDown','ArrowUp'].includes(e.key)){
 e.preventDefault();const els=[$('#q'),...all('#suggest button')],j=els.indexOf(e.target);els[(j+(e.key==='ArrowDown'?1:-1)+els.length)%els.length].focus();return
 }
 if(e.target.matches('input,textarea,select'))return;
 if(e.key==='Escape'&&['guide','stack'].includes(state.page))backOne();
 if(e.key==='/'&&$('#q')){e.preventDefault();$('#q').focus()}
 if(e.target.matches('.home .shelf')&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
});
document.addEventListener('focusin',e=>{if($('#suggest')&&!e.target.closest('.search'))$('#suggest').hidden=true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDemo();if(document.hidden&&playing){playing=false;showStep()}});
addEventListener('resize',()=>{fit();shelfButtons()});
addEventListener('scroll',()=>topbar.classList.toggle('solid',scrollY>5),{passive:true});
const hash=location.hash.slice(1);
const incoming=map.get(params.get('product')),initialCategory=topic(params.get('collection'));
const subsection=initialCategory?.sections.find(sub=>sub.id===params.get('section'));
if(live&&incoming&&(hash==='feature'||params.get('view')==='guide'))location.replace(incoming.pages[L]);
else if(live&&!incoming&&subsection)location.replace(subsection.pages[L]);
else if(live&&initialCategory&&hash==='collection')location.replace(initialCategory.pages[L]);
if(params.get('layout')==='grid')view='grid';
if(params.get('layout')==='list')view='list';
if(ids.includes(hash))state.page=hash;else if(hash.startsWith('guide/')&&map.has(hash.slice(6))){state.page='guide';state.id=hash.slice(6)}


let demoPhase=0,demoTimers=[];
function cancelDemo(){demoTimers.forEach(clearTimeout);demoTimers=[]}
function voiceDemo(){
 return `<section class="voiceDemo"><h2>${t('Три щелчка до микрофона','Three clicks to the microphone','Trei clicuri până la microfon')}</h2>
 <p class="disclaimer">${t('Интерактивный пример для Windows. Микрофон устройства не используется.','Windows example. This demo does not access your microphone.','Exemplu pentru Windows. Demonstrația nu folosește microfonul dispozitivului.')}</p>
 <div class="desk"><button class="draft" data-act="tap"><span class="draftTop">${t('Черновик письма','Email draft','Ciornă de e-mail')}</span><span class="draftBody"></span><span class="caret"></span></button>
 <div id="micPanel" hidden><button class="round" data-act="record">${icon('mic')}</button><button class="round" data-act="settings" aria-label="${t('Меню','Menu','Meniu')}" aria-expanded="false"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button></div>
 <div id="demoMenu" hidden><button data-act="restart">${t('Повторить сначала','Start over','Reia exemplul')}</button></div></div>
 <div class="demoStatus" role="status"></div>
 <div class="actions"><button class="primary" data-act="auto">${icon('play')}${t('Показать пример','Play demo','Vezi exemplul')}</button><button class="link" data-act="restart">${t('Сначала','Restart','Reia')}</button></div>
 </section>`
}
function setDemo(i){
 const panel=$('#micPanel');if(!panel)return;
 demoPhase=i;
 const phrase=t('Встречаемся у входа в полдень.','Meet me at the entrance at noon.','Meet me at the entrance at noon.');
 $('.draftBody').textContent=i===5?phrase:'';
 const status=$('.demoStatus');
 status.textContent=i<3?t('Нажмите на черновик','Click the draft','Apasă pe ciornă')+' · '+i+' / 3':
 i===3?t('Микрофон появился. Нажмите на него для начала.','Microphone ready. Tap it to begin.','Microfonul a apărut. Apasă pentru a începe.'):
 i===4?t('Пример диктовки. Нажмите «Стоп», чтобы вставить текст.','Sample dictation. Press Stop to insert the text.','Exemplu de dictare. Apasă Stop pentru a insera textul.'):
 t('Текст вставлен в черновик.','Text inserted into the draft.','Textul a fost inserat.');
 panel.hidden=i<3;
 const r=$('[data-act=record]'),menu=$('[data-act=settings]');r.classList.toggle('rec',i===4);r.innerHTML=i===4?'<svg fill="currentColor" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>':icon('mic');
 r.setAttribute('aria-label',i===4?t('Стоп','Stop','Stop'):t('Начать пример диктовки','Start sample dictation','Începe exemplul de dictare'));
 $('#demoMenu').hidden=true;menu.setAttribute('aria-expanded','false');
 if(!reduced.matches){
 if(i>0&&i<=3)$('.caret').animate([{boxShadow:'0 0 0 3px #174dd290'},{boxShadow:'0 0 0 24px #174dd200'}],{duration:330});
 if(i===3)panel.animate([{opacity:0,transform:'translate(76px,27px) scale(.65)'},{opacity:1,transform:'translate(-3px,-1px) scale(1.02)',offset:.81},{transform:'none'}],{duration:440,easing:'cubic-bezier(.12,.65,.18,1)'});
 if(i===5)$('.draftBody').animate([{opacity:.25},{opacity:1}],{duration:300})
 }
}
function demoAction(act){
 const i=demoPhase;cancelDemo();
 if(act==='tap')setDemo(i<3?i+1:i);
 if(act==='record')setDemo(i===4?5:4);
 if(act==='auto'){setDemo(0);[180,450,720,2250,4180].forEach((ms,k)=>demoTimers.push(setTimeout(()=>setDemo(k+1),ms)))}
 if(act==='restart')setDemo(0);
 if(act==='settings'){const menu=$('#demoMenu');menu.hidden=!menu.hidden;$('[data-act=settings]').setAttribute('aria-expanded',String(!menu.hidden))}
}

if(!hash||hash==='catalog'||hash==='saved'){
 if(params.get('saved')==='1')state.page='saved';
 state.q=(params.get('q')||incoming?.name||'').slice(0,1200);
 state.cat=initialCategory&&(!incoming||incoming.categories.includes(initialCategory.id))?initialCategory.id:'';
 if((state.q||state.cat)&&state.page==='home')state.page='catalog'
}
render(false);document.fonts.ready.then(fit);
if(map.has(params.get('returnTo'))){const a=all('a[data-guide]').find(n=>n.dataset.guide===params.get('returnTo'));if(a){a.focus({preventScroll:true});a.scrollIntoView({block:'center'})}}
})();
