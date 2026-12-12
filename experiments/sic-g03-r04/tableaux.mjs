// Six public boards of one mechanism. No hidden evaluation levels.
export const campaign = [
  { skin:0, fork:0, origin:0, cross:0, pair:'10', mode:'clear' },
  { skin:0, fork:0, origin:1, cross:0, pair:'01', mode:'clear' },
  { skin:0, fork:1, origin:1, cross:1, pair:'11', mode:'clear' },
  { skin:1, fork:1, origin:0, cross:1, pair:'10', mode:'clear' },
  { skin:1, fork:0, origin:0, cross:0, pair:'00', mode:'repair' },
  { skin:1, fork:1, origin:1, cross:1, pair:'11', mode:'conflict' },
];
