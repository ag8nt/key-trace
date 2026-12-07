// ---- power, settings ----
R.push({id:'off',k:/turn(ing)? ?off|switch(ing)? ?off|power ?off|shut ?(down|off)|\boff\b/i,b:()=>['Switch the calculator off',
 [['shift ac','Press SHIFT, then AC. OFF is the yellow label above AC.','|']],
 'SHIFT then AC turns it off. It also switches itself off after about 10 minutes with no key press. Press ON to wake it.']});
R.push({id:'on',k:/turn(ing)? ?on\b|switch(ing)? ?on\b|power ?on|\bwake|won'?t (start|turn)|blank screen/i,b:()=>['Switch the calculator on',
 [['on','Press ON, top right beside MODE.','|0']],
 'ON wakes it. If the screen stays blank, point the solar panel at a light. If it still stays blank, the battery may be flat.']});
R.push({id:'reset',k:/reset|clear (all )?(the )?memory|factory|initiali[sz]e|wipe/i,b:()=>['Reset the calculator',[
 ['shift 9','Press SHIFT, then 9. CLR is the yellow label above 9.','Clear?|1:Setup 2:Memory 3:All'],
 ['3','Press 3 for All. (1 resets settings only, 2 clears memory only.)','Reset All?|[=]:Yes [AC]:Cancel'],
 ['eq','Press = to confirm.','Reset All|Press [AC]'],['ac','Press AC to return to the normal screen.','|0']],
 'SHIFT 9 3 = wipes memory, variables and settings. Do it before an exam so nothing old is left.']});
R.push({id:'trig',k:/\b(sin|cos|tan)(e|ine|gent)?/i,b:(g,q)=>{
 const f=/\b(sin|cos|tan)/i.exec(q)[1].toLowerCase(),a=g(0,30);
 const EX={sin0:'0',sin30:'1/2',sin45:'√2/2',sin60:'√3/2',sin90:'1',cos0:'1',cos30:'√3/2',cos45:'√2/2',cos60:'1/2',cos90:'0',tan0:'0',tan30:'√3/3',tan45:'1',tan60:'√3'};
 const res=EX[f+a]||(f==='tan'&&a%180===90?'Math ERROR':fmt(+Math[f](a*Math.PI/180).toFixed(12)));
 return[`${f}(${a}°)`,[[f,`Press ${f}. The calculator opens ${f}(`,`${f}(|`],[num(a),'Type the angle '+a,`${f}(${a}|`],['rp','Press ) to close the bracket.',`${f}(${a})|`],['eq','Press =.',`${f}(${a})|${res}`]],
 'The angle mode must be Degree (a D shows at the top of the screen). If the answer looks wrong, press SHIFT, MODE, 3. Exact answers like 1/2 or √2/2 can be turned into decimals with S⇔D.']}});
R.push({id:'invtrig',k:/(sin|cos|tan)\^?-1|(sin|cos|tan)⁻¹|arc ?(sin|cos|tan)|inverse (of )?(sin|cos|tan)|\ba(sin|cos|tan)\b/i,b:(g,q)=>{
 const f=/(sin|cos|tan)/i.exec(q)[1].toLowerCase(),a=g(0,.5);
 const bad=f!=='tan'&&Math.abs(a)>1,res=bad?'Math ERROR':fmt(+(Math['a'+f](a)*180/Math.PI).toFixed(10));
 return[`${f}⁻¹(${a})`,[['shift '+f,`Press SHIFT, then ${f}. ${f}⁻¹ is the yellow label above ${f}.`,`${f}⁻¹(|`],[num(a),'Type '+a,`${f}⁻¹(${a}|`],['rp','Press ) to close.',`${f}⁻¹(${a})|`],['eq','Press =.',`${f}⁻¹(${a})|${res}`]],
 'This finds the angle whose '+f+' is '+a+'. In Degree mode the answer is in degrees.']}});
R.push({id:'angle',k:/(deg|degree|rad|radian)s? mode|angle (mode|unit|setting)|(change|switch|set)\w* (to |it to )?(degrees?|radians?)|\bdeg\b|\brad\b/i,b:(g,q)=>{const r=/rad/i.test(q);
 return['Switch between degrees and radians',[['shift mode','Press SHIFT, then MODE to open SETUP.','1:MthIO 2:LineIO|3:Deg 4:Rad 5:Gra'],[r?'4':'3',r?'Press 4 for Radian.':'Press 3 for Degree. (Press 4 for Radian.)','|0']],
 'Use Degree for school geometry and Radian when angles are written with π. The D or R at the top of the screen shows which one is on.']}});
