// Matches a question to a recipe, plays the steps on the calculator, and wires the page.
// ---- engine ----
const NOKEY=/calculat|casio|991|button|press|\bkeys?\b|mode|shift|alpha|solve|compute|equation|\bsin\b|\bcos\b|\btan\b|integral|derivative|vector|complex|table|formula|math/i;
const nums=q=>(q.replace(/\^\s*-1\b|⁻¹/g,' ').match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
// shortcut: recipes are picked by longest keyword match, no real language understanding; upgrade to an LLM router if students ask phrasing the regexes miss.
function match(q){const N=nums(q),g=(i,d)=>N[i]!==undefined?N[i]:d;
 const esc=w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const hit=r=>Math.max(...[r.k,...(KEYWORDS[r.id]||[]).map(w=>new RegExp(esc(w),'i'))].map(re=>{const m=q.match(re);return m?m[0].length:0}));
 const sc=R.map(r=>[hit(r),r]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]);
 for(const[n,r]of sc){const out=r.b(g,q,N);if(out){match.hit=n;return out}}match.hit=0;return null}
// one recipe run against a question's numbers (used by search.js for fuzzy matches)
const run=(r,q)=>{const N=nums(q);return r.b((i,d)=>N[i]!==undefined?N[i]:d,q,N)};
let cur={steps:[],i:0},timer=0;
const stop=()=>{clearInterval(timer);timer=0;$('#play').textContent='Play'};
const lcd=t=>{const[a='',b='']=t.split('|');$('#l1').innerHTML=lcdHTML(a);$('#l2').innerHTML=lcdHTML(b);$('#l2').classList.toggle('m',/[:[]/.test(b))};
const unlit=()=>{$$('.k.lit,.use').forEach(e=>e.classList.remove('lit','use'));$$('.ord').forEach(e=>e.remove())};
function go(i){const st=cur.steps;if(!st.length)return;cur.i=i=Math.max(0,Math.min(st.length-1,i));
 unlit();
 const[keys,text,,fx]=st[i],ids=keys?keys.split(' '):[],seen={};
 ids.forEach((id,j)=>{const el=$(`[data-k="${id}"]`);if(!el)return;el.classList.add('lit');(seen[id]=seen[id]||[]).push(j+1);
  const p=ids[j-1];if(p==='shift'||p==='alpha'){const l=$(p==='shift'?'.s':'.a',el);if(l)l.classList.add('use')}});
 if(ids.length>1)for(const id in seen)$(`[data-k="${id}"]`).insertAdjacentHTML('beforeend',`<b class="ord">${seen[id].join('·')}</b>`);
 const last=st.slice(0,i+1).reverse().find(s=>s[2]!==undefined);lcd(last?last[2]:'');
 $('#flip').classList.toggle('flip',fx==='flip');
 const miss=[...new Set(ids.filter(id=>!$(`[data-k="${id}"]`)).map(name))];
 $('#cap').innerHTML=`<small>Step ${i+1} of ${st.length}</small>${text}${miss.length?`<em class="warn">Not on this model: ${miss.join(', ')}. Use the fx-991ES for this step.</em>`:''}`;
 $$('.steps li').forEach((li,j)=>li.classList.toggle('on',j===i));
 $('#prev').disabled=i===0;$('#next').disabled=i===st.length-1}
function show([title,steps,sum,chk,chips],note=''){stop();cur={steps,i:0};
 $('#ans').innerHTML=`${note?`<p class="note">${note}</p>`:''}<h2>${title}</h2><ol class="steps">${steps.map(([k,t])=>`<li><b></b><div><p>${t}</p>${k?`<div class="keys">${k.split(' ').map((id,j,a)=>`<kbd>${name(id)}${a[j-1]==='shift'&&D[id][1]?` (${D[id][1]})`:a[j-1]==='alpha'&&D[id][2]?` (${D[id][2]})`:''}</kbd>`).join('')}</div>`:''}</div></li>`).join('')}</ol>
 <div class="sum"><h3>In short</h3><p>${sum}</p>${chk?'<p class="chk">Check the item numbers against the list on your own screen.</p>':''}</div>`;
 $$('.steps li').forEach((li,j)=>{$('b',li).textContent=j+1;li.onclick=()=>{stop();go(j)}});
 go(0)}
function ask(q){q=q.trim();if(!q)return;const o=find(q);
 if(o.out)return show(o.out,o.how==='fixed'?`Showing results for “${esc(o.q)}” (spelling fixed).`:o.how==='closest'?`Closest recipe to “${esc(q)}”.`:'');
 stop();cur={steps:[],i:0};unlit();lcd('');$('#flip').classList.remove('flip');
 const near=o.top.filter(t=>t[0]>=1.3).slice(0,5).map(t=>t[1]),calc=near.length||NOKEY.test(q);
 $('#ans').innerHTML=`<p class="bruh">${calc?'No exact recipe for that.':'Bruh its calculator helper not your Chat Gpt'}</p><p class="lead">${near.length?'Did you mean one of these?':calc?'Try one of the questions above. More recipes get added over time.':'Ask me how to do something on the 991ES.'}</p><div class="chips" id="dym"></div>`;
 near.forEach(x=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=x.out[0];b.onclick=()=>show(run(x.r,o.q)||x.out);$('#dym').append(b)});
 $('#cap').textContent='';$('#prev').disabled=$('#next').disabled=true}
// ---- wiring ----
const chip=(box,label,q)=>{const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=label;b.onclick=()=>{$('#q').value=q;ask(q);$('#stage').scrollIntoView({block:'nearest',behavior:'smooth'})};$(box).append(b)};
TRY_CHIPS.forEach(([l,q])=>chip('#try',l,q));
TRICKS.forEach(([l,q])=>chip('#tricks',l,q));
MATHS.forEach(([l,q])=>chip('#maths',l,q));
CHEM.forEach(([l,q])=>chip('#chem',l,q));
$('#f').onsubmit=e=>{e.preventDefault();ask($('#q').value)};
$('#prev').onclick=()=>{stop();go(cur.i-1)};$('#next').onclick=()=>{stop();go(cur.i+1)};
$('#play').onclick=()=>{if(timer)return stop();if(cur.i>=cur.steps.length-1)go(0);$('#play').textContent='Pause';
 timer=setInterval(()=>{if(cur.i>=cur.steps.length-1)return stop();go(cur.i+1)},1800)};
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){const s=$('#stage'),t=$('#tilt');
 s.onmousemove=e=>{const r=s.getBoundingClientRect();t.style.setProperty('--dx',((e.clientX-r.left)/r.width-.5)*14+'deg');t.style.setProperty('--dy',-((e.clientY-r.top)/r.height-.5)*10+'deg')};
 s.onmouseleave=()=>{t.style.removeProperty('--dx');t.style.removeProperty('--dy')}}
$('#q').value='Solve x y z equations';ask('Solve x y z equations');
