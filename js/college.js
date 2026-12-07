(()=>{
const end=document.querySelector('.vdit-end');if(!end)return;
const $$=(s,e=end)=>[...e.querySelectorAll(s)];
const arm=(sec,groups)=>{if(!sec)return;let i=0;groups.forEach(([sel,kind])=>$$(sel,sec).forEach(el=>{el.dataset.r=kind||'';el.style.setProperty('--i',i++)}));sec.classList.add('rv')};
const hero=end.querySelector('.vdit-hero'),bar=end.querySelector('.vdit-bar'),cred=end.querySelector('.vdit-credits');
arm(hero,[['.vdit-seal','pop'],['.vdit-society'],['.vdit-hero h2'],['.vdit-rule','rule'],['.vdit-tagline'],['.vdit-facts']]);
arm(bar,[['.vdit-mark','pop'],['.vdit-bar-text'],['.vdit-pill']]);
let k=0;arm(cred,[['.vdit-credits-head .vdit-mark','pop'],['.vdit-credits h2'],['.vdit-credits-head p']]);
$$('.vdit-team thead th,.vdit-team tbody tr',cred).forEach(el=>{k++;(el.tagName==='TR'?$$('td',el):[el]).forEach(c=>{c.dataset.r='';c.style.setProperty('--i',2+k)})});
const secs=[hero,bar,cred].filter(Boolean);
if(!('IntersectionObserver' in window)){secs.forEach(s=>s.classList.add('in'));return}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});
secs.forEach(s=>io.observe(s));
// golden glow: one name at a time, in turn
const rows=$$('.vdit-team tbody tr'),slow=matchMedia('(prefers-reduced-motion:reduce)').matches,PERIOD=slow?4000:2400;
rows.forEach((r,i)=>r.style.setProperty('--f',22+(rows.length>1?i/(rows.length-1)*14:0)));
let gi=-1,t=0,seen=false,held=false;
const set=i=>rows.forEach((r,j)=>r.classList.toggle('glow',j===i));
const tick=()=>{gi=(gi+1)%rows.length;set(gi)};
const run=()=>{if(t||held||!seen||document.hidden)return;tick();t=setInterval(tick,PERIOD)};
const halt=()=>{clearInterval(t);t=0};
new IntersectionObserver(es=>{const v=es[0].isIntersecting;if(v&&!seen){seen=true;setTimeout(run,900)}else if(v)run();else{seen=v&&seen;halt()}},{threshold:.3}).observe(cred);
document.addEventListener('visibilitychange',()=>document.hidden?halt():run());
if(matchMedia('(hover:hover)').matches){rows.forEach((r,i)=>r.addEventListener('mouseenter',()=>{held=true;halt();gi=i;set(i)}));
 cred.querySelector('.vdit-team').addEventListener('mouseleave',()=>{held=false;run()})}
})();