R.push({id:'display',k:/mathio|lineio|natural display|line (input|display)|math (input|display)/i,b:(g,q)=>{const l=/line/i.test(q);
 return['Change the display style',[['shift mode','Press SHIFT, then MODE to open SETUP.','1:MthIO 2:LineIO|3:Deg 4:Rad 5:Gra'],[l?'2':'1',l?'Press 2 for LineIO (one line, decimals).':'Press 1 for MathIO (fractions and roots as written).','|0']],
 'MathIO shows 1/2 and √2 like a textbook. LineIO shows decimals on one line. Press S⇔D to flip a single answer.']}});
// ---- fractions and powers ----
R.push({id:'fraction',k:/fraction|\bover\b|mixed|improper|\ba\/b/i,b:(g)=>{const a=g(0,3),b=g(1,4);
 return['Type a fraction',[['frac','Press the fraction key (▫/▫, left side, under CALC).','▫/▫|'],[num(a),'Type the top number '+a,`${a}/▫|`],['down','Press ▼ to go to the bottom.'],[num(b),'Type the bottom number '+b,`${a}/${b}|`],['right','Press ▶ to leave the fraction.'],['eq','Press =.',`${a}/${b}|${a}/${b}`],['sd','Press S⇔D to switch to decimal.',`${a}/${b}|${fmt(a/b)}`]],
 'The fraction key stacks top over bottom. ▼ moves down, ▶ exits. SHIFT then the fraction key gives a mixed number like 1 3/4. S⇔D flips fraction and decimal.']}});
R.push({id:'sd',k:/fraction (to|and|into|or) decimal|decimal (to|and|into|or) fraction|s.?d key|\bsd\b|s⇔d|decimal (answer|form|value)|as (a )?decimal|in decimal/i,b:()=>['Fraction or decimal answer',
 [['sd','After any answer, press S⇔D.','1/3|0.3333333333']],'S⇔D flips the last answer between fraction (or √, π form) and decimal. Press it again to flip back.']});
R.push({id:'square',k:/squared?(?! ?root)|x²|x\^2\b/i,b:g=>{const a=g(0,12);
 return['Square of '+a,[[base(a),'Type '+a,`${a}|`],['sq','Press x².',`${a}²|`],['eq','Press =.',`${a}²|${fmt(a*a)}`]],'x² multiplies the number by itself. Negative numbers go inside brackets so the minus is squared too.']}});
R.push({id:'cube',k:/cubed?(?! ?root)|x³|\^3\b/i,b:g=>{const a=g(0,5);
 return['Cube of '+a,[[base(a),'Type '+a,`${a}|`],['shift sq','Press SHIFT, then x². x³ is the yellow label above x².',`${a}³|`],['eq','Press =.',`${a}³|${fmt(a**3)}`]],'x³ multiplies the number by itself three times.']}});
R.push({id:'power',k:/power|\^|raised|exponent/i,b:g=>{const a=g(0,2),b=g(1,10);
 return[`${a} to the power ${b}`,[[base(a),'Type the base '+a,`${a}|`],['pow','Press the x▫ key (power).',`${a}^▫|`],[num(b),'Type the power '+b,`${a}^${b}|`],['eq','Press =. (Press ▶ first if you want to type more after the power.)',`${a}^${b}|${fmt(a**b)}`]],'x▫ raises the first number to the power you type next.']}});
R.push({id:'sqrt',k:/square ?root|sqrt|√|\broot\b/i,b:g=>{const a=g(0,144),r=Math.sqrt(a);
 return['Square root of '+a,[['sqrt','Press √▫.','√|'],[num(a),'Type '+a,`√${a}|`],['eq','Press =.',`√${a}|${Number.isInteger(r)?r:'√'+a}`]],'If the root is not a whole number the calculator keeps it as √'+a+'. Press S⇔D for the decimal, '+fmt(r)+'.']}});
R.push({id:'cuberoot',k:/cube ?root|∛|cbrt/i,b:g=>{const a=g(0,27);
 return['Cube root of '+a,[['shift sqrt','Press SHIFT, then √. ∛ is the yellow label above √.','∛|'],[num(a),'Type '+a,`∛${a}|`],['eq','Press =.',`∛${a}|${fmt(Math.cbrt(a))}`]],'SHIFT √ gives the cube root.']}});
R.push({id:'percent',k:/percent|%/i,b:g=>{const a=g(0,20),b=g(1,500);
 return[`${a}% of ${b}`,[[num(b),'Type '+b,`${b}|`],['mul','Press ×.',`${b}×|`],[num(a),'Type '+a,`${b}×${a}|`],['shift lp','Press SHIFT, then ( . % is the yellow label above (.',`${b}×${a}%|`],['eq','Press =.',`${b}×${a}%|${fmt(a*b/100)}`]],'Type the whole, press ×, type the rate, then SHIFT ( for %.']}});
