// In-page practice. No access to input devices, clipboard, storage or network.
const labels={
 ru:['Попробуйте прямо здесь','Учебный режим · без записи звука','Быстро щёлкните три раза в одной точке поля.','Показать три щелчка','Повторить','Три щелчка здесь','Микрофон подлетел к курсору. Нажмите на него, чтобы начать диктовку.','Начать учебную диктовку','Остановить учебную диктовку','Встречаемся у входа в полдень.','Представьте, что вы сказали эту фразу. Нажмите на квадрат, чтобы остановить запись.','Текст появился на месте курсора. Проверьте его перед отправкой.','Ваше сообщение','Попробуйте ещё раз в одной точке или нажмите «Показать три щелчка».','Сейчас прозвучала бы фраза','Появится после остановки','Показать меню','«Последний текст» поможет, если фраза не вставилась.'],
 en:['Try it here','Practice only · no audio recording','Click three times quickly in one spot in the box.','Show three clicks','Try again','Click here three times','The microphone flew to the cursor. Click it to start dictating.','Start practice dictation','Stop practice dictation','Meet me at the entrance at noon.','Imagine saying this sentence. Click the square to stop recording.','Your text appears at the cursor. Check it before sending.','Your message','Try again in the same spot or select “Show three clicks”.','Your sample sentence','Appears when you stop','Show menu','Use “Last text” if the words were not inserted.'],
 ro:['Încearcă aici','Exercițiu fără înregistrare audio','Dă trei clicuri rapide în același loc în casetă.','Arată cele trei clicuri','Încearcă din nou','Dă trei clicuri aici','Microfonul a venit lângă cursor. Apasă pe el ca să începi dictarea.','Începe exercițiul de dictare','Oprește dictarea de probă','Meet me at the entrance at noon.','Imaginează-ți că ai spus fraza în engleză. Apasă pe pătrat ca să oprești înregistrarea.','Textul apare la cursor. Verifică-l înainte de a-l trimite.','Mesajul tău','Încearcă din nou în același loc sau alege „Arată cele trei clicuri”.','Exemplu în engleză','Apare când te oprești','Arată meniul','Dacă fraza nu apare, caută ultimul text recunoscut în meniu.']
};
export const voiceStyle=`<style id="eh-voice-style">
.evp,.evp *{box-sizing:border-box}
.evp [hidden],.evp[hidden]{display:none!important}
.evp{font:400 16px/1.46 system-ui,sans-serif;display:block;min-width:0;padding:clamp(14px,2.4vw,23px);margin:0 0 20px;background:#103b41;color:#f6fdf9;border-radius:18px;text-align:left;letter-spacing:normal;overflow-wrap:anywhere}
.evp .vbar,.evp .vfoot,.evp .vcontrols{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.evp .vbar strong{color:white;font-size:1.1rem;letter-spacing:-.01em}
.evp .vbar small{font-size:13px;line-height:1.4;color:#c1e4df}
.evp .vbed{position:relative;isolation:isolate;margin:15px 0 10px;background:#f7fbfa;border:1px solid #a7ccca;border-radius:12px;overflow:hidden;color:#19383b}
.evp .vtop{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 15px;border-bottom:1px solid #dae7e4;background:#edf5f4;font:600 13px/1.4 system-ui,sans-serif;color:#3b5b5a}
.evp .vdots{letter-spacing:.04em;display:flex;gap:7px;align-items:center;font-variant-numeric:tabular-nums}
.evp .vdots i{display:block;width:11px;height:11px;border:1.5px solid #5a8881;background:transparent;border-radius:50%}
.evp .vdots .lit{background:#087366;border-color:#087366}
.evp button{appearance:none;display:inline-flex;align-items:center;justify-content:center;position:relative;min-width:0;min-height:44px;background:transparent;color:inherit;font:600 15px/1.32 system-ui,sans-serif;text-transform:none;letter-spacing:normal;box-shadow:none;cursor:pointer;border:0;padding:0;margin:0;text-decoration:none;touch-action:manipulation;border-radius:9px;user-select:none;-webkit-user-select:none}
.evp .vpad{position:relative;min-height:126px;display:flex;align-items:center;justify-content:center;text-align:center}
.evp button.vtarget{width:100%;align-self:stretch;border-radius:0;color:#275357;padding:16px;gap:10px;cursor:text;background:radial-gradient(#dceae8 .9px,transparent .9px) 0 0 / 14px 14px}
.evp .vtarget span{font-size:16px;line-height:1.5;background:#fff;border:1px dashed #6b9f98;border-radius:9px;padding:12px 16px;pointer-events:none}
.evp .vcaret{position:absolute;width:2px;height:24px;border-radius:1px;background:#117264;pointer-events:none}
.evp .vfloat{position:absolute;display:flex;align-items:center;gap:5px;z-index:2}
.evp .vmic{background:#037369;width:56px;height:56px;border:3px solid #fff;box-shadow:0 5px 18px #1151493b;border-radius:50%;color:#fff}
.evp .vmic[data-live="1"]{background:#b7322f}
.evp .vmic svg,#quick-catalog .evp .vmic svg{display:block;width:27px;height:27px;flex:none}
.evp .vmenu{width:44px;min-height:44px;font-size:20px;background:white;color:#193e3e;border-radius:50%;border:1px solid #c5dbd8;padding-bottom:9px;box-shadow:0 3px 8px #0e403215}
.evp .vresult{padding:20px;font-size:18px;font-weight:520;line-height:1.5;text-align:left;color:#122f30}
.evp .vresult:after{content:'';display:inline-block;margin-left:3px;vertical-align:middle;width:2px;height:1.2em;background:#128975}
.evp .vphrase,.evp .vhelp{color:#193b3a;font-size:15px;background:#e2f2ed;padding:11px 14px;text-align:left}
.evp .vphrase b{font-size:13px;display:block;font-weight:600;color:#375c58;margin-bottom:3px}
.evp .vstate{font:450 16px/1.5 system-ui,sans-serif;flex:1 1 260px;text-align:left;color:white;max-width:54ch}
.evp .vshow,.evp .vreset{color:#123e3c;background:#cbf4df;font-weight:650;min-height:44px;padding:10px 14px;font-size:14px}
.evp button:focus-visible,#quick-catalog .evp button:focus-visible{outline:3px solid #ffaf37;outline-offset:-3px}
.evp button:hover:not(:disabled){filter:brightness(.96)}
.evp .vtarget:disabled{opacity:1}
.evp .vshow:disabled{cursor:wait;opacity:.6}
@media(max-width:540px){.evp .vfoot{display:block}.evp .vcontrols{margin-top:10px}.evp .vbar{gap:3px}.evp .vshow,.evp .vreset{width:100%}.evp .vstate{font-size:15px}}
</style>`;
const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1m-7 8v4m-3 0h6"/></svg>';
const stop='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>';
export function voiceBox(l){
 const w=labels[l];
 return `<div class="evp" data-ev-practice="${l}" hidden>
 <div class="vbar"><strong>${w[0]}</strong><small>${w[1]}</small></div>
 <div class="vbed"><div class="vtop"><span>${w[12]}</span><span class="vdots"><i></i><i></i><i></i><span>0 / 3</span></span></div>
 <div class="vpad"><button type="button" class="vtarget"><span>${w[5]}</span></button><span hidden class="vcaret"></span>
 <div class="vfloat" hidden><button type="button" class="vmic" aria-label="${w[7]}">${icon}</button><button type="button" class="vmenu" aria-label="${w[16]}" aria-expanded="false">…</button></div>
 <span class="vresult" hidden>${w[9]}</span></div>
 <div class="vphrase" hidden><b>${w[14]}</b>${w[9]}</div><div class="vhelp" hidden>${w[17]}</div></div>
 <div class="vfoot"><div class="vstate" role="status" aria-live="polite">${w[2]}</div><div class="vcontrols"><button type="button" class="vshow">${w[3]}</button><button type="button" class="vreset" hidden>${w[4]}</button></div></div></div>`;
}
function mountPractice(el,w,icon,stop){
 if(el.dataset.active)return;
 el.dataset.active='1';el.hidden=false;
 const get=c=>el.querySelector('.v'+c);
 const pad=get('pad'),focus=get('target'),mic=get('mic'),menu=get('menu'),panel=get('float'),show=get('show'),reset=get('reset'),caret=get('caret'),state=get('state');
 let count=0,x=0,y=0,timer,mode='idle';
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
 const update=()=>{get('dots').querySelectorAll('i').forEach((n,i)=>n.classList.toggle('lit',i<count));get('dots').querySelector('span').textContent=count+' / 3'};
 function place(){
  const w=pad.clientWidth,h=pad.clientHeight,px=clamp(x,6,w-6),py=clamp(y,16,h-16);
  caret.style.left=px+'px';caret.style.top=(py-12)+'px';
  panel.style.left=clamp(px+(px+123<w?14:-119),5,w-110)+'px';panel.style.top=clamp(py-28,6,h-62)+'px';
 }
 const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
 function hit(){
  count++;update();caret.hidden=false;place();
  if(count!==3)return;
  mode='ready';panel.hidden=false;focus.hidden=true;show.hidden=true;reset.hidden=false;state.textContent=w[6];
  if(panel.animate&&motion())panel.animate([{transform:'translate('+Math.round(pad.clientWidth-panel.offsetLeft)+'px, 26px) scale(.68)',opacity:0},{transform:'translate(-4px,-1px) scale(1.04)',opacity:1,offset:.82},{transform:'none',opacity:1}],{duration:480,easing:'cubic-bezier(.22,.75,.35,1)'});
  mic.focus({preventScroll:true});
 }
 focus.addEventListener('click',e=>{
  if(mode!=='idle')return;
  clearTimeout(timer);
  const b=pad.getBoundingClientRect(),nx=e.detail?e.clientX-b.left:b.width*.43,ny=e.detail?e.clientY-b.top:b.height/2;
  if(Math.hypot(nx-x,ny-y)>17)count=0;
  x=nx;y=ny;hit();
  if(count<3)timer=setTimeout(()=>{count=0;caret.hidden=true;update();state.textContent=w[13]},1150);
 });
 show.addEventListener('click',()=>{
  if(mode!=='idle')return;clearTimeout(timer);mode='auto';show.disabled=true;focus.disabled=true;
  count=0;x=pad.clientWidth*.40;y=pad.clientHeight*.50;
  const next=()=>{hit();if(count<3)timer=setTimeout(next,330)};next();
 });
 menu.addEventListener('click',()=>{get('help').hidden=!get('help').hidden;menu.setAttribute('aria-expanded',String(!get('help').hidden))});
 mic.addEventListener('click',()=>{
  get('help').hidden=true;menu.setAttribute('aria-expanded','false');
  if(mode==='ready'){mode='speaking';mic.dataset.live='1';mic.innerHTML=stop;mic.setAttribute('aria-label',w[8]);state.textContent=w[10];get('phrase').hidden=false}
  else if(mode==='speaking'){mode='done';panel.hidden=true;caret.hidden=true;get('phrase').hidden=true;get('result').hidden=false;state.textContent=w[11];reset.focus({preventScroll:true})}
 });
 reset.addEventListener('click',()=>{
  clearTimeout(timer);mode='idle';count=0;update();reset.hidden=true;focus.hidden=focus.disabled=show.hidden=show.disabled=false;
  caret.hidden=panel.hidden=get('phrase').hidden=get('result').hidden=get('help').hidden=true;
  menu.setAttribute('aria-expanded','false');mic.dataset.live='0';mic.innerHTML=icon;mic.setAttribute('aria-label',w[7]);state.textContent=w[2];focus.focus({preventScroll:true});
 });
 if('ResizeObserver' in window)new ResizeObserver(()=>{if(!panel.hidden)place()}).observe(pad);
}
export const voiceScript='function initVoice(){const labels='+JSON.stringify(labels)+';document.querySelectorAll("[data-ev-practice]").forEach(el=>('+mountPractice.toString()+')(el,labels[el.dataset.evPractice],'+JSON.stringify(icon)+','+JSON.stringify(stop)+'))}initVoice();';
