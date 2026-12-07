(()=>{
const end=document.querySelector('.vdit-end');if(!end)return;
const $$=(s,e=end)=>[...e.querySelectorAll(s)];
const arm=(sec,groups)=>{if(!sec)return;let i=0;groups.forEach(([sel,kind])=>$$(sel,sec).forEach(el=>{el.dataset.r=kind||'';el.style.setProperty('--i',i++)}));sec.classList.add('rv')};
const hero=end.querySelector('.vdit-hero'),bar=end.querySelector('.vdit-bar'),cred=end.querySelector('.vdit-credits');
arm(hero,[['.vdit-seal','pop'],['.vdit-society'],['.vdit-hero h2'],['.vdit-rule','rule'],['.vdit-tagline'],['.vdit-facts']]);
arm(bar,[['.vdit-mark','pop'],['.vdit-bar-text'],['.vdit-pill']]);
let k=0;arm(cred,[['.vdit-credits-head .vdit-mark','pop'],['.vdit-credits h2'],['.vdit-credits-head p']]);
$$('.vdit-team thead th,.vdit-team tbody tr',cred).forEach(el=>{k++;(el.tagName==='TR'?$$('td',el):[el]).forEach(c=>{c.dataset.r='';c.style.setProperty('--i',2+k)})});
const btn=end.querySelector('#vdit-toggle'),panel=end.querySelector('#vdit-panel');
if(btn&&panel){
 let shown=false;
 btn.addEventListener('click',()=>{
  const open=btn.getAttribute('aria-expanded')!=='true';
  btn.setAttribute('aria-expanded',open);panel.classList.toggle('open',open);panel.toggleAttribute('inert',!open);
  // first open: the three parts reveal one after another
  if(open&&!shown){shown=true;[hero,bar,cred].forEach((s,i)=>s&&setTimeout(()=>s.classList.add('in'),i*140))}
 });
 // the pill leans a few pixels toward the pointer (mouse only, skipped for reduced motion)
 if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  btn.addEventListener('pointermove',e=>{const r=btn.getBoundingClientRect(),dx=(e.clientX-(r.left+r.width/2))/(r.width/2),dy=(e.clientY-(r.top+r.height/2))/(r.height/2);
   btn.style.setProperty('--mx',Math.max(-1,Math.min(1,dx))*5+'px');btn.style.setProperty('--my',Math.max(-1,Math.min(1,dy))*3+'px')});
  btn.addEventListener('pointerleave',()=>{btn.style.setProperty('--mx','0px');btn.style.setProperty('--my','0px')});
 }
}
})();
