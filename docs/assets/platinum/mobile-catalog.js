(() => {
  'use strict';
  const view = document.getElementById('quick-catalog');
  if (!view) return;
  const compact = matchMedia(document.currentScript.dataset.compact);
  const full = document.documentElement.hasAttribute('data-full-guide');
  const simple = () => compact.matches && !full;
  const ru = view.lang === 'ru';
  const tr = (r,e) => view.lang === 'ro' ? window.EVECTUM_RO[e] : ru ? r : e;
  const params = new URLSearchParams(location.search);
  if (simple() && view.dataset.kind==='home' && ['#feature','#collection'].includes(location.hash)) {
    const requested = location.hash==='#feature'
      ? [...view.querySelectorAll('[data-tool]')].find(el=>el.dataset.tool===params.get('product'))
      : [...view.querySelectorAll('[data-folder]')].find(el=>el.dataset.folder===params.get('collection'));
    if (requested) { location.replace(requested.href); return; }
  }
  let reading;
  function loadReading() {
    if (reading || simple()) return;
    const scripts = [...document.querySelectorAll('[data-reading-src]')];
    reading = scripts.reduce((previous, item) => previous.then(() => new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = item.dataset.readingSrc;
      script.onload = resolve; script.onerror = reject;
      document.body.appendChild(script);
    })), Promise.resolve());
    reading.catch(() => { reading = null; });
  }
  loadReading();
  compact.addEventListener('change', loadReading);

  const search = view.querySelector('[data-quick-search]');
  const filter = view.querySelector('[data-quick-filter]');
  const results = view.querySelector('[data-results]');
  let deckChanged = () => {};
  if (search && results) {
    const rows = [...results.querySelectorAll('[data-quick-row]')];
    const searchCatalog = results.querySelector('[data-search-catalog]');
    const normalize = text => (text || '').toLocaleLowerCase().normalize('NFKD').replace(/\p{Diacritic}/gu,'').replaceAll('ё','е');
    const record = rows.map(row => ({row, terms:normalize(row.dataset.terms), groups:row.dataset.groups.split(' ')}));
    if (filter && [...filter.options].some(opt=>opt.value===params.get('collection'))) filter.value=params.get('collection');
    if (params.get('q')) search.value=params.get('q');
    function apply() {
      const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
      const findHome = view.dataset.kind==='home' && words.length>0;
      if (view.dataset.kind==='home') {
        results.hidden = !findHome;
        view.querySelectorAll('[data-home-section]').forEach(el => { el.hidden = findHome; });
      }
      let count = 0;
      for (const {row,terms,groups} of record) {
        row.hidden = words.some(word=>!terms.includes(word)) || Boolean(filter?.value && !groups.includes(filter.value));
        if (!row.hidden) count++;
      }
      results.querySelector('[data-found]').textContent = tr('Найдено','Found')+' · '+count;
      results.querySelector('[data-no-results]').hidden = count!==0;
      if (count === 0 && searchCatalog) {
        const url = new URL(searchCatalog.href);
        url.searchParams.set('q', search.value.trim());
        searchCatalog.href = url.href;
      }
      deckChanged();
    }
    search.addEventListener('input',apply); filter?.addEventListener('change',apply);apply();
  }

  const picker = view.querySelector('[data-picker]');
  if (picker) {
    const ribbon = picker.querySelector('[data-tabs]');
    const tabs = [...ribbon.querySelectorAll('[data-folder]')];
    const pages = picker.querySelector('[data-pages]');
    const paging = picker.querySelector('[data-paging]');
    const status = picker.querySelector('[data-position]');
    const play = picker.querySelector('[data-play]');
    const folderPage = picker.querySelector('[data-folder-page]');
    const rows = new Map([...view.querySelectorAll('[data-quick-row]')].map(row => [row.dataset.tool, row]));
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const smooth = () => reduced.matches ? 'instant' : 'smooth';
    let folder, cards = [], index = 0, browseIndex = 0, timer = 0, settleTimer = 0;
    let wantsMotion = !reduced.matches && params.get('autoplay') !== '0', firstTurn = true, lastWidth = 0;
    let visible = false, controlVisible = false, hovered = false;
    let pendingIndex = null, previousTouch = null;

    const toolIds = tab => tab.dataset.items.split(' ').filter(id => rows.has(id));
    function revealTab(tab, behavior, lead=0) {
      const desired = tab.offsetLeft - 1 - lead;
      ribbon.scrollTo({left:desired, behavior});
    }
    function schedule() {
      clearTimeout(timer);
      play.hidden = ribbon.scrollWidth <= ribbon.clientWidth;
      const on = wantsMotion && visible && controlVisible && !hovered && !document.hidden && !play.hidden;
      const label = on ? tr('Приостановить прокрутку папок','Pause scrolling folders') : tr('Включить автопрокрутку папок','Start scrolling folders');
      play.title = label;
      play.setAttribute('aria-label',label);
      play.setAttribute('aria-pressed',String(on));
      play.dataset.playing = String(on);
      play.querySelector('path').setAttribute('d',on ? 'M8 4v16m8-16v16' : 'm7 4 12 8-12 8z');
      if (on) timer = setTimeout(() => {
        if (!firstTurn || browseIndex === 0) browseIndex = (browseIndex + 1) % tabs.length;
        firstTurn = false;
        revealTab(tabs[browseIndex],smooth());
        schedule();
      },firstTurn ? 0 : 4600);
    }
    function pauseRibbon() {
      wantsMotion = false;
      ribbon.scrollTo({left:ribbon.scrollLeft,behavior:'instant'});
      schedule();
    }
    function shareSelection(write) {
      const current = new URL(location.href);
      current.searchParams.set('collection',folder.dataset.folder);
      const id = cards[index]?.dataset.card;
      if (id) current.searchParams.set('product',id);
      else current.searchParams.delete('product');
      if (write && /^https?:$/.test(location.protocol) && current.href !== location.href) history.replaceState(history.state,'',current);
      if (write && full && picker.offsetWidth) {
        window.dispatchEvent(new CustomEvent('hub:catalog-selection',{detail:{folder:folder.dataset.folder,product:id}}));
      }
    }
    function paintIndex(next, write=false, focus=false) {
      index = next;
      cards.forEach((card,i) => {
        card.tabIndex = i === index ? 0 : -1;
        card.setAttribute('aria-hidden',String(i !== index));
      });
      status.textContent = cards.length ? (index + 1) + ' / ' + cards.length : '';
      status.setAttribute('aria-label', cards.length ? tr('Инструмент ','Tool ') + (index + 1) + tr(' из ',' of ') + cards.length : '');
      if (focus) cards[index]?.focus({preventScroll:true});
      shareSelection(write);
    }
    function makeCard(id) {
      const row = rows.get(id);
      const card = document.createElement('a');
      card.className = 'qc-tool-card';
      card.href = row.href;
      card.dataset.card = id;
      const art = row.querySelector('img').cloneNode(true);
      art.width = 130; art.height = 130;
      if (row.dataset.cardCover && art.srcset) {
        art.srcset += ', '+row.dataset.cardCover+' 768w';
        art.sizes = '(max-width: 535px) 30vw, 150px';
      }
      const copy = document.createElement('span');
      copy.className = 'qc-tool-copy';
      const name = document.createElement('strong');
      name.textContent = row.querySelector('small').textContent;
      const task = document.createElement('span');
      task.textContent = row.querySelector('strong').textContent;
      const action = document.createElement('span');
      action.className = 'qc-read';
      action.append(document.createTextNode(tr('Открыть','Open')),folderPage.querySelector('svg').cloneNode(true));
      copy.append(name,task,action);
      card.append(art,copy);
      return card;
    }
    function alignCard(i, behavior) {
      if (cards[i] && pages.clientWidth) pages.scrollTo({left:cards[i].offsetLeft,behavior});
    }
    function showFolder(tab, id, write=false) {
      clearTimeout(settleTimer);
      previousTouch = null;
      pages.style.removeProperty('scroll-snap-type');
      folder = tab;
      browseIndex = tabs.indexOf(tab);
      for (const entry of tabs) {
        if (entry === tab) entry.setAttribute('aria-current','true');
        else entry.removeAttribute('aria-current');
      }
      cards = toolIds(tab).map(makeCard);
      const chosen = Math.max(0,cards.findIndex(card => card.dataset.card === id));
      const shelf = picker.querySelector('[data-shelf]');
      shelf.hidden = false;
      picker.querySelector('[data-empty]').hidden = Boolean(cards.length);
      paging.hidden = cards.length < 2;
      pages.hidden = !cards.length;
      folderPage.href = tab.href;
      folderPage.firstChild.textContent = tab.textContent + ' ';
      folderPage.setAttribute('aria-label',tr('Открыть папку «','Open folder “')+tab.textContent+tr('»','”'));
      pages.replaceChildren(...cards);
      if (cards[chosen]) cards[chosen].querySelector('img').loading = 'eager';
      pendingIndex = chosen;
      paintIndex(chosen,write);
      alignCard(chosen,'instant');
      revealTab(tab,'instant',firstTurn && wantsMotion && !write ? 24 : 0);
    }
    function step(direction,focus) {
      if (cards.length < 2) return;
      pauseRibbon();
      const indexBefore = index;
      const next = (index + direction + cards.length) % cards.length;
      pendingIndex = next;
      paintIndex(next,true,focus);
      alignCard(next,Math.abs(next-indexBefore)>1 ? 'instant' : smooth());
    }
    function settled() {
      if (!pages.clientWidth || cards.length < 2 || previousTouch) return;
      const next = Math.min(cards.length-1,Math.max(0,Math.round(pages.scrollLeft / pages.clientWidth)));
      if (pendingIndex !== null && (pendingIndex !== next || Math.abs(pages.scrollLeft-cards[next].offsetLeft)>1)) return;
      pages.style.removeProperty('scroll-snap-type');
      pendingIndex = null;
      if (next !== index) paintIndex(next,true,pages.contains(document.activeElement));
    }
    pages.addEventListener('scroll',() => {
      clearTimeout(settleTimer); settleTimer = setTimeout(settled,130);
    },{passive:true});
    pages.addEventListener('scrollend',settled);
    let swallowClick = false;
    pages.addEventListener('pointerdown',e => {
      if (!e.isPrimary || e.button !== 0 || cards.length < 2) return;
      swallowClick = false;
      pendingIndex = null;
      previousTouch = {id:e.pointerId,x:e.clientX,y:e.clientY,offset:pages.scrollLeft,
        start:Math.round(pages.scrollLeft/pages.clientWidth),dragging:false};
    });
    pages.addEventListener('pointermove', e => {
      const finger = previousTouch;
      if (!finger || e.pointerId !== finger.id) return;
      const dx = e.clientX-finger.x, dy = e.clientY-finger.y;
      if (!finger.dragging) {
        if (Math.abs(dy)>8 && Math.abs(dy)>Math.abs(dx)) {previousTouch=null;return;}
        if (Math.abs(dx)<7 || Math.abs(dx)<Math.abs(dy)*1.2) return;
        finger.dragging = true;
        pages.style.scrollSnapType = 'none';
        pages.setPointerCapture(e.pointerId);
      }
      e.preventDefault();
      pages.scrollLeft = finger.offset-dx;
    });
    function release(e) {
      const finger = previousTouch;
      if (!finger || e.pointerId !== finger.id) return;
      previousTouch = null;
      if (!finger.dragging) return;
      swallowClick = true;
      const dx = finger.x-e.clientX;
      const enough = e.type === 'pointerup' && Math.abs(dx) >= Math.min(42,pages.clientWidth*.1);
      const next = Math.max(0,Math.min(cards.length-1,finger.start+(enough ? Math.sign(dx) : 0)));
      pendingIndex = next;
      paintIndex(next,true);
      alignCard(next,smooth());
      clearTimeout(settleTimer); settleTimer = setTimeout(settled,180);
    }
    pages.addEventListener('pointerup',release);
    pages.addEventListener('pointercancel',release);
    pages.addEventListener('dragstart', e => e.preventDefault());
    pages.addEventListener('click',e => {
      if (swallowClick && e.detail !== 0) {e.preventDefault();swallowClick=false;}
    },true);
    picker.addEventListener('pointerdown',e => {if (!play.contains(e.target)) pauseRibbon();},{passive:true});
    picker.addEventListener('focusin',e => {if (!play.contains(e.target)) pauseRibbon();});
    play.addEventListener('click',() => {
      if (wantsMotion) pauseRibbon();
      else {wantsMotion = true; firstTurn = true; schedule();}
    });
    ribbon.addEventListener('click',e => {
      const tab = e.target.closest('[data-folder]');
      if (!tab || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); pauseRibbon(); showFolder(tab,tab === folder ? cards[index]?.dataset.card : null,true);
    });
    ribbon.addEventListener('keydown',e => {
      const target = e.target.closest('[data-folder]');
      const i = tabs.indexOf(target);
      const n = {ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
      if (i < 0 || n === undefined) return;
      e.preventDefault(); pauseRibbon();
      const tab = tabs[(n+tabs.length)%tabs.length];
      tab.focus({preventScroll:true}); showFolder(tab,null,true);
    });
    paging.querySelector('[data-prev]').addEventListener('click',() => step(-1,false));
    paging.querySelector('[data-next]').addEventListener('click',() => step(1,false));
    pages.addEventListener('keydown',e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1,true);
    });
    function fromUrl() {
      if (!picker.clientWidth) return;
      const query = new URLSearchParams(location.search);
      const id = query.get('product') || picker.dataset.initialProduct;
      const requested = tabs.find(tab => tab.dataset.folder === (query.get('collection') || picker.dataset.initialFolder));
      const match = rows.has(id) && tabs.find(tab => toolIds(tab).includes(id));
      const selected = (requested && (!match || toolIds(requested).includes(id))) ? requested : match;
      showFolder(selected || tabs[0],id);
    }
    fromUrl();
    window.addEventListener('popstate',fromUrl);
    const observeMotion = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === ribbon) visible = entry.isIntersecting;
        if (entry.target === play) controlVisible = entry.intersectionRatio >= .5;
      }
      schedule();
    },{threshold:[0,.5,1]});
    observeMotion.observe(ribbon);
    observeMotion.observe(play);
    ribbon.addEventListener('pointerenter',e => {if (e.pointerType === 'mouse') {hovered = true; schedule();}});
    ribbon.addEventListener('pointerleave',e => {if (e.pointerType === 'mouse') {hovered = false; schedule();}});
    let collapsed = !picker.clientWidth;
    new ResizeObserver(() => {
      if (picker.clientWidth && collapsed) fromUrl();
      collapsed = !picker.clientWidth;
      if (pages.clientWidth && lastWidth !== pages.clientWidth) {
        lastWidth = pages.clientWidth;
        pendingIndex = index; alignCard(index,'instant');
      }
      schedule();
    }).observe(picker);
    reduced.addEventListener('change',() => {if (reduced.matches) pauseRibbon();});
    document.addEventListener('visibilitychange',schedule);
    deckChanged = schedule;
    if (['#catalog','#collection'].includes(location.hash) && picker.offsetWidth) requestAnimationFrame(() => picker.scrollIntoView());
  }

  const select=view.querySelector('[data-platform]'), download=view.querySelector('[data-download]');
  if(select&&download) select.addEventListener('change',()=>{
    download.href=select.value; download.querySelector('span').textContent=tr('Скачать для ','Download for ')+select.selectedOptions[0].text.split(' 64-bit')[0];
    view.querySelector('[data-feedback]').textContent='';
  });
  async function copy(text, field, message) {
    const feedback=view.querySelector('[data-feedback]');
    try{
      if(!navigator.clipboard?.writeText)throw new Error('manual clipboard');
      await navigator.clipboard.writeText(text);feedback.textContent=message;return;
    }catch{
      field.value=text;field.hidden=false;field.focus({preventScroll:true});field.select();field.setSelectionRange(0,text.length);
      let ok=false;try{ok=document.execCommand('copy');}catch{}
      if(ok){field.hidden=true;feedback.textContent=message;}
      else feedback.textContent=tr('Текст выделен. Нажмите «Копировать» в меню телефона.','The text is selected. Choose Copy from your device menu.');
    }
  }
  view.querySelector('[data-copy-task]')?.addEventListener('click',()=>{
    const field=view.querySelector('[data-copy-value]');
    copy(field.value,field,tr('Задание скопировано. Вставьте его в чат с ИИ.','Request copied. Paste it into your AI chat.'));
  });
  view.querySelector('[data-copy-link]')?.addEventListener('click',()=>copy(download.href,view.querySelector('[data-link-fallback]'),tr('Ссылка скопирована. Её можно отправить себе на компьютер.','Link copied. You can send it to your computer.')));
  const back=view.querySelector('[data-quick-back]');
  if(back && view.dataset.kind==='tool' && document.referrer && document.referrer.startsWith(view.dataset.base)){
    const from = new URL(document.referrer);
    const root=new URL(view.dataset.base).pathname+(view.lang==='en'?'':view.lang+'/');
    const folder=from.pathname.startsWith(root+'topics/') || (from.pathname.startsWith(root+'collections/') && from.pathname.slice(root.length).split('/').filter(Boolean).length<4);
    if ((from.pathname===root || from.pathname===root+'tools/' || folder) && from.href!==location.href) {
      back.href=from.href;
      if (folder || from.pathname===root) back.lastChild.textContent=folder?tr('К папке','Back to folder'):tr('К задачам','Back to tasks');
    }
  }
})();
