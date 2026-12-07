// Search for Key Trace. It finds the right recipe when the question is misspelled, reworded or half typed.
// Order: 1) the exact keyword match in engine.js goes first and is unchanged. 2) Spelling is fixed against the recipe vocabulary and tried again.
// 3) Words are scored against each recipe's keywords, title and summary, with synonyms and typo tolerance. 4) If nothing is clear, the best few show as "Did you mean".
// The same scoring drives the live suggestions under the box. Runs in the browser, no AI service.
// shortcut: SYN below is a hand-made synonym list; add a group when students use a word that misses.
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';');
const STOP=new Set('how to do does did i the of a an in on for find get what whats is are me show please use using with and my from at by give can you calculate calculation value tell explain want need it this that'.split(' '));
const SYN=[['derivative','differentiate','differentiation','slope','dydx'],['integral','integrate','integration','area','definite'],['mean','average','avg'],['deviation','sigma','variance','stdev'],['eigenvalue','eigenvalues','eigen'],
['ph','acidity','acid','alkaline','poh'],['hardness','hard','ppm','edta'],['emf','voltage','potential','battery'],['polymer','polymers','plastic','molecular'],['wavelength','bandgap','photon','nanometre'],['molarity','concentration','molar','normality'],
['inverse','reciprocal'],['off','shutdown','shut'],['delete','erase','backspace','remove','undo'],['reset','restore','factory','wipe','everything'],['fraction','ratio'],['percent','percentage','pct'],['power','exponent','raised','indices'],['root','radical','sqrt'],
['matrix','matrices'],['equation','equations','simultaneous','unknowns'],['quadratic','parabola'],['angle','degree','degrees','radian','radians'],['random','dice','die'],['log','logarithm','logarithms'],['factorial','permutation','combination'],
['memory','store','recall','variable'],['constant','constants'],['convert','conversion','units'],['limit','hospital','indeterminate'],['series','maclaurin','taylor','expansion'],['corrosion','rust','rusting'],['titration','titre','burette'],
['conductivity','conductance'],['faraday','electroplating','electrolysis','deposit'],['absorbance','beer','lambert','transmittance','absorption','spectroscopy','colorimeter'],['sin','sine'],['cos','cosine'],['tan','tangent'],['euler','runge','kutta','ode'],['numerical','numerically','iteration','newton','bisection'],['cooling','temperature']];
// Edit distance with swapped neighbours counted as one mistake, giving up past k.
function ed(a,b,k){const n=a.length,m=b.length;if(Math.abs(n-m)>k)return k+1;let p2=null,p=Array.from({length:m+1},(_,j)=>j);
 for(let i=1;i<=n;i++){const c=[i];let lo=i;
  for(let j=1;j<=m;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<lo)lo=v}
  if(lo>k)return k+1;p2=p;p=c}
 return p[m]}
const words=s=>(String(s).toLowerCase().match(/[a-z][a-z0-9]*/g)||[]).filter(w=>w.length>1&&!STOP.has(w));
// ---- index, built on the first search from every recipe's keywords, title and summary ----
let IDX=null,DF={},VOC=null;
function build(){IDX=R.map(r=>{
  const src=r.k.source.replace(/\(\?[=!<:][^)]*\)/g,' ').replace(/\\[a-zA-Z]/g,' '),kw=new Set([...words(src),...(KEYWORDS[r.id]||[]).flatMap(words),...words(r.id)]);
  let out=null;try{out=r.b((i,d)=>d,[...kw].join(' '),[])}catch(e){}
  return{r,out,kw,tt:new Set(out?words(out[0]):[]),st:new Set(out?words(out[2]||''):[])}});
 DF={};IDX.forEach(x=>new Set([...x.kw,...x.tt,...x.st]).forEach(w=>DF[w]=(DF[w]||0)+1));
 VOC=new Set();IDX.forEach(x=>[...x.kw,...x.tt].forEach(w=>w.length>=4&&/^[a-z]+$/.test(w)&&VOC.add(w)));SYN.flat().forEach(w=>w.length>=4&&VOC.add(w));NOKEY.source.match(/[a-z]{4,}/g).forEach(w=>VOC.add(w))}
// How close query word a is to a set of recipe words, 0 to 1.
function sim(a,set,pre){if(set.has(a))return 1;let m=0;const lim=a.length>=7?2:1;
 for(const u of set){
  if(pre&&u.startsWith(a))m=Math.max(m,.85);                              // half typed: "determ"
  else if(u.length>=5&&a.startsWith(u))m=Math.max(m,.9);                  // keyword stems: "integra" matches "integration"
  else if(a.length>=4&&u[0]===a[0]&&Math.abs(u.length-a.length)<=lim){const d=ed(a,u,lim);if(d<=lim)m=Math.max(m,d===1?.7:.55)}}  // typos
 return m}
