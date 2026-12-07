import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const path=process.argv[2] || 'hub/docs/assets/platinum/catalog-orbit.js';
const code=readFileSync(path,'utf8');

class Element {
  constructor(tag='DIV',doc) {
    this.tagName=tag; this.ownerDocument=doc; this.state=new Map(); this.handlers=new Map();
    this.nodes=[]; this.hidden=false; this.clientWidth=360; this.offsetHeight=260;
    const classes=new Set();
    this.classList={contains:key=>classes.has(key), add:key=>classes.add(key), remove:key=>classes.delete(key)};
    const styles=new Map();
    this.style={getPropertyValue:k=>styles.get(k)||'',getPropertyPriority:()=>'',setProperty:(k,v)=>styles.set(k,v),removeProperty:k=>styles.delete(k)};
    this.selectors={}; this.textContent='';
  }
  get children(){return this.nodes;}
  add(child){child.parentElement=this;this.nodes.push(child);return child;}
  setAttribute(k,v){this.state.set(k,String(v));}
  getAttribute(k){return this.state.get(k)??null;}
  hasAttribute(k){return this.state.has(k);}
  removeAttribute(k){this.state.delete(k);}
  matches(s){return s==='[data-orbit-card]' && this.hasAttribute('data-orbit-card');}
  contains(n){return !!n&&(n===this||this.nodes.some(c=>c.contains(n)));}
  closest(s){return this.matches(s)?this:this.parentElement?.closest(s);}
  querySelector(s){return this.selectors[s]??null;}
  querySelectorAll(){return [];}
  getBoundingClientRect(){return {top:0,left:0,bottom:400,right:360};}
  addEventListener(name,fn){if(!this.handlers.has(name))this.handlers.set(name,[]);this.handlers.get(name).push(fn);}
  removeEventListener(name,fn){this.handlers.set(name,(this.handlers.get(name)||[]).filter(f=>f!==fn));}
  emit(name,e){for(const fn of this.handlers.get(name)||[])fn(e);}
  setPointerCapture(id){this.captured=id;}
  hasPointerCapture(id){return id===this.captured;}
  releasePointerCapture(){this.captured=null;}
}

function fixture() {
  let seq=0, time=0;
  const timers=new Map();
  const timer=(fn,delay)=>{const id=++seq;timers.set(id,{due:time+delay,fn});return id;};
  function advance(ms) {
    const end=time+ms;
    while(true){
      const next=[...timers.entries()].filter(([,t])=>t.due<=end).sort((a,b)=>a[1].due-b[1].due)[0];
      if(!next)break;
      time=next[1].due;timers.delete(next[0]);next[1].fn();
    }
    time=end;
  }
  const view=new Element(),doc=new Element();
  const reduced=new Element();reduced.matches=false;
  Object.assign(view,{innerWidth:390,innerHeight:844,matchMedia:()=>reduced,setTimeout:timer,clearTimeout:id=>timers.delete(id),
    requestAnimationFrame:fn=>timer(fn,16),cancelAnimationFrame:id=>timers.delete(id)});
  doc.defaultView=view;doc.hidden=false;doc.activeElement=null;
  const root=new Element('SECTION',doc);
  const bind=(parent,key,tag='DIV')=>{const child=parent.add(new Element(tag,doc));parent.selectors['[data-orbit-'+key+']']=child;return child;};
  const viewport=bind(root,'viewport'),ring=viewport.add(new Element('DIV',doc));
  root.selectors['[data-orbit-ring]']=ring;
  for(const n of ['prev','next','status','toggle'])bind(root,n);
  const toggle=root.querySelector('[data-orbit-toggle]');
  for(const id of ['development','agents','design']){
    const card=ring.add(new Element('BUTTON',doc));card.setAttribute('data-orbit-card','');card.setAttribute('data-orbit-id',id);
  }
  const photo=ring.children[0].add(new Element('SPAN',doc));
  vm.runInNewContext(code,{window:view,document:doc});
  view.EvectumOrbit.mount(root);
  const selected=()=>root.getAttribute('data-orbit-active');
  const playing=()=>toggle.getAttribute('aria-pressed')==='true';
  function event(name,x,y,target=photo){
    const e={clientX:x,clientY:y,pointerId:1,isPrimary:true,button:0,pointerType:'touch',target,preventDefault(){},stopPropagation(){}};
    if(name==='pointerdown'||name==='lostpointercapture')viewport.emit(name,e);else doc.emit(name,e);
  }
  const togglePlay=()=>toggle.emit('click',{preventDefault(){},stopPropagation(){}});
  return {event,advance,selected,playing,viewport,photo,togglePlay,root,doc,view,ring};
}

