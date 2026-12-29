(function(){
'use strict';
const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>Array.from(p.querySelectorAll(s));
const phrases={ru:'Встречаемся у входа в полдень.',ro:'Ne întâlnim la intrare la prânz.',en:'Meet me at the entrance at noon.'};
const txt=JSON.parse(document.getElementById('voice-messages').textContent);
function init(test){
const one=s=>$('.'+s,test);
const pad=one('pad'),fly=one('fly'),mic=one('mic'),caret=one('caret'),target=one('target'),state=one('state'),tip=one('tip'),sample=one('sample'),out=one('result'),show=one('show'),again=one('again'),dots=one('dots'),quit=one('quit');
let n=0,x=0,y=0,clock=null,phase='idle',speech=$('[aria-pressed=true]',test).dataset.speech;
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(z,a,b)=>Math.max(a,Math.min(b,z));
function count(){
 $$('.counter i',test).forEach((d,i)=>d.classList.toggle('lit',i<n));
 $('.counter span',test).textContent=n+' / 3'
}
function position(){
 const w=pad.clientWidth,h=pad.clientHeight;if(!w)return;
 const cx=clamp(x,6,w-6),cy=clamp(y,13,h-13);
 caret.style.left=cx+'px';caret.style.top=(cy-12)+'px';
 const above=cy>=78;
 if(quit){
  fly.style.left=clamp(cx-59.5,6,w-93)+'px';
  fly.style.top=clamp(above?cy-71:cy+16,6,h-61)+'px'
 }else{
  const beside=cx>121||cx+121<w;
  fly.style.left=clamp(beside?cx+(cx>121?-114:14):cx-73.5,5,w-107)+'px';
  fly.style.top=clamp(beside?cy-28:(above?cy-71:cy+16),6,h-61)+'px'
 }
}
function helpOff(){tip.hidden=true;dots.setAttribute('aria-expanded','false')}
function icon(recording){
 mic.setAttribute('data-live',recording?'1':'0');
 mic.setAttribute('aria-label',recording?txt.stopdemo:txt.trykeyboard);
 one('voiceicon').style.display=recording?'none':'block';one('square').style.display=recording?'block':'none';
}
function reset(focus){
 clearTimeout(clock);phase='idle';n=0;count();icon(false);helpOff();
 caret.hidden=fly.hidden=out.hidden=sample.hidden=again.hidden=true;
 state.textContent=txt.where;target.disabled=false;show.disabled=false;
 target.hidden=show.hidden=false;
 if(focus)target.focus({preventScroll:true});
}
function hit(){
 n++;count();caret.hidden=false;position();
 if(n<3)return;
 phase='ready';show.hidden=true;again.hidden=false;target.hidden=true;fly.hidden=false;
 state.textContent=txt.hint;
 if(!reduced()&&fly.animate)fly.animate([{transform:'translate('+Math.round(pad.clientWidth-fly.offsetLeft)+'px, 22px) scale(.72)',opacity:0},{transform:'translate(-5px,-1px) scale(1.04)',opacity:1,offset:.78},{transform:'scale(1)',opacity:1}],{duration:540,easing:'cubic-bezier(.23,.55,.32,1)'});
 mic.focus({preventScroll:true});
}
target.addEventListener('click',e=>{
 if(phase!=='idle')return;
 clearTimeout(clock);
 const b=pad.getBoundingClientRect(),nx=e.detail?e.clientX-b.left:b.width*.40, ny=e.detail?e.clientY-b.top:b.height/2;
 if(Math.hypot(nx-x,ny-y)>18)n=0;
 x=nx;y=ny;hit();
 if(n<3)clock=setTimeout(()=>{n=0;count();caret.hidden=true;state.textContent=txt.missed},1200)
});
show.onclick=()=>{
 if(phase!=='idle')return;
 clearTimeout(clock);phase='show';n=0;show.disabled=target.disabled=true;x=pad.clientWidth*.42;y=pad.clientHeight/2;
 const next=()=>{hit();if(n<3)clock=setTimeout(next,340)};next()
};
mic.onclick=()=>{
 helpOff();
 if(phase==='ready'){
  phase='recording';sample.textContent=phrases[speech];sample.lang=speech;sample.hidden=false;
  state.textContent=txt.stop;icon(true);
 }else if(phase==='recording'){
  phase='done';fly.hidden=caret.hidden=sample.hidden=true;out.hidden=false;out.lang=speech;out.textContent=phrases[speech];state.textContent=txt.done;
  again.focus({preventScroll:true});
 }
};
dots.onclick=()=>{tip.hidden=!tip.hidden;dots.setAttribute('aria-expanded',String(!tip.hidden))};
again.onclick=()=>reset(true);if(quit)quit.onclick=()=>reset(true);
$$('[data-speech]',test).forEach(b=>b.onclick=()=>{
 speech=b.dataset.speech;
 $$('[data-speech]',test).forEach(d=>d.setAttribute('aria-pressed',String(b===d)));
 $('.draftlang',test).textContent=speech.toUpperCase();reset(false)
});
if(window.ResizeObserver)new ResizeObserver(()=>{if(n)position()}).observe(pad);
reset(false);
}
$$('.test').forEach(init);
$$('[data-jump]').forEach(b=>b.onclick=()=>{
 const el=$('.product.'+b.dataset.jump,b.closest('.edition'));
 el.focus({preventScroll:true});el.scrollIntoView({block:'start'})
});
$$('.to-check').forEach(b=>b.onclick=()=>{
 const d=$('.scan',b.closest('.edition'));d.open=true;
 d.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 $('summary',d).focus({preventScroll:true})
});
let open=[];window.addEventListener('beforeprint',()=>{open=$$('details').map(v=>v.open);$$('details').forEach(v=>v.open=true)});
window.addEventListener('afterprint',()=>$$('details').forEach((v,i)=>v.open=open[i]));
})();
