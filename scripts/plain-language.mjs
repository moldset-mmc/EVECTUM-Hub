/** EVECTUM Hub. Shared reader copy applied after the three original editions
 * have been localized. Preserve original evidence, download links and demos. */
import {voiceBox,voiceStyle,voiceScript} from './voice-practice.mjs';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const load=p=>readFileSync(join(root,p),'utf8');
const book=JSON.parse(load('scripts/plain-language.json'));
const voiceEditions=JSON.parse(load('scripts/evoice/editions.json'));
const langs=['ru','en','ro'];
const local=fn=>Object.fromEntries(langs.map(l=>[l,fn(l)]));
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const wording={
 ru:['Как это работает','Что понадобится','Учебный пример','Исходная задача','Ожидаемый результат','С чего начать','Как понять, что всё готово','Если возникли трудности','Обратите внимание','Подробные требования','Подробная инструкция','Дополнительные проверки','Пример из руководства','Другие вопросы','Подробнее о возможностях','Демонстрация','Как подготовиться','Проверить результат','Первый шаг','Что происходит','Как проверить','Готово к работе','Инструкция для специалиста','Этот пример показывает принцип работы. Сайт не запускает программу.','Дополнительно можно подключить помощника. Для просмотра сохранённого урока это не требуется.','Как попросить помощи у ИИ','Вставьте текст в чат с помощником. Личные данные не нужны.','Открыть полное руководство'],
 en:['How it works','What you need','Worked example','Starting point','Expected result','Getting started','How to tell you’re ready','If something goes wrong','Keep in mind','Detailed requirements','Detailed instructions','Additional checks','Example from the guide','More questions','More about this tool','Walkthrough','Getting ready','Check the result','First step','What happens','What to check','Ready to start','Technical details','This is an illustration. The website does not run the tool.','Connecting an assistant is optional. You can watch a saved lesson without one.','Ask an AI assistant for help','Paste the question into your assistant’s chat. Leave out personal details.','Open the full guide'],
 ro:['Cum funcționează','De ce ai nevoie','Exemplu practic','De unde pornești','Rezultatul așteptat','Primii pași','Cum știi că poți începe','Dacă întâmpini probleme','De reținut','Cerințe detaliate','Instrucțiuni detaliate','Verificări suplimentare','Exemplu din ghid','Alte întrebări','Mai multe despre instrument','Demonstrație','Cum te pregătești','Verifică rezultatul','Primul pas','Ce se întâmplă','Ce verifici','Gata de lucru','Detalii tehnice','Este un exemplu. Site-ul nu pornește programul.','Conectarea unui asistent este opțională. Poți urmări lecția salvată și fără el.','Cere ajutor unui asistent AI','Copiază întrebarea în conversația cu asistentul. Omite datele personale.','Deschide ghidul complet']
};
function check(index){
 if(index.count!==Object.keys(book).length) throw Error('Review required: catalog size changed');
 for(const t of index.tools){
  const b=book[t.id];
  if(!b||b.eh!==t.catalogId)throw Error('Review required: '+t.id);
  for(const lang of langs){const a=b[lang];
   if(!Array.isArray(a)||a.length!==12||a.some(s=>typeof s!=='string'||!s.trim())||new Set(a).size!==12)throw Error('Incomplete copy '+t.id+'/'+lang);
  }
 }
}
export function editIndex(index){
 check(index);
 for(const t of index.tools)for(const l of langs){
  const a=book[t.id][l];
  t.description[l]=a[1]; t.how[l]=a.slice(3,6).join(' ');
  t.example[l]=a[6]+' → '+a[7];t.advice[l]=a[8];
  t.tasks[l]=[...new Set([a[0],...t.tasks[l]])];
  t.firstUse??={}; t.firstUse[l]={needs:a[2],start:a[9],ready:a[10],steps:a.slice(3,6),input:a[6],expected:a[7],help:a[11]};
 }
 const voice=index.tools.find(t=>t.id==='voice');
 if(voice?.catalogId!==voiceEditions.catalogId)throw Error('E-Voice identity mismatch');
 const {copy,stable,candidate,languages}=voiceEditions;
 voice.editions=[{version:stable,status:'stable',languages:['ru','en'],url:'https://github.com/moldset-mmc/e-voice/releases/tag/v'+stable},
                 {version:candidate,status:'testing',languages:Object.keys(languages)}];
 for(const [i,entry] of voice.editions.entries()){
  entry.title=local(l=>copy[l].name[i]);
  entry.description=local(l=>copy[l].tag[i]);
 }
 voice.aliases.push('E-Voice 1.1.5','E-Voice 2.0','E-Voice 2.0 RC3');
 voice.description=local(l=>copy[l].title+'. E-Voice 1.1.5 · '+copy[l].name[0]+' ('+copy[l].stable+'). E-Voice 2.0 RC3 · '+copy[l].name[1]+' ('+copy[l].candidate+').');
 return index;
}
const style=`<style id="ev-clear-style">
.eh-read,.eh-read *,.eh-note,.eh-more{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
.eh-read{display:block;margin:0 0 24px;padding:0;color:#1a343b;font:400 16px/1.55 system-ui,sans-serif;letter-spacing:normal;max-width:100%}
.eh-read h2,.eh-read h3,.eh-read p,.eh-read ol,.eh-read li,.eh-read dl,.eh-read dt,.eh-read dd{font:inherit;color:inherit;margin:0;padding:0;letter-spacing:normal;text-transform:none}
.eh-read .eh-head{font-size:clamp(1.25rem,2.5vw,1.65rem);font-weight:680;line-height:1.2;letter-spacing:-.025em;margin:0 0 14px;color:#183236}
.eh-read .eh-prereq{font-size:1rem;margin:0 0 15px;line-height:1.52}
.eh-read .eh-steps{counter-reset:eh;display:grid;gap:12px;margin:0 0 18px;list-style:none}
.eh-read .eh-steps>li{display:grid;grid-template-columns:26px minmax(0,1fr);gap:10px;align-items:start;font-size:1rem;line-height:1.54}
.eh-read .eh-steps>li:before{counter-increment:eh;content:counter(eh);display:grid;place-items:center;background:#e3eeeb;border-radius:50%;font-weight:700;font-size:.87rem;line-height:1;width:26px;height:26px;color:#164c43;position:static}
.eh-read .eh-case{padding:16px 18px;background:#edf4f1;color:#1d3935;border-radius:12px;text-align:left;margin:16px 0}
.eh-read .eh-case h3{font-weight:680;font-size:1.05rem;margin-bottom:6px}
.eh-read .eh-case dt{font-weight:630;color:#315d56;font-size:.88rem;margin:8px 0 2px}
.eh-read .eh-case dd{display:block;line-height:1.54;font-size:1rem;padding-left:0}
.eh-read .eh-notice,.eh-note{display:block;font-size:1rem;line-height:1.55;color:#263e40;margin:12px 0}
.eh-read .eh-tip{display:block;color:#47605f;font-size:.87rem;line-height:1.45;margin-top:.8rem}
.eh-read .eh-warn{background:#fff3de;color:#643d11;padding:12px;border-left:3px solid #ab6d21;margin-bottom:15px}
.eh-read details,.eh-more{display:block;padding:0;margin:0;border:0;border-top:1px solid #cadbd9;background:transparent;border-radius:0}
.eh-read summary,.eh-more>summary{display:list-item;min-height:44px;line-height:1.45;padding:12px 0;color:#15585a;font-size:1rem;font-weight:620;cursor:pointer;list-style:revert}
.eh-read summary:focus-visible,.eh-more>summary:focus-visible{outline:3px solid #19796a;outline-offset:2px}
.eh-read .eh-full{display:inline-flex;align-items:center;min-height:44px;color:#145958;text-decoration:underline;font-size:1rem}
.eh-read .eh-launch{margin:0 0 12px}
.eh-read .eh-launch p{margin-bottom:12px}
.eh-more[open]{padding-bottom:12px}
.hub-guide .hub-guide-content .eh-read{margin-top:8px}
.hub-guide .hub-guide-content>.eh-read .eh-case {background:#edf4f1}
.hub-guide .hub-product-copy .hub-product-lead{overflow:visible;display:block;height:auto;max-height:none;text-wrap:pretty}
#quick-catalog .qc-product-do .eh-read{margin-top:10px;text-align:left}
#quick-catalog .qc-product-lead h1{height:auto;max-height:none;overflow:visible;display:block;font-size:clamp(1.6rem,5vw,2.25rem);overflow-wrap:anywhere}
@media(max-width:620px){.eh-read .eh-case{padding:14px}.eh-read .eh-steps>li{gap:8px}.eh-read .eh-head{margin-top:12px}}
</style>`;
const para=(name,value)=>'<p class="eh-note"><strong>'+esc(name)+'.</strong> '+esc(value)+'</p>';
const extra=(title,content)=>'<details class="eh-more"><summary>'+esc(title)+'</summary>'+content+'</details>';
function firstUse(t,l,quick){
 const a=book[t.id][l],w=wording[l];
 const warning=['deskdive','decepticon','optimizerduck','crossdesk','tunnel-client'].includes(t.id);
 return '<div class="eh-read" data-eh="'+t.catalogId+'" id="'+(quick?'eh-quick':'eh-start')+'"><h2 class="eh-head">'+w[0]+'</h2>'+
  '<p class="eh-prereq"><strong>'+w[1]+'.</strong> '+esc(a[2])+'</p>'+
  (warning?'<p class="eh-warn">'+esc(a[8])+'</p>':'')+
  '<ol class="eh-steps" role="list">'+a.slice(3,6).map(x=>'<li><span>'+esc(x)+'</span></li>').join('')+'</ol>'+
  '<div class="eh-case"><h3>'+w[2]+'</h3><dl><dt>'+w[3]+'</dt><dd>'+esc(a[6])+'</dd><dt>'+w[4]+'</dt><dd>'+esc(a[7])+'</dd></dl></div>'+
  (warning?'':'<p class="eh-notice"><strong>'+w[8]+'.</strong> '+esc(a[8])+'</p>')+
  extra(w[5],'<div class="eh-launch"><p>'+esc(a[9])+'</p>'+para(w[6],a[10])+'</div>')+
  extra(w[7],'<p class="eh-launch">'+esc(a[11])+'</p>')+
  (quick?'<a class="eh-full" href="'+esc(t.pages[l])+'?view=guide#installation">'+w[27]+'</a>':'')+'</div>';
}
function exactly(s,rx,fn,count=1){
 let n=0;const result=s.replace(rx,(...args)=>{n++;return fn(...args)});
 if(n!==count)throw Error('Layout changed: '+rx+' expected '+count+', found '+n);
 return result;
}
function card(s,t,l){
 const w=wording[l],a=book[t.id][l];
 s=exactly(s,/<\/head>/g,()=>style+'</head>');
 s=s.replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*"/g,(_,o)=>o+esc(a[1])+'"');
 if(t.id==='trusttunnel'){
  s=exactly(s,/<p class="lead">[\s\S]*?<\/p>/g,()=>'<p class="lead">'+esc(a[1])+'</p>');
  s=exactly(s,/<section class="explain">[\s\S]*?<\/section>/g,()=>'<section class="explain">'+firstUse(t,l,false)+'</section>');
  for(const [num,txt] of [[1,para(w[5],a[9])],[3,para(w[6],a[10])],[4,para(w[7],a[11])]]){
   const rx=new RegExp('(<section id="section-'+l+'-'+num+'">\\s*<h3>.*?</h3>)','g');
   s=exactly(s,rx,head=>head+txt);
  }
  return s;
 }
 s=exactly(s,/(<p class="qc-product-name">[^<]*<\/p><h1>)[\s\S]*?<\/h1>/g,(_,o)=>o+esc(a[0])+'</h1>');
 for(const [cl,val] of [['qc-description',1],['hub-product-lead',0],['hub-product-description',1]]){
  if(t.id==='fde'&&val===1&&cl!=='qc-description')continue;
  const regex=new RegExp('(<p [^>]*class="[^"]*\\b'+cl+'\\b[^"]*"[^>]*>)[\\s\\S]*?</p>','g');
  s=exactly(s,regex,(_,o)=>o+esc(a[val])+'</p>'+(t.id==='fde'&&val===0?'<p class="hub-product-description">'+esc(a[1])+'</p>':''));
 }
 // The two layouts are mutually exclusive. Keep both available, including without JS.
 let panels=0;
 s=exactly(s,/<details class="ev-plain">[\s\S]*?<\/details>/g,()=>firstUse(t,l,panels++===0),2);
 if(t.id==='voice'){
   s=exactly(s,/<\/head>/g,()=>voiceStyle+'</head>');
   s=exactly(s,/<div class="qc-product-do">/g,x=>x+voiceBox(l));
   s=exactly(s,/<aside class="hub-guide-example voice-gesture-intro"/g,x=>voiceBox(l)+x);
   s=exactly(s,/<\/body>/g,()=>'<script id="ev-try-script">'+voiceScript+'</script></body>');
 }
 s=s.replace(/<aside class="hub-guide-example voice-gesture-intro"[\s\S]*?<\/aside>/g,x=>extra(w[15]+' · Windows',x));
 // Keep specialized walkthroughs, technical details, code, the source list and review status.
 const ext=t.id==='omniget'?'<p class="eh-note">'+w[24]+'</p>':'';
 if(ext)s=s.replace(/(<section [^>]*id="overview"[^>]*>\s*<h2[^>]*>.*?<\/h2>)/,x=>x+ext);
 // The existing animation is a separate, optional demonstration.
 s=s.replace(/(<section [^>]*id="(?:how-it-works|demo|process)"[^>]*>\s*<h2[^>]*>)(Как это работает|How it works|Cum funcționează)\??<\/h2>/gi,(_,head)=>head+w[15]+'</h2>');
 s=s.replace(/(<div class="demo-top"><div><h2>)(?:Как это работает|How it works|Cum funcționează)\??<\/h2>/gi,(_,o)=>o+w[15]+'</h2>');
 if(t.id==='omniget'){
  const title={ru:'Для специалиста · подключение ИИ к OmniGet',en:'For specialists · connecting an assistant to OmniGet',ro:'Pentru specialiști · conectarea unui asistent la OmniGet'}[l];
  s=exactly(s,/<h2 data-k="how">.*?<\/h2>/g,()=>'<h2>'+title+'</h2>');
  s=s.replace(/(<section [^>]*id="guide"[^>]*>\s*<h2[^>]*>).*?<\/h2>/,(_,h)=>h+w[22]+'</h2>');
 }
 // Give the ten generic three-panel plugin demos a concrete exercise.
 if(['plugin-eval','build-web-apps','codex-security','openai-developers','product-design','data-analytics','build-ios-apps','build-macos-apps','remotion','hyperframes'].includes(t.id)){
  const phases=[w[18],w[19],w[20]],facts=[w[3],w[8],w[4]],values=[a[6],a[8],a[7]];
  let tab=0;
  s=exactly(s,/(<span data-map-step="([0-2])"><b>\d<\/b>)[^<]*<\/span>/g,(_,h,i)=>h+phases[i]+'</span>',3);
  s=exactly(s,/(<button class="demo-tab" [^>]*data-demo-tab[^>]*>)[^<]*<\/button>/g,(_,h)=>h+phases[tab++]+'</button>',3);
  s=exactly(s,/(<article class="demo-panel" id="phase-([1-3])" data-demo-panel[^>]*>)([\s\S]*?)<\/article>/g,(_,h,n,old)=>{
   const i=n-1;
   if(!old.includes('labs-example-facts')||/<(?:code|a |pre|button)/.test(old))throw Error('Review demo '+t.id);
   return h+'<figure class="hub-guide-scene"><figcaption class="hub-guide-scene-title">'+esc(a[0])+'</figcaption><dl class="labs-example-facts"><div><dt>'+facts[i]+'</dt><dd>'+esc(values[i])+'</dd></div></dl></figure><span class="phase-number">'+n+' / 3</span><h3>'+phases[i]+'</h3><p>'+esc(a[i+3])+'</p></article>';
  },3);
 }
 const recipe={
  requirements:[w[1],'<p class="eh-note">'+esc(a[2])+'</p>',w[9]],
  installation:[w[5],'<p class="eh-note">'+esc(a[9])+'</p>'+para(w[6],a[10]),w[10]],
  workflow:[w[17],'<p class="eh-note">'+esc(a[5])+'</p>',w[11]],
  example:[w[2],para(w[3],a[6])+para(w[4],a[7]),w[12]],
  troubleshooting:[w[7],'<p class="eh-note">'+esc(a[11])+'</p>',w[13]]
 };
 for(const [section,[title,intro,more]] of Object.entries(recipe)){
  const rx=new RegExp('(<section [^>]*\\bid="'+section+'"[^>]*>\\s*)(<h2[^>]*>)([\\s\\S]*?)</h2>([\\s\\S]*?)</section>','g');
  s=exactly(s,rx,(_,o,h,old,body)=>o+h+title+'</h2>'+intro+
   (section==='troubleshooting'?body:extra((t.id==='omniget' && old && !old.includes('<'))?old:more,ext+body))+'</section>');
  s=s.replace(new RegExp('(<a href="#'+section+'" data-guide-link>)[^<]*</a>','g'),(_,o)=>o+title+'</a>');
 }
 // Only one navigation link should lead to the quick explanation, and one to the existing demo.
 s=s.replace(/<li>(<a href="#(?:overview|offline-study)" data-guide-link>)/,(_,o)=>'<li><a href="#eh-start" data-guide-link>'+w[0]+'</a></li><li>'+o);
 s=s.replace(/(<a href="#(?:how-it-works|demo|process)" data-guide-link>)[^<]*<\/a>/,(_,o)=>o+w[15]+'</a>');
 const ask={ru:'Объясни на примере, как использовать '+t.name+'. Моя задача — '+a[0].slice(0,1).toLowerCase()+a[0].slice(1)+'. '+a[6]+' Дай первый шаг и объясни, как проверить результат. Только объяснение, без запуска программ и изменения данных.',
 en:'Walk me through a practice example with '+t.name+'. My goal is “'+a[0]+'”. '+a[6]+' Explain the first step and how to check the result. Do not run tools or change any data.',
 ro:'Explică-mi cum pot folosi '+t.name+' în acest exemplu. Scopul meu este „'+a[0]+'”. '+a[6]+' Arată-mi primul pas și cum verific rezultatul. Doar explică, fără să pornești programe sau să modifici date.'}[l];
 const safe={ru:'Помоги понять учебный пример для '+t.name+'. '+a[6]+' '+a[8]+' Объясни, что должен проверить человек. Ничего не устанавливай, не запускай и не подключай.',en:'Help me understand this '+t.name+' example. '+a[6]+' '+a[8]+' What should a person verify? Do not install, run or connect anything.',ro:'Explică-mi exemplul pentru '+t.name+'. '+a[6]+' '+a[8]+' Ce trebuie să verifice o persoană? Nu instala, nu porni și nu conecta nimic.'}[l];
 const voiceAsk={ru:'Покажи, как в E-Voice для Windows тремя щелчками вызвать микрофон у курсора и надиктовать фразу в письмо. Как включить жест, начать и остановить запись? Где найти слова, если они не вставились? Только объясни, ничего не запускай.',en:'How do I bring the E-Voice microphone to my cursor with three clicks in Windows and dictate an email? Explain how to enable the gesture, start and stop recording, and recover text if it is not inserted. Do not run anything.',ro:'Cum fac să apară microfonul E-Voice lângă cursor cu trei clicuri în Windows? Explică-mi cum activez gestul, pornesc și opresc dictarea într-un e-mail și găsesc textul dacă nu a apărut. Nu porni programe.'}[l];
 const prompt=esc(t.id==='voice'?voiceAsk:['decepticon','deskdive','codex-security','claude-bughunter','awesome-rea','optimizerduck','tunnel-client','crossdesk'].includes(t.id)?safe:ask);
 s=exactly(s,/(<blockquote data-task-text[^>]*>)[\s\S]*?<\/blockquote>/g,(_,o)=>o+prompt+'</blockquote>');
 s=exactly(s,/(<textarea[^>]+data-copy-value[^>]*>)[\s\S]*?<\/textarea>/g,(_,o)=>o+prompt+'</textarea>');
 s=s.replace(/<p class="qc-tip">[^<]*<\/p>/g,()=>'<p class="qc-tip">'+w[26]+'</p>');
 s=s.replace(/(<(?:div|details) class="qc-task[^"]*">\s*<(h2|summary)>)[^<]*/g,(_,o)=>o+w[25]);
 return s;
}
function updateRows(s,l,byURL,byID){
 return s.replace(/<a\b[^>]*(?:data-quick-row|data-orbit-id=")[^>]*>[\s\S]*?<\/a>/g,row=>{
  const t=byURL.get(row.match(/href="([^"]+)"/)?.[1])||byID.get(row.match(/data-orbit-id="([^"]+)"/)?.[1]);
  if(!t)return row;
  const title=esc(book[t.id][l][0]);
  return row.replace(/(<strong>)[^<]*<\/strong>/,(_,o)=>o+title+'</strong>').replace(/(<div class="hub-tile-copy"><h2>[^<]*<\/h2><p>)[^<]*<\/p>/,(_,o)=>o+title+'</p>').replace(/(data-(?:terms|search)=")([^"]*)"/,(_,o,old)=>o+title+' '+esc(book[t.id][l][1])+' '+old+'"');
 });
}
const pack=x=>JSON.stringify(x).replaceAll('<','\\u003c');
function readData(path){const s=load(path);return JSON.parse(s.slice(s.indexOf('=')+1).trim().replace(/;$/,''))}
export function publishCopy(index){
 check(index);
 const pending=new Map();
 const ids=new Map(index.tools.map(t=>[t.id,t])),urls=new Map(index.tools.flatMap(t=>langs.map(l=>[t.pages[l],t])));
 const home=readData('docs/assets/platinum/home-data.js'),model=readData('docs/assets/platinum/data.js');
 for(const t of home.tools){
  const b=book[t.id];t.task=langs.map(l=>b[l][0]);t.terms=t.terms.map((s,i)=>s+' '+b[langs[i]][0]+' '+b[langs[i]][1]);
 }
 for(const t of model.products){
  const b=book[t.id];t.lead=local(l=>b[l][0]);t.desc=local(l=>b[l][1]);
  const slides=(titles,texts,old)=>titles.map((key,i)=>({title:local(l=>wording[l][key]),desc:local(l=>b[l][texts[i]]),kind:old[i]?.kind||'document'}));
  t.overview=slides([18,19,20],[3,4,5],t.overview);
  t.setup=slides([1,5,6],[2,9,10],t.setup);
  t.example=slides([3,4,8],[6,7,8],t.example);
  // Retain product-specific settings. Troubleshooting lives in the guide.
 }
 const homefile='docs/assets/platinum/home-data.js',datafile='docs/assets/platinum/data.js';
 pending.set(homefile,'window.EVECTUM_HOME='+pack(home)+';\n');
 pending.set(datafile,'window.EVECTUM_PLATINUM_DATA='+pack(model)+';\n');
 const ver=createHash('sha256').update(load('docs/assets/platinum/home.css')).update(load('docs/assets/platinum/home.js')).update(pending.get(homefile)).digest('hex').slice(0,12);
 // Keep the shared guide data revision separate from homepage search terms.
 const voice=home.tools.find(t=>t.id==='voice');
 voice.alias=ids.get('voice').aliases;
 voice.terms=voice.terms.map((line,i)=>line+' '+ids.get('voice').description[langs[i]]);
 pending.set(homefile,'window.EVECTUM_HOME='+pack(home)+';\n');
 const homeVer=createHash('sha256').update(load('docs/assets/platinum/home.css')).update(load('docs/assets/platinum/home.js')).update(pending.get(homefile)).digest('hex').slice(0,12);
 let seen=0;
 function walk(path){
  for(const e of readdirSync(join(root,path),{withFileTypes:true})){
   if(e.isDirectory()&&e.name!=='assets'){walk(join(path,e.name));continue}
   if(e.name!=='index.html')continue;
   const fp=join(path,e.name),rel=fp.replaceAll('\\','/').slice(5,-10),l=rel.startsWith('ru/')?'ru':rel.startsWith('ro/')?'ro':'en',t=urls.get(index.site+rel);
   let s=load(fp),original=s;
   if(t){try{s=card(s,t,l)}catch(err){throw Error(fp+' '+err.message)}seen++}
   else if(['','ru/','ro/'].includes(rel))s=s.replace(/hub-home-[a-f0-9]{12}/g,'hub-home-'+homeVer).replace(/(home(?:-data)?\.(?:js|css)\?v=)[a-f0-9]{12}/g,(_,x)=>x+homeVer);
   else s=updateRows(s,l,urls,ids);
   s=s.replace(/(\/platinum\/data\.js)(?:\?[^"]*)?"/g,(_,p)=>p+'?v='+ver+'"');
   if(s!==original)pending.set(fp,s);
  }
 }
 walk('docs');
 if(seen!==index.count*3)throw Error('Page coverage '+seen);
 for(const [path,data] of pending)writeFileSync(join(root,path),data);
 console.log('Plain language: '+seen+' guides, '+index.count+' tools');
}
