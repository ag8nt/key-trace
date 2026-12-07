// Draws the calculator. Key table first, then the HTML for each row.
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
// id:[main, SHIFT label (yellow), ALPHA label (pink), BASE-N label (blue)]. engine.js reads [1] and [2].
const D={shift:['SHIFT'],alpha:['ALPHA'],mode:['MODE','SETUP'],on:['ON'],
calc:['CALC','SOLVE','='],int:['∫▫','d/dx',':'],inv:['x⁻¹','x!'],logab:['log▫','Σ▫'],
up:['▲'],down:['▼'],left:['◀'],right:['▶'],
frac:['▫/▫','a b/c'],sqrt:['√▫','∛'],sq:['x²','x³','','DEC'],pow:['x▫','▫√','','HEX'],log:['log','10ˣ','','BIN'],ln:['ln','eˣ','','OCT'],
neg:['(−)','∠','A'],dms:['° ′ ″','←','B'],hyp:['hyp','Abs','C'],sin:['sin','sin⁻¹','D'],cos:['cos','cos⁻¹','E'],tan:['tan','tan⁻¹','F'],
rcl:['RCL','STO'],eng:['ENG','←','i'],lp:['(','%'],rp:[')',',','X'],sd:['S⇔D','a b/c⇔d/c','Y'],mp:['M+','M−','M'],
7:['7','CONST'],8:['8','CONV'],9:['9','CLR'],del:['DEL','INS'],ac:['AC','OFF'],
4:['4','MATRIX'],5:['5','VECTOR'],6:['6'],mul:['×','nPr'],div:['÷','nCr'],1:['1','STAT'],2:['2','CMPLX'],3:['3','BASE'],
add:['+','Pol'],sub:['−','Rec'],0:['0','Rnd'],dot:['•','Ran#','RanInt'],exp:['×10ˣ','π','e'],ans:['Ans','DRG▸'],eq:['=']};
const NM={dot:'.'};const name=id=>NM[id]||D[id][0];
// key families drive the colours: sh/al wear the colour of the labels they unlock, g = DEL/AC, o = + − × ÷, n = digits, ar = REPLAY ring
const FAM={shift:'sh',alpha:'al',del:'g',ac:'g',mul:'o',div:'o',add:'o',sub:'o',up:'ar',down:'ar',left:'ar',right:'ar'};
const kh=id=>{const[m,s='',a='',b='']=D[id],f=FAM[id]||(/^(\d|dot|exp|ans|eq)$/.test(id)?'n':'f'),
 tip=[name(id),s&&`SHIFT, then ${name(id)} = ${s}`,a&&`ALPHA, then ${name(id)} = ${a}`,b&&`In BASE-N mode = ${b}`].filter(Boolean).join('&#10;'),
 sm=s.length+a.length>8?' sm':''; // two long legends on one key: shrink both so they never touch
 return`<div class="k ${f}" data-k="${id}" title="${tip}">${s?`<i class="s${sm}">${s}</i>`:''}${a?`<i class="a${sm}">${a}</i>`:''}${b?`<i class="b">${b}</i>`:''}<span>${m}</span></div>`};
const row=s=>s.split(' ').map(kh).join('');
// LCD text -> stacked fractions, roots and powers like the real MathIO screen. Escaped first, so recipe text can never inject HTML.
// shortcut: only digit/digit fractions, √digits and ^digits, nothing nests; widen the regexes if a recipe ever prints a longer expression.
const lcdHTML=t=>t.replace(/[&<>]/g,c=>'&#'+c.charCodeAt()+';')
 .replace(/([\d▫]+)\/([\d▫]+)/g,'<span class="fr"><i>$1</i><i>$2</i></span>')
 .replace(/√(\d+)/g,'√<span class="rt">$1</span>').replace(/\^([\d▫]+)/g,'<sup>$1</sup>');
// ---- calculator models: same key ids, different layout and skin. Recipes press ids, so every model plays every recipe; a key the model does not have shows a warning. ----
// '_' is an empty slot. A model may rename keys (D patch), reorder the rows and add a skin (css/style.css: .calc[data-m=...]).
const D0=JSON.parse(JSON.stringify(D)),IND='S A M STO RCL STAT D R G FIX SCI Math'.split(' ');
const MODELS={
 es:{name:'fx-991ES',tag:'991ES layout',ind:IND,ctl:'mode on calc int inv logab',g6:'frac sqrt sq pow log ln neg dms hyp sin cos tan rcl eng lp rp sd mp',note:''},
 ex:{name:'fx-991EX',tag:'991EX layout',ind:IND,D:{mode:['MENU','SETUP'],optn:['OPTN']},ctl:'mode on optn calc inv int',g6:'frac sqrt sq pow log ln neg logab hyp sin cos tan rcl dms lp rp sd mp',
  note:'On this model MODE is the MENU key. The apps are numbered differently, so follow the key, then pick the app on your screen.'},
 ms:{name:'fx-82MS',tag:'82MS layout',ind:IND.filter(x=>x!=='Math'),ctl:'mode on _ _ inv _',g6:'frac sqrt sq pow log ln neg dms hyp sin cos tan rcl eng lp rp _ mp',
  note:'No CALC, ∫, log▫ or S⇔D on this model, and the screen is one line. Recipes that need those keys show a warning.'}};
const kh2=id=>id==='_'?'<div class="k x" aria-hidden="true"></div>':kh(id);
const row2=s=>s.split(' ').map(kh2).join('');
let model='es';
function draw(m){model=m;const M=MODELS[m];Object.keys(D).forEach(k=>delete D[k]);Object.assign(D,JSON.parse(JSON.stringify(D0)),M.D);
 const c=$('#calc');c.dataset.m=m;
 c.innerHTML=`<div class="brand"><b>KEY TRACE</b><span>${M.tag}</span><div class="solar"><i></i><i></i><i></i><i></i></div></div>
<div class="lcd"><div class="ind">${M.ind.map(x=>`<i${/^(D|Math)$/.test(x)?' class="on"':''}>${x}</i>`).join('')}</div><div class="l1" id="l1"></div><div class="l2" id="l2"></div></div>
<div class="ctl">${row2('shift alpha')}<div class="dp">${row2('up left right down')}</div>${row2(M.ctl)}</div>
<div class="g6">${row2(M.g6)}</div>
<div class="g5">${row2('7 8 9 del ac 4 5 6 mul div 1 2 3 add sub 0 dot exp ans eq')}</div>`;
 $('#mnote').textContent=M.note;$('#mnote').hidden=!M.note;
 $$('.mdl button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)))}
$('#stage').insertAdjacentHTML('beforebegin',`<div class="mdl" role="group" aria-label="Calculator model">${Object.entries(MODELS).map(([k,M])=>`<button type="button" class="chip" data-m="${k}">${M.name}</button>`).join('')}</div><p class="mnote" id="mnote" hidden></p>`);
$$('.mdl button').forEach(b=>b.onclick=()=>{draw(b.dataset.m);if(typeof go==='function')go(cur.i)});
draw('es');
// colour key, printed under the model (outside #flip so it stays upright)
$('#stage').insertAdjacentHTML('beforeend','<p class="leg"><b class="y">Yellow: press SHIFT first</b><b class="p">Pink: press ALPHA first</b><b class="c">Blue: BASE-N mode</b></p>');
