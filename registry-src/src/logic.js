(function(root){
"use strict";
const langs=["ru","ro","en"], projects=["MMC","voiage","MoldHouse","SCENA"], maturities=["documented","candidate","experimental","product","registered"], idPattern=/^EH-\d{6}$/;
const get=(obj,l)=>obj?.[l]??obj?.en??obj?.ru??"";
const norm=v=>String(v??"").normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/ё/g,"е").trim();
const safeUrl=v=>{try{const u=new URL(v);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password?u.href:""}catch{return""}};
const unique=a=>[...new Set(a)];
const audit=tools=>{
 const counts=new Map(),invalid=[],duplicates=[];
 for(const t of tools){const id=t.eh;if(!idPattern.test(id)||Number(id.slice(3))<1)invalid.push(String(id));counts.set(id,(counts.get(id)||0)+1)}
 for(const [id,n] of counts)if(n>1)duplicates.push(id);
 const ids=[...counts.keys()].filter(id=>idPattern.test(id)).map(id=>Number(id.slice(3))).sort((a,b)=>a-b);
 const max=ids.at(-1)||0,missing=[];for(let n=1;n<=Math.min(max,100000);n++){const id="EH-"+String(n).padStart(6,"0");if(!counts.has(id))missing.push(id)}
 return {total:tools.length,public:tools.filter(t=>t.visibility==="public").length,private:tools.filter(t=>t.visibility==="private").length,experimental:tools.filter(t=>t.maturity==="experimental").length,candidate:tools.filter(t=>t.maturity==="candidate").length,invalid,duplicates,missing,max};
};
const matches=(t,s)=>{
 if(s.view==="public"&&t.visibility!=="public"||s.view==="private"&&t.visibility!=="private"||s.view==="experimental"&&t.maturity!=="experimental"||s.view==="candidate"&&t.maturity!=="candidate")return false;
 if(s.category&&s.category!=="all"&&!t.categories.includes(s.category))return false;
 if(s.status&&s.status!=="all"&&t.maturity!==s.status)return false;
 if(s.project&&s.project!=="all"&&!t.projects.includes(s.project))return false;
 const q=norm(s.query);if(!q)return true;
 const eh=q.match(/^(?:eh[\s-]*)?(\d{1,6})$/i);if(eh&&Number(eh[1])===Number(t.eh.slice(3)))return true;
 const searchable=norm([t.eh,t.name,...(t.aliases||[]),...t.categories,...t.projects,...langs.flatMap(l=>[get(t.description,l),...((t.features||{})[l]||[]),get(t.connection,l),get(t.limitations,l)])].join(" "));
 return q.split(/\s+/).every(w=>searchable.includes(w));
};
const select=(tools,s)=>tools.filter(t=>matches(t,s)).sort((a,b)=>s.sort==="name"?a.name.localeCompare(b.name,s.lang):s.sort==="desc"?b.eh.localeCompare(a.eh):a.eh.localeCompare(b.eh));
const textMap=(v,array=false)=>v&&langs.every(l=>array?Array.isArray(v[l])&&v[l].every(x=>typeof x==="string"):typeof v[l]==="string");
function validate(data,catIds){
 if(!data||data.schema!=="evectum-registry-v1"||!Array.isArray(data.tools)||data.tools.length>5000||!["public","private","mixed"].includes(data.scope))throw Error("SCHEMA");
 const a=audit(data.tools);if(a.invalid.length||a.duplicates.length)throw Error("EH");
 for(const t of data.tools){
  if(typeof t.name!=="string"||!t.name.trim()||!["public","private"].includes(t.visibility)||!maturities.includes(t.maturity)||!Array.isArray(t.categories)||!t.categories.length||!t.categories.every(c=>catIds.includes(c))||!Array.isArray(t.projects)||!t.projects.every(p=>projects.includes(p))||!textMap(t.description)||!textMap(t.features,true)||!textMap(t.limitations)||!textMap(t.connection))throw Error("FIELDS:"+t.eh);
  if(data.scope==="public"&&t.visibility!=="public"||data.scope==="private"&&t.visibility!=="private")throw Error("SCOPE");
 }
 if(data.verification!==undefined&&(!Array.isArray(data.verification)||data.verification.some(v=>!idPattern.test(v.eh)||!["not_tested","partial","passed"].includes(v.testStatus))))throw Error("VERIFICATION");
 return data;
}
function fromDiscovery(input,existing){
 if(input?.schemaVersion!==1||!Array.isArray(input.tools)||!input.tools.length)throw Error("SCHEMA");
 const old=new Map(existing.filter(t=>t.visibility==="public").map(t=>[t.eh,t]));
 const output=input.tools.map(t=>{
 const prev=old.get(t.catalogId);
 const loc=(f)=>Object.fromEntries(langs.map(l=>[l,f(l)]));
 return {eh:t.catalogId,name:t.name,visibility:"public",maturity:t.status==="experimental"?"experimental":prev?.maturity??"registered",categories:t.categories,projects:prev?.projects??[],description:loc(l=>String(t.description?.[l]??"")),features:loc(l=>Array.isArray(t.tasks?.[l])?t.tasks[l].filter(a=>typeof a==="string"&&a!==t.name&&!idPattern.test(a)).slice(0,6):[]),limitations:loc(l=>String(t.advice?.[l]??"")),connection:loc(l=>[t.firstUse?.[l]?.needs,t.firstUse?.[l]?.start].filter(Boolean).join("\n\n")),example:t.example||{},aliases:Array.isArray(t.aliases)?t.aliases.filter(a=>typeof a==="string"):[],source:t.source?.url||"",guide:t.pages||{},license:prev?.license||"",provenance:"imported catalog-index.json"};
 });
 return {schema:"evectum-registry-v1",scope:"public",source:{date:"",index:input.site||"",sha:""},tools:output};
}
function merge(current,incoming){
 const map=new Map(current.map(t=>[t.eh,t]));
 // Public snapshots replace the public scope only. Private overlays cannot overwrite public cards.
 if(incoming.scope==="public"){for(const [id,t] of map)if(t.visibility==="public")map.delete(id)}
 if(incoming.scope==="private"){for(const [id,t] of map)if(t.visibility==="private")map.delete(id)}
 if(incoming.scope==="mixed")map.clear();
 for(const t of incoming.tools){if(map.has(t.eh)&&map.get(t.eh).visibility!==t.visibility)throw Error("COLLISION:"+t.eh);map.set(t.eh,t)}
 return [...map.values()];
}
const csv=(tools,lang)=>{
 const q=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 return [["EH","Name","Visibility","Status","Categories","Suggested projects","Description","Features","Limitations","Connection","Source"],...tools.map(t=>[t.eh,t.name,t.visibility,t.maturity,t.categories.join("; "),t.projects.join("; "),get(t.description,lang),get(t.features,lang).join("; "),get(t.limitations,lang),get(t.connection,lang),safeUrl(t.source)])].map(r=>r.map(q).join(",")).join("\r\n");
};
root.RegistryLogic={langs,projects,maturities,get,norm,safeUrl,audit,matches,select,validate,fromDiscovery,merge,csv};
})(typeof globalThis!=="undefined"?globalThis:this);
