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
  } else return '';
  return `<div class="hub-guide-scene" aria-hidden="true"><div class="hub-guide-scene-title">${title}</div>${content}<p class="hub-guide-scene-caption">${T('Illustration of the example below. This page does not run the tool.','Схема примера из руководства. Инструмент на этой странице не запускается.')}</p></div>`;
}
