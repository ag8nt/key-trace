// ---- matrix, stats, bases ----
const MAT='Press SHIFT, then 4 to open the MATRIX menu.',MENU='1:Dim 2:Data 3:MatA|4:MatB 5:MatC 6:MatAns';
R.push({id:'matrix',k:/matrix|matrices/i,b:()=>['Enter a matrix',[['mode','Press MODE.',MODEL],['6','Press 6 for MATRIX.','MATRIX|1:MatA 2:MatB 3:MatC'],['1','Choose MatA. (2 is MatB, 3 is MatC.)'],['5','Pick the size from the list. 2×2 is item 5 and 3×3 is item 9. Read the numbers on your screen.','MatA|size?'],['2 eq 1 eq 1 eq 1 eq','Type each element and press =. It fills row by row: 2 1, then 1 1.','MatA|2 1 / 1 1'],['ac','Press AC to leave the editor. MatA is saved.','|0']],
 'A matrix can be at most 3×3. MatA, MatB and MatC hold your matrices.',1]});
R.push({id:'det',k:/determinant|\bdet\b/i,b:()=>['Determinant of MatA',[['shift 4',MAT,MENU],['7','Press 7 for det.','det(|'],['shift 4',MAT,MENU],['3','Press 3 for MatA.','det(MatA|'],['rp','Press ) to close.'],['eq','Press =. For [2 1; 1 1] the answer is 1.','det(MatA)|1']],
 'Enter the matrix first (ask "enter a matrix"). det works on square matrices only.',1]});
R.push({id:'inverse',k:/inverse (of )?(a )?matrix|matrix inverse|inverse/i,b:()=>['Inverse of MatA',[['shift 4',MAT,MENU],['3','Press 3 for MatA.','MatA|'],['inv','Press the x⁻¹ key. Do not use the power key for the −1.','MatA⁻¹|'],['eq','Press =.','MatAns|1 −1 / −1 2']],
 'Enter the matrix first. A matrix with determinant 0 has no inverse and shows an error.',1]});
R.push({id:'mmul',k:/matri(x|ces) (multiplication|product)|multiply (two )?matri(x|ces)|multiply.*matri/i,b:()=>['Multiply MatA × MatB',[['shift 4',MAT,MENU],['3','Press 3 for MatA.','MatA|'],['mul','Press ×.','MatA×|'],['shift 4',MAT,MENU],['4','Press 4 for MatB.','MatA×MatB|'],['eq','Press =.','MatAns|']],
 'Enter both matrices first. The columns of the left matrix must match the rows of the right one.',1]});
R.push({id:'msolve',k:/matrix (form|method)|using matri(x|ces)|via matrix|ax ?= ?b|matrix.*(equation|simultaneous)|(equation|simultaneous).*matri(x|ces)/i,b:()=>['Solve x, y, z with matrices (X = A⁻¹B)',[
 ['mode','Press MODE.',MODEL],['6','Press 6 for MATRIX.','MATRIX|1:MatA 2:MatB 3:MatC'],['1','Choose MatA.'],['9','Pick 3×3 (item 9; read your screen).','MatA|3×3'],
 ['1 eq neg 1 eq 1 eq','Row 1 of A: 1, −1, 1 (from x − y + z = 2).','MatA|row 1'],['1 eq 1 eq neg 1 eq','Row 2: 1, 1, −1.','MatA|row 2'],['neg 1 eq 1 eq 1 eq','Row 3: −1, 1, 1.','MatA|row 3'],
 ['ac','Press AC.','|0'],['mode 6','Press MODE, then 6 again.','MATRIX|1:MatA 2:MatB 3:MatC'],['2','Choose MatB.'],['7','Pick 3×1 (item 7; read your screen).','MatB|3×1'],
 ['2 eq 0 eq 4 eq','The right-hand numbers: 2, 0, 4.','MatB|2 0 4'],['ac','Press AC.','|0'],
 ['shift 4 3',MAT+' Then 3 for MatA.','MatA|'],['inv','Press x⁻¹.','MatA⁻¹|'],['mul','Press ×.','MatA⁻¹×|'],['shift 4 4','SHIFT 4, then 4 for MatB.','MatA⁻¹×MatB|'],['eq','Press =. The column shows x, y, z.','MatAns|1 / 2 / 3']],
 'Write the equations as A·X = B. Then X = A⁻¹ × B. Keep the order: A⁻¹ first, B second. The result column is x, y, z = 1, 2, 3. The EQN mode gives the same answer faster.',1]});
R.push({id:'stat',k:/mean|average|standard deviation|std ?dev|variance|statistic|\bstat\b/i,b:(g,q,N)=>{const d=N.length>1?N.slice(0,10):[2,4,6,8],n=d.length,m=d.reduce((a,b)=>a+b)/n,ss=d.reduce((a,b)=>a+(b-m)**2,0);
 return['Mean and standard deviation',[['mode','Press MODE.',MODEL],['3','Press 3 for STAT.','STAT|1:1-VAR 2:A+BX'],['1','Press 1 for 1-VAR (one list of numbers).','X|'],
 ...d.map(x=>[num(x)+' eq','Type '+x+', then =.']),['ac','Press AC to leave the table.','|0'],['shift 1','Press SHIFT, then 1. STAT is the yellow label above 1.','1:Type 2:Data 3:Sum|4:Var 5:MinMax'],['4','Press 4 for Var.','1:n 2:x̄|3:σx 4:sx'],['2','Press 2 for x̄ (the mean).','x̄|'],['eq','Press =.','x̄|'+fmt(m)]],
 `For ${d.join(', ')}: x̄ = ${fmt(m)}, σx = ${fmt(Math.sqrt(ss/n))}, sx = ${n>1?fmt(Math.sqrt(ss/(n-1))):'n/a'}. Pick 3 (σx) when the numbers are the whole population, 4 (sx) when they are a sample.`,1]}});
R.push({id:'base',k:/binary|\bhex(adecimal)?\b|octal|base-?n|decimal (to|into) (bin|hex|oct)\w*/i,b:(g,q)=>{const a=Math.abs(Math.trunc(g(0,10))),h=/hex/i.test(q),o=/oct/i.test(q),k=h?'pow':o?'ln':'log',B=h?'HEX':o?'OCT':'BIN',r=a.toString(h?16:o?8:2).toUpperCase();
 return[`${a} in ${B}`,[['mode','Press MODE.',MODEL],['4','Press 4 for BASE-N.','Dec|0'],[num(a),'Type '+a+' (the calculator starts in decimal).',`Dec|${a}`],['eq','Press =.',`Dec|${a}`],[k,`Press ${name(k)}. ${B} is the blue label on it.`,`${B}|${r}`]],
 `${a} in ${B} is ${r}. In BASE-N the blue keys pick the number system: x² DEC, x▫ HEX, log BIN, ln OCT.`,1]}});
