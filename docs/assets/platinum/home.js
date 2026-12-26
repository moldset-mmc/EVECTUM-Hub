(() => {
'use strict';
const {tools, cats, nav, sections}=window.EVECTUM_HOME;
const languages=['ru','en','ro'], $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const icons={
arrow:'M4 12h16m-7-7 7 7-7 7',up:'M5 19 19 5M6 5h13v13',down:'m6 9 6 6 6-6',close:'M6 6l12 12M6 18 18 6',
mark:'M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z',search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Zm-2 5.5 5 5',
filter:'M3 7h5m4 0h9M3 17h9m4 0h5M8 5v4h4V5H8Zm4 10v4h4v-4h-4Z',list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
};
function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'}
all('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const words={
skip:['К инструментам','Skip to tools','Mergi la instrumente'],
catalog:['Каталог','Catalog','Catalog'],about:['О проекте','About','Despre proiect'],saved:['Избранное','Saved','Favorite'],
title:['Что хотите','What would you','Ce vrei'],tail:['сделать?','like to do?','să faci?'],
intro:['44 инструмента для текста, видео, данных и кода. К каждому — пример и инструкция.','Explore 44 tools for writing, video, data and code. Each comes with an example and a guide.','Descoperă 44 de instrumente pentru texte, video, date și programare. Fiecare are un exemplu și un ghid.'],
placeholder:['Задача или название инструмента','Task or tool name','O sarcină sau un instrument'],
short:['Задача или название','Task or tool name','Sarcină sau nume'],
try:['Например','Try','De exemplu'],video:['Видео','Video','Video'],design:['Дизайн','Design','Design'],
voice:['Диктовка без интернета','Offline dictation','Dictare fără internet'],
all:['Все инструменты','All tools','Toate instrumentele'],topics:['Все разделы','All categories','Toate categoriile'],
found:['Результаты поиска','Search results','Rezultatele căutării'],section:['Открыть раздел','Open category','Deschide categoria'],filter:['Раздел каталога','Category','Categorie'],
go:['Показать результаты','Show results','Arată rezultatele'],clear:['Очистить поиск','Clear search','Șterge căutarea'],
grid:['Плитка','Grid','Grilă'],list:['Список','List','Listă'],lang:['Язык','Language','Limbă'],
more:['Показать ещё','Show more','Mai multe'],reset:['Показать все инструменты','Show all tools','Arată toate instrumentele'],
none:['Ничего не найдено','No results','Niciun rezultat'],retry:['Попробуйте другое слово или выберите все разделы.','Try another term or search all categories.','Încearcă alt cuvânt sau caută în toate categoriile.'],
empty:['Пока ничего не сохранено','No saved tools yet','Nu ai favorite încă'],help:['Нажмите на закладку рядом с инструментом, чтобы вернуться к нему позже.','Select the bookmark beside a tool to find it here later.','Apasă pe semnul de carte de lângă un instrument ca să îl găsești aici.'],
add:['В избранное','Save','Adaugă la favorite'],remove:['Убрать из избранного','Remove from saved','Elimină din favorite'],
temp:['Закладки доступны только до закрытия страницы.','Bookmarks are only available until you close this page.','Favoritele sunt disponibile până închizi pagina.'],
publisher:['EVECTUM готовит руководства. У каждого инструмента свой автор.','EVECTUM publishes the guides. Each tool belongs to its author.','EVECTUM publică ghidurile. Fiecare instrument are propriul autor.']
};
const lead=['zotero','drama','pencil','diagram-design','voice','sherlock','omniget','scrapling','radiant','animation-handbook'];
const priority=x=>lead.includes(x.id)?lead.indexOf(x.id):lead.length;
tools.sort((a,b)=>priority(a)-priority(b));
const params=new URLSearchParams(location.search),q=$('#q'),cat=$('#cat'),results=$('#results'),statusNode=$('#status');
let lang=Math.max(0,languages.indexOf(params.get('lang')||document.documentElement.lang)), favorites=new Set(),onlySaved=false,grid=false,limit=10;
// The guide's back link uses the referring URL. Preserve expanded pages there too.
const requestedLimit=Number(params.get('limit'));
if(Number.isSafeInteger(requestedLimit)&&requestedLimit>10){
 limit=Math.min(Math.ceil(requestedLimit/10),Math.ceil(tools.length/10))*10;
}
const t=k=>k==='intro'?words[k][lang].replace('44',String(tools.length)):words[k][lang], key='evectum.hub.saved.v1';
try{favorites=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(id=>tools.some(x=>x.id===id)))}catch{}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// Verb-first summaries for the homepage only. Guides and source attribution stay unchanged.
const fixes={
orca:['Разделить работу между ИИ-помощниками','Split work between AI assistants'],
'claude-bughunter':['Разобрать готовый отчёт о безопасности','Review an existing security report'],
'awesome-design-md':['Сохранить правила дизайна сайта','Document a website’s design rules'],
superpowers:['Согласовать план разработки','Agree on a development plan'],
last30days:['Узнать, что обсуждали за месяц','Explore the past month of discussions'],
autoclip:['Вырезать короткий ролик из урока','Cut a short clip from a lesson'],
openui:['Показать ответ ИИ в виде таблицы','Display an AI answer as a table'],
'stitch-skills':['Перенести макет из Google Stitch на сайт','Build a page from a Google Stitch design'],
crossdesk:['Помочь с компьютером удалённо','Help someone with their computer remotely']
};
for(const x of tools){
 if(fixes[x.id])x.task.splice(0,2,...fixes[x.id]);
 x.primary=normalize([x.name,x.catalogId||'',...x.alias,...x.task].join(' '));
 x.words=normalize([x.primary,...x.terms,...cats.filter(c=>x.cats.includes(c.id)).flatMap(c=>c.name)].join(' '));
}
function label(el,txt){el.setAttribute('aria-label',txt);el.title=txt}
function pressed(el,on){el.setAttribute('aria-pressed',String(on))}
function jump(){ $('#heading').focus({preventScroll:true});$('#catalog').scrollIntoView() }
function placeholder(){q.placeholder=t(innerWidth<1050||q.value?'short':'placeholder')}
function translate(){
 document.documentElement.lang=languages[lang];document.title='EVECTUM Hub — '+t('catalog');
 all('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 const tail=document.createElement('span');tail.textContent=t('tail');$('h1').replaceChildren(t('title')+' ',tail);
 const value=cat.value;
 cat.replaceChildren(new Option(t('topics'),''),...cats.map(c=>new Option(c.name[lang]+' · '+tools.filter(x=>x.cats.includes(c.id)).length,c.id)));cat.value=value;
 label(cat,t('filter'));label(q,t('placeholder'));placeholder();
 for(const id of ['saved','list','grid','clear'])label($('#'+id),t(id));
 label($('.go'),t('go'));label($('.lang'),t('lang'));
 all('.lang button').forEach(el=>pressed(el,el.lang===languages[lang]));
 $('#about').href=nav[2].pages[lang];$('#feature').href=tools.find(x=>x.id==='voice').pages[lang];
 $('.links').replaceChildren(...nav.slice(1).map(o=>{let a=document.createElement('a');a.href=o.pages[lang];a.textContent=o.name[lang];return a}));
 render()
}
function updateMark(btn,x){
 const on=favorites.has(x.id);
 label(btn,t(on?'remove':'add')+' · '+x.name);pressed(btn,on)
}
function makeItem(x){
 const el=document.createElement('article');el.className='item';
 el.innerHTML='<a><img alt="" width="104" height="78" loading="lazy"><div><h3></h3><small></small></div></a><button class="ico bookmark">'+icon('mark')+'</button>';
 const link=el.querySelector('a'),image=el.querySelector('img');
 link.href=x.pages[lang];
 el.dataset.tool=x.id;
 if(grid)image.onerror=()=>{image.onerror=null;image.src=x.img};
 image.src=grid?x.cover:x.img;
 el.querySelector('h3').textContent=x.task[lang];el.querySelector('small').textContent=x.name;
 const btn=el.querySelector('button');updateMark(btn,x);
 btn.onclick=()=>{
  const pos=all('.bookmark').indexOf(btn),on=favorites.has(x.id);
  if(on)favorites.delete(x.id);else favorites.add(x.id);
  let note='';
  try{localStorage.setItem(key,JSON.stringify([...favorites]))}catch{note=t('temp')}
  if(onlySaved){render();const marks=all('.bookmark');(marks[Math.min(marks.length-1,pos)]||$('.empty button')).focus({preventScroll:true})}
  else updateMark(btn,x);
  statusNode.textContent=x.name+' · '+t('saved')+' '+favorites.size+' '+note;
  if(note){$('#storage').textContent=note;$('#storage').hidden=false}
 };
 return el
}
function render(){
 const text=normalize(q.value).split(' ').map(token=>token==='пдф'?'pdf':token).join(' '),keys=text.split(' ').filter(Boolean);
 const exact=text&&tools.find(x=>[x.id,x.name,x.catalogId||'',...x.alias].some(v=>normalize(v)===text));
 const list=tools.filter(x=>(!exact||x===exact)&&(!onlySaved||favorites.has(x.id))&&(!cat.value||x.cats.includes(cat.value))&&keys.every(k=>x.words.includes(k)));
 if(text)list.sort((a,b)=>rank(b)-rank(a));
 function rank(x){return (normalize(x.name)===text?20:0)+(x.primary.includes(text)?5:0)+keys.filter(k=>x.primary.includes(k)).length}
 $('#title').textContent=t(onlySaved?'saved':text?'found':'all');$('#total').textContent=list.length;
 $('#clear').hidden=!q.value;placeholder();pressed($('#saved'),onlySaved);
 pressed($('#grid'),grid);pressed($('#list'),!grid);results.classList.toggle('grid',grid);
 const desc=[q.value.trim(),cats.find(c=>c.id===cat.value)?.name[lang]].filter(Boolean).join(' · ');
 $('#active').hidden=!list.length||(!desc&&!onlySaved);$('#active span').textContent=desc;
 const current=cats.find(c=>c.id===cat.value);
 // Keep the native picker, but never truncate its count with the name.
 $('#category-name').textContent=current?current.name[lang]:t('topics');
 $('#category-count').textContent=current?tools.filter(x=>x.cats.includes(current.id)).length:'';
 const sectionLink=$('#active a'); sectionLink.hidden=!current;
 if(current){sectionLink.href=current.pages[lang];sectionLink.textContent=t('section')}
 $('.empty').hidden=!!list.length;const emptySaved=onlySaved&&!favorites.size;
 $('.empty h3').textContent=t(emptySaved?'empty':'none');$('.empty p').textContent=t(emptySaved?'help':'retry');
 $('#more').hidden=list.length<=limit;$('#more span').textContent=t('more')+' · '+Math.min(10,list.length-limit);
 results.replaceChildren(...list.slice(0,limit).map(makeItem));
 statusNode.textContent=$('#title').textContent+' · '+list.length;
 syncUrl();
}
function syncUrl(returnTo=''){
 if(location.protocol.startsWith('http')){
  const u=new URL(location.href);
  const target=new URL(nav[0].pages[lang]);
  if(target.origin===u.origin || u.pathname.startsWith('/EVECTUM-Hub/')){
   u.pathname=target.pathname;
   u.searchParams.delete('lang');
   document.querySelector('link[rel=canonical]').href=target.href;
  }
  for(const [k,v] of Object.entries({q:q.value,collection:cat.value,saved:onlySaved?'1':'',layout:grid?'grid':'',limit:limit>10?limit:'',returnTo})){
   if(v)u.searchParams.set(k,v);else u.searchParams.delete(k)
  }
  u.searchParams.delete('product');u.searchParams.delete('section');u.hash='';
  try{history.replaceState(null,'',u)}catch{}
 }
}
results.addEventListener('click',event=>{
 const link=event.target.closest('.item a');
 if(!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 syncUrl(link.closest('.item').dataset.tool);
});
function reset(){q.value='';cat.value='';onlySaved=false;limit=10;render()}
$('#home').onclick=e=>{e.preventDefault();reset();window.scrollTo(0,0)};
$('#toc').onclick=e=>{e.preventDefault();reset();jump()};
all('.lang button').forEach(btn=>btn.onclick=()=>{lang=languages.indexOf(btn.lang);translate()});
$('#saved').onclick=()=>{onlySaved=!onlySaved;cat.value='';q.value='';limit=10;render();jump()};
$('#more').onclick=()=>{const n=limit;limit+=10;render();results.children[n]?.querySelector('a').focus({preventScroll:true})};
$('#grid').onclick=()=>{grid=true;render()};$('#list').onclick=()=>{grid=false;render()};
q.oninput=()=>{limit=10;render()};
$('.search').onsubmit=e=>{e.preventDefault();jump()};
cat.onchange=()=>{limit=10;render()};
$('#clear').onclick=()=>{q.value='';q.focus();limit=10;render()};
all('[data-t=reset]').forEach(el=>el.onclick=()=>{reset();jump()});
all('.hint button').forEach(btn=>btn.onclick=()=>{cat.value='';q.value=btn.textContent;onlySaved=false;limit=10;render();jump()});
window.addEventListener('resize',placeholder);
const product=tools.find(x=>x.id===params.get('product'));
const section=cats.find(x=>x.id===params.get('collection'));
const hash=location.hash;
const sub=sections.find(s=>s.collection===section?.id && s.id===params.get('section'));
q.value=params.get('q')||product?.name||'';grid=params.get('layout')==='grid';onlySaved=params.get('saved')==='1';
translate();if(section&&(!product||product.cats.includes(section.id))){cat.value=section.id;render()}
if(product&&(hash==='#feature'||params.get('view')==='guide'))location.replace(product.pages[lang]);
else if(sub&&!product)location.replace(sub.pages[lang]);
else if(section&&hash==='#collection')location.replace(section.pages[lang]);
else {
 const anchor=all('.item').find(el=>el.dataset.tool===params.get('returnTo'));
 if(anchor){
  const restore=()=>{
   anchor.querySelector('a').focus({preventScroll:true});
   anchor.scrollIntoView({block:'center',behavior:'instant'});
  };
  window.addEventListener('pageshow',()=>requestAnimationFrame(restore),{once:true});
 }else if(q.value||section||onlySaved||hash==='#catalog')jump();
}
})();
