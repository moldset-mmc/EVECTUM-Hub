import { guideSteps } from './guide-layout.mjs';

const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const source = 'https://github.com/moldset-mmc/e-voice';
const pinned = source + '/blob/faf4d1f185ee9b963c0921f952d50dc03bd8d121/';
const release = source + '/releases/tag/v1.1.5';

export const voiceGuideMetadata = {
  productId:'voice', guideId:'e-voice', version:'1.1.5', reviewedAt:'2026-12-07',
  sourceCommit:'faf4d1f185ee9b963c0921f952d50dc03bd8d121',
  sourceReadme:pinned+'README.md', release,
  status:{en:'EVECTUM product',ru:'Продукт EVECTUM'},
  reviewScope:{en:'Current README and release checked; no new application run or microphone recording.',ru:'Сверены текущие README и релиз; приложение заново не запускали, запись с микрофона не проверяли.'},
  requiredExistingControls:['voice-scene','play/pause/replay','seek','chapter controls','reduced motion'],
  legacyGuideAnchor:'guide'
};

const copy = {
  ru:{
    title:'Вызовите микрофон тремя кликами',
    intro:'В Windows включите «Вызывать тройным щелчком» в настройках E-Voice. Три быстрых клика в одной точке вызовут микрофон у курсора; отдельное нажатие на него начнёт запись. Ниже — установка, диктовка и проверка текста.',
    requirements:'Перед началом',
    needs:[
      'Windows 10/11 x64; на Windows 11 ARM используется тот же установщик с эмуляцией x64.',
      'На macOS выберите пакет для Apple Silicon или Intel. Для вставки текста требуется Accessibility, для глобальных сочетаний и жестов — Input Monitoring. Доступ к микрофону нужен на всех системах.',
      'Linux x64 или ARM64: графическая сессия, glibc 2.35 или новее и необходимые библиотеки рабочего стола. README описывает проверки на Ubuntu 22.04.',
      'Модель GigaAM v3 входит в пакет. После установки распознавание работает без интернета и поддерживает русский и английский без переключения языка.'
    ],
    installation:'Установка и первый запуск',
    setup:[
      {title:'Выберите официальный пакет',body:'Откройте релиз 1.1.5 и скачайте установщик для своей ОС и процессора. Контрольные суммы и сведения о составе пакетов опубликованы рядом с файлами.'},
      {title:'Откройте приложение',body:'В Windows оно появляется в трее; двойной щелчок по ярлыку открывает настройки. На macOS приложение открывается после установки. В Linux запустите его из меню приложений; для переносимого архива README указывает ./EVoice/EVoice из папки распаковки.'},
      {title:'Разрешите микрофон и настройте вызов',body:'Разрешите микрофон в настройках ОС. Для показанного сценария Windows включите в E-Voice «Вызывать тройным щелчком»: по умолчанию эта настройка выключена. Жест сам показывает плавающую кнопку. На macOS добавьте Accessibility и Input Monitoring.'}
    ],
    workflow:'Три шага: вызвать, продиктовать, проверить',
    steps:[
      {title:'Трижды кликните в одной точке',body:'В Windows выберите поле для текста и сделайте три быстрых клика левой кнопкой мыши в одной точке вне окон E-Voice. При включённом жесте микрофон появится у указателя или переместится к нему, если уже виден.'},
      {title:'Нажмите микрофон и говорите',body:'Отдельно нажмите большую кнопку с микрофоном, чтобы начать запись. Произнесите короткую фразу. Маленькая кнопка «…» рядом открывает меню, а запись включает большая.'},
      {title:'Остановите запись и проверьте текст',body:'Нажмите большую кнопку ещё раз: во время записи на ней значок остановки. Дождитесь распознавания. Если включено «Вставлять текст у курсора» и поле остаётся активным, результат появится в нём. Проверьте слова и пунктуацию. Если вставки нет, откройте «Последний текст» в меню «…».'}
    ],
    platformNote:'Выше показан сценарий Windows. Жест также предусмотрен в macOS и Linux/X11: в macOS нужны Accessibility и Input Monitoring, а в X11 — доступ к нажатиям мыши за пределами E-Voice. В Wayland тройной щелчок не обрабатывается.',
    workflowNote:'Для начала и остановки записи также доступно Ctrl + Alt + Space, если система поддерживает глобальное сочетание. В Wayland используйте плавающий микрофон и вставляйте результат из буфера обмена.',
    example:'Первая проба',exampleTitle:'Одна фраза в пустом документе',taskLabel:'Задача',outcomeLabel:'Ожидаемый результат',
    task:'В Windows с включённым жестом откройте пустой документ и сделайте три быстрых клика в одной точке. Нажмите появившийся микрофон и скажите: «Сегодня я проверяю диктовку короткой фразой». Нажмите остановку, дождитесь текста и прочитайте его.',
    outcome:'При включённой автовставке фраза появляется в активном поле. Если вставки нет, результат можно открыть через «Последний текст» и скопировать. Сравните слова и пунктуацию. Это задание для вашей проверки; сцена на странице использует подготовленный текст.',
    troubleshooting:'Если что-то не работает',
    checks:[
      ['Запись не начинается','Проверьте, что приложение запущено, а ОС разрешает ему доступ к микрофону. Проверьте сам микрофон в системных настройках.'],
      ['На macOS текст не вставляется','Проверьте разрешение Accessibility для E-Voice и активное текстовое поле. Для глобальных сочетаний и жестов проверьте также Input Monitoring.'],
      ['В Wayland не срабатывает сочетание','В README для Wayland указан другой порядок: начать запись плавающим микрофоном, затем вставить текст из буфера обмена.'],
      ['В Windows три клика не вызывают микрофон','Проверьте, что E-Voice запущен и в его настройках включено «Вызывать тройным щелчком». Быстро нажмите левую кнопку мыши три раза в одной точке вне окон E-Voice. Для вызова достаточно этой настройки: жест сам показывает кнопку.'],
      ['После трёх кликов запись не началась','Три клика вызывают кнопку. Чтобы начать запись, отдельно нажмите большой микрофон; для остановки нажмите его ещё раз.'],
      ['Фраза распознана, но не вставилась','В Windows проверьте настройку «Вставлять текст у курсора» и оставьте нужное поле активным. Если вставить не удалось, откройте «Последний текст» через «…» и скопируйте результат.']
    ],
    limits:'Ограничения и проверка',
    limitations:[
      'Встроенная модель рассчитана на русский и английский. Текст после распознавания стоит прочитать перед отправкой или сохранением.',
      'Автоматическая вставка и глобальное управление зависят от разрешений и графической среды. Для Wayland документация предлагает буфер обмена; Flatpak рекомендует сессию X11 для глобальных сочетаний и вставки.',
      'В README релиза 1.1.5 описаны проверки установленных пакетов и распознавания тестового WAV без интернета. Это сведения проекта о релизе. 7 декабря 2026 года мы сверили README и описание релиза; приложение заново не запускали.',
      'Сцена на этой странице показывает заранее подготовленную фразу. Она не обращается к микрофону и не запускает модель распознавания.'
    ],
    sources:'Первоисточники',
    sourceLabels:['Официальный сайт и загрузки','README на проверенном коммите','Релиз 1.1.5 и контрольные суммы','Проверки, на которые ссылается релиз','Лицензия приложения','Вызов кнопки и настройки Windows: исходный код','Жест в macOS, X11 и Wayland: исходный код']
  },
  en:{
    title:'Bring up the microphone with three clicks',
    intro:'In E-Voice for Windows, enable the triple-click setting. Three quick clicks in one spot bring the microphone to your cursor; a separate click on it starts recording. Follow the steps below to install, dictate and check the text.',
    requirements:'Before you begin',
    needs:[
      'Windows 10/11 x64; Windows 11 ARM uses the same installer with x64 emulation.',
      'On macOS, choose the Apple Silicon or Intel package. Text insertion needs Accessibility; global shortcuts and gestures need Input Monitoring. Every platform needs microphone access.',
      'Linux x64 or ARM64: a graphical session, glibc 2.35 or later and the required desktop libraries. The README describes checks on Ubuntu 22.04.',
      'The package includes GigaAM v3. Once installed, recognition works offline and supports English and Russian without changing a language setting.'
    ],
    installation:'Install and open the app',
    setup:[
      {title:'Choose an official package',body:'Open release 1.1.5 and download the installer for your system and processor. Checksums and package contents are published with the downloads.'},
      {title:'Open the application',body:'On Windows it appears in the system tray; double-click the shortcut to open settings. On macOS it opens after installation. On Linux, launch it from the application menu; for the portable archive, the README gives ./EVoice/EVoice from the extracted directory.'},
      {title:'Allow the microphone and set up the gesture',body:'Allow microphone access in your system settings. For the Windows example, enable the triple-click setting in E-Voice; it is off by default. The gesture itself shows the floating button. On macOS, also grant Accessibility and Input Monitoring.'}
    ],
    workflow:'Three steps: open, dictate, check',
    steps:[
      {title:'Click three times in one spot',body:'On Windows, choose a text field and make three quick left clicks in one spot outside E-Voice windows. With the gesture enabled, the microphone appears by your pointer or moves there if it is already visible.'},
      {title:'Click the microphone and speak',body:'Click the large microphone button separately to start recording, then say a short phrase. The smaller “…” button beside it opens the menu; the large button controls recording.'},
      {title:'Stop and check the text',body:'Click the large button again; it shows a stop icon while recording. Wait for recognition. If automatic insertion is enabled and the field stays active, the text appears there. Check the words and punctuation. If insertion fails, open the last-text item (“Последний текст”) in the “…” menu.'}
    ],
    platformNote:'The example above uses Windows. The gesture is also supported on macOS and Linux/X11: macOS needs Accessibility and Input Monitoring, while X11 needs access to mouse clicks outside E-Voice. Under Wayland, E-Voice does not handle the triple-click gesture.',
    workflowNote:'Ctrl + Alt + Space can also start and stop recording where the system supports the global shortcut. On Wayland, use the floating microphone and paste the result from the clipboard.',
    example:'Your first check',exampleTitle:'One sentence in a blank document',taskLabel:'Task',outcomeLabel:'Expected result',
    task:'On Windows with the gesture enabled, open a blank document and make three quick clicks in one spot. Click the microphone that appears and say: “Today I am testing dictation with a short sentence.” Click stop, wait for the text and read it.',
    outcome:'With automatic insertion enabled, the sentence appears in the active field. If insertion fails, open the last-text item (“Последний текст”) and copy the result. Check the words and punctuation. This is a task for your own test; the scene on this page uses prepared text.',
    troubleshooting:'If something goes wrong',
    checks:[
      ['Recording does not start','Check that the app is running and the operating system allows microphone access. Test the microphone in your system settings.'],
      ['Text is not inserted on macOS','Check E-Voice’s Accessibility permission and the active text field. For global shortcuts and gestures, also check Input Monitoring.'],
      ['The shortcut does not work on Wayland','The README gives a different workflow for Wayland: start with the floating microphone, then paste the text from the clipboard.'],
      ['Three clicks do not bring up the microphone on Windows','Check that E-Voice is running and its triple-click setting is enabled. Make three quick left clicks in one spot outside E-Voice windows. This setting is enough: the gesture itself shows the button.'],
      ['Recording did not start after three clicks','The three clicks bring up the button. Click the large microphone separately to start recording, then click it again to stop.'],
      ['The phrase was recognized but not inserted','On Windows, check that automatic insertion (“Вставлять текст у курсора”) is enabled and keep the intended field active. If insertion fails, open the last-text item (“Последний текст”) through “…” and copy the result.']
    ],
    limits:'Limits and verification',
    limitations:[
      'The included model supports English and Russian. Read the recognized text before sending or saving it.',
      'Automatic insertion and global controls depend on permissions and the graphical environment. The documentation uses the clipboard on Wayland; it recommends X11 for Flatpak global shortcuts and insertion.',
      'The release 1.1.5 README describes installed-package checks and offline recognition from a test WAV. These are the project’s release checks. On 7 December 2026, we checked the README and release notes; we did not rerun the app.',
      'The scene on this page uses a prepared sentence. It does not access your microphone or run the recognition model.'
    ],
    sources:'Official sources',
    sourceLabels:['Official site and downloads','README at the reviewed commit','Release 1.1.5 and checksums','Checks linked from the release','Application licence','Windows button activation and settings: source code','Gesture handling on macOS, X11 and Wayland: source code']
  }
};

