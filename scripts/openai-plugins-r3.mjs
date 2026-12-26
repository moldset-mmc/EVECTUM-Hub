// R3: scope post-localization presentation changes to the 36 new OpenAI Plugins pages.
// Search/index text remains complete outside the visible hero; do not edit shared templates.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT=fileURLToPath(new URL('../',import.meta.url));
const LANGS=['en','ru','ro'];
const SLUGS=['plugin-eval','build-web-apps','codex-security','openai-developers','product-design','data-analytics','build-ios-apps','build-macos-apps','remotion','hyperframes'];
const SECTION='collections/agents/openai-plugins/';
const TOPIC='topics/agents/openai-plugins/';
const LABEL={en:'Back to OpenAI Plugins',ru:'К разделу OpenAI Plugins',ro:'Înapoi la OpenAI Plugins'};
const CSS='assets/platinum/openai-plugins-r3.css';

function one(html,regex,replace,label) {
  const matches=[...html.matchAll(new RegExp(regex.source,'g'+(regex.flags.includes('s')?'s':'')))];
  if(matches.length!==1)throw Error('R3 '+label+': expected one match, found '+matches.length);
  return html.replace(regex,replace);
}
function stripDuplicate(html,leading,description,label) {
  const m=html.match(leading);
  if(!m)throw Error('R3 missing lead '+label);
  return one(html,description,(_whole,open,summary,close)=>{
    if(!summary.startsWith(m[1]+' '))throw Error('R3 changed summary prefix '+label);
    const tail=summary.slice(m[1].length+1);
    if(!tail.trim())throw Error('R3 would remove all description '+label);
    return open+tail+close;
  },label);
}
export function applyOpenAIPluginsR3(root=ROOT) {
  const catalog=JSON.parse(readFileSync(join(root,'catalog.public.json'),'utf8'));
  const base=catalog.base;
  readFileSync(join(root,'docs',CSS)); // fail closed if required stylesheet is absent
  const updates=[];
  for(const lang of LANGS){
    const prefix=lang==='en'?'':lang+'/';
    const href=base+prefix+TOPIC;
    for(const route of [TOPIC,SECTION,...SLUGS.map(slug=>SECTION+slug+'/')]){
      const file=join(root,'docs',prefix,route,'index.html');
      let html=readFileSync(file,'utf8');
      // Idempotent on an already generated R3 file.
      if(html.includes('data-openai-plugins-r3'))continue;
      html=one(html,/<body([^>]*)>/,(_s,attrs)=>'<body'+attrs+' data-openai-plugins-r3>','body '+route);
      const relative='../'.repeat((prefix+route).split('/').filter(Boolean).length);
      // Use relative local CSS URLs: same canonical resource, accessible to offline analyzers.
      html=html.replace(/(<link rel="stylesheet" href=")([^"]+)(")/g,(_s,start,url,end)=>start+(url.startsWith(base)?relative+url.slice(base.length):url)+end);
      html=one(html,/<\/head>/,'<link rel="stylesheet" href="'+relative+CSS+'?v=r3"></head>','head '+route);
      if(route.startsWith(SECTION)&&route!==SECTION){
        html=stripDuplicate(html,/<div class="qc-product-lead"><p class="qc-product-name">[^<]+<\/p><h1>(.*?)<\/h1>/s,/(<p class="qc-description">)(.*?)(<\/p>)/s,'mobile '+route);
        html=stripDuplicate(html,/<p class="hub-product-lead">(.*?)<\/p>/s,/(<p class="hub-product-description">)(.*?)(<\/p>)/s,'desktop '+route);
        // Remove the legacy data-quick-back hook so the referrer cannot override this canonical target.
        html=one(html,/<a class="qc-back" href="[^"]+" data-quick-back>(<svg[\s\S]*?<\/svg>)[\s\S]*?<\/a>/,
          (_s,icon)=>'<a class="qc-back" href="'+href+'" data-openai-section-back>'+icon+LABEL[lang]+'</a>','quick back '+route);
        html=one(html,/<section class="hub-guide-related"><a class="hub-secondary" href="[^"]+">[\s\S]*?(<svg[\s\S]*?<\/svg>)<\/a><\/section>/,
          (_s,icon)=>'<section class="hub-guide-related"><a class="hub-secondary" href="'+href+'" data-openai-section-back>'+LABEL[lang]+icon+'</a></section>','guide back '+route);
      }
      updates.push([file,html]);
    }
  }
  // Validate every page before writing any; when rerun all 36 may already be patched.
  for(const [file,html] of updates)writeFileSync(file,html);
  return updates.length;
}
if(process.argv[1]===fileURLToPath(import.meta.url)) console.log('OPENAI-PLUGINS-R3 patched pages:',applyOpenAIPluginsR3(process.argv[2]||ROOT));
