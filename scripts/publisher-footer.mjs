const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));

export function publisherFooter(lang, base, {voice = false, note, links} = {}) {
  const ru = lang === 'ru', ro = lang === 'ro';
  const catalog = base + (ro ? 'ro/' : ru ? 'ru/' : '');
  const byline = ro ? 'Editorul catalogului' : voice ? (ru ? 'Разработчик E-Voice' : 'E-Voice developer') : (ru ? 'Издатель каталога' : 'Catalog publisher');
  const attribution = note ?? (ro ? 'EVECTUM scrie ghidurile. Instrumentele aparțin autorilor lor.' : voice
    ? (ru ? 'E-Voice — программа EVECTUM для диктовки без интернета.' : 'EVECTUM makes E-Voice for offline dictation.')
    : (ru ? 'EVECTUM готовит руководства. У каждого инструмента свой автор.' : 'EVECTUM writes the guides. Each tool is credited to its creator.'));
  const navigation = links ?? [[catalog + 'tools/', ro ? 'Toate instrumentele' : ru ? 'Все инструменты' : 'All tools'], [catalog + 'about/', ro ? 'Despre catalog' : ru ? 'О проекте' : 'About the catalog']];
  return `<footer class="ev-publisher"><div class="ev-publisher-inner"><a class="ev-publisher-identity" href="https://evectum.online/"><span>${byline}</span><img src="${escape(base)}assets/platinum/evectum-signature.svg" width="1445" height="335" alt="EVECTUM"><span class="ev-publisher-domain">evectum.online <span aria-hidden="true">↗</span></span></a><div class="ev-publisher-info"><p>${escape(attribution)}</p><nav aria-label="${ro ? 'Linkuri la finalul paginii' : ru ? 'Ссылки внизу страницы' : 'Footer navigation'}">${navigation.map(([href, title]) => `<a href="${escape(href)}">${escape(title)}</a>`).join('')}</nav></div></div></footer>`;
}
