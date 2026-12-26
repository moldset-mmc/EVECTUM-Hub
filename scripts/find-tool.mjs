import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const normalize = s => String(s || '').toLowerCase().replaceAll('ё','е').normalize('NFD')
  .replace(/\p{Mark}/gu,'').replace(/[^\p{Letter}\p{Number}]+/gu,' ').trim();
const stop = new Set('a an and at for from how i in into my of on or the to with de din cu la o pe sa si un am cum pot sa pentru vreau в во для и из как к мне мой на по с со хочу чтобы'.split(' '));
const wordsOf = s => normalize(s).split(' ').filter(w=>w && !stop.has(w));
const flat = object => Object.values(object || {}).flat();

export function findTools(index, query, {image=false,lang='en'}={}) {
  const q = normalize(query), words = wordsOf(query);
  if (!q || !words.length) return [];
  function rank(strings) {
    let best=0;
    for (const text of strings.filter(Boolean)) {
      const line=normalize(text), tokens=new Set(wordsOf(text));
      if (line===q) return 100;
      const hits=words.filter(w=>tokens.has(w)).length;
      if (!hits) continue;
      const fraction=hits/words.length;
      if(words.length>1 && fraction<0.5)continue;
      best=Math.max(best,(line.includes(q)?75:0)+Math.round(55*fraction)+Math.min(15,hits*3));
    }
    return best;
  }
  const collections = index.categories.map(group=>({id:group.id,name:group.name[lang],aliases:[group.id,...flat(group.name)],tasks:{},description:group.description,example:{},pages:group.pages,image:group.image,kind:'collection'}));
  return [...index.tools,...collections].map(tool=>{
    const names=[tool.name,tool.catalogId,...tool.aliases];
    const match=names.some(x=>x && normalize(x)===q);
    const score=image?rank([...flat(tool.image.caption),...flat(tool.image.keywords)]):
      (match?(tool.kind==='collection'?9000:10000):Math.max(rank(names)*4,rank(flat(tool.tasks))*3,
        rank([...flat(tool.description),...flat(tool.example)])*1.5,rank([...flat(tool.image.caption),...flat(tool.image.keywords)])));
    return {score,kind:tool.kind || 'tool',id:tool.id,name:tool.name,description:tool.description[lang],url:tool.pages[lang],image:tool.image.url,caption:tool.image.caption[lang]};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score || a.id.localeCompare(b.id));
}

if (process.argv[1]===fileURLToPath(import.meta.url)) {
  const args=process.argv.slice(2); const image=args.includes('--image');
  const lang=args.find(a=>a.startsWith('--lang='))?.slice(7)||'en';
  const query=args.filter(a=>a!=='--image'&&!a.startsWith('--lang=')).join(' ');
  if(!query || !['en','ru','ro'].includes(lang)){
    process.stderr.write('Usage: node scripts/find-tool.mjs [--image] [--lang=en|ru|ro] "words"\n');process.exitCode=2;
  } else {
    const index=JSON.parse(readFileSync(new URL('../catalog-index.json',import.meta.url),'utf8'));
    const results=findTools(index,query,{image,lang}).slice(0,5);
    process.stdout.write(JSON.stringify(results,null,2)+'\n');
    if(!results.length)process.exitCode=1;
  }
}
