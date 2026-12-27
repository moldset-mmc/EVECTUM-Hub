const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* These are diagrams of the documented examples, never captured tool output. */
export function guideScene(slug, lang, phase) {
  const T = (en,ru) => lang === 'ru' ? ru : en;
  let title = '', content = '';
  if (slug === 'sculta') {
    const titles = [T('Input: synthetic dimensions','Вход: учебные размеры'),T('Actual SCENA pilot render','Реальный рендер пилота SCENA'),T('Actual MoldHouse pilot render','Реальный рендер пилота MoldHouse')];
    const captions = ['',T('5 watertight parts, zero geometry warnings.','5 замкнутых деталей, ноль замечаний геометрии.'),T('4 watertight parts, zero geometry warnings; GLB + STEP.','4 замкнутые детали, ноль замечаний геометрии; GLB + STEP.')];
    const art = phase === 0 ? `<div class="guide-evidence-table"><div><strong>${T('Business card: 86 × 54 × 2 mm','Визитка: 86 × 54 × 2 мм')}</strong></div><div><strong>${T('Window frame: 1200 × 1000 × 70 mm','Оконная рама: 1200 × 1000 × 70 мм')}</strong></div></div>` : `<img src="https://moldset-mmc.github.io/EVECTUM-Hub/assets/platinum/sculta-${phase===1?'scena':'moldhouse'}.webp" width="800" height="800" style="display:block;max-width:100%;width:320px;height:auto;margin:0 auto" loading="lazy" alt="${phase===1?T('Actual synthetic SCENA business card model','Реальная учебная модель визитки SCENA'):T('Actual synthetic MoldHouse window-frame model','Реальная учебная модель оконной рамы MoldHouse')}"><p class="hub-guide-scene-caption">${captions[phase]}</p>`;
    return `<figure class="hub-guide-scene"><figcaption class="hub-guide-scene-title">${titles[phase]}</figcaption>${art}<p class="hub-guide-scene-caption">${T('Synthetic pilot; not a production CAD drawing.','Учебный пилот, не производственный CAD-чертёж.')}</p></figure>`;
  }
  if (slug === 'cinetic') {
    title = [T('20-second brief','Задача на 20 секунд'),T('Storyboard and edit','Раскадровка и монтаж'),T('Review before release','Проверка перед публикацией')][phase];
    const rows = [
      [[T('Product','Продукт'),T('Digital business card','Цифровая визитка')],[T('Duration','Длительность'),'20 s'],[T('Input','Задание'),T('Own images and message','Свои изображения и основная мысль')]],
      [['0–6 s',T('Introduction','Знакомство')],['6–14 s',T('Save contact','Сохранение контакта')],['14–20 s',T('Call to action','Призыв к действию')]],
      [[T('Video','Видео'),T('20-second film','20-секундный ролик')],[T('Source','Исходник'),T('Editable project','Редактируемый проект')],[T('Check','Проверка'),T('Text, sound and credits','Текст, звук и указание авторов')]]
    ][phase];
    content = `<div class="guide-evidence-table">${rows.map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</div>`;
  } else if (slug === 'voicebox') {
    // A short script, three possible takes and a cut ready for the editor.
    // The bars are illustrative and do not encode an audio recording.
    const ink = '#2c5266', copper = '#9e522b';
    const bars = (y, take, color) => Array.from({length: 65}, (_, i) => {
      const h = Math.round(2 + 10 * Math.abs(Math.sin(i * .31 + take) * Math.cos(i * .79 + take * 2)));
      return `<path d="M${111 + 4*i} ${y-h}v${2*h}" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>`;
    }).join('');
    const states = [
      '<rect x="112" y="10" width="166" height="99" rx="8" fill="#fff" stroke="#c9d7de"/><path d="M134 35h108m-108 12h119m-119 12h57m-57 22h108m-108 12h77" stroke="#476679" stroke-width="4" stroke-linecap="round"/><path d="M276 54h30m0 0v36m-30 0h30" stroke="#9e522b" stroke-width="2.5" fill="none"/><path d="M296 67v10m7-10v10" stroke="#9e522b" stroke-width="3"/>',
      ['Uncle Fu','Ryan','Aiden'].map((name,i) => `<text x="17" y="${29+i*36}" font-size="16" font-weight="600" fill="${ink}">${name}</text>${bars(24+i*36,i,ink)}`).join(''),
      `<rect x="12" y="31" width="366" height="58" rx="9" fill="#fff" stroke="#bdcfd9"/><path d="M29 60l6 6 13-15" fill="none" stroke="#2a6954" stroke-linecap="round" stroke-width="3"/><text x="57" y="66" font-size="16" font-weight="600" fill="${ink}">WAV</text>${bars(60,1,copper)}<path d="M234 17v86" stroke="#354f61" stroke-width="1.8"/><path d="M228 16h12l-6 10z" fill="#354f61"/>`
    ];
    return `<svg aria-hidden="true" viewBox="0 0 390 120" style="display:block;width:100%;max-width:480px;margin:0 auto 16px">${states[phase]}</svg>`;
  }
  if (slug === 'openaeo') {
    title = [T('Question set','Набор вопросов'),T('Evidence sheet','Таблица подтверждений'),T('Reviewable fixes','Правки для проверки')][phase];
    const rows = [
      [[T('Buyer','Покупатель'),T('Homeowner in Chișinău','Владелец квартиры в Кишинёве')],[T('Question','Вопрос'),T('Who installs windows locally?','Кто устанавливает окна в городе?')],[T('Brand name','Название фирмы'),T('Omitted from the question','Не включено в вопрос')]],
      [[T('AI answer','Ответ ИИ'),T('Save the exact wording','Сохранить точную формулировку')],[T('Recommendation','Рекомендация'),T('Check whether it is explicit','Проверить, есть ли прямой совет')],[T('Cited page','Источник ответа'),T('Open and verify the source','Открыть и сверить источник')]],
      [[T('Proposed change','Предложение'),T('Clarify the service area','Уточнить район обслуживания')],[T('Approval','Согласование'),T('Review the draft before publishing','Проверить черновик до публикации')],[T('Rerun','Повторная проверка'),T('Same questions, saved answers','Те же вопросы, сохранённые ответы')]]
    ][phase];
    content = `<div class="guide-evidence-table">${rows.map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</div>`;
  } else if (slug === 'pencil') {
    title = T('A button you can measure','Кнопка с проверяемыми размерами');
    content = `<div class="guide-pencil-example"><div class="guide-design-canvas" data-example-phase="${phase}"><span class="guide-file-name">${T('Test .pen file','Тестовый файл .pen')}</span><div class="guide-button-measure"><span class="guide-measure-width">160 px</span><div class="guide-sample-button">${T('Continue','Продолжить')}</div><span class="guide-measure-height">48 px</span></div><span class="guide-design-state">${[T('Describe the button','Опишите кнопку'),T('Inspect the editable layer','Проверьте редактируемый слой'),T('Compare the layer with the task','Сверьте слой с заданием')][phase]}</span></div><dl class="guide-properties"><div><dt>${T('Input','Задание')}</dt><dd>${T('A button in a test file','Кнопка в тестовом файле')}</dd></div><div class="${phase === 1 ? 'is-current' : ''}"><dt>${T('Connection','Подключение')}</dt><dd>${T('Assistant → MCP → design','Помощник → MCP → макет')}</dd></div><div class="${phase === 2 ? 'is-current' : ''}"><dt>${T('Check','Проверка')}</dt><dd>160 × 48 px</dd></div></dl></div>`;
  } else if (slug === 'drama-skills') {
    title = T('Plan the video before generating media','Спланируйте ролик до генерации');
    content = `<div class="guide-drama-example"><div class="guide-brief-line"><span>${T('Vertical video','Вертикальный ролик')}</span><strong>20 ${T('seconds','секунд')}</strong><span>${T('Same product in every shot','Один продукт во всех кадрах')}</span></div><div class="guide-shot-strip" data-example-phase="${phase}">${Array.from({length:5},(_,i) => `<div><strong>${String(i+1).padStart(2,'0')}</strong><span>${T('Shot','Кадр')} ${i+1}</span><small>${T('Description + prompt','Описание + промпт')}</small></div>`).join('')}</div><div class="guide-production-note"><span>${[T('Write the brief','Сформулируйте задачу'),T('Review the five shots','Просмотрите пять кадров'),T('Approve the prompts and costs','Согласуйте промпты и расходы')][phase]}</span><strong>${T('Generation has not started','Генерация ещё не запущена')}</strong></div></div>`;
  } else if (slug === 'llm-for-zotero') {
    title = T('A note with a path back to the papers','Заметка, которую можно сверить со статьями');
    const rows = [T('Methods','Методы'),T('Findings','Результаты'),T('Limits','Ограничения')];
    content = `<div class="guide-research-example" data-example-phase="${phase}"><div class="guide-paper-pair"><div><strong>PDF 1</strong><span>${T('First paper','Первая статья')}</span></div><div><strong>PDF 2</strong><span>${T('Second paper','Вторая статья')}</span></div></div><div class="guide-evidence-table">${rows.map(label => `<div><span>${esc(label)}</span><strong>${phase === 0 ? T('Ask a question','Задайте вопрос') : phase === 1 ? T('Find a supporting passage','Найдите подтверждение') : T('Check against both PDFs','Сверьте с обоими PDF')}</strong></div>`).join('')}</div><div class="guide-source-note">${T('Conclusion → source passage → your note','Вывод → отрывок статьи → ваша заметка')}</div></div>`;
  } else if (slug === 'ouroboros') {
    title = T('From an idea to acceptance criteria','От идеи к условиям приёмки');
    const rows = phase === 0 ? [
      [T('Fields','Поля'),T('Which information is required?','Какие сведения обязательны?')],
      [T('Destination','Получатель'),T('Where should requests go?','Куда попадут заявки?')],
      [T('Confirmation','Подтверждение'),T('What does success look like?','Как выглядит успешная отправка?')]
    ] : phase === 1 ? [
      [T('Fields','Поля'),T('Name, phone, service','Имя, телефон, услуга')],
      [T('Scope','Границы'),T('Local test list; no real messages','Тестовый список; без настоящих сообщений')],
      [T('Criterion','Критерий'),T('One request per submission','Одна заявка на отправку')]
    ] : [
      [T('Check input','Проверить ввод'),T('Try an empty phone field','Попробовать пустое поле телефона')],
      [T('Check storage','Проверить запись'),T('Find the test request in the list','Найти тестовую заявку в списке')],
      [T('Check duplicates','Проверить дубли'),T('Submit twice and compare','Отправить дважды и сравнить')]
    ];
    content = `<div class="guide-evidence-table">${rows.map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</div>`;
  } else if (slug === 'romanian-humanizer' || slug === 'humanizer-ru') {
    const romanian = slug === 'romanian-humanizer';
    const original = romanian
      ? 'În vederea efectuării programării, vă rugăm să transmiteți fotografiile până la 15 decembrie.'
      : 'Информируем вас о необходимости предоставить 3 фотографии до 15 декабря.';
    const edited = romanian
      ? 'Pentru programare, trimiteți fotografiile până la 15 decembrie.'
      : 'Пришлите 3 фотографии до 15 декабря.';
    const textLang = romanian ? 'ro' : 'ru';
    const quote = (label, text) => '<div><dt>' + label + '</dt><dd lang="' + textLang + '">' + esc(text) + '</dd></div>';
    title = [T('Original wording','Исходная фраза'),T('Suggested wording','Вариант правки'),T('Details to keep','Детали, которые нужно сохранить')][phase];
    const details = romanian ? T('Photos for booking · 15 December','Фото для записи · 15 декабря') : T('3 photographs · 15 December','3 фотографии · 15 декабря');
    content = phase === 2
      ? '<dl class="guide-properties guide-editor-properties">' + quote(T('Before','До правки'), original) + quote(T('After','После правки'), edited) + '</dl><div class="guide-source-note">' + details + '</div>'
      : '<dl class="guide-properties guide-editor-properties">' + quote(phase === 0 ? T('Draft','Черновик') : T('Edit','Правка'), phase === 0 ? original : edited) + '</dl>';
    return `<div class="hub-guide-scene"><div class="hub-guide-scene-title">${title}</div>${content}</div>`;
  } else return '';
  return `<div class="hub-guide-scene" aria-hidden="true"><div class="hub-guide-scene-title">${title}</div>${content}<p class="hub-guide-scene-caption">${T('Illustration of the example below. This page does not run the tool.','Схема примера из руководства. Инструмент на этой странице не запускается.')}</p></div>`;
}
