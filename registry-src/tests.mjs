import fs from "node:fs";
import assert from "node:assert/strict";
import "./src/logic.js";
const l=globalThis.RegistryLogic, b=JSON.parse(fs.readFileSync(new URL("./src/registry-index.json",import.meta.url))), cats=b.categories.map(c=>c.id);
const overPath=process.argv[2];let passed=0;function test(name,fn){fn();console.log("PASS",name);passed++}
const state={lang:"ru",view:"all",category:"all",status:"all",project:"all",sort:"asc",query:""};
test("public schema and 82 exact EH records",()=>{assert.equal(l.validate(b,cats),b);assert.equal(l.audit(b.tools).total,82);assert.equal(l.audit(b.tools).duplicates.length,0);assert.equal(l.audit(b.tools).invalid.length,0)});
test("all 3 languages for all card sections",()=>{for(const t of b.tools)for(const lang of l.langs)for(const field of ["description","features","limitations","connection"])assert.ok(t[field][lang].length,t.eh+" "+field+" "+lang)});
test("11 category filters and 4 project filters",()=>{assert.equal(cats.length,11);for(const cat of cats)assert.ok(l.select(b.tools,{...state,category:cat}).every(t=>t.categories.includes(cat)));for(const project of l.projects)assert.ok(l.select(b.tools,{...state,project}).every(t=>t.projects.includes(project)))});
test("name and exact EH variants",()=>{for(const q of ["EH-000075","eh 75","75","Impeccable"])assert.ok(l.select(b.tools,{...state,query:q}).some(t=>t.eh==="EH-000075"))});
test("Russian / Romanian / English purpose search",()=>{for(const q of ["диктовка","dictare","dictate"])assert.ok(l.select(b.tools,{...state,query:q}).some(t=>t.eh==="EH-000079"))});
test("published and experimental independently",()=>{assert.equal(l.select(b.tools,{...state,view:"public"}).length,82);assert.equal(l.select(b.tools,{...state,view:"experimental"}).length,1);assert.equal(l.select(b.tools,{...state,view:"experimental"})[0].eh,"EH-000077");assert.equal(l.select(b.tools,{...state,status:"candidate"}).length,2)});
test("all sorted by EH descending",()=>{assert.equal(l.select(b.tools,{...state,sort:"desc"})[0].eh,"EH-000088")});
test("duplicate EH rejected",()=>assert.throws(()=>l.validate({...b,tools:[b.tools[0],b.tools[0]]},cats),/EH/));
test("invalid EH rejected",()=>assert.throws(()=>l.validate({...b,tools:[{...b.tools[0],eh:"bad"}]},cats),/EH/));
test("private record rejected in public export",()=>assert.throws(()=>l.validate({...b,tools:[{...b.tools[0],visibility:"private"}]},cats),/SCOPE/));
test("unknown category rejected",()=>assert.throws(()=>l.validate({...b,tools:[{...b.tools[0],categories:["bad"]}]},cats),/FIELDS/));
test("missing translation rejected",()=>assert.throws(()=>l.validate({...b,tools:[{...b.tools[0],description:{ru:"x"}}]},cats),/FIELDS/));
test("unsafe URL denied",()=>{assert.equal(l.safeUrl("javascript:alert(1)"),"");assert.equal(l.safeUrl("https://u:pw@example.com"),"");assert.ok(l.safeUrl("https://github.com/"))});
test("CSV escaping and formula neutralization",()=>{assert.ok(l.csv([{...b.tools[0],name:'=HYPERLINK("foo")'}],"ru").includes("'=HYPERLINK"));assert.equal(l.csv(b.tools,"ru").split("\r\n").length,83)});
test("public import scopes replace, not duplicate",()=>{assert.equal(l.merge(b.tools,{scope:"public",tools:[b.tools[0]]}).length,1)});
test("source import defaults unpublished test status to registered",()=>{const s=l.fromDiscovery({schemaVersion:1,tools:[{catalogId:"EH-000999",name:"Sample",categories:["design"],description:{ru:"x",ro:"x",en:"x"},tasks:{ru:["x"],ro:["x"],en:["x"]},advice:{ru:"x",ro:"x",en:"x"},firstUse:{ru:{needs:"x"},ro:{needs:"x"},en:{needs:"x"}}}]},b.tools);assert.equal(s.tools[0].maturity,"registered");l.validate(s,cats)});
test("public snapshot matches all localized Hub entries",()=>{
 const catalog=JSON.parse(fs.readFileSync(new URL("../catalog-index.json",import.meta.url)));
 const snapshot=new Map(b.tools.map(t=>[t.eh,t]));
 assert.equal(snapshot.size,catalog.count);
 for(const t of catalog.tools) {
  const row=snapshot.get(t.catalogId);
  assert.equal(row.name,t.name);
  assert.deepEqual(row.guide,t.pages);
  assert.deepEqual(row.description,t.description);
  assert.equal(row.source,t.source.url);
 }
});
if(overPath){
 const o=JSON.parse(fs.readFileSync(overPath)), merged=l.merge(b.tools,l.validate(o,cats)), a=l.audit(merged);
 test("remaining private records imported without public overwrite",()=>{assert.equal(a.total,88);assert.equal(a.private,88-b.tools.length);assert.equal(a.public,82);assert.equal(a.duplicates.length,0);assert.equal(a.missing.length,0);assert.equal(a.max,88)});
 test("private overlay complete 3-language fields",()=>{for(const t of o.tools)for(const lang of l.langs)for(const field of ["description","features","limitations","connection"])assert.ok(t[field][lang].length)});
 test("private view, public view and private EH search",()=>{assert.equal(l.select(merged,{...state,view:"private"}).length,88-b.tools.length);assert.equal(l.select(merged,{...state,view:"public"}).length,82);assert.equal(l.select(merged,{...state,query:o.tools[0].eh})[0].visibility,"private")});
 test("collision rejected",()=>assert.throws(()=>l.merge(b.tools,{scope:"private",tools:[{...b.tools[0],visibility:"private"}]}),/COLLISION/));
 test("all 88 test statuses available only in private layer",()=>assert.equal(o.verification.length,88));
}
test("HTML contains public data and no unresolved placeholders",()=>{const html=fs.readFileSync(new URL("../docs/registry/index.html",import.meta.url),"utf8");assert.ok(!html.includes("/*__DATA__*/"));assert.ok(html.includes('connect-src \'none\''));if(overPath){const privateData=JSON.parse(fs.readFileSync(overPath));for(const t of privateData.tools)assert.ok(!html.includes(JSON.stringify(t.eh)));assert.ok(!html.includes(privateData.source.index));}const match=html.match(/<script id="registryData" type="application\/json">([\s\S]*?)<\/script>/);assert.equal(JSON.parse(match[1]).tools.length,82)});
console.log("PASSED",passed);
