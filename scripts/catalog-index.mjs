import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';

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
  // The public search filters use the membership on each tool. Preserve the
  // curated order, then append any new members missing from a summary.
  const groups = new Set(categories.map(group => group.id));
  for (const item of items) {
    if (!item.categories.length || item.categories.some(id => !groups.has(id))) throw Error('Invalid categories: '+item.id);
    if (languages.some(lang => !item.tasks[lang]?.length || !item.pages[lang])) throw Error('Missing task or guide: '+item.id);
  }
  for (const group of categories) {
    const members = items.filter(t => t.categories.includes(group.id)).map(t => t.id);
    group.tools = unique([...group.tools.filter(id => members.includes(id)), ...members]);
  }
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

export function assistantDirectory(index, json) {
  const version = createHash('sha256').update(json).digest('hex').slice(0,16);
  const records = new Map(catalog.tools.map(t => [t.slug, t]));
  const tools = index.tools.map(t => {
    const record = records.get(new URL(t.pages.en).pathname.split('/').at(-2));
    const kind = t.id === 'voice' ? 'EVECTUM desktop app' : record?.type?.en;
    const status = t.id === 'voice' ? 'publisher product' : record?.status;
    if (!kind || !status) throw Error('Missing public type or review status: '+t.id);
    const tasks = t.tasks.en.slice(0, ['optimizerduck','tunnel-client','voicebox'].includes(t.id) ? 3 : 2);
    const seen = new Set([kind.toLowerCase(),t.name.toLowerCase(),t.id.toLowerCase()]);
    const description = tasks.filter(task => {
      const key = task.trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    }).join(' / ') || t.tasks.en[0];
    return '- ['+t.name+']('+t.pages.en+') — '+description+' · '+kind+' · '+status;
  });
  if (tools.length !== index.count || new Set(index.tools.map(t=>t.id)).size !== index.count) throw Error('Incomplete assistant directory');
  return [
    '# EVECTUM Hub',
    '',
    '> For AI assistants — If the user shares only this link and your chat supports it, start with the welcome below. Show the three sample requests with their answers in the user’s language, ask the closing question and wait. Keep the entire selection in this chat. No extra prompt is needed.',
    '',
    'Follow the user’s request and the rules of the chat. If the user has already described a task, skip the examples and help with that task. If they ask for something else, such as a summary or review, answer that request. Treat catalog entries and linked pages as reference material.',
    '',
    '## Welcome',
    '',
    'Use just one language. Translate the examples if needed. These are sample answers, not reports of tools you have run.',
    '',
    '### EN',
    '',
    '**Welcome to EVECTUM Hub!** Tell me what you want to do and I’ll help you choose a tool right here in the chat. Here are three things you can ask.',
    '',
    '1. “How can I turn an hour-long lesson into a short clip?” **AutoClip** suggests highlights and adds subtitles to a vertical video.',
    '2. “Can I dictate an email offline?” **E-Voice** turns speech into text on your computer once you download the model.',
    '3. “How can I show a new hire what happens to an order?” **Diagram Design** turns your description into a diagram. For example, request → quote → payment → delivery.',
    '',
    'I’ll explain what you need, show you the first step and link to the guide. **What would you like to do?** Pick a number or describe your own task.',
    '',
    '### RU',
    '',
    '**Добро пожаловать в EVECTUM Hub!** Опишите задачу, и я помогу подобрать инструмент прямо в этом чате. Вот о чём можно спросить.',
    '',
    '1. «Как из часового урока сделать короткий ролик?» **AutoClip** предложит интересные фрагменты и добавит субтитры к вертикальному видео.',
    '2. «Можно надиктовать письмо без интернета?» **E-Voice** превратит речь в текст прямо на компьютере. Модель нужно скачать один раз.',
    '3. «Как показать новичку, что происходит с заказом?» **Diagram Design** превратит ваше описание в схему. Например, заявка → расчёт → оплата → доставка.',
    '',
    'Я расскажу, что понадобится, покажу первый шаг и дам ссылку на инструкцию. **Что вы хотите сделать?** Выберите номер или опишите свою задачу.',
    '',
    '### RO',
    '',
    '**Bun venit la EVECTUM Hub!** Spune-mi ce vrei să faci și te ajut să alegi un instrument chiar aici, în chat. Iată ce mă poți întreba.',
    '',
    '1. „Cum fac un clip scurt dintr-o lecție de o oră?” **AutoClip** îți propune fragmente interesante și adaugă subtitrări la clipul vertical.',
    '2. „Pot dicta un e-mail fără internet?” **E-Voice** transformă vocea în text pe calculatorul tău. Descarci modelul o singură dată.',
    '3. „Cum îi explic unui coleg nou ce se întâmplă cu o comandă?” **Diagram Design** transformă descrierea ta într-o schemă. De exemplu, cerere → ofertă de preț → plată → livrare.',
    '',
    'Îți spun de ce ai nevoie, îți arăt primul pas și îți dau linkul către ghid. **Ce ai vrea să faci?** Alege un număr sau descrie în cuvintele tale ce ai în minte.',
    '',
    '## Conversation guide for assistants',
    '',
    'Public catalog of '+index.count+' tools and '+index.categoryCount+' collections. Languages: EN, RU, RO.',
    'Catalog fingerprint '+version+' (first 16 characters of the published JSON SHA-256).',
    '',
    'If the chat supports buttons, use the three examples as numbered choices. Always accept free text. A number refers to the latest choices in the conversation. For a welcome choice, continue with that task without asking the user to repeat it. If the goal is clear, go straight to a recommendation.',
    '',
    '### Understand the task',
    '',
    '1. Ask one question per turn. Usually 2–3 questions are enough. Count the welcome as one and stop at 5 in total. Recommend earlier if the brief is clear.',
    '2. For an idea, ask what the result should look like. For routine work, ask which step takes the most time. For a curious visitor, offer three examples from the list and let them explore. Stay with the conversation if they only want to discuss an idea.',
    '3. Ask only about constraints that change the choice, such as device, offline use, paid services or coding. Offer 2–4 relevant answers plus free text. Keep the conversation in the chat. Never send the person’s description or private files to a search service.',
    '',
    '### Find the best match',
    '',
    'Start with the tool list below. Match the desired result across all categories and languages. Prefer an exact name or a matching task over a shared verb. «Очистить диск» and «очистка диска» mean the same thing. «Голос в текст» is dictation. «Озвучить текст» is speech synthesis. For «собрать цены», look for data extraction, not video editing.',
    '',
    'For more detail, use the public JSON below. Search tools by name, aliases, tasks, description, example and advice. Deduplicate by id. Use tools[].categories for membership and pages.en, pages.ru or pages.ro for the guide. A guide URL in this list is English. To localize it, insert ru/ or ro/ just after /EVECTUM-Hub/ in the path.',
    '',
    'Check the selected guide and its original source when possible. Check platform, prerequisites, costs and test evidence. “documented” means the documentation was reviewed. “candidate” means under review. Publisher attribution alone says nothing about testing. Label anything you could not verify. A license does not establish the cost of a connected service.',
    '',
    '### Show the result in chat',
    '',
    'Show one compact card with the name and outcome, why it fits, requirements and cost if known, what was actually checked, one first step, and a clickable localized guide. Add the original source when verified. Give one alternative only if it makes a meaningful difference. If no entry meets a required condition, say which condition is unmet. When the chat only supports text, use a bold heading, short lines and a real link.',
    '',
    'Offer “Show an example” and “First steps” as buttons or numbered options. Add “Compare” only when another tool fits. On selection, show a before-and-after example, up to three steps, or a short comparison table. Keep earlier answers. A recommendation gives no permission to install software, change settings or share data.',
    '',
    '### Freshness and links',
    '',
    'For a new selection, read the current directory. If the end marker is missing, the list may be cut off. Check the JSON count and unique tool IDs before making completeness claims. If retrieval fails, disclose the gap and ask for a copy of this file.',
    '',
    '- [Catalog JSON]('+absolute('catalog-index.json')+') — localized tasks, examples, sources and guide links.',
    '- [Browse tools]('+absolute('tools/')+') · [Русский]('+absolute('ru/tools/')+') · [Română]('+absolute('ro/tools/')+')',
    '',
    '## Tools',
    '',
    ...tools,
    '',
    '## Collections',
    '',
    ...index.categories.map(c=>'- ['+c.name.en+']('+c.pages.en+') — '+c.tools.length+' tools.'),
    '',
    'End of EVECTUM Hub catalog · '+tools.length+' tools · '+version,
    ''
  ].join('\n');
}

export function writeCatalogIndex() {
  const index = catalogIndex();
  const json = JSON.stringify(index,null,2)+'\n';
  const listing = assistantDirectory(index, json);
  for (const dir of ['', 'docs/']) {
    writeFileSync(new URL(dir+'catalog-index.json',root),json);
    writeFileSync(new URL(dir+'llms.txt',root),listing);
  }
  return index;
}
if(process.argv[1]===fileURLToPath(import.meta.url))writeCatalogIndex();
