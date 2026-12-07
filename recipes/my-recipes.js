// YOUR RECIPES. This file loads after all the others, so edit it freely.
// Save, then refresh the page (Ctrl+F5). Open the browser console (F12) to see mistakes.

// 1) Add keywords to an existing recipe. Use its id (the id:'...' at the start of the recipe).
//    These are plain words, matched as typed, upper or lower case.
// KEYWORDS.eqn3 = ['three variables', '3 var'];
// KEYWORDS.off  = ['shut the calculator'];

// 2) Add a new recipe.
//    id    a short unique name
//    k     a regular expression for the words a student might type. A longer match wins over a shorter one.
//    b     a function that returns [title, steps, summary]
//          each step is [keys, text, screen]
//             keys    key ids joined by spaces, in the order pressed: 'shift ac'. Use '' for "no key".
//             text    the sentence shown for this step
//             screen  what the LCD shows. 'top line|answer line'. Leave it out to keep the last screen.
//          add a 4th item to the recipe array (a 1) to show "check the item numbers on your screen".
R.push({id:'delete',k:/\bdel\b|delete|backspace|clear (the )?(last|entry)/i,
 b:()=>['Delete a mistake',[
  ['del','Press DEL to remove the last key you typed.'],
  ['ac','Press AC to clear the whole line.','|0']],
  'DEL removes one key at a time. AC clears everything on the current line. Neither one touches the memory.']});

// 3) A recipe that reads a number from the question. g(0,12) is "the first number typed, or 12 if none".
//    Helpers: num(12) gives '1 2', base(-5) gives 'lp neg 5 rp', fmt(x) rounds an answer for the screen.
// R.push({id:'double',k:/double|twice/i,b:g=>{const a=g(0,7);
//  return['Double of '+a,[[num(a),'Type '+a,a+'|'],['mul','Press ×.'],['2','Type 2.'],['eq','Press =.',a+'×2|'+fmt(a*2)]],'Type the number, ×, 2, then =.']}});

// 4) Add a button under "Try".
TRY_CHIPS.push(['Delete a digit','How to delete a digit']);
