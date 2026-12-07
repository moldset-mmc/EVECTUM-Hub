const groups = [
  { id: 'design', ru: 'Показать товар или оформить экран', en: 'Show a product or design a screen', slugs: ['img2threejs', 'ui-skills', 'fwc-swiftui-skills'] },
  { id: 'checks', ru: 'Проверить, что работа сделана', en: 'Check that the work is done', slugs: ['reticle', 'caliper', 'anti-slop'] },
  { id: 'assistant', ru: 'Договориться с помощником', en: 'Work with a coding assistant', slugs: ['ouroboros', 'chisle', 'caveman', 'ponytail'] },
  { id: 'data', ru: 'Получить в чате ответ со склада', en: 'Look up stock from a chat', slugs: ['mcp-use'] },
];

export const aiLabsRoute = 'guides/ai-labs/';
export const aiLabsTitle = { en: '11 tools for working with an AI assistant', ru: '11 инструментов для работы с ИИ-помощником' };
export const aiLabsIntro = {
  ru: 'Кофейне нужно показать новый стакан со всех сторон. Салону — проверить, дошла ли запись до мастера. Найдите похожую задачу и откройте пример. Здесь собраны восемь проектов из выпуска AI LABS и три инструмента, которые в нём упоминаются.',
  en: 'A café wants to show a new cup from every angle. A salon needs to know if a booking reached its stylist. Find a task like yours and open the example. This guide brings together eight projects featured by AI LABS and three companion tools mentioned in the episode.',
};

export function aiLabsGuide(ctx, lang, products, esc, arrow) {
  const ru = lang === 'ru';
  const directory = ctx.href('tools/');
  const groupsMarkup = groups.map(group => {
    const rows = group.slugs.map(slug => {
      const item = products.find(p => p.id === slug);
      if (!item) throw new Error('Missing AI LABS product: ' + slug);
      const example = slug === 'ouroboros'
        ? (ru ? 'Согласуйте правила записи в салон до разработки формы.' : 'Agree on salon booking rules before building the form.')
        : item.lead[lang];
      return `<li><a class="labs-entry" href="${ctx.href('collections/' + item.route + '/')}"><img src="${ctx.asset('platinum/' + slug + '-768.webp')}" alt="" width="132" height="88" loading="lazy"><div><h3>${esc(item.name)}</h3><p>${esc(example)}</p></div>${arrow}</a></li>`;
    }).join('');
    return `<section class="labs-group" id="${group.id}"><h2>${esc(group[lang])}</h2><ul>${rows}</ul></section>`;
  }).join('');
  return `<div class="wrap labs-guide"><a class="labs-back" href="${directory}">${ru ? 'Все инструменты' : 'All tools'}</a><header class="labs-intro"><div><p class="labs-source">${ru ? 'По выпуску AI LABS' : 'From the AI LABS episode'}</p><h1>${esc(aiLabsTitle[lang])}</h1><p>${esc(aiLabsIntro[lang])}</p></div><figure><img src="${ctx.asset('platinum/img2threejs.webp')}" srcset="${ctx.asset('platinum/img2threejs-768.webp')} 768w, ${ctx.asset('platinum/img2threejs.webp')} 1536w" sizes="(max-width: 700px) 90vw, 420px" width="1536" height="1024" alt="${ru ? 'Стакан кофейни и его фотография для примера с 3D-моделью.' : 'A café cup and its reference photograph for the 3D example.'}" fetchpriority="high"></figure></header><nav class="labs-jump" aria-label="${ru ? 'Выбор задачи' : 'Choose a task'}">${groups.map(g => `<a href="#${g.id}">${esc(g[lang])}</a>`).join('')}</nav>${groupsMarkup}<footer class="labs-foot"><p>${ru ? 'Примеры в карточках учебные. Возможности инструментов сверены с документацией авторов.' : 'The guides use illustrative examples. We checked the tool descriptions against their authors’ documentation.'}</p><a href="https://www.youtube.com/watch?v=Ua0APTMVcb8">${ru ? 'Посмотреть выпуск AI LABS' : 'Watch the AI LABS episode'}${arrow}</a></footer></div>`;
}
