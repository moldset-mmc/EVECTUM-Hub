(()=>{const panel=document.querySelector("[data-search-panel]");if(!panel)return;const input=panel.querySelector("input"),clear=panel.querySelector("button"),items=[...document.querySelectorAll("[data-search-item]")],empty=document.querySelector("[data-empty]"),results=panel.querySelector("[data-count]");panel.hidden=false;const update=()=>{const q=input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);let n=0;for(const item of items){const match=q.every(term=>item.dataset.searchItem.toLocaleLowerCase().includes(term));item.hidden=!match;if(match)n++;}empty.hidden=n!==0;results.textContent=String(n);clear.disabled=!input.value;};input.addEventListener("input",update);clear.addEventListener("click",()=>{input.value="";update();input.focus();});update();})();
(()=>{const reduced=matchMedia("(prefers-reduced-motion: reduce)");
for(const root of document.querySelectorAll("[data-demo]")){
 const panels=[...root.querySelectorAll("[data-demo-panel]")],tabs=[...root.querySelectorAll("[data-demo-tab]")],control=root.querySelector("[data-demo-play]"),track=root.querySelector(".demo-pulse span");
 if(panels.length===0||tabs.length!==panels.length||!control)continue;
 let active=0,timer=null,playing=false,autoStarted=false;
 root.classList.add("demo-ready");control.hidden=false;tabs.forEach(t=>t.hidden=false);
 const select=(index,animate=true)=>{active=Math.max(0,Math.min(index,panels.length-1));root.dataset.stage=String(active);panels.forEach((p,i)=>p.hidden=i!==active);tabs.forEach((t,i)=>t.setAttribute("aria-pressed",String(i===active)));track?.style.setProperty("--progress",String((active+1)/panels.length));if(animate&&!reduced.matches&&typeof panels[active].animate==="function"){panels[active].animate([{opacity:.35,transform:"translateY(7px)"},{opacity:1,transform:"translateY(0)"}],{duration:360,easing:"cubic-bezier(.16,1,.3,1)"});}};
 const pause=()=>{if(timer!==null)clearTimeout(timer);timer=null;playing=false;control.textContent=active===panels.length-1?control.dataset.replay:control.dataset.play;};
 const schedule=()=>{timer=setTimeout(()=>{if(active+1<panels.length){select(active+1);if(active+1===panels.length)pause();else schedule();}else pause();},4000);};
 const play=(restart=false)=>{pause();if(restart||active===panels.length-1)select(0);playing=true;control.textContent=control.dataset.pause;schedule();};
 select(0,false);control.textContent=control.dataset.play;
 control.addEventListener("click",()=>playing?pause():play(active===panels.length-1));
 tabs.forEach((t,i)=>t.addEventListener("click",()=>{autoStarted=true;pause();select(i);control.textContent=i===panels.length-1?control.dataset.replay:control.dataset.play;}));
 if("IntersectionObserver" in window){const observer=new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting){if(playing)pause();continue;}if(e.intersectionRatio>=.45&&!root.hasAttribute("data-demo-manual")&&!autoStarted&&!reduced.matches&&!document.hidden){autoStarted=true;play(true);}}},{threshold:[0,.45]});observer.observe(root);}
 document.addEventListener("visibilitychange",()=>{if(document.hidden)pause();});
 if(reduced.addEventListener)reduced.addEventListener("change",e=>{if(e.matches)pause();});
}
for(const button of document.querySelectorAll("[data-copy]")){button.hidden=false;button.addEventListener("click",async()=>{const code=button.closest(".code-wrap")?.querySelector("code");if(!code)return;try{await navigator.clipboard.writeText(code.textContent);button.textContent=button.dataset.copied;setTimeout(()=>button.textContent=button.dataset.copy,1800);}catch{const range=document.createRange();range.selectNodeContents(code);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);button.textContent=button.dataset.select;}});}
})();
