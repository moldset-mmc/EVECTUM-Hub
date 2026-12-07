(() => {
  'use strict';
  if (!document.body.hasAttribute('data-guide')) return;

  const rail = document.querySelector('[data-guide-toc]');
  const compact = window.matchMedia('(max-width: 1000px)');
  const links = [...document.querySelectorAll('[data-guide-link]')];
  const items = links.map(link => ({link,section:document.getElementById(decodeURIComponent(link.hash.slice(1)))})).filter(item => item.section);
  const progress = document.querySelector('[data-guide-progress]');
  const track = progress?.querySelector('span');
  let frame = 0, current = null;

  function adaptContents() {
    if (!rail) return;
    if (compact.matches && rail.querySelector('nav')?.contains(document.activeElement)) {
      rail.querySelector('summary')?.focus({preventScroll:true});
    }
    rail.open = !compact.matches;
  }
  adaptContents();
  compact.addEventListener?.('change', adaptContents);

  function updatePosition() {
    frame = 0;
    const height = Math.max(document.documentElement.scrollHeight,document.body.scrollHeight) - window.innerHeight;
    const percent = height > 0 ? Math.min(100,Math.max(0,window.scrollY / height * 100)) : 100;
    if (progress && track) {
      progress.hidden = false;
      progress.setAttribute('aria-valuenow',String(Math.round(percent)));
      track.style.transform = `scaleX(${percent / 100})`;
    }
    const edge = Math.min(180,window.innerHeight * .25);
    let active = items[0];
    for (const item of items) {
      if (item.section.getBoundingClientRect().top <= edge) active = item;
    }
    if (height > 0 && window.scrollY >= height - 3) active = items.at(-1);
    if (active && active !== current) {
      current = active;
      for (const item of items) {
        if (item === active) item.link.setAttribute('aria-current','location');
        else item.link.removeAttribute('aria-current');
      }
    }
  }
  function requestPosition() {
    if (!frame) frame = requestAnimationFrame(updatePosition);
  }
  window.addEventListener('scroll',requestPosition,{passive:true});
  window.addEventListener('resize',requestPosition,{passive:true});
  window.addEventListener('load',requestPosition,{once:true});
  document.fonts?.ready.then(requestPosition);
  if ('ResizeObserver' in window) new ResizeObserver(requestPosition).observe(document.body);
  requestPosition();

  for (const {link,section} of items) {
    link.addEventListener('click',() => {
      if (compact.matches && rail) {
        rail.open = false;
        section.setAttribute('tabindex','-1');
        section.focus({preventScroll:true});
      }
    });
  }

  for (const button of document.querySelectorAll('[data-guide-copy]')) {
    const block = button.closest('.code-wrap');
    const code = block?.querySelector('code');
    const status = block?.querySelector('[data-copy-status]');
    if (!code) continue;
    let reset = 0;
    button.hidden = false;
    button.addEventListener('click',async () => {
      clearTimeout(reset);
      button.disabled = true;
      if (status) status.textContent = '';
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard is unavailable');
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = button.dataset.copiedLabel;
        if (status) status.textContent = button.dataset.copiedLabel;
      } catch {
        let selected = false;
        try {
          const selection = window.getSelection();
          if (selection) {
            const range = document.createRange();
            range.selectNodeContents(code);
            selection.removeAllRanges();
            selection.addRange(range);
            selected = selection.toString() === code.textContent;
          }
        } catch { /* Leave the command visible for manual selection. */ }
        if (status) status.textContent = selected ? button.dataset.selectedLabel : button.dataset.failedLabel;
        button.textContent = button.dataset.copyLabel;
      } finally {
        button.disabled = false;
        reset = setTimeout(() => {button.textContent = button.dataset.copyLabel;},2000);
      }
    });
  }
})();
