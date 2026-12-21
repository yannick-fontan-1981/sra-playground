// Learn where a public click is likely to elicit a response. Change is a proxy for information only.
import { choose } from './live.mjs';
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
const attributes = ['ink', 'row-span', 'column-span'];
export function signature(rows, c) {
  if (c.action_ref !== 'ACTION6') return;
  const { x, y } = c.data,
    ink = rows[y]?.[x];
  if (ink === undefined) return;
  const count = (dx, dy) => {
    let n = 0;
    while (rows[y + (n + 1) * dy]?.[x + (n + 1) * dx] === ink) n++;
    return n;
  };
  return [ink, 1 + count(1, 0) + count(-1, 0), 1 + count(0, 1) + count(0, -1)];
}

export function induceProbe(run, b, history, defaultClick) {
  const sample = history.filter((h) => h.features).slice(-8);
  if (
    sample.length < 3 ||
    !sample.some((x) => x.effect === 'change') ||
    !sample.some((x) => x.effect === 'still')
  )
    return;
  const rows = sample.map((x) => x.features),
    target = sample.map((x) => Number(x.effect === 'change'));
  const proof = run.ask('M01', { attributes, rows, target }).proof;
  const minimal = new Set(proof('Minimal').flat());
  const groups = run.ask('G02', {
    keys: [0, 1, 2],
    pattern: [null, null, null, 1],
    rows: rows.map((v, i) => ({ cells: [...v, target[i]], sources: [sample[i].source] })),
  });
  const examples = groups('Group').flat();
  if (!minimal.size || !examples.length) return;
  const models = [...minimal].map((m) => ({
    name: 'd' + m,
    fields: proof('In')
      .filter(([id]) => id === m)
      .map(([, a]) => attributes.indexOf(a)),
  }));
  const candidates = [
    defaultClick,
    ...b.inputs.filter(
      (c) =>
        c.action_ref === 'ACTION6' &&
        !sample.some((x) => x.command === key(c)) &&
        key(c) !== key(defaultClick),
    ),
  ].slice(0, 32);
  const proposals = [];
  for (const c of candidates) {
    const vector = signature(b.rows, c);
    if (!vector) continue;
    const votes = models.filter((m) => examples.some((i) => m.fields.every((j) => rows[i][j] === vector[j])));
    if (!votes.length) continue;
    if (c === defaultClick) return;
    const id = 'p' + proposals.length;
    const context = rows.map((row, i) => [!!target[i], ...row.map((v, j) => v === vector[j])]);
    const shared = run
      .ask('E3-03', { spec: { attributeCount: 4, rows: context, seed: [0] } })
      .closure.closed.filter((j) => j !== 0);
    const witnesses = examples.filter((i) => shared.length && shared.every((j) => context[i][j]));
    proposals.push({
      id,
      c,
      for: [...votes.map((m) => m.name), ...(witnesses.length ? ['closure'] : [])],
      against: [],
      cost: 1,
      effect: 'advance',
      needs: ['example'],
      have: ['example'],
      evidence: witnesses.flatMap((i) => [
        ['origine', 'f' + i, sample[i].source],
        ['utilisation', id, 'f' + i],
      ]),
    });
    if (proposals.length >= 4) break;
  }
  return proposals.length ? choose(run, b.o.observation_ref, proposals) : undefined;
}
