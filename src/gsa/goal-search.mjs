import { agenda, models, advance } from './response-search.mjs';
import { assess, describe, flatten, guardsFor, transition } from './goal-conditions.mjs';
import { catalog } from './response-chain.mjs';
// Each candidate is an intervention, never an assertion of progress.
// A weak forecast cannot delete the alternatives.
export function controller(lessons, gates, fold, arm, drop = []) {
  const local = arm === 'local';
  const learned = local ? [] : catalog(lessons, fold, drop);
  const library = local ? [] : guardsFor(gates, fold, drop);
  return {
    open(frame, ids, paid, parent, action) {
      const grid = flatten(frame),
        history = parent
          ? [...parent.history, transition(parent.grid, grid, action.cmd, parent.history.at(-1)?.cmd)]
          : [];
      const path = history.map((t) => t.cmd),
        effect = history.at(-1)?.effect;
      const prefix = parent ? advance(action, effect) : models(learned, ids, arm);
      const menu = agenda(frame, ids, parent?.grid, path, prefix, paid, true);
      const facts = describe(grid, ids, history);
      const offers = menu.map((p) => {
        const record = facts(p.cmd),
          applicable = library.filter((t) => t.menu === record.menu);
        const guard = assess(record, applicable, arm);
        const prior = assess(record, applicable, 'unfiltered');
        const weight = prior.score ? guard.score / prior.score : 0;
        const conditional = history.length && guard.support.length;
        // Penalise a predicted finish with no witness. Keep proposals that can
        // test it. Exploration still admits all of the same public inputs.
        const bias = arm === 'scramble' ? -1 : 1;
        const bonus = conditional ? bias * 2 * weight : 0;
        const penalty = p.expect === 'credit' && !conditional ? 1 : 0;
        const rank = p.rank + bonus - penalty;
        return { ...p, rank, claim: !!conditional && p.expect === 'credit', from: guard.support };
      });
      return { history, grid, path, offers, played: new Map(), tried: 0 };
    },
    choose(nodes, remaining, live) {
      let choice;
      for (const n of live ? [live] : nodes) {
        if (!live && n.path.length >= remaining) continue;
        for (const p of n.offers) {
          const count = n.played.get(p.cmd.id) ?? 0;
          // Balance modalities when the pointer menu is much larger than the
          // other action domains. Charge the full replay prefix on restart.
          const value =
            p.rank - 2 * Math.log2(1 + count) - 1.25 * Math.log2(n.tried + 1) - 0.55 * n.path.length;
          if (!choice || value > choice.value) choice = { n, p, value };
        }
      }
      if (choice) {
        const { n, p } = choice;
        n.offers.splice(n.offers.indexOf(p), 1);
        n.tried++;
        n.played.set(p.cmd.id, 1 + (n.played.get(p.cmd.id) ?? 0));
      }
      return choice;
    },
  };
}
