/* Circular 3D selection. Content and links stay owned by the page. */
(() => {
  'use strict';
  const instances = new WeakMap();
  const DURATION = 460;
  const FOCUSABLE = 'a[href],button,input,select,textarea,[tabindex],[contenteditable="true"]';
  const wrap = (value, count) => ((value % count) + count) % count;
  function distance(index, center, count) {
    let value = wrap(index - center, count);
    if (value > count / 2 || (value === count / 2 && index < center)) value -= count;
    return value;
  }

  function mount(root, options = {}) {
    if (!root?.querySelector) throw new TypeError('EvectumOrbit.mount requires an element');
    instances.get(root)?.destroy();
    const viewport = root.querySelector('[data-orbit-viewport]');
    const ring = root.querySelector('[data-orbit-ring]');
    if (!viewport || !ring) throw new Error('Orbit viewport and ring are required');
    const prev = root.querySelector('[data-orbit-prev]');
    const next = root.querySelector('[data-orbit-next]');
    const toggle = root.querySelector('[data-orbit-toggle]');
    const status = root.querySelector('[data-orbit-status]');
    const toggleText = toggle?.querySelector('[data-orbit-toggle-label]');
    const doc = root.ownerDocument;
    const win = doc.defaultView || window;
    const reduced = win.matchMedia?.('(prefers-reduced-motion: reduce)') || {matches:false};
    const original = new Map();
    const listeners = [];
    const classes = [];
    const styles = new Map();
    const originalStatus = status?.textContent;
    const originalToggleText = toggleText?.textContent;
    const initialPlayLabel = toggle?.getAttribute('aria-label') || toggleText?.textContent || '';
    let cards = [], allCards = [], activeId = null, targetIndex = -1;
    let pending = null, settleTimer = null, autoTimer = null, frame = null;
    let playing = false, remaining = 0, destroyed = false, inView = true;
    let pointer = null, suppressClick = false, suppressTimer = null;
    let cardWidth = 300, radius = 300, visibleSides = 3;
    let poses = new Map();

    function attr(node, name, value) {
      if (!node) return;
      if (!original.has(node)) original.set(node, new Map());
      const saved = original.get(node);
      if (!saved.has(name)) saved.set(name, node.getAttribute(name));
      if (value === null) node.removeAttribute(name);
      else node.setAttribute(name, String(value));
    }
    function style(node, name, value) {
      if (!styles.has(node)) styles.set(node, new Map());
      const saved = styles.get(node);
      if (!saved.has(name)) saved.set(name, [node.style.getPropertyValue(name), node.style.getPropertyPriority(name)]);
      node.style.setProperty(name, value);
    }
    function addClass(node, name) {
      if (!node.classList.contains(name)) { node.classList.add(name); classes.push([node, name]); }
    }
    function listen(node, name, fn, settings) {
      if (!node) return;
      node.addEventListener(name, fn, settings);
      listeners.push(() => node.removeEventListener(name, fn, settings));
    }
    function laterFrame(fn) {
      if (frame !== null) win.cancelAnimationFrame(frame);
      frame = win.requestAnimationFrame(() => { frame = null; if (!destroyed) fn(); });
    }
    function focus(node) { try { node?.focus({preventScroll:true}); } catch { node?.focus(); } }
    function id(card) { return card?.getAttribute('data-orbit-id') ?? null; }
    function controls() {
      for (const button of [prev,next]) attr(button, 'disabled', cards.length < 2 ? '' : null);
      attr(toggle, 'disabled', cards.length < 2 || reduced.matches ? '' : null);
      attr(toggle, 'aria-pressed', playing);
      const label = root.getAttribute(playing ? 'data-orbit-pause-label' : 'data-orbit-play-label') || initialPlayLabel;
      if (toggleText) toggleText.textContent = label;
      attr(toggle, 'aria-label', label);
      attr(status, 'aria-live', playing ? 'off' : 'polite');
    }
    function stop() {
      win.clearTimeout(autoTimer); autoTimer = null;
      playing = false; remaining = 0; controls();
    }
    function updateStatus() {
      if (!status) return;
      const index = cards.findIndex(card => id(card) === activeId);
      const title = cards[index]?.getAttribute('data-orbit-title') || '';
      status.textContent = index < 0
        ? root.getAttribute('data-orbit-empty-label') || ''
        : `${title} · ${index + 1} / ${cards.length}`;
    }
    function checkVisibility() {
      const rect = root.getBoundingClientRect();
      inView = rect.bottom > 0 && rect.right > 0 && rect.top < win.innerHeight && rect.left < win.innerWidth;
      if (!inView) stop();
    }
    function semantics() {
      for (const card of allCards) {
        const current = !card.hidden && id(card) === activeId;
        const rear = card.hidden || card.getAttribute('data-orbit-rear') === 'true';
        attr(card, 'tabindex', current ? '0' : '-1');
        attr(card, 'aria-hidden', current ? null : 'true');
        attr(card, 'aria-current', current ? 'true' : null);
        attr(card, 'data-orbit-active', current);
        attr(card, 'inert', rear ? '' : null);
        if (card.tagName === 'BUTTON') attr(card, 'aria-pressed', current);
        for (const child of card.querySelectorAll(FOCUSABLE)) {
          attr(child, 'tabindex', '-1');
          if (current) {
            const before = original.get(child).get('tabindex');
            if (before === null) child.removeAttribute('tabindex'); else child.setAttribute('tabindex', before);
          }
        }
      }
      attr(root, 'data-orbit-active', activeId || '');
      attr(viewport, 'tabindex', cards.length ? '0' : '-1');
    }
    function pose(center, delta = 0, instant = false, drag = 0) {
      const count = cards.length;
      const step = 360 / Math.max(20, count);
      const small = visibleSides === 2;
      const newPoses = new Map();
      for (const card of allCards) {
        const index = cards.indexOf(card);
        if (index < 0) { attr(card, 'data-orbit-rear', 'true'); continue; }
        const offset = distance(index, center, count);
        const rear = Math.abs(offset) > visibleSides;
        const old = poses.get(card);
        const jumped = Boolean(!instant && old && !rear && (old.rear || Math.abs(old.offset - delta - offset) > .1));
        const angle = offset * step + drag;
        const scale = Math.max(.58, 1 - Math.abs(offset) * (small ? .20 : .075));
        // A tilted plane's near corner must not cut through the front card.
        const separation = offset === 0 ? 0 : cardWidth * scale * Math.abs(Math.sin(angle * Math.PI / 180)) / 2 + 16;
        attr(card, 'data-orbit-rear', rear);
        attr(card, 'data-orbit-jump', jumped);
        style(card, '--hub-orbit-angle', `${angle}deg`);
        style(card, '--hub-orbit-scale', String(scale));
        style(card, '--hub-orbit-separation', `${separation.toFixed(3)}px`);
        style(card, '--hub-orbit-opacity', String(rear ? 0 : Math.max(.55, 1 - Math.abs(offset) * .12)));
        newPoses.set(card, {offset, rear});
      }
      poses = newPoses;
      if (instant) attr(root, 'data-orbit-instant', 'true');
      laterFrame(() => {
        attr(root, 'data-orbit-instant', null);
        for (const card of allCards) attr(card, 'data-orbit-jump', null);
      });
    }
    function measure() {
      if (destroyed) return;
      const width = viewport.clientWidth || root.clientWidth || 320;
      visibleSides = width < 680 ? 2 : 3;
      cardWidth = width < 600 ? Math.min(320, width * .78) : Math.min(420, width * .40);
      radius = cards.length < 2 ? 0 : Math.max(cardWidth * .75, Math.min(width * .62, cardWidth * 2.2));
      style(viewport, '--hub-orbit-card-width', `${cardWidth.toFixed(2)}px`);
      style(viewport, '--hub-orbit-radius', `${radius.toFixed(2)}px`);
      style(viewport, '--hub-orbit-perspective', `${Math.max(760, width * 1.2).toFixed(2)}px`);
      const height = Math.max(0, ...cards.map(card => card.offsetHeight || 0)) || cardWidth * .65 + 170;
      style(viewport, '--hub-orbit-height', `${Math.ceil(height + 56)}px`);
      pose(Math.max(0, targetIndex), 0, true);
    }
    function schedule() {
      win.clearTimeout(autoTimer); autoTimer = null;
      if (!playing || destroyed || !inView || doc.hidden || reduced.matches || cards.length < 2) { stop(); return; }
      if (remaining <= 0) { stop(); return; }
      const requested = Number(root.getAttribute('data-orbit-interval')) || 4000;
      autoTimer = win.setTimeout(() => {
        autoTimer = null; remaining--;
        choose(wrap(targetIndex + 1, cards.length), {source:'autoplay'});
      }, Math.max(2400, requested));
    }
    function settle() {
      win.clearTimeout(settleTimer); settleTimer = null;
      if (!pending || destroyed) return;
      const change = pending; pending = null;
      const before = activeId;
      activeId = id(cards[targetIndex]);
      attr(root, 'data-orbit-moving', null);
      semantics(); updateStatus();
      if (change.focusCard) focus(cards[targetIndex]);
      if (playing && remaining <= 0) stop();
      if (change.notify !== false && before !== activeId) {
        options.onChange?.(activeId, {index:targetIndex, total:cards.length, previousId:before, source:change.source});
      }
      if (!destroyed && playing) schedule();
    }
    function choose(index, settings = {}) {
      if (destroyed || !cards.length || index < 0 || index >= cards.length) return false;
      if (index === targetIndex) return false;
      if (settings.source !== 'autoplay') stop();
      const previous = targetIndex;
      const delta = distance(index, previous, cards.length);
      targetIndex = index;
      win.clearTimeout(settleTimer);
      pending = {source:settings.source || 'api', notify:settings.notify, focusCard:settings.focusCard};
      if (allCards.some(card => card.contains(doc.activeElement))) focus(viewport);
      attr(root, 'data-orbit-moving', 'true');
      pose(targetIndex, delta, reduced.matches);
      semantics();
      if (reduced.matches) settle(); else settleTimer = win.setTimeout(settle, DURATION + 20);
      return true;
    }
    function start() {
      checkVisibility();
      if (destroyed || reduced.matches || doc.hidden || !inView || cards.length < 2) return;
      if (pending) settle();
      remaining = cards.length; playing = true; controls(); schedule();
    }
    function cardAt(target) {
      const card = target?.closest?.('[data-orbit-card]');
      return card?.parentElement === ring && cards.includes(card) ? card : null;
    }
    function click(event) {
      const card = cardAt(event.target);
      if (!card) return;
      if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; return; }
      stop();
      if (pending || id(card) !== activeId) {
        event.preventDefault(); event.stopPropagation();
        choose(cards.indexOf(card), {source:'card'});
      }
    }
    function keydown(event) {
      if (event.target?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
      const destinations = {ArrowLeft:targetIndex - 1, ArrowRight:targetIndex + 1, Home:0, End:cards.length - 1};
      if (!(event.key in destinations) || !cards.length) return;
      event.preventDefault(); event.stopPropagation(); stop();
      choose(wrap(destinations[event.key], cards.length), {source:'keyboard', focusCard:!!cardAt(event.target)});
    }
    function pointerDown(event) {
      if (event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0) || cards.length < 2) return;
      stop(); suppressClick = false;
      pointer = {id:event.pointerId, x:event.clientX, y:event.clientY, dx:0, axis:null};
    }
    function pointerMove(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      if (!pointer.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 9) {
        pointer.axis = Math.abs(dx) > Math.abs(dy) * 1.25 ? 'x' : 'y';
        if (pointer.axis === 'x') {
          try { viewport.setPointerCapture(event.pointerId); } catch { /* Pointer may have left the document. */ }
          attr(root, 'data-orbit-dragging', 'true');
          if (pending) settle();
        }
      }
      if (pointer.axis !== 'x') return;
      event.preventDefault(); pointer.dx = dx;
      if (!reduced.matches) pose(targetIndex, 0, false, Math.max(-12, Math.min(12, dx / cardWidth * 18)));
    }
    function pointerEnd(event, cancelled = false) {
      if (!pointer || event.pointerId !== pointer.id) return;
      const drag = pointer; pointer = null;
      attr(root, 'data-orbit-dragging', null);
      try { if (viewport.hasPointerCapture?.(event.pointerId)) viewport.releasePointerCapture(event.pointerId); } catch { /* Already released. */ }
      if (drag.axis !== 'x') return;
      suppressClick = true;
      win.clearTimeout(suppressTimer);
      suppressTimer = win.setTimeout(() => { suppressClick = false; }, 400);
      const threshold = Math.max(32, Math.min(70, cardWidth * .16));
      if (!cancelled && Math.abs(drag.dx) >= threshold) choose(wrap(targetIndex + (drag.dx < 0 ? 1 : -1), cards.length), {source:'swipe'});
      else pose(targetIndex, 0, reduced.matches);
    }
    function refresh(initial = false) {
      if (destroyed) return;
      stop(); win.clearTimeout(settleTimer); pending = null;
      const before = activeId;
      const focusedCard = allCards.find(card => card.contains(doc.activeElement));
      for (const card of allCards) resizeObserver?.unobserve(card);
      allCards = Array.from(ring.children).filter(card => card.matches('[data-orbit-card]'));
      cards = allCards.filter(card => !card.hidden);
      const ids = cards.map(id);
      if (ids.some(value => !value) || new Set(ids).size !== ids.length) throw new Error('Orbit cards require unique non-empty data-orbit-id');
      allCards.forEach(card => addClass(card, 'hub-orbit-card'));
      const requested = initial ? options.initialId : activeId;
      targetIndex = Math.max(0, ids.indexOf(requested));
      if (!cards.length) targetIndex = -1;
      activeId = id(cards[targetIndex]);
      poses = new Map();
      attr(root, 'data-orbit-count', cards.length);
      attr(root, 'data-orbit-moving', null);
      measure(); semantics(); controls(); updateStatus();
      for (const card of allCards) resizeObserver?.observe(card);
      if (focusedCard && (focusedCard.hidden || !cards.includes(focusedCard))) {
        if (cards[targetIndex]) focus(cards[targetIndex]);
        else { if (!root.hasAttribute('tabindex')) attr(root,'tabindex','-1'); focus(root); }
      }
      if (!initial && before !== activeId) options.onChange?.(activeId, {index:targetIndex,total:cards.length,previousId:before,source:'refresh'});
    }
    function destroy() {
      if (destroyed) return;
      stop(); destroyed = true;
      win.clearTimeout(settleTimer); win.clearTimeout(suppressTimer);
      if (frame !== null) win.cancelAnimationFrame(frame);
      resizeObserver?.disconnect(); intersectionObserver?.disconnect();
      listeners.forEach(remove => remove());
      for (const [node,saved] of original) for (const [name,value] of saved) {
        if (value === null) node.removeAttribute(name); else node.setAttribute(name,value);
      }
      for (const [node,saved] of styles) for (const [name,[value,priority]] of saved) {
        if (value) node.style.setProperty(name,value,priority); else node.style.removeProperty(name);
      }
      classes.forEach(([node,name]) => node.classList.remove(name));
      if (status) status.textContent = originalStatus;
      if (toggleText) toggleText.textContent = originalToggleText;
      instances.delete(root);
    }

    addClass(root,'hub-orbit'); addClass(viewport,'hub-orbit-viewport'); addClass(ring,'hub-orbit-ring');
    attr(root,'data-orbit-ready','true');
    attr(viewport,'role',viewport.getAttribute('role') || 'region');
    attr(status,'aria-atomic','true');
    style(root,'--hub-orbit-duration',`${DURATION}ms`);
    listen(root,'click',click,true);
    listen(viewport,'keydown',keydown);
    listen(viewport,'pointerdown',pointerDown);
    listen(viewport,'pointermove',pointerMove,{passive:false});
    listen(viewport,'pointerup',event => pointerEnd(event));
    listen(viewport,'pointercancel',event => pointerEnd(event,true));
    listen(viewport,'lostpointercapture',event => pointerEnd(event,true));
    listen(viewport,'dragstart',event => event.preventDefault());
    listen(prev,'click',event => { event.preventDefault(); event.stopPropagation(); stop(); if (cards.length > 1) choose(wrap(targetIndex - 1,cards.length),{source:'previous'}); });
    listen(next,'click',event => { event.preventDefault(); event.stopPropagation(); stop(); if (cards.length > 1) choose(wrap(targetIndex + 1,cards.length),{source:'next'}); });
    listen(toggle,'click',event => { event.preventDefault(); event.stopPropagation(); if (playing) stop(); else start(); });
    listen(root,'focusin',event => { if (!toggle?.contains(event.target)) stop(); const card = cardAt(event.target); if (card && id(card) !== activeId) focus(viewport); });
    listen(doc,'visibilitychange',() => { if (doc.hidden) stop(); });
    const reduceChange = () => { if (reduced.matches) { stop(); settle(); } controls(); };
    if (reduced.addEventListener) listen(reduced,'change',reduceChange);
    else if (reduced.addListener) { reduced.addListener(reduceChange); listeners.push(() => reduced.removeListener(reduceChange)); }
    const resizeObserver = win.ResizeObserver ? new win.ResizeObserver(() => measure()) : null;
    const intersectionObserver = win.IntersectionObserver ? new win.IntersectionObserver(entries => {
      for (const entry of entries) if (entry.target === root) { inView = entry.isIntersecting; if (!inView) stop(); }
    }, {threshold:0}) : null;
    if (resizeObserver) resizeObserver.observe(viewport); else listen(win,'resize',measure);
    if (intersectionObserver) intersectionObserver.observe(root);
    else { listen(win,'scroll',checkVisibility,{passive:true}); listen(win,'resize',checkVisibility); }
    const api = {select(value,settings = {}) { return choose(cards.findIndex(card => id(card) === value),{notify:settings.notify,source:'api'}); }, refresh() { refresh(false); }, destroy};
    instances.set(root,api); refresh(true);
    return api;
  }
  window.EvectumOrbit = Object.freeze({mount});
})();
