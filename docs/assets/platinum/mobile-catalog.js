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

  const deck = view.querySelector('[data-deck]');
  if (deck) {
    const track = deck.querySelector('[data-track]'), controls = deck.querySelector('[data-deck-controls]');
    const items = [...track.children], total = items.length;
    const play = controls.querySelector('[data-play]'), status=deck.querySelector('[data-deck-status]');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const indexFor = name=>Math.max(0,items.findIndex(el=>el.dataset.folder===name));
    let index=indexFor(params.get('collection')), requested=null, wanted=!reduced.matches && params.get('autoplay')!=='0';
    let initialized=false, first=true, startTimer, restTimer, oldWidth=0, isScrolling=false, touchOrigin=null, hovered=false;
    let motionFrame=0, queuedSteps=0, swipeTarget=null;
    const clone = item => {
      const el=item.cloneNode(true); el.dataset.wrap='';el.tabIndex=-1;el.setAttribute('aria-hidden','true');return el;
    };
    const startClone=clone(items[total-1]),endClone=clone(items[0]);
    track.prepend(startClone);track.append(endClone);
    const slides=[...track.children];
    slides.forEach((slide,slot)=>slide.style.setProperty('--slot',String(slot)));
    let spacing=0, firstOffset=0, depthFrame=0;
    function updateDepth() {
      depthFrame=0;
      if (!spacing || reduced.matches) return;
      const position=(track.scrollLeft-firstOffset)/spacing;
      track.style.setProperty('--deck-at',position.toFixed(3));
    }
    const at = node=>node.offsetLeft-(track.clientWidth-node.offsetWidth)/2;
    const align = node => track.scrollTo({left:at(node),behavior:'instant'});
    const label = on=>on?tr('Приостановить автопрокрутку','Pause autoplay'):tr('Включить автопрокрутку','Start autoplay');
    const iconPath = on=>on?'M9 5v14m6-14v14':'m8 5 11 7-11 7z';
    function canPlay() {
      if (!wanted || !initialized || hovered || !simple() || document.hidden) return false;
      const button = play.getBoundingClientRect();
      const rail = track.getBoundingClientRect();
      const railOnScreen = Math.min(rail.bottom,innerHeight) - Math.max(rail.top,0);
      return button.height>0 && button.top>=0 && button.bottom<=innerHeight && railOnScreen>=rail.height/2;
    }
    function paint(on=canPlay()) {
      play.setAttribute('aria-label',label(wanted));play.title=label(wanted);play.dataset.playing=String(on);
      play.querySelector('path').setAttribute('d',iconPath(wanted));
      status.setAttribute('aria-live',on?'off':'polite');
      const position = tr('Папка ','Folder ')+(index+1)+tr(' из ',' of ')+total;
      if (status.textContent !== position) status.textContent=position;
      items.forEach((item,i) => { item.tabIndex=i===index?0:-1; });
    }
    function schedule() {
      clearTimeout(startTimer);
      const on = canPlay();
      paint(on);
      if (on && requested===null && !isScrolling && !touchOrigin) {
        startTimer=setTimeout(()=>{if(canPlay()){first=false;advance(1);}},first?0:4800);
      }
    }
    function stop() {wanted=false;schedule();}
    function cancelMotion(restoreSnap=true) {
      if (motionFrame) cancelAnimationFrame(motionFrame);
      motionFrame=0;
      if (restoreSnap) track.style.removeProperty('scroll-snap-type');
    }
    function nearestSlot() {
      const position=track.scrollLeft;
      let nearest=0, distance=Infinity;
      slides.forEach((slide,slot)=>{
        const delta=Math.abs(at(slide)-position);
        if(delta<distance){distance=delta;nearest=slot;}
      });
      return nearest;
    }
    function goTo(next) {
      cancelMotion(false);clearTimeout(startTimer);swipeTarget=null;requested=next;
      const origin=track.scrollLeft, target=Math.round(at(slides[next])), distance=target-origin;
      if (reduced.matches || Math.abs(distance)<3) {
        align(slides[next]);track.style.removeProperty('scroll-snap-type');finish();return;
      }
      // Keep a native scroll surface under the finger. A timed turn only moves its offset.
      // Capping a late frame keeps a busy browser from jumping across most of a cover.
      track.style.scrollSnapType='none';
      const duration=Math.min(440,Math.max(200,Math.abs(distance)*1.35));
      let elapsed=0,previous;
      function step(time) {
        if (previous!==undefined) elapsed+=Math.max(0,Math.min(time-previous,32));
        previous=time;
        const p=Math.min(1,elapsed/duration);
        track.scrollLeft=origin+distance*p*p*(3-2*p);
        if (p<1) motionFrame=requestAnimationFrame(step);
        else {
          motionFrame=0;track.style.removeProperty('scroll-snap-type');finish();
        }
      }
      motionFrame=requestAnimationFrame(step);
    }
    function advance(direction) {
      if (motionFrame || requested!==null) {
        queuedSteps=Math.max(-total,Math.min(total,queuedSteps+direction));
        return;
      }
      goTo(index+1+direction);
    }
    function finish() {
      clearTimeout(restTimer);
      if (motionFrame || touchOrigin || !initialized || !track.clientWidth) return;
      // Let the native swipe settle before correcting a short drag or rebasing a wrap.
      if (swipeTarget!==null) {
        const target=swipeTarget;swipeTarget=null;
        if(Math.abs(track.scrollLeft-at(slides[target]))>2){goTo(target);return;}
      }
      if (requested!==null && Math.abs(track.scrollLeft-at(slides[requested]))>2) return;
      isScrolling=false;
      const nearest=nearestSlot();
      index=(nearest-1+total)%total;requested=null;
      if(nearest===0 || nearest===total+1) {align(items[index]);updateDepth();}
      if(queuedSteps){
        const direction=Math.sign(queuedSteps);queuedSteps-=direction;paint();advance(direction);return;
      }
      schedule();
    }
    function measure() {
      if(!track.clientWidth||!simple()) return;
      if(!initialized || oldWidth!==track.clientWidth) {
        cancelMotion();queuedSteps=0;swipeTarget=null;initialized=true;oldWidth=track.clientWidth;requested=null;
        spacing=slides[2].offsetLeft-slides[1].offsetLeft;firstOffset=at(slides[0]);
        align(items[index]);updateDepth();track.dataset.depth='';controls.hidden=false;status.hidden=false;
      }
      schedule();
    }
    track.addEventListener('scroll',()=>{
      isScrolling=true;clearTimeout(startTimer);clearTimeout(restTimer);
      if(!depthFrame && !reduced.matches)depthFrame=requestAnimationFrame(updateDepth);
      restTimer=setTimeout(finish,160);
    },{passive:true});
    if ('onscrollend' in track) track.addEventListener('scrollend',finish);
    track.addEventListener('pointerdown',event=>{
      cancelMotion(event.pointerType!=='touch');queuedSteps=0;requested=null;swipeTarget=null;stop();
    },{passive:true});
    track.addEventListener('touchstart',event=>{
      if (event.touches.length!==1) {touchOrigin=null;track.style.removeProperty('scroll-snap-type');return;}
      const finger=event.touches[0];
      // A finger can interrupt a turn after the next cover has crossed the centre.
      const slot=nearestSlot(), realSlot=(slot-1+total)%total+1;
      if(slot!==realSlot) track.scrollBy({left:at(slides[realSlot])-at(slides[slot]),behavior:'instant'});
      touchOrigin={x:finger.clientX,y:finger.clientY,slide:realSlot};
    },{passive:true});
    track.addEventListener('touchend',event=>{
      const origin=touchOrigin;touchOrigin=null;
      if (!origin || event.touches.length) return;
      const finger=event.changedTouches[0], dx=finger.clientX-origin.x, dy=finger.clientY-origin.y;
      if (Math.abs(dx)>Math.max(28,track.clientWidth*.13) && Math.abs(dx)>Math.abs(dy)*1.35) {
        swipeTarget=origin.slide+(dx<0?1:-1);
      }
      track.style.removeProperty('scroll-snap-type');clearTimeout(restTimer);restTimer=setTimeout(finish,160);
    },{passive:true});
    track.addEventListener('touchcancel',()=>{touchOrigin=null;track.style.removeProperty('scroll-snap-type');restTimer=setTimeout(finish,160);},{passive:true});
    track.addEventListener('wheel',event=>{if(Math.abs(event.deltaX)>Math.abs(event.deltaY)||event.shiftKey)stop();},{passive:true});
    deck.addEventListener('focusin',event=>{
      if (event.target!==play || play.matches(':focus-visible')) stop();
    });
    deck.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovered=true;schedule();}});
    deck.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){hovered=false;schedule();}});
    track.addEventListener('keydown',event=>{
      if (event.key==='Tab' && requested!==null) {
        queuedSteps=0;cancelMotion();align(slides[requested]);finish();return;
      }
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
      event.preventDefault();stop();
      if (event.target!==track) track.focus({preventScroll:true});
      if(event.key==='Home'||event.key==='End'){queuedSteps=0;goTo(event.key==='Home'?1:total);}
      else advance(event.key==='ArrowRight'?1:-1);
    });
    controls.querySelector('[data-prev]').addEventListener('click',()=>{stop();advance(-1);});
    controls.querySelector('[data-next]').addEventListener('click',()=>{stop();advance(1);});
    play.addEventListener('click',()=>{wanted=!wanted;first=false;schedule();});
    reduced.addEventListener('change',()=>{if(reduced.matches){wanted=false;if(requested!==null)goTo(requested);}schedule();});
    document.addEventListener('visibilitychange',schedule);
    if ('IntersectionObserver' in window){
      const observer = new IntersectionObserver(schedule,{threshold:[0,.5,1]});
      observer.observe(track);observer.observe(play);
    }else{
      window.addEventListener('scroll',schedule,{passive:true});
      window.addEventListener('resize',schedule);
    }
    if('ResizeObserver' in window)new ResizeObserver(measure).observe(track);else window.addEventListener('resize',measure);
    compact.addEventListener('change',measure);
    deckChanged=()=>{if(track.offsetWidth)measure();else schedule();};
    measure();
    if(simple() && location.hash==='#catalog') requestAnimationFrame(()=>deck.scrollIntoView({block:'start'}));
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
