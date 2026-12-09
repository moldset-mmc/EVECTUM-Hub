import { readFileSync } from 'node:fs';
import { productPath } from './catalog-visuals.mjs';
import { publisherFooter } from './publisher-footer.mjs';

const cards = JSON.parse(readFileSync(new URL('./romanian-cards.json', import.meta.url)));
const groups = JSON.parse(readFileSync(new URL('./romanian-groups.json', import.meta.url)));
const attr = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const legacy = {
  'design-development':['Aspectul unui site', {'design-to-code':'De la desen la site',prototyping:'Primele modele de ecran'}],
  'creative-ai':['Film și imagine cu AI',{'video-storytelling':'Film și povești'}],
  'knowledge':['Căutare și organizarea informației',{'research-assistants':'Ajutor la cercetare','implementation-methods':'Metode de lucru'}],
  'security':['Siguranță și viață privată',{'digital-footprint':'Profiluri publice',audit:'Verificări și confidențialitate'}],
  'mcp':['Legături între aplicații',{'service-connectors':'Conexiuni cu alte servicii'}],
  'data':groups.data,'agents':groups.agents,'applications':groups.applications
};

function languageLinks(base, route) {
  return '<nav class="hub-language ro-languages" aria-label="Limba paginii">'+
    ['en','ru','ro'].map(lang=>'<a href="'+attr(base+(lang==='en'?'':lang+'/')+route)+'" lang="'+lang+'" hreflang="'+lang+'"'+(lang==='ro'?' aria-current="page"':'')+'>'+lang.toUpperCase()+'</a>').join('')+'</nav>';
}
function headAlternates(base,route) {
  return ['en','ru','ro','x-default'].map(lang=>'<link rel="alternate" hreflang="'+lang+'" href="'+attr(base+(['en','x-default'].includes(lang)?'':lang+'/')+route)+'">').join('');
}
export function buildRomanian(model, catalog) {
  const base=catalog.base, home=base+'ro/', mapped=new Map(model.products.map(p=>[p.id,p]));
  for(const id of Object.keys(cards)) if(!mapped.has(id))throw Error('Unknown Romanian entry: '+id);
  const products=model.products.filter(p=>Object.hasOwn(cards,p.id));
  const pages=new Map();
  const url=p=>home+productPath(p,'en');
  const cardLink=p=>'<a class="ro-item" href="'+attr(url(p))+'" data-ro-item data-ro-terms="'+attr([cards[p.id].how,cards[p.id].example,cards[p.id].tip].join(' '))+'"><img src="'+attr(base+(p.visual.small||p.visual.src))+'" alt="" loading="lazy" width="96" height="64"><span><strong>'+attr(p.name)+'</strong><span>'+attr(cards[p.id].lead)+'</span></span><b aria-hidden="true">›</b></a>';
  const list=(items,search=false)=>(search&&items.length?'<div class="ro-search" hidden><label for="ro-search">Caută după nume sau după ce vrei să faci</label><input id="ro-search" type="search" placeholder="De exemplu, programare sau film" autocomplete="off"><p data-ro-count role="status" aria-live="polite"></p></div>':'')+'<div class="ro-list">'+items.map(cardLink).join('')+'</div>'+(items.length?'':'<p>În această secțiune nu sunt încă fișe în română.</p>');
  const crumb=()=>'<a class="ro-back" href="'+home+'tools/">‹ Toate instrumentele</a>';
  function page(route,title,description,body,image) {
    const canonical=home+route, cover=base+(image||'assets/platinum/catalog-library.webp');
    const header='<header class="ro-header"><div class="ro-shell ro-header-inner"><a class="ro-brand" href="'+home+'" aria-label="EVECTUM Hub"><img src="'+base+'assets/platinum/evectum-signature.svg" alt="EVECTUM" width="112" height="26"><span>Hub</span></a><nav class="ro-nav" aria-label="Meniu principal"><a href="'+home+'tools/">Instrumente</a><a href="'+home+'#colectii">Colecții</a><a href="'+home+'about/">Despre</a></nav>'+languageLinks(base,route)+'</div></header>';
    pages.set(route,'<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+attr(title)+' | EVECTUM Hub</title><meta name="description" content="'+attr(description)+'"><link rel="canonical" href="'+attr(canonical)+'">'+headAlternates(base,route)+'<meta property="og:title" content="'+attr(title)+'"><meta property="og:description" content="'+attr(description)+'"><meta property="og:image" content="'+attr(cover)+'"><link rel="icon" href="'+base+'assets/mark.svg"><link rel="stylesheet" href="'+base+'assets/platinum/romanian.css"><link rel="stylesheet" href="'+base+'assets/platinum/publisher.css?v=signature-1"><script defer src="'+base+'assets/platinum/romanian-search.js"></script></head><body class="ro-page"><a class="ro-skip" href="#main">Sari la conținut</a>'+header+'<main class="ro-shell ro-main" id="main">'+body+'</main>'+publisherFooter('ro',base)+'</body></html>');
  }
  const categoryTiles=model.categories.filter(c=>c.tools.some(id=>Object.hasOwn(cards,id))).map(c=>'<a class="ro-group" href="'+home+'topics/'+c.id+'/">'+attr(groups[c.id][0])+' <span aria-hidden="true">›</span></a>').join('');
  const searchIntro='Cauți un program ca să lucrezi cu o fotografie, un site sau un document? Alege o fișă. Găsești un exemplu și un prim pas pe care îl poți încerca.';
  page('','Ghiduri în română',searchIntro,'<section class="ro-hero"><div><h1>Ce vrei să faci?</h1><p class="ro-lead">'+searchIntro+'</p><a class="ro-button" href="'+home+'tools/">Vezi toate instrumentele</a></div><img src="'+base+'assets/platinum/catalog-library.webp" alt="" width="768" height="512"></section><section id="colectii"><h2>Alege un domeniu</h2><div class="ro-groups">'+categoryTiles+'</div></section><p><a href="'+home+'guides/ai-labs/">11 exemple din AI LABS</a></p>');
  page('tools/','Toate instrumentele','Caută un instrument după nume sau după ce vrei să faci.','<h1>Toate instrumentele</h1>'+list(products,true));
  page('about/','Despre EVECTUM Hub','Cum citim și pregătim fișele din catalog.','<h1>Despre EVECTUM Hub</h1><div class="ro-reading"><p>În catalog găsești programe și instrucțiuni pentru asistenți AI. Un asistent AI este un program căruia îi poți scrie ce vrei să faci. Fiecare fișă pornește de la o întrebare simplă. La ce îmi folosește?</p><h2>Cum citim o fișă</h2><p>Începe cu exemplul. Dacă seamănă cu ce ai de făcut, citește sfatul și încearcă pe o copie de probă.</p><h2>Cine a făcut instrumentul?</h2><p>EVECTUM scrie ghidurile. Linkurile din fișe te duc la autor sau la sursa folosită. Exemplele arată cum poți folosi un instrument. Când am făcut o probă, detaliile sunt în ghidul complet.</p></div>');
  const labs = [
    ['Amenajează un ecran sau prezintă un produs', ['img2threejs','ui-skills','fwc-swiftui-skills']],
    ['Verifică rezultatul', ['reticle','caliper','anti-slop']],
    ['Lucrează cu un asistent care scrie cod', ['ouroboros','chisle','caveman','ponytail']],
    ['Află din chat ce ai în stoc', ['mcp-use']]
  ];
  const labsIntro = 'O cafenea vrea să arate un pahar din toate părțile. Un salon vrea să știe dacă o programare a ajuns la recepție. Alege sarcina care seamănă cu a ta.';
  const labsBody = labs.map(([title, ids]) => '<section><h2>'+attr(title)+'</h2>'+list(ids.map(id=>mapped.get(id)))+'</section>').join('');
  page('guides/ai-labs/','11 instrumente din AI LABS',labsIntro,crumb()+'<h1>11 instrumente din AI LABS</h1><p class="ro-lead">'+labsIntro+'</p>'+labsBody);
  for(const p of products){
    const x=cards[p.id], route=productPath(p,'en');
    const source=p.id==='claude-bughunter'?'https://asvs.owasp.org/':p.repo||p.url;
    page(route,p.name,x.lead,crumb()+'<article><div class="ro-hero ro-product"><div><h1>'+attr(p.name)+'</h1><p class="ro-lead">'+attr(x.lead)+'</p></div><img src="'+attr(base+(p.visual.small||p.visual.src))+'" srcset="'+attr(base+(p.visual.small||p.visual.src))+' 768w, '+attr(base+p.visual.src)+' 1536w" sizes="(max-width:640px) 100vw, 42vw" alt="" width="768" height="512"></div><div class="ro-reading"><section><h2>Cum funcționează</h2><p>'+attr(x.how)+'</p></section><section><h2>Un exemplu</h2><p>'+attr(x.example)+'</p></section><section class="ro-advice"><h2>Ce poți încerca</h2><p>'+attr(x.tip)+'</p></section><p class="ro-source"><a href="'+attr(source)+'">'+(p.id==='claude-bughunter'?'Criterii de verificare OWASP':'Pagina proiectului')+' ↗</a></p></div></article>',p.visual.src);
  }
  function groupPage(route,title,ids,children=[]) {
    const groupProducts=products.filter(p=>ids.includes(p.id)||ids.includes((p.route || 'e-voice').split('/').at(-1)));
    const links=children.map(s=>'<a class="ro-group" href="'+home+route+s.id+'/">'+attr(s.title)+' <span aria-hidden="true">›</span></a>').join('');
    page(route,title,'Instrumente din colecția „'+title+'”.',crumb()+'<h1>'+attr(title)+'</h1>'+(links?'<div class="ro-groups">'+links+'</div>':'')+list(groupProducts,true));
  }
  for(const g of model.categories){
    const [title,names]=groups[g.id],route='topics/'+g.id+'/';
    groupPage(route,title,g.tools,g.subs.filter(s=>s.tools.length).map(s=>({id:s.id,title:names[s.id]})));
    for(const s of g.subs) groupPage(route+s.id+'/',names[s.id],s.tools);
  }
  for(const g of catalog.collections){
    const [title,names]=legacy[g.slug],route='collections/'+g.slug+'/';
    groupPage(route,title,g.subcollections.flatMap(s=>s.tools),g.subcollections.map(s=>({id:s.slug,title:names[s.slug]})));
    for(const s of g.subcollections) groupPage(route+s.slug+'/',names[s.slug],s.tools);
  }
  return pages;
}

// Put Romanian alongside the existing language links in each presentation.
export function addRomanianLink(html,path,pages,base) {
  if(path==='docs/404.html') return html.replace('</main>','<p lang="ro"><a href="'+attr(base)+'ro/">Deschide catalogul în română.</a></p></main>');
  if(!path.endsWith('index.html')) return html;
  const route=path.slice('docs/'.length,-'index.html'.length).replace(/^ru\//,'');
  const exact=pages.has(route);
  const target=base+'ro/'+(exact?route:'tools/'), link='<a class="ro-choice" href="'+attr(target)+'" lang="ro" hreflang="ro" aria-label="'+(exact?'Română':'Catalog în română')+'">RO</a>';
  let value=html.replace(/(<nav class="hub-language"[^>]*>[\s\S]*?)(<\/nav>)/g, '$1'+link+'$2')
    .replace(/(<div class="language">[\s\S]*?)(<\/div>)/g,'$1'+link+'$2')
    .replace(/(<a class="qc-language"[^>]*>[\s\S]*?<\/a>)/g,'<span class="ro-mobile-choices">$1'+link+'</span>');
  if(!value.includes('class="ro-choice"'))value=value.replace('<footer class="ev-publisher">','<nav class="ro-fallback" aria-label="Language">'+link+'</nav><footer class="ev-publisher">');
  return value.replace('</head>',(exact?'<link rel="alternate" hreflang="ro" href="'+attr(target)+'">':'')+'<link rel="stylesheet" href="'+attr(base)+'assets/platinum/romanian-switch.css"></head>');
}
