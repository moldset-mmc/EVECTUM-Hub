import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root = new URL('../', import.meta.url);
const read = path => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const model = read('scripts/platinum-data.json');
const catalog = read('catalog.public.json');
const descriptions = read('scripts/romanian-cards.json');
const editorial = read('scripts/discovery-terms.json');
const groupsRO = read('scripts/romanian-groups.json');
const actions = read('scripts/mobile-actions.json');
const messages = read('scripts/romanian-messages.json');
export const languages = ['en','ru','ro'];
const localized = callback => Object.fromEntries(languages.map(lang => [lang, callback(lang)]));
const urls = path => localized(lang => new URL((lang === 'en' ? '' : lang + '/') + path, catalog.base).href);
const absolute = path => new URL(path, catalog.base).href;
const unique = values => [...new Set(values.filter(Boolean))];

function translated(value) {
  const ro=messages[value.en.trim().replace(/\s+/g,' ')];
  if (!ro) throw Error('Missing Romanian catalog text: '+value.en);
  return {...value,ro};
}

function picture(path, small, captions, keywords) {
  for (const asset of [path, small].filter(Boolean)) {
    if (!existsSync(new URL('docs/' + asset, root))) throw Error('Missing catalog image: ' + asset);
  }
  if (!languages.every(lang => captions?.[lang]?.length > 8)) throw Error('Missing image caption: ' + path);
  return {url:absolute(path), thumbnail:absolute(small || path), caption:captions, ...(keywords ? {keywords} : {})};
}

export function catalogIndex() {
  const categories = model.categories.map(group => {
    const cover = model.art[group.cover];
    const thumb = cover.replace(/(?:-768)?\.webp$/, '-768.webp');
    const [ro, sections] = groupsRO[group.id];
    return {id:group.id, name:{...group.name, ro}, description:{...group.desc,ro:group.roDescription || groupRoDescriptions[group.id]},
      pages:urls('topics/'+group.id+'/'),image:picture(cover,existsSync(new URL('docs/'+thumb,root))?thumb:cover,editorial['@'+group.id].art,editorial['@'+group.id].imageTerms), tools:group.tools,
      sections:group.subs.map(sub => ({id:sub.id,name:{...sub.name,ro:sections[sub.id]},description:translated(sub.desc),pages:urls('topics/'+group.id+'/'+sub.id+'/'),tools:sub.tools, ...(sub.cover ? {image:picture(model.art[sub.cover],null,sectionCovers[sub.cover])} : {imageFrom:group.id})}))};
  });
  const items = model.products.map(p => {
    const path = p.id === 'voice' ? 'products/e-voice/' : 'collections/'+p.route+'/';
    const slug = path.split('/').at(-2);
    const record = catalog.tools.find(t => t.slug === slug);
    const entry = editorial[p.id], ro = descriptions[p.id], source = new URL(p.repo);
    const [owner,repo] = source.hostname==='github.com' ? source.pathname.slice(1).split('/') : [];
    if (!ro || !entry?.terms || !actions[p.id]) throw Error('Incomplete discovery record: '+p.id);
    const action = actions[p.id];
    const examples = localized(lang => lang === 'ro' ? ro.example : record?.guide?.example?.task?.[lang] || record?.why?.[lang] || p.example.map(step => step.desc[lang]).join(' '));
    return {id:p.id,...(record?.id ? {catalogId:record.id}:{}), name:p.name,
      aliases:unique([p.name,p.id,slug,p.art,repo,owner&&owner+'/'+repo,...(extraAliases[p.id]||[])]),
      description:{en:p.desc.en,ru:p.desc.ru,ro:ro.lead}, how:localized(lang=>lang==='ro'?ro.how:record?.summary?.[lang]||p.desc[lang]),
      example:examples, advice:localized(lang=>lang==='ro'?ro.tip:record?.start?.[lang] || p.setup[0].desc[lang]),
      tasks:localized(lang=>unique([...(entry.terms[lang] || []),lang==='ro'?null:action.task[lang]])),
      categories:p.categories, pages:urls(path), source:{url:p.repo,kind:owner?'github':source.hostname.includes('youtube')?'video':'project-site',
        ...(record?.docs && record.docs!==p.repo ? {documentation:record.docs}:{}), ...(p.id==='claude-bughunter'?{reference:'https://asvs.owasp.org/'}:{})},
      image:{...picture(p.visual.src,p.visual.small,entry.art,entry.imageTerms),width:p.visual.width,height:p.visual.height}};
  });
  const ids = new Set(items.map(item=>item.id));
  if (ids.size!==items.length || items.length!==Object.keys(descriptions).length || new Set(items.map(x=>x.pages.en)).size!==ids.size) throw Error('Catalog identities or routes disagree');
  for (const group of categories) for (const id of [...group.tools,...group.sections.flatMap(s=>s.tools)]) if (!ids.has(id)) throw Error('Unknown tool in '+group.id+': '+id);
  const legacy = catalog.collections.map(group=>({
    id:group.slug,name:translated(group.name),description:translated(group.intro),pages:urls('collections/'+group.slug+'/'),
    sections:group.subcollections.map(section=>({id:section.slug,name:translated(section.name),description:translated(section.intro),
      pages:urls('collections/'+group.slug+'/'+section.slug+'/'),tools:section.tools.map(slug=>{
        const item=items.find(t=>t.pages.en.endsWith('/'+slug+'/'));
        if(!item)throw Error('Unmapped tool in subcollection: '+slug);
        return item.id;
      })}))
  }));
  const navigation = [
    ['', 'EVECTUM Hub','EVECTUM Hub','EVECTUM Hub','Choose a tool by task or collection.','Выберите инструмент по задаче или коллекции.','Alege un instrument după sarcină sau colecție.'],
    ['tools/','All tools','Все инструменты','Toate instrumentele','Search all tools and filter by topic.','Поиск по всем инструментам с фильтром по теме.','Caută în toate instrumentele și alege un subiect.'],
    ['about/','About the catalog','О каталоге','Despre catalog','Read how EVECTUM selects and describes tools.','Как EVECTUM выбирает и описывает инструменты.','Află cum alege și descrie EVECTUM instrumentele.'],
    ['guides/ai-labs/','AI LABS','AI LABS','AI LABS','A guide to the AI LABS selection and examples.','Разбор подборки AI LABS с примерами.','Un ghid pentru selecția AI LABS, cu exemple.'],
    ['guides/seo-competitor-research/','Competitor SEO research','CEO-разведка конкурентов','Analiza SEO a concurenței','A guide to advertools, SEOnaut and Lighthouse.','Руководство по advertools, SEOnaut и Lighthouse.','Un ghid pentru advertools, SEOnaut și Lighthouse.']
  ].map(([path,en,ru,ro,dEn,dRu,dRo])=>({name:{en,ru,ro},description:{en:dEn,ru:dRu,ro:dRo},pages:urls(path)}));
  return {schemaVersion:1,title:'EVECTUM Hub',languages,site:catalog.base,count:items.length,categoryCount:categories.length,tools:items,categories,navigation,legacyCollections:legacy};

}