const sourceUrls = ['https://moldset-mmc.github.io/e-voice/',pinned+'README.md',release,source+'/actions/runs/46010963119',pinned+'LICENSE',pinned+'app.py',pinned+'unix_input.py'];
const keys = ['requirements','installation','workflow','example','troubleshooting','limits','official-sources'];

export function voiceGuideEntries(lang) {
  const c = copy[lang === 'ru' ? 'ru' : 'en'];
  return keys.map(id => ({id,label:c[id === 'official-sources' ? 'sources' : id]}));
}

export function voiceGuideSections(lang) {
  lang = lang === 'ru' ? 'ru' : 'en';
  const c=copy[lang];
  const section=(id,title,body)=>`<section class="hub-guide-section" id="${id}"><h2>${esc(title)}</h2>${body}</section>`;
  const plus='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  return section('guide',c.title,'<span id="practical-guide" aria-hidden="true"></span><p class="hub-guide-intro">'+esc(c.intro)+'</p>')+
    section('requirements',c.requirements,'<ul class="hub-guide-requirements">'+c.needs.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>')+
    section('installation',c.installation,guideSteps(c.setup,lang))+
    section('workflow',c.workflow,guideSteps(c.steps,lang)+'<p>'+esc(c.platformNote)+'</p><p>'+esc(c.workflowNote)+'</p>')+
    section('example',c.example,`<div class="hub-guide-example"><h3>${esc(c.exampleTitle)}</h3><dl><dt>${esc(c.taskLabel)}</dt><dd>${esc(c.task)}</dd><dt>${esc(c.outcomeLabel)}</dt><dd>${esc(c.outcome)}</dd></dl></div>`)+
    section('troubleshooting',c.troubleshooting,'<div class="hub-guide-checks">'+c.checks.map(([title,body])=>`<details><summary>${esc(title)}${plus}</summary><div><p>${esc(body)}</p></div></details>`).join('')+'</div>')+
    section('limits',c.limits,c.limitations.map(s=>'<p>'+esc(s)+'</p>').join(''))+
    section('official-sources',c.sources,'<ul class="hub-guide-sources">'+sourceUrls.map((url,i)=>`<li><a href="${url}"><span>${esc(c.sourceLabels[i])}</span><span class="hub-guide-domain">${new URL(url).hostname}</span></a></li>`).join('')+'</ul>');
}
