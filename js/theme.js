// Light/dark switch for the Key Trace section only. The college section below keeps its own look.
// The new theme spreads from the button as a circle (View Transitions API); without it, or with reduced motion, it switches at once.
(()=>{const kt=document.getElementById('kt'),b=document.getElementById('theme');if(!kt||!b)return;
const set=t=>{kt.dataset.theme=t;b.setAttribute('aria-pressed',String(t==='dark'))};
set(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
let busy=false;
b.onclick=()=>{const next=kt.dataset.theme==='dark'?'light':'dark',h=document.documentElement;
 if(!document.startViewTransition||busy||matchMedia('(prefers-reduced-motion:reduce)').matches)return set(next);
 const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
 h.setAttribute('data-theme-reveal','');busy=true;
 const t=document.startViewTransition(()=>set(next));
 t.ready.then(()=>h.animate({clipPath:[`circle(0px at ${x}px ${y}px)`,`circle(${rad}px at ${x}px ${y}px)`]},{duration:500,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
 t.finished.catch(()=>{}).finally(()=>{h.removeAttribute('data-theme-reveal');busy=false})};
})();