// Spelling: a word that is not in the vocabulary is swapped for the single closest word that is.
function fix(q){if(!IDX)build();
 return q.replace(/[A-Za-z]{4,}/g,w=>{const l=w.toLowerCase();if(VOC.has(l)||STOP.has(l))return w;const lim=l.length>=8?2:1;let best=null,bd=9,bp=-1;
  for(const v of VOC){if(v[0]!==l[0]||Math.abs(v.length-l.length)>lim)continue;const d=ed(l,v,lim);if(d>lim)continue;
   let p=0;while(p<l.length&&l[p]===v[p])p++;                              // ties go to the word sharing the longest start
   if(d<bd||(d===bd&&p>bp)){bd=d;bp=p;best=v}}
  return best||w})}
// Every recipe scored against the question, best first. partial=true lets the last word be half typed.
function rank(q,partial){if(!IDX)build();const W=words(q).slice(0,12);if(!W.length)return[];
 const E=W.map((w,i)=>{const alts=[[w,1]],g=SYN.find(g=>g.includes(w));if(g)g.forEach(x=>x!==w&&alts.push([x,.8]));
  return{alts,pre:w.length>=(partial&&i===W.length-1?2:3),idf:Math.log(1+IDX.length/(1+(DF[w]||0)))}});
 const rows=IDX.filter(x=>x.out).map(x=>{const b=E.map(e=>{let best=0;
   for(const[a,wt]of e.alts)for(const[set,sw]of[[x.kw,3],[x.tt,2.5],[x.st,1]]){if(sw*wt>best){const m=sim(a,set,e.pre)*sw*wt;if(m>best)best=m}}return best});return[x,b]});
 const known=E.map((e,i)=>rows.some(r=>r[1][i]>0)),kIdf=E.reduce((a,e,i)=>a+(known[i]?e.idf:0),0),all=E.reduce((a,e)=>a+e.idf,0);
 if(!kIdf)return[];
 const cover=.75+.25*kIdf/all;                                              // words nothing knows (names, junk) lower the score a little, they do not sink it
 return rows.map(([x,b])=>{const tot=b.reduce((a,v,i)=>a+(known[i]?v*E[i].idf:0),0)/kIdf,hitKw=b.filter(v=>v>=1.5).length/Math.max(4,x.kw.size);
  return[tot*cover+.5*hitKw,x]}).filter(s=>s[0]>.3).sort((a,b)=>b[0]-a[0])}
// The whole pipeline: {out} is a recipe to show (how says whether it was exact, spelling-fixed or closest), or {top} is a list to offer.
function find(q){const f=fix(q),fx=f!==q;let r=match(f),h=match.hit,how=fx?'fixed':'';
 if(!r&&fx){r=match(q);h=match.hit;how=''}
 const top=rank(f),t0=top[0],strong=t0&&t0[0]>=2&&(!top[1]||t0[0]>=top[1][0]*1.25);
 if(r&&!(h<=5&&strong&&(()=>{const o=run(t0[1].r,f);return o&&o[0]!==r[0]})()))return{out:r,how,q:f};
 if(t0&&(strong||(!r&&t0[0]>=2&&(!top[1]||t0[0]>=top[1][0]*1.25)))){const o=run(t0[1].r,f);if(o)return{out:o,how:'closest',q:f}}
 return{top,q:f}}
// ---- live suggestions under the box ----
(()=>{const q=$('#q'),form=$('#f');if(!q||!form)return;
 const box=document.createElement('ul');box.className='sg';box.id='sg';box.hidden=true;box.setAttribute('role','listbox');form.append(box);
 q.setAttribute('role','combobox');q.setAttribute('aria-autocomplete','list');q.setAttribute('aria-controls','sg');q.setAttribute('aria-expanded','false');
 let items=[],sel=-1;
 const paint=()=>{box.innerHTML=items.map((s,i)=>`<li role="option" id="sg${i}" aria-selected="${i===sel}" class="${i===sel?'on':''}" data-i="${i}"><b>${esc(s.out[0])}</b><span>${esc(String(s.out[2]||'').replace(/<[^>]*>/g,''))}</span></li>`).join('');
  box.hidden=!items.length;q.setAttribute('aria-expanded',String(!box.hidden));sel>=0?q.setAttribute('aria-activedescendant','sg'+sel):q.removeAttribute('aria-activedescendant')};
 const close=()=>{items=[];sel=-1;paint()};
 const pick=i=>{const s=items[i];if(!s)return;const v=q.value;close();show(run(s.r,v)||s.out);$('#stage').scrollIntoView({block:'nearest',behavior:'smooth'})};
 q.addEventListener('input',()=>{const v=q.value;if(v.trim().length<2)return close();items=rank(fix(v),true).filter(s=>s[0]>=.9).slice(0,5).map(s=>s[1]);sel=-1;paint()});
 q.addEventListener('keydown',e=>{if(box.hidden)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const n=items.length+1;sel=(sel+1+(e.key==='ArrowDown'?1:-1)+n)%n-1;paint()}
  else if(e.key==='Enter'&&sel>=0){e.preventDefault();pick(sel)}else if(e.key==='Escape')close()});
 box.addEventListener('mousedown',e=>{const li=e.target.closest('li');if(li){e.preventDefault();pick(+li.dataset.i)}});
 q.addEventListener('blur',close);form.addEventListener('submit',close)})();
