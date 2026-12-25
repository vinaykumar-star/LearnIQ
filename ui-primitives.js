/* Small accessible vanilla primitives used across LearnIQ. */
(()=>{"use strict";
 const reduce=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
 const toast=(message)=>{let node=document.querySelector(".liq-ui-toast");if(!node){node=document.createElement("div");node.className="liq-ui-toast";node.setAttribute("role","status");node.setAttribute("aria-live","polite");document.body.append(node);}node.textContent=String(message);clearTimeout(node._timer);node._timer=setTimeout(()=>node.remove(),2600);};
 const progress=(element,value)=>{if(!element)return;const bar=element.matches(".liq-ui-progress")?element:element.querySelector(".liq-ui-progress");if(!bar)return;const fill=bar.querySelector("span")||bar.appendChild(document.createElement("span"));bar.setAttribute("role","progressbar");bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax","100");const n=Math.max(0,Math.min(100,Number(value)||0));bar.setAttribute("aria-valuenow",String(n));fill.style.setProperty("--progress",n+"%");};
 const badge=(label,tone="neutral")=>{const node=document.createElement("span");node.className="liq-ui-badge";node.dataset.tone=tone;node.textContent=label;return node;};
 const enhance=()=>{document.querySelectorAll(".course-card,.dashboard-card,.stat-card,.practice-card,.arena-card").forEach(card=>{if(!card.hasAttribute("data-ui-card")){card.setAttribute("data-ui-card","");card.classList.add("liq-ui-card");}});};
 document.addEventListener("DOMContentLoaded",enhance);new MutationObserver(()=>enhance()).observe(document.documentElement,{childList:true,subtree:true});
 window.LearnIQUI=Object.freeze({toast,progress,badge,enhance,reducedMotion:!!reduce});
})();