const cases={
  'autoplay from first view': f=>{const atStart=f.playing();f.advance(4600);return atStart&&f.selected()==='agents';},
  'swipe left starting on nested artwork': f=>{f.event('pointerdown',250,300);f.event('pointermove',225,300);f.event('lostpointercapture',225,300,f.photo);f.event('pointermove',130,300);f.event('pointerup',105,300);f.advance(550);return f.selected()==='agents'&&!f.playing();},
  'swipe right starting on nested text': f=>{f.event('pointerdown',120,300);f.event('pointermove',165,301);f.event('pointermove',220,301);f.event('pointerup',234,301);f.advance(550);return f.selected()==='design';},
  'quick flick, final distance only available at release': f=>{f.event('pointerdown',245,330);f.event('pointermove',230,331);f.event('pointerup',160,331);f.advance(550);return f.selected()==='agents';},
  'flick with no intermediate move delivered': f=>{f.event('pointerdown',245,330);f.event('pointerup',160,331);f.advance(550);return f.selected()==='agents';},
  'vertical page pan keeps automatic rotation available': f=>{f.event('pointerdown',200,350);f.event('pointermove',198,322);f.event('pointercancel',197,280);const same=f.selected()==='development';f.advance(4600);return same&&f.selected()==='agents'&&f.playing();},
  'cancelled horizontal gesture does not change the card': f=>{f.event('pointerdown',250,300);f.event('pointermove',172,300);f.event('pointercancel',150,300);f.advance(600);return f.selected()==='development';},
  'mostly vertical flick does not select another card': f=>{f.event('pointerdown',250,400);f.event('pointermove',245,370);f.event('pointerup',195,295);f.advance(550);return f.selected()==='development';},
  'small tap drift does not select another card': f=>{f.event('pointerdown',225,350);f.event('pointermove',221,351);f.event('pointerup',216,352);f.advance(550);return f.selected()==='development';},
  'lifting back near the starting point does not turn the carousel': f=>{f.event('pointerdown',245,330);f.event('pointermove',145,330);f.event('pointerup',240,330);f.advance(550);return f.selected()==='development';},
  'a previous manual pause survives vertical scrolling': f=>{f.togglePlay();f.event('pointerdown',220,340);f.event('pointermove',218,310);f.event('pointercancel',216,280);f.advance(5000);return !f.playing()&&f.selected()==='development';},
  'a held finger suspends automatic movement': f=>{f.event('pointerdown',220,340);f.advance(5200);return !f.playing()&&f.selected()==='development';},
};
let failures=0;
for(const [name,run]of Object.entries(cases)){const ok=run(fixture());if(!ok)failures++;console.log(ok?'PASS':'FAIL',name);}
const directoryPath=process.argv[3]||path.replace('catalog-orbit.js','catalog-directory.js');
function directoryFixture(search) {
  const f=fixture(),{doc,view,ring,root}=f;
  const fields=Object.fromEntries(['directory-search','directory-clear','directory-reset','directory-count','directory-empty'].map(key=>[key,new Element('INPUT',doc)]));
  const filters=['all','media'].map(id=>{const node=new Element('BUTTON',doc);node.dataset={filter:id};return node;});
  fields['directory-search'].value='';
  doc.documentElement={lang:'ru'};
  doc.getElementById=id=>id==='directory-orbit'?root:fields[id];
  doc.querySelectorAll=sel=>sel==='[data-filter]'?filters:sel==='[data-directory-item]'?ring.children:[];
  ring.children.forEach((c,i)=>{c.dataset={categories:i===1?'design':'media',search:c.getAttribute('data-orbit-id')};});
  vm.runInNewContext(readFileSync(directoryPath,'utf8'),{document:doc,window:view,location:{search},URLSearchParams});
  return {...f,input:fields['directory-search']};
}
for (const [name,run] of [
  ['full catalog starts rotating on open',()=>{const f=directoryFixture('');const started=f.playing();f.advance(4600);return started&&f.selected()==='agents';}],
  ['initial collection filter keeps autoplay for two items',()=>{const f=directoryFixture('?collection=media');f.advance(4600);return f.root.getAttribute('data-orbit-count')==='2'&&f.selected()==='design'&&f.playing();}],
  ['search with one result stops rotation',()=>{const f=directoryFixture('');f.input.value='design';f.input.emit('input',{});return f.root.getAttribute('data-orbit-count')==='1'&&!f.playing()&&f.selected()==='design';}],
]){const ok=run();if(!ok)failures++;console.log(ok?'PASS':'FAIL',name);}
process.exitCode=failures?1:0;
