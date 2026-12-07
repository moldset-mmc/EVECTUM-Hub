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
    title:'Практическое руководство E-Voice',
    intro:'Установите пакет для своего компьютера, разрешите доступ к микрофону и проверьте короткую фразу в обычном текстовом поле.',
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
      {title:'Разрешите нужные функции',body:'Разрешите микрофон в настройках ОС. На macOS добавьте Accessibility и Input Monitoring. На Windows плавающий микрофон и вызов тройным щелчком включаются по желанию.'}
    ],
    workflow:'Как диктовать',
    steps:[
      {title:'Выберите поле для текста',body:'Поставьте курсор в документе или сообщении. На Windows можно вызвать плавающий микрофон тройным щелчком в одном месте вне E-Voice, если этот жест включён.'},
      {title:'Запишите фразу',body:'Нажмите Ctrl + Alt + Space, произнесите фразу и нажмите сочетание ещё раз. Запись также можно начать и остановить плавающим микрофоном.'},
      {title:'Проверьте вставку',body:'На поддерживаемой системе текст вставляется в активное поле. В Wayland используйте плавающий микрофон и вставьте результат из буфера обмена. Проверьте слова и знаки препинания.'}
    ],
    example:'Первая проба',exampleTitle:'Одна фраза в пустом документе',taskLabel:'Задача',outcomeLabel:'Ожидаемый результат',
    task:'Откройте пустой документ и продиктуйте: «Сегодня я проверяю диктовку короткой фразой». Остановите запись и прочитайте результат.',
    outcome:'Фраза появилась в выбранном поле или доступна в буфере обмена в Wayland. Сравните слова, пунктуацию и место вставки. Это задание для вашей проверки; браузерная сцена использует подготовленный текст.',
    troubleshooting:'Если что-то не работает',
    checks:[
      ['Запись не начинается','Проверьте, что приложение запущено, а ОС разрешает ему доступ к микрофону. Проверьте сам микрофон в системных настройках.'],
      ['На macOS текст не вставляется','Проверьте разрешение Accessibility для E-Voice и активное текстовое поле. Для глобальных сочетаний и жестов проверьте также Input Monitoring.'],
      ['В Wayland не срабатывает сочетание','В README для Wayland указан другой порядок: начать запись плавающим микрофоном, затем вставить текст из буфера обмена.'],
      ['В Windows не появляется плавающий микрофон','Включите плавающий микрофон и тройной щелчок в настройках E-Voice. Сделайте три щелчка в одной точке вне окна приложения.']
    ],
    limits:'Ограничения и проверка',
    limitations:[
      'Встроенная модель рассчитана на русский и английский. Текст после распознавания стоит прочитать перед отправкой или сохранением.',
      'Автоматическая вставка и глобальное управление зависят от разрешений и графической среды. Для Wayland документация предлагает буфер обмена; Flatpak рекомендует сессию X11 для глобальных сочетаний и вставки.',
      'В README релиза 1.1.5 описаны проверки установленных пакетов и распознавания тестового WAV без интернета. Это сведения проекта о релизе. 7 декабря 2026 года мы сверили README и описание релиза; приложение заново не запускали.',
      'Сцена на этой странице показывает заранее подготовленную фразу. Она не обращается к микрофону и не запускает модель распознавания.'
    ],
    sources:'Первоисточники',
    sourceLabels:['Официальный сайт и загрузки','README на проверенном коммите','Релиз 1.1.5 и контрольные суммы','Проверки, на которые ссылается релиз','Лицензия приложения']
  },
  en:{
    title:'E-Voice practical guide',
    intro:'Install the package for your computer, allow microphone access and test a short sentence in an ordinary text field.',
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
      {title:'Allow the functions you need',body:'Allow microphone access in your system settings. On macOS, also grant Accessibility and Input Monitoring. On Windows, the floating microphone and triple-click gesture are optional settings.'}
    ],
    workflow:'Dictate a phrase',
    steps:[
      {title:'Choose a text field',body:'Put the cursor in a document or message. On Windows, triple-clicking one spot outside E-Voice can open the floating microphone when the gesture is enabled.'},
      {title:'Record a phrase',body:'Press Ctrl + Alt + Space, speak, then press the shortcut again. The floating microphone can also start and stop recording.'},
      {title:'Check the insertion',body:'On a supported system the text appears in the active field. On Wayland, use the floating microphone and paste the result from the clipboard. Check words and punctuation.'}
    ],
    example:'Your first check',exampleTitle:'One sentence in a blank document',taskLabel:'Task',outcomeLabel:'Expected result',
    task:'Open a blank document and dictate: “Today I am testing dictation with a short sentence.” Stop recording and read the result.',
    outcome:'The sentence appears in the chosen field or is available in the clipboard on Wayland. Check the words, punctuation and insertion point. This is a task for your own test; the browser scene uses prepared text.',
    troubleshooting:'If something goes wrong',
    checks:[
      ['Recording does not start','Check that the app is running and the operating system allows microphone access. Test the microphone in your system settings.'],
      ['Text is not inserted on macOS','Check E-Voice’s Accessibility permission and the active text field. For global shortcuts and gestures, also check Input Monitoring.'],
      ['The shortcut does not work on Wayland','The README gives a different workflow for Wayland: start with the floating microphone, then paste the text from the clipboard.'],
      ['The floating microphone does not appear on Windows','Enable the floating microphone and triple-click gesture in E-Voice settings. Click three times in the same spot outside the app window.']
    ],
    limits:'Limits and verification',
    limitations:[
      'The included model supports English and Russian. Read the recognized text before sending or saving it.',
      'Automatic insertion and global controls depend on permissions and the graphical environment. The documentation uses the clipboard on Wayland; it recommends X11 for Flatpak global shortcuts and insertion.',
      'The release 1.1.5 README describes installed-package checks and offline recognition from a test WAV. These are the project’s release checks. On 7 December 2026, we checked the README and release notes; we did not rerun the app.',
      'The scene on this page uses a prepared sentence. It does not access your microphone or run the recognition model.'
    ],
    sources:'Official sources',
    sourceLabels:['Official site and downloads','README at the reviewed commit','Release 1.1.5 and checksums','Checks linked from the release','Application licence']
  }
};

const sourceUrls = ['https://moldset-mmc.github.io/e-voice/',pinned+'README.md',release,source+'/actions/runs/46010963119',pinned+'LICENSE'];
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
    section('workflow',c.workflow,guideSteps(c.steps,lang))+
    section('example',c.example,`<div class="hub-guide-example"><h3>${esc(c.exampleTitle)}</h3><dl><dt>${esc(c.taskLabel)}</dt><dd>${esc(c.task)}</dd><dt>${esc(c.outcomeLabel)}</dt><dd>${esc(c.outcome)}</dd></dl></div>`)+
    section('troubleshooting',c.troubleshooting,'<div class="hub-guide-checks">'+c.checks.map(([title,body])=>`<details><summary>${esc(title)}${plus}</summary><div><p>${esc(body)}</p></div></details>`).join('')+'</div>')+
    section('limits',c.limits,c.limitations.map(s=>'<p>'+esc(s)+'</p>').join(''))+
    section('official-sources',c.sources,'<ul class="hub-guide-sources">'+sourceUrls.map((url,i)=>`<li><a href="${url}"><span>${esc(c.sourceLabels[i])}</span><span class="hub-guide-domain">${new URL(url).hostname}</span></a></li>`).join('')+'</ul>');
}
