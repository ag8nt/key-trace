// Shared helpers used by every recipe file. Loaded before the recipes.
const num=x=>String(x).split('').map(c=>c==='-'?'neg':c==='.'?'dot':c).join(' ');
const base=a=>a<0?'lp neg '+num(-a)+' rp':num(a);
const fmt=v=>Number.isFinite(v)?String(+v.toPrecision(10)):'Math ERROR';
const MODEL='1:COMP 2:CMPLX|3:STAT 4:BASE-N';

// All recipes end up in this list. Recipe files do R.push({...}).
const R=[];
// Extra keywords for existing recipes, by recipe id. See recipes/my-recipes.js.
const KEYWORDS={};
// Buttons in the "Maths" row. See recipes/engineering-maths.js.
const MATHS=[];
// Buttons in the "Chemistry" row. See recipes/chemistry.js.
const CHEM=[];
// Buttons under "Try". Add yours with TRY_CHIPS.push(['label','question']).
const TRY_CHIPS=[['Solve x, y, z','Solve x y z equations'],['x, y, z with matrices','Solve x y z using matrix form'],['Matrix determinant','Matrix determinant'],['Switch off','How to switch off the calculator'],['Write Hi','How to write Hi'],['Square of 12','Square of 12'],['sin 30','sin 30'],['Mean and SD','Mean and standard deviation'],['Reset all','Reset everything']];