const sectionCovers = {'web-extraction':{en:'A transparent web page feeds blue blocks into a three-row table.',ru:'Прозрачная веб-страница соединена с таблицей из трёх рядов синих ячеек.',ro:'O pagină transparentă este legată de un tabel cu trei rânduri de celule albastre.'}};
const extraAliases = {voice:['E Voice','EVoice','Е-Войс'], 'diagram-design':['Diagram Design Skill'], 'awesome-design-md':['Awesome DESIGN','Awesome Design MD'],
  'last30days':['Last 30 Days','Last30Days Skill'], 'stitch-skills':['Google Stitch Skills'], 'romanian-humanizer':['umanizator român','румынский гуманайзер'],
  'humanizer-ru':['русский гуманайзер'],fde:['Forward Deployed Engineer'],zotero:['LLM for Zotero']};
const groupRoDescriptions = {
  development:'Scrie un program, leagă-l de alte servicii și verifică o schimbare înainte de lansare.',
  agents:'Alege instrucțiuni pentru un asistent AI și stabilește cum îi verifici munca.',
  design:'Desenează un ecran, alege culorile și verifică dacă pagina e ușor de folosit.',
  automation:'Lasă calculatorul să repete pașii unei sarcini de rutină.',
  knowledge:'Găsește o sursă, organizează documentele și verifică de unde vine o afirmație.',
  security:'Verifică-ți profilurile publice și citește constatările dintr-un raport de securitate.',
  mcp:'Leagă un asistent de aplicația care are datele de care ai nevoie.',
  media:'Planifică un film, pregătește sunetul sau montează un clip scurt.',
  data:'Adună date într-un tabel și compară rezultatele.',
  infrastructure:'Găsește un instrument pentru calculatoare, servere și conexiuni.',
  applications:'Alege o aplicație pentru o sarcină de zi cu zi.'};

export function writeCatalogIndex() {
  const index = catalogIndex();
  const json = JSON.stringify(index,null,2)+'\n';
  const listing = ['# EVECTUM Hub','', 'Public catalog of '+index.count+' tools and '+index.categoryCount+' collections. Languages: EN, RU, RO.',
    '', '- [Catalog JSON]('+absolute('catalog-index.json')+'): names, aliases, tasks, descriptions, examples, sources, and images with searchable captions in three languages.',
    '- [Browse tools]('+absolute('tools/')+') · [Русский]('+absolute('ru/tools/')+') · [Română]('+absolute('ro/tools/')+')',
    '', 'In a checkout, use node scripts/find-tool.mjs "your task". For cover art, add --image. Open the matching localized page for the full guide.',
    '', '## Tools','',...index.tools.map(t=>'- ['+t.name+']('+t.pages.en+') — '+t.tasks.en[0]+'.'), '', '## Collections','',
    ...index.categories.map(c=>'- ['+c.name.en+']('+c.pages.en+') — '+c.tools.length+' tools.'),''].join('\n');
  for (const dir of ['', 'docs/']) {
    writeFileSync(new URL(dir+'catalog-index.json',root),json);
    writeFileSync(new URL(dir+'llms.txt',root),listing);
  }
  return index;
}
if(process.argv[1]===fileURLToPath(import.meta.url))writeCatalogIndex();
