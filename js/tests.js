// Quick checks that run when the page loads. A mistake shows in the browser console (F12). Add a line per recipe you add.
// self-check: each line must route to the expected recipe title
[['Solve x y z equations','Solve x, y, z'],['solve x,y,z using matrix form','Solve x, y, z with matrices (X = A⁻¹B)'],['how to switch off','Switch the calculator off'],['How to write Hi','Write "Hi" (the hELLO trick)'],
 ['square of 12','Square of 12'],['sin 30 degrees','sin(30°)'],['20% of 500','20% of 500'],['matrix determinant','Determinant of MatA'],['2+3*4','2+3×4 = 14'],['inverse sin 0.5','sin⁻¹(0.5)'],['x^2+5x+6=0','Solve a quadratic']]
 .forEach(([q,t])=>{const r=match(q);console.assert(r&&r[0]===t,'route',q,r&&r[0])});
// engineering maths (recipes/engineering-maths.js)
[['derivative of x^3 at 2','d/dx of x³ at x = 2'],['partial derivative of x^2 y at 2 3','∂/∂x of x²y at x = 2, y = 3'],['limit of sin x over x','Check a limit: sin x ÷ x as x → 0'],['use calc for many x','Find f(x) for many x with CALC'],
 ['rectangular to polar 3 4','Rectangular (3, 4) to polar'],['polar to rectangular 2 60','Polar (2, 60°) to x, y'],['radius of curvature y prime 1 y double prime 2','Radius of curvature ρ = (1 + y′²)^(3/2) ÷ y″'],['integrate x^2 from 0 to 3','∫ x² dx from 0 to 3'],
 ['beta function 3 4','Beta function B(3, 4)'],['gamma 5','Γ(5) = 4!'],['euler method for x 0 y 1 step 0.1','Euler\'s method, one step (h = 0.1)'],['modified euler x 0 y 1 h 0.1','Modified Euler, one step (h = 0.1)'],['newton law of cooling 30 100 0.05 10','Newton\'s law of cooling'],['e^2','e to the power 2'],
 ['root of x^3-2x-5','Find a root with SOLVE (x³ − 2x − 5 = 0)'],['newton raphson method','Find a root with SOLVE (x³ − 2x − 5 = 0)'],['simpson rule h 0.5 y 1 2 3 4 5','Simpson\'s 1/3 rule (h = 0.5)'],['trapezoidal rule h 1 y 1 2 5 10','Trapezoidal rule (h = 1)'],['area under the curve using simpson 1/3 rule','Simpson\'s 1/3 rule (h = 1)'],
 ['eigenvalues of 2 1 1 2','Eigenvalues of [2 1; 1 2]'],['dot product of vectors','Dot and cross product of two vectors'],['gauss elimination','Solve x, y, z']]
 .forEach(([q,t])=>{const r=match(q);console.assert(r&&r[0]===t,'route',q,r&&r[0])});
// chemistry (recipes/chemistry.js)
[['ph of 0.001 m hcl','pH when [H⁺] = 0.001 mol/L'],['poh of 0.01','pOH when [OH⁻] = 0.01 mol/L'],['hydrogen ion concentration for ph 4','[H⁺] when pH = 4'],['molarity of 4 g naoh 40 in 250 ml','Molarity of 4 g in 250 mL'],['normality 2 g 50 100 ml','Normality of 2 g in 100 mL'],['titration 0.1 n 20 ml against 25 ml','Unknown strength: N₂ = N₁V₁ ÷ V₂'],
 ['moles in 36 g molar mass 18','Moles in 36 g (molar mass 18)'],['nernst equation 1.10 2 0.01','Cell EMF (Nernst, 25 °C)'],['electrode potential nernst 0.34 2 0.1','Electrode potential (Nernst, 25 °C)'],['emf of cell 0.34 -0.76','Standard cell EMF = E°cathode − E°anode'],['faraday law 63.5 2 1800 2','Mass deposited (Faraday\'s law)'],
 ['conductivity cell constant 0.5 conductance 0.002','Conductivity κ = cell constant × conductance'],['corrosion penetration rate 100 7.87 10 24','Corrosion penetration rate (mm/year)'],['total hardness edta 15 0.01 50','Total hardness by EDTA (ppm as CaCO₃)'],['hardness in terms of caco3 162 162','Hardness as CaCO₃ equivalent'],['cod 20 8 0.1 25','COD (mg of O₂ per litre)'],
 ['number average molecular weight 100 10000 200 20000','Polymer Mn, Mw and PDI'],['beer lambert law 12000 0.0001 1','Beer-Lambert law: A = ε c l'],['absorbance from transmittance 50','Absorbance from % transmittance'],['band gap for wavelength 620','Photon energy or band gap from wavelength']]
 .forEach(([q,t])=>{const r=match(q);console.assert(r&&r[0]===t,'route',q,r&&r[0])});
// search (js/search.js): misspelled, reworded and off-topic questions
[['sqare of 12','Square of 12'],['determinent of matrix','Determinant of MatA'],['inverce of a matrix','Inverse of MatA'],['how do I turn the calculator off','Switch the calculator off'],['diferentiate x^3 at 2','d/dx of x³ at x = 2'],['how to erase last digit','Delete a mistake']]
 .forEach(([q,t])=>{const r=find(q).out;console.assert(r&&r[0]===t,'search',q,r&&r[0])});
console.assert(!find('tell me a joke').out&&!rank('tell me a joke').length,'off-topic must not match');
console.assert(match('who won the cricket match')===null,'off-topic must not match');
// self-check: LCD text becomes stacked fractions, roots and powers; HTML is escaped; matrix rows are left alone
console.assert(lcdHTML('3/4')==='<span class="fr"><i>3</i><i>4</i></span>','lcd fraction');
console.assert(lcdHTML('√144')==='√<span class="rt">144</span>'&&lcdHTML('2^10')==='2<sup>10</sup>','lcd root and power');
console.assert(lcdHTML('<b>')==='&#60;b&#62;'&&lcdHTML('2 1 / 1 1')==='2 1 / 1 1','lcd escape and matrix rows');
