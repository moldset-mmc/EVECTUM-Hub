const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* These are diagrams of the documented examples, never captured tool output. */
export function guideScene(slug, lang, phase) {
  const T = (en,ru) => lang === 'ru' ? ru : en;
  let title = '', content = '';
  if (slug === 'pencil') {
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
