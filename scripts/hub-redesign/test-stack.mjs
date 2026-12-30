// Run from the repository root with Node.js. No network, DOM shim or previous checkout needed.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

const assets='docs/assets/hub-r2/';
const ctx={URL,window:{},document:{currentScript:{src:'https://example.invalid/'+assets+'catalog.js'}}};
runInNewContext(readFileSync(assets+'catalog.js','utf8'),ctx);
const {items}=ctx.window.EH_PUBLIC;
const app=readFileSync(assets+'app.js','utf8');
const first=app.indexOf('function matchStack('),last=app.indexOf('const {items,topics,nav,promptTemplate,artwork,logo}',first);
assert.ok(first>=0 && last>first,'Missing production matcher');
const match=runInNewContext(app.slice(first,last)+'\nmatchStack');
const langs=['ru','ro','en'];
const snapshot=JSON.stringify(items);
const cases=[
 ['Создать сайт для автосервиса','Creează un site pentru un service auto','Create a website for a car repair shop','build-web-apps product-design marketing-skills impeccable reticle'],
 ['Редизайн сайта для iPhone','Redesign site pentru iPhone','Redesign a website for iPhone','impeccable product-design taste-skill build-web-apps reticle'],
 ['Сайт для iPhone','Site mobil','iPhone site','impeccable product-design taste-skill build-web-apps reticle'],
 ['CRM с Telegram','Integrare CRM cu Telegram','Integrate CRM with Telegram','diagram-design 100x-engineer superpowers reticle data-analytics'],
 ['Видео','Video','Video','drama cinetic remotion video-director'],
 ['Видео с субтитрами','Video cu subtitrări','Video with subtitles','remotion drama voicebox video-director'],
 ['Голос в текст','Dictare prin microfon','Voice to text','voice EDIT voicebox'],
 ['Диктовка','Dictare','Dictation','voice EDIT voicebox'],
 ['Тесты','Testare','Tests','superpowers reticle 100x-engineer context-mode'],
 ['Анализ данных','Analiza datelor','Data analysis','data-analytics diagram-design fde'],
 ['Проверить PDF','Caută în PDF','Check a PDF','zotero autorag diagram-design'],
 ['Анимация кнопки','Animație buton','Button animation','animation-handbook rossark-motion reanimate impeccable'],
 ['Приложение iPhone','Aplicație iPhone','iPhone app','fwc-swiftui-skills build-ios-apps product-design ui-skills']
];
let checks=0;
function expect(data,q,l,lead,ordered) {
  const result=match(q,data,l);
  checks++;
  assert.ok(Array.isArray(result));
  const info=l+' '+q;
  if(!lead){assert.equal(result.length,0,info);return}
  assert.equal(result[0]?.id,lead,info);
  assert.ok(result.length>=2&&result.length<=5,info);
  const ids=Array.from(result,r=>r.id);
  if(ordered)assert.deepEqual(ids,ordered,info);
  assert.equal(new Set(ids).size,result.length,info);
  for(const row of result){
    const item=data.find(tool=>tool.id===row.id);
    assert.ok(item,info);
    for(const k of ['role','why']){
      assert.ok(typeof row[k]==='string'&&row[k].trim(),info);
      assert.doesNotMatch(row[k],/\(\?:|\bundefined\b|\bnull\b/);
      if(item.stackProfile)assert.equal(row[k],item.stackProfile[k][l],info);
    }
  }
}
function preserve(data) {
  for(const [i,l] of langs.entries()){
    for(const spec of cases){
      const ids=spec[3].replace('EDIT',['humanizer-ru','romanian-humanizer','caveman'][i]).split(' ');
      expect(data,spec[i],l,ids[0],ids);
    }
    for (const invalid of ['',null,'%%%','qwertyzzzzzz','слдофыва','🦆 42 zz','просто текст','просто что угодно'])expect(data,invalid,l);
  }
}
function profileCases(data,x) {
  const p=x.stackProfile;
  const order=[x.id,...p.partners];
  for(const l of langs){
    for(const field of ['queries','role','why'])assert.ok(p[field][l]?.length);
    for(const q of [x.name,x.catalogId,'Show '+x.name+' for CRM', 'Нужен '+x.catalogId+' для сайта',
      ...Object.values(x.tasks).flat(),...Object.values(p.queries).flat()])expect(data,q,l,x.id,order);
  }
}
preserve(items);
for(const x of items){
  if(x.stackProfile)profileCases(items,x);
  else for(const l of langs)for(const q of [x.catalogId,x.name])expect(items,q,l,x.id);
}
// Exercise a future, non-public fixture. Never add it to the published data.
const taken=new Set(items.map(x=>x.catalogId));
let n=999999;
while(taken.has('EH-'+n))n--;
const fixture={
  id:'sample-new-preview-module',name:'FixtureAngle',aliases:['FixtureAngle Q'],catalogId:'EH-'+n,
  tasks:{ru:['Проверить угол складки на чертеже'],en:['Check a crease angle in a drawing'],ro:['Verifică unghiul pliului pe desen']},
  stackProfile:{
    queries:{ru:['Разметить сгибы на макете сайта'],en:['Mark folds on a website mockup'],ro:['Marchează pliurile pe macheta site-ului']},
    role:{ru:'Разметка',en:'Layout',ro:'Trasare'},
    why:{ru:'Отметить сгибы.',en:'Mark the folds.',ro:'Marchează pliurile.'},
    partners:['product-design','impeccable']
  }
};
assert.ok(!items.some(x=>x.id===fixture.id));
const extended=[...items,fixture];
const control=JSON.stringify(extended);
preserve(extended);
profileCases(extended,fixture);
const order=[fixture.id,...fixture.stackProfile.partners];
for(const [q,l] of [['Пожалуйста, разметить сгибы на макете сайта к утру!','ru'],
  ['Please mark folds on a website mockup today.','en'],
  ['Te rog, marcheaza pliurile pe macheta site-ului azi!','ro'],
  ['Use FixtureAngle Q','en'],['FixtureAngle Q','en'],['Please check a crease angle in a drawing today','en']]){
  expect(extended,q,l,fixture.id,order);
}
expect(extended,'FixtureAngleExtra','en');
expect(extended,'EH-000075 + FixtureAngle','ru','impeccable');
expect(extended,'Сделать макет сайта','ru','build-web-apps');
for(const partners of [[],[fixture.id],['impeccable','impeccable'],['missing-partner-xxx'],
   ['impeccable','product-design','reticle','voice','pencil']]){
  const broken={...fixture,stackProfile:{...fixture.stackProfile,partners}};
  expect([...items,broken],fixture.catalogId,'en');
}
assert.equal(JSON.stringify(extended),control);
assert.equal(JSON.stringify(items),snapshot);
console.log(checks+' cases OK, '+items.length+' tools + one in-memory fixture, RU/RO/EN');

// A profile or an alias must not silently displace an accepted result.
import {createHash} from 'node:crypto';
const reference = JSON.parse(readFileSync('scripts/hub-redesign/r3-lock.json','utf8'));
const observed = {};
let samples=0;
for (const key of [...reference.legacy,'@examples']) {
  const item=items.find(t=>t.id===key);
  const hash=createHash('sha256');
  for (const lang of langs) {
    const queries=key==='@examples'
      ? ['Сайт для iPhone','iPhone site','Site mobil','Видео','Video','Диктовка','Dictation','Dictare','Creează un site pentru un service auto']
      : [item.catalogId,item.name,...item.tasks[lang]];
    for(const q of queries) {
      const result=match(q,items,lang).map(({id,role})=>[id,role]);
      hash.update(JSON.stringify([lang,q,result])+'\n');
      samples++;
    }
  }
  observed[key]=hash.digest('hex');
}
assert.deepEqual(observed,reference.matchSets,'Changes to accepted task matches require review');
console.log(samples+' approved task lookups preserve ordered IDs and roles');
