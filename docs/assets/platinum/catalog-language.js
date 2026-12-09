// Preserve the selected guide, example and view when switching languages or opening in a new tab.
(() => {
  function update(link) {
    if (!link) return;
    const target = new URL(link.href);
    target.search = location.search;
    target.hash = location.hash;
    link.href = target.href;
  }
  document.querySelectorAll('.ev-languages a').forEach(update);
  for (const event of ['pointerdown','focusin','click','contextmenu']) document.addEventListener(event,e=>update(e.target.closest?.('.ev-languages a')),true);
})();
