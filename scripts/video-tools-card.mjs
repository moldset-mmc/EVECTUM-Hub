const slugs = new Set(['huashu-motion','rossark-motion','take-one','reanimate','argo','explainroo','video-director','earshot','taste-skill']);
export const isVideoTool = slug => slugs.has(slug);
const copy = {
  en: { demo:'Explore the workflow', source:'Original on GitHub', video:'Watch the source video', title:'Follow a small example', note:'An illustrated workflow prepared for this guide. It does not run the tool or show a measured result.', play:'Play steps', pause:'Pause', replay:'Replay', nav:'Workflow steps', guide:'Read the practical guide', art:'Original concept artwork for this guide', extra:'Additional mention in the video', draft:'Example material', input:'Input', process:'Action', output:'Review', brand:'Brand materials', beat:'Music timing', frame:'Film sequence', layers:'Drawing parts', body:'Pot', face:'Stem', arms:'Leaves', time:'Shared timing', brief:'A short brief', scenes:'Storyboard', review:'Review notes', reference:'Reference', rebuild:'Rebuilt motion', compare:'Compare both recordings', choose:'Choose a time', booking:'Sample booking page', confirm:'Review the booking', words:'English sample narration', align:'Align words and scenes', render:'Review the narrated clip', rule:'Readability on a phone', timeline:'Set scene timing', check:'Checks to perform', text:'Text size', sound:'Loudness', motion:'Motion', sfx:'Describe one sound', parameters:'Shape the effect', wave:'Inspect the result', attack:'Sound onset', sustain:'Body', decay:'Decay', click:'Click', hover:'Hover state', rest:'Resting state', loop:'Check the loop and the still state', listen:'Optional: listen tools', palette:'Choose fonts and colours', layout:'Build the page', sizes:'Check two screen widths', titleSample:'A clear page title', bodySample:'Service details and booking information.', actionSample:'View the service' },
  ru: { demo:'Посмотреть порядок работы', source:'Оригинал на GitHub', video:'Открыть фрагмент видео', title:'Разберите небольшой пример', note:'Учебная иллюстрация, подготовленная для этого руководства. Она не запускает инструмент и не показывает измеренный результат.', play:'Воспроизвести', pause:'Пауза', replay:'Повторить', nav:'Этапы работы', guide:'Читать практическое руководство', art:'Авторская концептуальная обложка для руководства', extra:'Дополнительное упоминание в видео', draft:'Учебный материал', input:'Входные данные', process:'Действие', output:'Проверка', brand:'Материалы бренда', beat:'Ритм музыки', frame:'Последовательность кадров', layers:'Части рисунка', body:'Горшок', face:'Стебель', arms:'Листья', time:'Общий ритм', brief:'Краткая задача', scenes:'План кадров', review:'Замечания после просмотра', reference:'Оригинал', rebuild:'Воссозданное движение', compare:'Сравнить две записи', choose:'Выбрать время', booking:'Учебная страница записи', confirm:'Проверить запись', words:'Пример речи на английском', align:'Совместить слова и сцены', render:'Просмотреть ролик с озвучкой', rule:'Читаемость на телефоне', timeline:'Задать длительности сцен', check:'Что нужно проверить', text:'Размер текста', sound:'Громкость', motion:'Движение', sfx:'Описать один звук', parameters:'Настроить эффект', wave:'Проверить результат', attack:'Начало звука', sustain:'Основной звук', decay:'Затухание', click:'Щелчок', hover:'При наведении', rest:'Исходное состояние', loop:'Проверить цикл и неподвижный вариант', listen:'Дополнительно: инструменты listen', palette:'Выбрать шрифты и цвета', layout:'Собрать страницу', sizes:'Проверить две ширины экрана', titleSample:'Понятный заголовок страницы', bodySample:'Описание услуги и условия записи.', actionSample:'Посмотреть услугу' }
};
const timestamps = {'huashu-motion':45,'rossark-motion':230,'take-one':300,reanimate:416,argo:538,explainroo:589,'video-director':681,earshot:777,'taste-skill':777};
const artDescriptions = {
  "huashu-motion": {
    "en": "Concept artwork: a silver metronome beside a coloured filmstrip.",
    "ru": "Концептуальная иллюстрация: серебристый метроном рядом с цветной киноплёнкой."
  },
  "rossark-motion": {
    "en": "Concept artwork: three articulated artist mannequins showing successive poses.",
    "ru": "Концептуальная иллюстрация: три шарнирные фигуры в последовательных позах."
  },
  "take-one": {
    "en": "Concept artwork: an unmarked clapperboard, a film reel and three storyboard photographs.",
    "ru": "Концептуальная иллюстрация: хлопушка без надписей, катушка плёнки и три кадра раскадровки."
  },
  "reanimate": {
    "en": "Concept artwork: matching pendulums and photographs of their motion.",
    "ru": "Концептуальная иллюстрация: два одинаковых маятника и фотографии фаз движения."
  },
  "argo": {
    "en": "Concept artwork: sculptural browser frames, a cursor and a filmstrip.",
    "ru": "Концептуальная иллюстрация: объёмные рамки браузера, курсор и киноплёнка."
  },
  "explainroo": {
    "en": "Concept artwork: a microphone and a sculptural sound wave beside three scene photographs.",
    "ru": "Концептуальная иллюстрация: микрофон и объёмная звуковая волна рядом с тремя кадрами."
  },
  "video-director": {
    "en": "Concept artwork: an optical loupe inspecting film on an editing light table.",
    "ru": "Концептуальная иллюстрация: оптическая лупа над плёнкой на монтажном световом столе."
  },
  "earshot": {
    "en": "Concept artwork: an exposed loudspeaker driver and a silver ribbon shaped like a sound wave.",
    "ru": "Концептуальная иллюстрация: открытый динамик и серебристая лента в форме звуковой волны."
  },
  "taste-skill": {
    "en": "Concept artwork: paper swatches, architectural photographs and metal design tools.",
    "ru": "Концептуальная иллюстрация: образцы бумаги, архитектурные фотографии и металлические инструменты дизайнера."
  }
};
export function videoToolHero({ctx,tool,lang,esc,arrow}) {
  const c=copy[lang],s=tool.slug,seconds=timestamps[s],stamp=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
  return `<section class="vt-intro"><div class="vt-intro-text"><h1>${esc(tool.name)}</h1><p class="vt-lead">${esc(tool.lead[lang])}</p><p class="vt-summary">${esc(tool.summary[lang])}</p><div class="button-row"><a class="primary" href="#process">${esc(c.demo)}${arrow}</a><a class="secondary" href="${esc(tool.url)}">${esc(c.source)}</a></div><p class="vt-provenance"><a href="https://www.youtube.com/watch?v=oTWUyW_bR-g&amp;t=${seconds}s">${esc(c.video)} · ${stamp}</a>${s==='taste-skill'?`<span>${esc(c.extra)}</span>`:''}</p></div><figure class="vt-cover"><img src="${ctx.asset('platinum/'+s+'.webp')}" srcset="${ctx.asset('platinum/'+s+'-768.webp')} 768w, ${ctx.asset('platinum/'+s+'.webp')} 1536w" sizes="(max-width: 760px) 94vw, 52vw" alt="${esc(artDescriptions[s][lang])}" width="1536" height="1024" fetchpriority="high" decoding="async"><figcaption>${esc(c.art)}</figcaption></figure></section>`;
}
function specimen(slug,index,c,e) {
  const title=(text,body)=>`<div class="vt-specimen"><h4>${e(text)}</h4>${body}</div>`;
  const chips=(labels,cls='')=>`<div class="vt-tokens ${cls}">${labels.map(x=>`<span>${e(x)}</span>`).join('')}</div>`;
  const tracks=(names)=>`<div class="vt-tracks">${names.map((n,i)=>`<div><span>${e(n)}</span><div class="vt-track"><i class="vt-bar vt-bar-${i}" aria-hidden="true"></i></div></div>`).join('')}</div>`;
  const frames=`<div class="vt-frames" aria-hidden="true"><span></span><span></span><span></span></div>`;
  switch(slug){
    case 'huashu-motion': return [title(c.brand,`<div class="vt-swatches" aria-hidden="true"><i></i><i></i><i></i></div>${chips(['Aa','16:9','00:20'])}`),title(c.beat,tracks([c.sound,c.frame])),title(c.frame,frames+chips([c.input,c.process,c.output]))][index];
    case 'rossark-motion': return [title(c.layers,`<div class="vt-parts"><span>${e(c.body)}</span><div><span>${e(c.face)}</span><span>${e(c.arms)}</span></div></div>`),title(c.time,tracks([c.body,c.face,c.arms])),title(c.review,tracks([c.body,c.face,c.arms])+`<p>${e(c.loop)}</p>`)][index];
    case 'take-one': return [title(c.brief,`<div class="vt-sheet"><span>15 s</span><strong>16:9</strong><span>${e(c.draft)}</span></div>`),title(c.scenes,frames+chips([c.input,c.process,c.output])),title(c.review,`<div class="vt-notes"><span>00:03</span><span>${e(c.text)}</span><span>00:10</span><span>${e(c.sound)}</span></div>`)][index];
    case 'reanimate': { const card=(raised=false)=>`<div class="vt-hover-scene"><div class="vt-hover-card${raised?' is-raised':''}"><i aria-hidden="true"></i><strong>${e(c.titleSample)}</strong></div><span>${e(raised?c.hover:c.rest)}</span></div>`; return [title(c.reference,card()),title(c.rebuild,card(true)),title(c.compare,`<div class="vt-card-compare"><div><span>${e(c.reference)}</span>${card(true)}</div><div><span>${e(c.rebuild)}</span>${card(true)}</div></div>`)][index]; }
    case 'argo': return title(c.booking,`<div class="vt-browser-frame"><div class="vt-browser-top" aria-hidden="true"><i></i><i></i><i></i></div><div class="vt-browser-content"><strong>${e(index===0?c.choose:index===1?c.process:c.confirm)}</strong>${index<2?chips(['10:00','11:30','14:00'],index===1?'vt-selected-time':''):chips(['11:30',c.output])}<p>${e(c.draft)}</p></div></div>`);
    case 'explainroo': return title([c.words,c.align,c.render][index],`<div class="vt-word-track" lang="en">${['This','is','a','demo.'].map((w,i)=>`<span class="${i===index?'vt-word-active':''}">${w}</span>`).join('')}</div><div class="vt-word-scenes" aria-hidden="true"><span></span><span></span><span></span><span></span></div><p>${e(c.words)}</p>`);
    case 'video-director': return [title(c.rule,`<div class="vt-type-sample"><strong>${e(c.titleSample)}</strong><p>${e(c.bodySample)}</p></div>`),title(c.timeline,tracks([c.text,c.sound,c.motion])),title(c.check,`<ul class="vt-checks">${[c.text,c.sound,c.motion].map(x=>`<li><i aria-hidden="true"></i>${e(x)}</li>`).join('')}</ul>`)][index];
    case 'earshot': return [title(c.sfx,chips([c.click,'0.2 s'])+`<p>${e(c.draft)}</p>`),title(c.parameters,tracks([c.attack,c.sustain,c.decay])),title(c.wave,`<svg class="vt-wave" viewBox="0 0 360 120" aria-hidden="true"><path d="M10 60 L60 60 C64 60 65 5 70 5 S80 115 85 115 S95 20 100 20 S110 95 115 95 S125 35 130 35 S140 80 145 80 S155 45 160 45 S170 70 175 70 S185 55 190 55 S200 65 205 65 S215 60 225 60 H350" fill="none"/></svg><p>${e(c.listen)}</p>`)][index];
    case 'taste-skill': return [title(c.palette,`<div class="vt-swatches" aria-hidden="true"><i></i><i></i><i></i></div><div class="vt-type-line">Aa <span>Aa</span></div>`),title(c.layout,`<div class="vt-type-sample"><strong>${e(c.titleSample)}</strong><p>${e(c.bodySample)}</p><span>${e(c.actionSample)}</span></div>`),title(c.sizes,`<div class="vt-viewport-pair"><div><span>1440</span><i></i><i></i></div><div><span>390</span><i></i><i></i></div></div>`)][index];
    default:return '';
  }
}
export function videoToolDemo({tool,lang,esc}) {
  const c=copy[lang],steps=tool.guide.demo,slug=tool.slug;
  return `<section class="vt-example" id="process" data-demo data-demo-manual aria-labelledby="vt-title"><div class="vt-demo-head"><h2 id="vt-title">${esc(c.title)}</h2><button class="demo-control" type="button" data-demo-play data-play="${esc(c.play)}" data-pause="${esc(c.pause)}" data-replay="${esc(c.replay)}" hidden>${esc(c.play)}</button></div><p class="vt-note">${esc(c.note)}</p><div class="demo-tabs vt-tabs" role="group" aria-label="${esc(c.nav)}">${steps.map((s,i)=>`<button type="button" class="demo-tab" data-demo-tab aria-pressed="false" aria-controls="vt-step-${i+1}" hidden>${esc(s.title[lang])}</button>`).join('')}</div><div class="vt-panels">${steps.map((s,i)=>`<article class="vt-stage" id="vt-step-${i+1}" data-demo-panel><div class="vt-stage-copy"><h3>${esc(s.value[lang])}</h3><p>${esc(s.body[lang])}</p></div>${specimen(slug,i,c,esc)}</article>`).join('')}</div><a class="vt-guide-link" href="#practical-guide">${esc(c.guide)}</a></section>`;
}
