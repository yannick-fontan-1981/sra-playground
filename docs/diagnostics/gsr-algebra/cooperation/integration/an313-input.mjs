// Explicit input boundary for the next induction stage. No judge imports.
import manifest from './AN313.json' with { type: 'json' };
import { hash, load } from './an313-receipts.mjs';
export const publicCommand = (c) => ({ id: c.id, data: c.data ?? null });
export function blindInput(packets, commands) {
  if (commands.length !== packets.length || !commands.length) throw Error('Need one pending action');
  const past = manifest.budget.history;
  return structuredClone({
    observations: packets.slice(-past - 1).map((p) => p[0]),
    actions: commands.slice(-past - 1).map(publicCommand),
  });
}

// Scope is enforced here, before forming a vocabulary or normalizing observations.
// Every branch is included, even the ones with unreadable outcomes.
export function* discoveryBranches() {
  const seen = new Set();
  for (const { code, arms, pairs, plan } of load('AN312-extra.gz')) {
    if (manifest.games.find((g) => g.code === code)?.split !== 'development') continue;
    for (const [i, path] of pairs.entries()) {
      const input = blindInput(arms[i + 2].slice(0, 4), [
        plan.perturb,
        ...path.map((id) => ({ id })),
        plan.drive,
      ]);
      const key = hash(input);
      if (!seen.has(key)) yield input;
      seen.add(key);
    }
  }
}

// A development stream for native actions. Keep future frames and archive metadata
// outside of the expression search, even when a caller asks for a held-out game.
export function* discoveryEpisode({ code, packets, effects }) {
  const spec = manifest.games.find((g) => g.code === code);
  if (spec?.split !== 'development') throw Error('Reserved or unknown family');
  if (hash([packets, effects.map((e) => e[1])]) !== spec.digest) throw Error('Unverified episode');
  for (const [start, end] of spec.episodes) {
    for (let i = start; i < end; i++) {
      const a = Math.max(start, i - manifest.budget.history);
      yield blindInput(
        packets.slice(a, i + 1),
        effects.slice(a, i + 1).map((e) => e[1]),
      );
    }
  }
}
