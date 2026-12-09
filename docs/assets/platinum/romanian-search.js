(() => {
  const field = document.querySelector('#ro-search');
  if (!field) return;
  const box = field.closest('.ro-search');
  const result = box.querySelector('[data-ro-count]');
  const simplify = str => str.normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('ro').trim();
  const entries = Array.from(document.querySelectorAll('[data-ro-item]'), el => ({el, text:simplify(el.textContent+' '+(el.dataset.roTerms||''))}));
  function filter() {
    const words = simplify(field.value).split(/\s+/).filter(Boolean);
    let count = 0;
    for (const {el,text} of entries) {
      el.hidden = !words.every(word => text.includes(word));
      if (!el.hidden) count++;
    }
    result.textContent = count === 0 ? 'Niciun rezultat. Încearcă un cuvânt mai scurt.' :
      count === 1 ? 'Un instrument' : count + (count >= 20 ? ' de instrumente' : ' instrumente');
  }
  box.hidden = false;
  field.addEventListener('input', filter);
  filter();
})();
