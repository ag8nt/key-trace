# Key Trace

Ask a calculator question, then watch each key light up on the 3D model.
No install, no server, no AI service. Everything runs in the browser.

## Run it

Double-click `index.html`. Or, from this folder: `python3 -m http.server 8000`, then open http://localhost:8000.
The page loads its fonts from Google Fonts, so it needs internet for the exact look. Offline it still works with plain fonts.

## What is in the folder

```
index.html                 the page
css/style.css              calculator and page styles
css/college.css            college banner and team section (holds the embedded logo)
js/keys.js                 the key table and the code that draws the calculator
js/helpers.js              shared helpers, the recipe list R, KEYWORDS, TRY_CHIPS
js/engine.js               picks a recipe and plays the steps
js/search.js               spelling fix, synonyms, fuzzy scoring, live suggestions, "Did you mean"
js/tests.js                quick checks that run on page load
js/college.js              motion and the golden glow for the college section
js/drape.js                curtain background of the Key Trace section (WebGL)
js/theme.js                light/dark switch, Key Trace section only
recipes/basics.js          settings, trig, fractions, powers, percent
recipes/logs-memory-equations.js   logs, nCr, memory, constants, units, EQN mode
recipes/matrix-stats-base.js       matrices, mean and SD, number bases
recipes/tricks-and-arithmetic.js   the 5 tricks and plain sums like 2+3*4
recipes/engineering-maths.js       VTU first-year maths (22MATS11/21): d/dx, ∫, partial, limits, Pol/Rec,
                                   curvature, Beta/Gamma, Euler, SOLVE, Simpson, eigenvalues, vectors
recipes/chemistry.js              VTU first-year chemistry (22CHES12/22): pH, molarity, titration, Nernst, EMF, Faraday,
                                   conductivity, corrosion rate, hardness (EDTA), COD, polymer Mn/Mw, Beer-Lambert, band gap
recipes/my-recipes.js      YOUR FILE. Add keywords and recipes here
```

## Add keywords to an existing recipe

Open `recipes/my-recipes.js` and add a line. The id is the `id:'...'` at the start of the recipe.

```js
KEYWORDS.eqn3 = ['three variables', '3 var'];
```

Words are matched as typed, in any letter case.

## Add a new recipe

Copy the `delete` example in `recipes/my-recipes.js`. A recipe has three parts:

```js
R.push({
  id: 'delete',                          // short, unique
  k: /\bdel\b|delete|backspace/i,        // words a student might type
  b: () => ['Delete a mistake',          // title
    [                                    // steps: [keys, text, screen]
      ['del', 'Press DEL to remove the last key.'],
      ['ac',  'Press AC to clear the line.', '|0']
    ],
    'DEL removes one key. AC clears the line.'   // summary
  ]
});
```

- **keys**: key ids joined by spaces, in press order. `'shift ac'` lights SHIFT then AC. Use `''` when no key is pressed.
- **screen**: `'top line|answer line'`. Leave it out to keep the previous screen.
- **A recipe that reads numbers** (like "square of 12"): use `b: g => {...}` where `g(0, 12)` means "first number typed, else 12". Helpers: `num(12)` gives `'1 2'`, `base(-5)` gives `'lp neg 5 rp'`, `fmt(x)` rounds an answer. The commented `double` example shows it.
- **Add a 4th item** to the recipe array (a `1`) to show "check the item numbers on your screen". Use it for menu numbers you are not sure of.
- **Add a button** under "Try": `TRY_CHIPS.push(['Label', 'the question']);`

Then refresh with Ctrl+F5. Press F12 to open the console, which shows mistakes.

## How a question is matched

Every recipe's words are tested against the question. The one with the longest matching text wins, so a specific phrase beats a short word. On a tie the earlier recipe wins, and `my-recipes.js` loads last. If your recipe keeps losing, make its words longer or more specific.

If the exact match fails, `js/search.js` takes over. It fixes spelling against the recipe words, scores every recipe on its keywords, title and summary (with synonyms and typo tolerance), and runs the best one when it is clearly ahead. If it is not clear, the best few show as "Did you mean". Suggestions also appear live under the box while typing. Off-topic questions still get the "Bruh" reply.
If students use a word that misses, add a group to `SYN` at the top of `js/search.js`, or a keyword in `recipes/my-recipes.js`.

## Calculator models

The buttons above the calculator switch between fx-991ES, fx-991EX and fx-82MS. All three press the same key ids, so every recipe plays on every model. The fx-991EX names MODE as MENU, and its apps are numbered differently. The fx-82MS has no CALC, ∫, log▫ or S⇔D, so a step that needs them shows a warning. Add a model in `MODELS` in `js/keys.js` and a skin in `css/style.css` (`.calc[data-m="..."]`).

## Key ids

```
shift alpha mode on  calc int inv logab  up down left right
frac sqrt sq pow log ln   neg dms hyp sin cos tan   rcl eng lp rp sd mp
0 1 2 3 4 5 6 7 8 9   del ac   mul div add sub   dot exp ans eq
```

`sq` is x², `pow` is x▫, `inv` is x⁻¹, `neg` is (−), `lp` and `rp` are ( and ), `sd` is S⇔D, `mp` is M+, `dot` is •, `exp` is ×10ˣ, `dms` is the ° ′ ″ key.
The SHIFT and ALPHA functions are not separate ids: write `'shift ac'` for OFF and `'alpha neg'` for the letter A.

## Add a test

At the bottom of `js/tests.js`, add a line like the existing ones: a question and the title you expect. A wrong match then shows in the console on page load.

## Theme and curtain

The switch in the header changes only the Key Trace section (`.kt`). The college section keeps its own look.
The palette lives on `.kt` in `css/style.css`. The curtain colors are `--drape-lit` and `--drape-shade`, one pair per theme.
For a still curtain set `WIND=0` at the top of `js/drape.js`. Reduced-motion users get a still curtain and an instant theme change.

## Known limits

- Chemistry formulas (COD, hardness, corrosion rate) follow common VTU textbook forms. Check them against your class notes.
- Not yet in the recipes: matrix rank, Σ, Lagrange and Newton interpolation, Runge-Kutta, gradient/divergence/curl (the 991ES cannot do these directly).
- The vector menu numbers, the SOLVE prompts and the d/dx, ∫ box order follow the manual from memory and were not tested on a real fx-991ES PLUS. Check them on your calculator.

- Search is scored word matching, not real understanding. On a 50-question test of typos and reworded questions the old matcher got 22 right, the new search 43, with 4 more in "Did you mean". Some ambiguous questions still need a click.
- The fx-991EX and fx-82MS layouts are approximations of the real keyboards. Their key sequences follow the fx-991ES manual.
- Menu item numbers marked "check the item numbers on your screen" (matrix sizes, constants, unit codes, number bases, STAT menu) were not tested on a real fx-991ES PLUS. Check them against your calculator before using them in class.
- This is a study aid. It is not made or endorsed by Casio.
