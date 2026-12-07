// ---- tricks ----
const TRICKS=[['hELLO upside down','Say hello upside down'],['Spell FACE','Spell FACE with letters'],['1 ÷ 89 Fibonacci','Fibonacci trick'],['12345679 × 9','12345679 × 9'],['Dice roller','Roll a dice']];
const LT={A:'neg',B:'dms',C:'hyp',D:'sin',E:'cos',F:'tan',X:'rp',Y:'sd',M:'mp'};
R.push({id:'hello',k:/hello|upside|\bhi\b|0\.7734/i,b:()=>['Write "Hi" (the hELLO trick)',[[num('0.7734'),'Type 0.7734. Do not press =.','0.7734|'],['','Turn the calculator upside down. The digits read hELLO.','0.7734|','flip']],
 'The screen cannot print H or I. Letters only come from ALPHA keys, and only A to F, X, Y and M exist. The classic way to say hi is 0.7734 read upside down. It was made for old 7-segment screens, so on this one it is a close fit.']});
R.push({id:'letters',k:/letter|spell|word|alphabet|cafe|face|dead|beef/i,b:(g,q)=>{const w=((q.match(/\b[a-fxym]{3,8}\b/i)||['FACE'])[0]).toUpperCase();let t='';
 return['Spell '+w+' on the screen',[...w.split('').map(c=>{t+=c;return['alpha '+LT[c],`Press ALPHA, then ${name(LT[c])}. The pink ${c} is the letter.`,t+'|']}),['','Do not press =. The calculator reads letters as variables.',w+'|']],
 'Only A B C D E F X Y M can be typed. That is why hex words like FACE, CAFE, DEAD and BEEF work, and H or I never will.']}});
R.push({id:'fib',k:/fibonacci|\b89\b/i,b:()=>['1 ÷ 89 and the Fibonacci numbers',[['1','Type 1.','1|'],['div','Press ÷.','1÷|'],['8 9','Type 89.','1÷89|'],['eq','Press =.','1÷89|1/89'],['sd','Press S⇔D.','1÷89|0.01123595506']],
 'The decimal starts 0.01 1 2 3 5, which are the Fibonacci numbers 1, 1, 2, 3, 5. The later ones overlap and carry, so it stops showing the pattern.']});
R.push({id:'nine',k:/12345679|111111111/i,b:()=>['12345679 × 9',[[num(12345679),'Type 12345679.','12345679|'],['mul','Press ×.','12345679×|'],['9','Type 9.','12345679×9|'],['eq','Press =.','12345679×9|111111111']],'The answer is nine 1s. Try × 18 for nine 2s, × 27 for nine 3s.']});
R.push({id:'dice',k:/dice|random|randint|ran#/i,b:()=>['Roll a dice (RanInt#)',[['alpha dot','Press ALPHA, then • . RanInt is the pink label under it.','RanInt#(|'],['1','Type 1.','RanInt#(1|'],['shift rp','Press SHIFT, then ) for the comma.','RanInt#(1,|'],['6','Type 6.','RanInt#(1,6|'],['rp','Press ) to close.'],['eq','Press =. Press = again for a new roll.','RanInt#(1,6)|'+(1+Math.floor(Math.random()*6))]],
 'RanInt#(1,6) picks a whole number from 1 to 6, like a dice.',1]});
R.push({id:'hub',k:/trick|\bfun\b|secret|hidden|easter egg|\bcool\b/i,b:()=>['5 calculator tricks',[['','Pick one of the five tricks above.','|']],'Each one shows the exact keys on the model.',0,1]});
// ---- plain arithmetic ----
// shortcut: Function() runs only after the text is cut down to digits and + - * / ( ) . characters; swap for a tiny parser if more symbols are ever allowed.
R.push({id:'expr',k:/\d(\.\d+)? ?[+*\/×÷-] ?\(?-?\d/i,b:(g,q)=>{
 const e=(q.replace(/[x×]/gi,'*').replace(/÷/g,'/').match(/[\d.()+\-*\/ ]{3,}/g)||[]).sort((a,b)=>b.length-a.length)[0];
 if(!e)return null;const x=e.trim();let v;try{v=Function('"use strict";return ('+x+')')()}catch(_){return null}
 if(typeof v!=='number'||!isFinite(v))return null;
 let prev='',txt='';const s=[];
 (x.match(/\d+\.?\d*|\.\d+|[+\-*\/()]/g)||[]).forEach(t=>{let k,say;
  if(/[\d.]/.test(t[0])){k=num(t);say='Type '+t}
  else if(t==='-'){const ng=!prev||/[+\-*\/(]/.test(prev);k=ng?'neg':'sub';say=ng?'Press (−) for a negative sign.':'Press −.'}
  else{k={'+':'add','*':'mul','/':'div','(':'lp',')':'rp'}[t];say='Press '+(t==='*'?'×':t==='/'?'÷':t)}
  prev=t;txt+=t==='*'?'×':t==='/'?'÷':t==='-'?'−':t;s.push([k,say,txt+'|'])});
 s.push(['eq','Press =.',txt+'|'+fmt(v)]);
 return[txt+' = '+fmt(v),s,'Press the keys in the order you read the sum. × and ÷ happen before + and −. If the answer is a fraction, S⇔D turns it into a decimal.']}});
