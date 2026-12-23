import { setting, difference } from './causal-sensor.mjs';
import { assignments } from './program-transfer.mjs';
import { shape } from './cold-analogy.mjs';
import { boxHit, verify } from './functional-effects.mjs';
import { repairFailure } from './contrast-repair.mjs';

// Fix a proposal from the initial screen. Only source roles and contrast
// signs cross worlds. Coordinates and palettes must be bound locally.
export function selectChain(sources, fold, frame, commands, mode) {
  const target = shape(commands.map((c) => c.id)),
    ctx = setting(frame);
  const candidates = [];
  for (const s of sources) {
    if (s.split !== 'development' || s.fold === fold) continue;
    const original = shape(s.commands);
    const gap =
      s.context.reduce((v, x, k) => v + Math.abs(x - ctx[k]) / Math.max(1, x, ctx[k]), 0) / ctx.length;
    const cache = new Map();
    for (const [idx, p] of s.pairs.entries()) {
      const { seq, j, other, links } = p;
      if (mode === 'role' && !links[0].main.role) continue;
      if (mode === 'chain' && links.length < 2) continue;
      const roles = [...new Set(seq.concat(other))],
        key = roles.join('/');
      if (!cache.has(key)) cache.set(key, assignments(roles, original, target)[0]);
      const binding = cache.get(key);
      if (!binding) continue;
      const cost =
        gap +
        binding.cost / roles.length +
        0.04 * Math.abs(s.commands.length - target.length) +
        0.045 * j +
        0.01 * seq.length -
        0.04 * Math.min(3, links.length);
      candidates.push({
        source: s.idx,
        idx,
        fold: s.fold,
        seq: seq.map((i) => binding.map[i]),
        j,
        other: binding.map[other],
        cost,
        preparation: difference(p.expected[j], p.contrast),
        predictions: links.map((m) => ({ stable: m.stable, role: m.main.role, mode: m.mode })),
      });
    }
  }
  return candidates.sort((a, b) => a.cost - b.cost)[0] ?? null;
}
export function probe(p, trial) {
  if (!p) return [];
  const prefix = p.seq.slice(0, p.j + 1 + Math.min(2, p.predictions.length));
  if (trial === 1) prefix[p.j] = p.other;
  return prefix;
}
export function inspectPair(p, a, b) {
  if (!p || !a || !b) return null;
  const primary = probe(p, 0),
    control = probe(p, 1);
  const follows = (events, seq, k) => seq.slice(0, k + 1).every((i, j) => events[j]?.i === i);
  const ready = follows(a, primary, p.j) && follows(b, control, p.j) && a[p.j].state === b[p.j].state;
  if (!ready) return null;
  const links = p.predictions.slice(0, 2).map(({ stable, role }, n) => {
    const k = p.j + 1 + n;
    if (!follows(a, primary, k) || !follows(b, control, k)) return { verdict: 'missing', hit: null };
    return {
      ...verify(stable, a[k].measure, b[k].measure),
      hit: role ? boxHit(a[k].prediction, a[k].measure) : null,
    };
  });
  const first = links[0].verdict === 'supported';
  // A second command is held out, or an independently located responder
  // for a one-link template. A contradictory location vetoes transfer.
  const confirmed =
    first &&
    links.every((l) => l.hit !== false) &&
    (links.length > 1 ? links[1].verdict === 'supported' : links[0].hit === true);
  return { links, first, confirmed };
}
export function continuation(arm, p, tests, v) {
  const repair = repairFailure(tests);
  if (!p || arm === 'local') return repair;
  if (arm === 'unconditional' || (arm === 'one' && v?.first) || (arm === 'verified' && v?.confirmed))
    return p.seq;
  if (arm === 'reverse' && v?.links[0].verdict === 'opposed') return p.seq;
  return repair;
}
