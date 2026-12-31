/* R3 language menu. Keep #lang as the single source of truth for routing and fallback. */
;(() => {
  'use strict';
  const root = document.getElementById('top') || document.body;
  if (!root || root.hasAttribute('data-eh-locale-ready')) return;
  root.setAttribute('data-eh-locale-ready', '');
  let current;

  function mount() {
    const select = root.querySelector('select#lang');
    if (current && current.select === select) return;
    current = null;
    const label = select?.closest('label.lang');
    if (!label || !select.options.length) return;
    const restore = document.activeElement === select;
    const host = document.createElement('span');
    host.className = 'eh-locale';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'lang';
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', 'eh-languages');
    const [globe, arrow] = label.querySelectorAll('svg');
    const code = document.createElement('span');
    if (globe) trigger.append(globe.cloneNode(true));
    trigger.append(code);
    if (arrow) trigger.append(arrow.cloneNode(true));

    const menu = document.createElement('span');
    menu.id = 'eh-languages';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-orientation','horizontal');
    menu.hidden = true;
    const entries = Array.from(select.options, opt => {
      const button = document.createElement('button');
      button.type = 'button';
      button.tabIndex = -1;
      button.setAttribute('role', 'menuitemradio');
      button.dataset.locale = button.lang = opt.value;
      button.disabled = opt.disabled;
      button.textContent = opt.label;
      button.addEventListener('click', () => {
        close(true);
        if (select.value === opt.value) return;
        select.value = opt.value;
        select.dispatchEvent(new Event('change', {bubbles: true}));
        // R3 can re-create the complete header on a language change.
        mount();
        current?.trigger.focus({preventScroll:true});
      });
      menu.append(button);
      return button;
    });

    function sync() {
      const name = select.getAttribute('aria-label') || 'Language';
      code.textContent = select.value.toUpperCase();
      trigger.setAttribute('aria-label', name + ' · ' + code.textContent + ' · ' + (select.selectedOptions[0]?.label || code.textContent));
      menu.setAttribute('aria-label', name);
      entries.forEach(item => item.setAttribute('aria-checked', String(item.lang === select.value)));
    }

    function close(focus = false) {
      if (menu.hidden) return;
      menu.hidden = true;
      root.style.removeProperty('--eh-language-height');
      trigger.setAttribute('aria-expanded', 'false');
      if (focus) trigger.focus({preventScroll:true});
    }

    function open(target = entries[select.selectedIndex] || entries[0]) {
      trigger.setAttribute('aria-expanded', 'true');
      menu.hidden = false;
      // Align the sheet with the header edges. Larger fonts get an unclipped vertical layout.
      const bar = (host.closest('.head') || root).getBoundingClientRect();
      const anchor = trigger.getBoundingClientRect();
      const limit = Math.min(352,bar.width,innerWidth-24);
      const left = Math.max(12,Math.min(bar.right-limit,innerWidth-limit-12));
      menu.style.width = limit+'px';
      menu.style.right = (anchor.right - left - limit)+'px';
      menu.classList.remove('stacked');
      const stack = entries.some(b=>b.scrollWidth>b.clientWidth+1);
      menu.classList.toggle('stacked',stack);
      menu.setAttribute('aria-orientation',stack?'vertical':'horizontal');
      root.style.setProperty('--eh-language-height',Math.ceil(menu.offsetHeight+4)+'px');
      target.focus({preventScroll:true});
      menu.scrollTop = Math.max(0, target.offsetTop - menu.clientHeight + target.offsetHeight + 6);
    }

    trigger.addEventListener('click', () => menu.hidden ? open() : close(true));
    host.addEventListener('keydown', e => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
      const key = e.key;
      if (key === 'Tab') { close(true); return; }
      const n = entries.length;
      const i = entries.indexOf(e.target);
      let next;
      if (key === 'ArrowDown' || (!menu.hidden && key === 'ArrowRight')) next = entries[(i + 1) % n];
      else if (key === 'ArrowUp' || (!menu.hidden && key === 'ArrowLeft')) next = entries[i < 0 ? n - 1 : (i + n - 1) % n];
      else if (menu.hidden) return;
      else if (key === 'Home') next = entries[0];
      else if (key === 'End') next = entries[n - 1];
      else if (key === 'Escape') close(true);
      else if (key.length === 1 && key.trim()) {
        next = entries.find(b => b.textContent.toLowerCase().startsWith(key.toLowerCase()));
        if (!next) return;
      } else return;
      e.preventDefault();
      e.stopPropagation();
      if (next) open(next);
    });

    host.append(trigger, menu);
    select.addEventListener('change', sync);
    sync();
    label.replaceWith(host);
    // Suppress the second, native control only after the enhancement is ready.
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    select.inert = true;
    host.append(select);
    current = {select, host, trigger, close};
    if (restore) trigger.focus({preventScroll:true});
  }

  function outside(e) {
    if (current && !current.host.contains(e.target)) current.close();
  }
  // Finish an outside activation before returning the content to its previous position.
  let pressing=false;
  document.addEventListener('pointerdown',()=>{pressing=true},true);
  document.addEventListener('pointercancel',()=>{pressing=false},true);
  document.addEventListener('pointerup',()=>{pressing=false},true);
  document.addEventListener('click',outside,true);
  document.addEventListener('focusin',e=>{if(!pressing)outside(e)},true);
  window.addEventListener('blur', () => current?.close());
  // A mobile keyboard or a browser toolbar can change height without rotating.
  let width = window.innerWidth;
  window.addEventListener('resize', () => {
    if (width === window.innerWidth) return;
    width = window.innerWidth;
    current?.close(true);
  });
  new MutationObserver(mount).observe(root, {childList:true, subtree:true});
  mount();
})();
