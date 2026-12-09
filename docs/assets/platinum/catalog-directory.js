(() => {
  document.querySelectorAll('[data-orbit-auto]').forEach(root => window.EvectumOrbit?.mount(root));
  const input = document.getElementById('directory-search');
  if (!input) return;
  const cards = [...document.querySelectorAll('[data-directory-item]')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const clear = document.getElementById('directory-clear');
  const count = document.getElementById('directory-count');
  const empty = document.getElementById('directory-empty');
  const ru = document.documentElement.lang === 'ru';
  const orbitRoot = document.getElementById('directory-orbit');
  let orbit;
  let category = new URLSearchParams(location.search).get('collection') || 'all';
  if (!filters.some(f => f.dataset.filter === category)) category = 'all';
  const normalize = value => value.toLocaleLowerCase().normalize('NFKD').replace(/\p{Diacritic}/gu, '').trim();
  function update() {
    const query = normalize(input.value);
    let visible = 0;
    for (const card of cards) {
      const categoryMatch = category === 'all' || card.dataset.categories.split(' ').includes(category);
      const textMatch = query.split(/\s+/).every(word => normalize(card.dataset.search).includes(word));
      card.hidden = !(categoryMatch && textMatch);
      visible += Number(!card.hidden);
    }
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    clear.disabled = !input.value;
    empty.hidden = visible > 0;
    if (orbitRoot) orbitRoot.hidden = visible === 0;
    orbit?.refresh();
    count.textContent = `${ru ? 'Инструментов' : document.documentElement.lang === 'ro' ? 'Instrumente' : 'Tools'}: ${visible}`;
  }
  input.addEventListener('input', update);
  clear.addEventListener('click', () => { input.value = ''; update(); input.focus(); });
  filters.forEach(button => button.addEventListener('click', () => { category = button.dataset.filter; update(); }));
  document.getElementById('directory-reset').addEventListener('click', () => { category = 'all'; input.value = ''; update(); input.focus(); });
  update();
  orbit = orbitRoot && window.EvectumOrbit?.mount(orbitRoot);
})();
