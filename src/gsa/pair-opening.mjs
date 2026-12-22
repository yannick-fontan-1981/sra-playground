import { describe, nominateContrast } from './contrast-analogy.mjs';
import { opening } from './opening-laws.mjs';
import { nominate } from './opening-priority.mjs';
import { anticipate } from './opening-reaction.mjs';

// This function sees only the initial observation, not the dispatcher.
export function proposeOpening(frame, legal, commands, { library, prior, reaction, excludedFamily, scene }) {
  const rows = commands.map((c) => {
    const roles = opening(frame, c, legal);
    const a = nominateContrast(describe(frame, legal, c), library, excludedFamily, scene);
    const b = nominate(roles, prior).best;
    return { a, b: b?.p ?? -1, p: anticipate(roles, reaction).p };
  });
  const top = (f) => rows.reduce((i, r, j) => (f(r) > f(rows[i]) ? j : i), 0);
  const second = top((t) => t.p);
  const first = top((t) => t.a?.p ?? -1);
  const choices = { A: first, B: top((t) => t.b), reaction: second };
  for (const id of [1, 2, 3, 4])
    choices['fixed' + id] = Math.max(
      0,
      commands.findIndex((c) => c.id === id),
    );
  return { first: choices, second, guess: rows[first].a };
}
