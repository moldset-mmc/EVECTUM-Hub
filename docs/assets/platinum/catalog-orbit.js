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
    const pauseRegion = options.pauseWhileVisible;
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
    let pending = null, settleTimer = null, autoTimer = null, frame = null, dragFrame = null, measureFrame = null;
    let playing = false, autoWanted = options.autoplay !== false && !reduced.matches, firstAdvance = true, destroyed = false, inView = true, reading = false;
    let pointer = null, suppressClick = false, suppressTimer = null;
    let wheelDelta = 0, wheelLocked = false, wheelTimer = null, ignoreTouchWheelUntil = 0, measureKey = null;
    let cardWidth = 300, radius = 300, visibleSides = 3, compact = false, stride = 260;
    let poses = new Map();

    function attr(node, name, value) {
      if (!node) return;
      if (!original.has(node)) original.set(node, new Map());
      const saved = original.get(node);
      if (!saved.has(name)) saved.set(name, node.getAttribute(name));
      if (value === null) { if (node.hasAttribute(name)) node.removeAttribute(name); }
      else if (node.getAttribute(name) !== String(value)) node.setAttribute(name, String(value));
    }
    function style(node, name, value) {
      if (!styles.has(node)) styles.set(node, new Map());
      const saved = styles.get(node);
      if (!saved.has(name)) saved.set(name, [node.style.getPropertyValue(name), node.style.getPropertyPriority(name)]);
      if (node.style.getPropertyValue(name) !== value) node.style.setProperty(name, value);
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
      attr(toggle, 'disabled', cards.length < 2 || reading ? '' : null);
      attr(toggle, 'aria-pressed', playing);
      const label = root.getAttribute(playing ? 'data-orbit-pause-label' : 'data-orbit-play-label') || initialPlayLabel;
      if (toggleText && toggleText.textContent !== label) toggleText.textContent = label;
      attr(toggle, 'aria-label', label);
      attr(toggle, 'title', label);
      attr(status, 'aria-live', playing ? 'off' : 'polite');
    }
    function suspend() {
      win.clearTimeout(autoTimer); autoTimer = null;
      playing = false; controls();
    }
    function stop() {
      autoWanted = false; suspend();
    }
    function syncPlayback() {
      if (!autoWanted || pointer || destroyed || doc.hidden || !inView || reading || cards.length < 2) { suspend(); return; }
      if (!playing) { playing = true; controls(); }
      if (!pending) schedule();
    }
    function updateStatus() {
      if (!status) return;
      const index = cards.findIndex(card => id(card) === activeId);
      const title = cards[index]?.getAttribute('data-orbit-title') || '';
      status.textContent = index < 0
        ? root.getAttribute('data-orbit-empty-label') || ''
        : root.dataset.orbitKind === 'collections'
          ? (doc.documentElement.lang === 'ru' ? `Папка ${index + 1} из ${cards.length}` : doc.documentElement.lang === 'ro' ? `Colecția ${index + 1} din ${cards.length}` : `Folder ${index + 1} of ${cards.length}`)
          : `${title} · ${index + 1} / ${cards.length}`;
    }
    function isOnScreen(element) {
      const rect = element?.getBoundingClientRect();
      return !!rect && rect.width>0 && rect.height>0 && rect.bottom>0 && rect.right>0 && rect.top<win.innerHeight && rect.left<win.innerWidth;
    }
    function checkVisibility() {
      inView = isOnScreen(root);
      reading = isOnScreen(pauseRegion);
      syncPlayback();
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
      attr(viewport, 'tabindex', cards.length > 1 ? '0' : '-1');
    }
    function pose(center, delta = 0, instant = false, drag = 0) {
      const count = cards.length;
      const step = 360 / Math.max(20, count);

      const newPoses = new Map();
      const indexes = new Map(cards.map((card, index) => [card, index]));
      for (const card of allCards) {
        const index = indexes.get(card);
        if (index === undefined) { attr(card, 'data-orbit-rear', 'true'); continue; }
        let offset = distance(index, center, count);
        // With two cards a neighbor can enter from either side of the ring.
        if (compact && count === 2 && offset && drag) offset = drag > 0 ? -1 : 1;
        const rear = Math.abs(offset) > visibleSides;
        const old = poses.get(card);
        const jumped = Boolean(!instant && old && !rear && (old.rear || Math.abs(old.offset - delta - offset) > .1));
        const position = offset + drag;
        const depth = Math.min(Math.abs(position), 2);
        const angle = compact ? Math.max(-1.75, Math.min(1.75, position)) * 31 : position * step;
        const scale = Math.max(.58, 1 - (compact ? depth * .095 : Math.abs(offset) * .075));
        // A tilted plane's near corner must not cut through the front card.
        const separation = offset === 0 ? 0 : cardWidth * scale * Math.abs(Math.sin(angle * Math.PI / 180)) / 2 + 16;
        attr(card, 'data-orbit-rear', rear);
        attr(card, 'data-orbit-jump', jumped);
        newPoses.set(card, {offset, rear});
        // Hidden cards do not need a transform on each pointer sample.
        if (rear && old?.rear) continue;
        style(card, 'z-index', compact ? String(30 - Math.round(depth * 10)) : 'auto');
        if (compact) {
          // A wide front arc exposes both neighboring covers; drag is measured in card spacings.
          const arc = Math.max(-2, Math.min(2, position)) * .76;
          const x = stride * Math.sin(arc) / Math.sin(.76);
          const z = -cardWidth * .46 * depth;
          style(card, '--hub-orbit-pose', `translate(-50%,-50%) perspective(var(--hub-orbit-perspective,760px)) translate3d(${x.toFixed(2)}px,0,${z.toFixed(2)}px) rotateY(${angle.toFixed(2)}deg) scale(${scale.toFixed(3)})`);
        } else {
          style(card, '--hub-orbit-pose', `translate3d(-50%,-50%,${(-radius-separation).toFixed(2)}px) rotateY(${angle.toFixed(2)}deg) translateZ(${radius.toFixed(2)}px) scale(${scale.toFixed(3)})`);
        }
        style(card, '--hub-orbit-opacity', String(rear ? 0 : Math.max(.55, 1 - (compact ? depth * .11 : Math.abs(offset) * .12))));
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
      compact = width < 600;
      attr(root, 'data-orbit-compact', compact ? '' : null);
      visibleSides = width < 680 ? 2 : 3;
      cardWidth = compact ? Math.min(335, width * (cards.length === 1 ? .91 : .70)) : Math.min(420, width * .40);
      stride = cardWidth * .88;
      radius = cards.length < 2 ? 0 : Math.max(cardWidth * .75, Math.min(width * .62, cardWidth * 2.2));
      style(viewport, '--hub-orbit-card-width', `${cardWidth.toFixed(2)}px`);
      style(viewport, '--hub-orbit-radius', `${radius.toFixed(2)}px`);
      style(viewport, '--hub-orbit-perspective', `${Math.max(760, width * 1.2).toFixed(2)}px`);
      const height = Math.max(0, ...cards.map(card => card.offsetHeight || 0)) || cardWidth * .65 + 170;
      const key = `${width}/${height}/${cards.length}`;
      if (key === measureKey) return;
      measureKey = key;
      style(viewport, '--hub-orbit-height', `${Math.ceil(height + (compact ? 32 : 56))}px`);
      pose(Math.max(0, targetIndex), 0, true);
    }
    function requestMeasure() {
      if (measureFrame !== null || destroyed) return;
      measureFrame = win.requestAnimationFrame(() => { measureFrame = null; measure(); });
    }
    function schedule() {
      if (autoTimer !== null) return;
      if (!playing || destroyed || !inView || reading || doc.hidden || cards.length < 2) { suspend(); return; }
      const requested = Number(root.getAttribute('data-orbit-interval')) || 4000;
      autoTimer = win.setTimeout(() => {
        autoTimer = null; firstAdvance = false;
        choose(wrap(targetIndex + 1, cards.length), {source:'autoplay'});
      }, firstAdvance ? 0 : Math.max(2400, requested));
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
      autoWanted = true; checkVisibility();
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
        const index = cards.indexOf(card);
        if (pending && index===targetIndex) pending.source = 'card';
        else choose(index, {source:'card'});
      }
    }
    function keydown(event) {
      if (event.target?.closest?.('input,textarea,select,[contenteditable="true"]')) return;
      const destinations = {ArrowLeft:targetIndex - 1, ArrowRight:targetIndex + 1, Home:0, End:cards.length - 1};
      if (!(event.key in destinations) || !cards.length) return;
      event.preventDefault(); event.stopPropagation(); stop();
      choose(wrap(destinations[event.key], cards.length), {source:'keyboard', focusCard:!!cardAt(event.target)});
    }
    function gestureAxis(dx, dy) {
      const x = Math.abs(dx), y = Math.abs(dy);
      if (Math.max(x, y) <= 9) return null;
      if (x > y * 1.1) return 'x';
      if (y > x * 1.1) return 'y';
      return null;
    }
    function pointerDown(event) {
      if (event.isPrimary === false || (event.pointerType === 'mouse' && event.button !== 0) || cards.length < 2) return;
      pointer = {id:event.pointerId, type:event.pointerType, x:event.clientX, y:event.clientY, dx:0, axis:null};
      if (event.pointerType === 'mouse') stop(); else suspend();
      suppressClick = false;
    }
    function pointerMove(event) {
      if (!pointer || event.pointerId !== pointer.id) return;
      const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      if (!pointer.axis) {
        pointer.axis = gestureAxis(dx, dy);
        if (pointer.axis === 'x') {
          try { viewport.setPointerCapture(event.pointerId); } catch { /* Pointer may have left the document. */ }
          attr(root, 'data-orbit-dragging', 'true');
          if (pending) settle();
        }
      }
      if (pointer.axis !== 'x') return;
      event.preventDefault(); pointer.dx = dx;
      if (!reduced.matches && dragFrame === null) dragFrame = win.requestAnimationFrame(() => {
        dragFrame = null;
        if (!destroyed && pointer?.axis === 'x') pose(targetIndex, 0, false, Math.max(-1, Math.min(1, pointer.dx / (compact ? stride : cardWidth))));
      });
    }
    function pointerEnd(event, cancelled = false) {
      if (!pointer || event.pointerId !== pointer.id) return;
      const drag = pointer; pointer = null;
      if (dragFrame !== null) { win.cancelAnimationFrame(dragFrame); dragFrame = null; }
      attr(root, 'data-orbit-dragging', null);
      try { if (viewport.hasPointerCapture?.(event.pointerId)) viewport.releasePointerCapture(event.pointerId); } catch { /* Already released. */ }
      // A fast flick can finish before the browser delivers the last move.
      const dx = !cancelled && Number.isFinite(event.clientX) ? event.clientX - drag.x : drag.dx;
      const dy = Number.isFinite(event.clientY) ? event.clientY - drag.y : 0;
      const axis = drag.axis || (!cancelled && gestureAxis(dx, dy));
      if (axis !== 'x') { syncPlayback(); return; }
      stop();
      if (drag.type === 'touch') ignoreTouchWheelUntil = win.performance.now() + 320;
      suppressClick = true;
      win.clearTimeout(suppressTimer);
      suppressTimer = win.setTimeout(() => { suppressClick = false; }, 400);
      const threshold = Math.max(32, Math.min(70, cardWidth * .16));
      if (!cancelled && Math.abs(dx) >= threshold) choose(wrap(targetIndex + (dx < 0 ? 1 : -1), cards.length), {source:'swipe'});
      else pose(targetIndex, 0, reduced.matches);
    }
    function wheel(event) {
      if (event.ctrlKey || event.metaKey || cards.length < 2) return;
      const x = Number(event.deltaX) || 0, y = Number(event.deltaY) || 0;
      const horizontal = Math.abs(x) > Math.abs(y) ? x : event.shiftKey ? y : 0;
      if (!horizontal) return; // A vertical scroll belongs to the page.
      event.preventDefault();
      // Some touch backends emit wheel events for the same horizontal swipe.
      if (pointer?.type === 'touch' || win.performance.now() < ignoreTouchWheelUntil) {
        ignoreTouchWheelUntil = win.performance.now() + 320;
        return;
      }
      stop();
      win.clearTimeout(wheelTimer);
      wheelTimer = win.setTimeout(() => { wheelDelta = 0; wheelLocked = false; }, 180);
      if (wheelLocked || pending) return;
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? cardWidth : 1;
      wheelDelta += horizontal * scale;
      if (Math.abs(wheelDelta) < 32) return;
      wheelLocked = true;
      choose(wrap(targetIndex + (wheelDelta > 0 ? 1 : -1), cards.length), {source:'wheel'});
    }
    function refresh(initial = false) {
      if (destroyed) return;
      if (initial) suspend(); else stop();
      win.clearTimeout(settleTimer); pending = null; measureKey = null;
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
      checkVisibility();
    }
    function destroy() {
      if (destroyed) return;
      stop(); destroyed = true;
      win.clearTimeout(settleTimer); win.clearTimeout(suppressTimer); win.clearTimeout(wheelTimer);
      if (frame !== null) win.cancelAnimationFrame(frame);
      if (dragFrame !== null) win.cancelAnimationFrame(dragFrame);
      if (measureFrame !== null) win.cancelAnimationFrame(measureFrame);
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
    listen(doc,'pointermove',pointerMove,{passive:false});
    listen(doc,'pointerup',event => pointerEnd(event));
    listen(doc,'pointercancel',event => pointerEnd(event,true));
    // Touch starts with implicit capture on the hit child. Moving that capture
    // here emits a bubbling loss on the child; it must not cancel the gesture.
    listen(viewport,'lostpointercapture',event => { if (event.target === viewport) pointerEnd(event,true); });
    listen(win,'blur',() => { if (pointer) pointerEnd({pointerId:pointer.id},true); });
    listen(viewport,'dragstart',event => event.preventDefault());
    listen(viewport,'wheel',wheel,{passive:false});
    listen(prev,'click',event => { event.preventDefault(); event.stopPropagation(); stop(); if (cards.length > 1) choose(wrap(targetIndex - 1,cards.length),{source:'previous'}); });
    listen(next,'click',event => { event.preventDefault(); event.stopPropagation(); stop(); if (cards.length > 1) choose(wrap(targetIndex + 1,cards.length),{source:'next'}); });
    listen(toggle,'click',event => { event.preventDefault(); event.stopPropagation(); if (playing) stop(); else start(); });
    listen(root,'focusin',event => { if (!toggle?.contains(event.target) && !pointer) stop(); const card = cardAt(event.target); if (card && id(card) !== activeId) focus(viewport); });
    listen(doc,'visibilitychange',syncPlayback);
    const reduceChange = () => { if (reduced.matches) { stop(); settle(); } syncPlayback(); controls(); };
    if (reduced.addEventListener) listen(reduced,'change',reduceChange);
    else if (reduced.addListener) { reduced.addListener(reduceChange); listeners.push(() => reduced.removeListener(reduceChange)); }
    const resizeObserver = win.ResizeObserver ? new win.ResizeObserver(requestMeasure) : null;
    const intersectionObserver = win.IntersectionObserver ? new win.IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === root) inView = entry.isIntersecting;
        if (entry.target === pauseRegion) reading = entry.isIntersecting;
      }
      syncPlayback();
    }, {threshold:0}) : null;
    if (resizeObserver) resizeObserver.observe(viewport); else listen(win,'resize',requestMeasure);
    if (intersectionObserver) {
      intersectionObserver.observe(root);
      if (pauseRegion) intersectionObserver.observe(pauseRegion);
    }
    else { listen(win,'scroll',checkVisibility,{passive:true}); listen(win,'resize',checkVisibility); }
    const api = {select(value,settings = {}) { return choose(cards.findIndex(card => id(card) === value),{notify:settings.notify,source:'api'}); }, pause:stop, refresh() { refresh(false); }, destroy};
    instances.set(root,api); refresh(true);
    return api;
  }
  window.EvectumOrbit = Object.freeze({mount});
})();
