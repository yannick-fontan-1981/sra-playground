import type {
  NativeBox,
  NativeCommand,
  NativeObservation,
  NativeRows,
} from '../logos-engine/v6-native-types.ts';
import { rasterComponents, projection } from '../logos-engine/v6-native-observer.ts';
import { expectationFor } from './expected-coherences.ts';
import { review } from './inner-voice-common.ts';
import { discriminatingTests } from './coherence-probe.ts';

const contains = ([l, t, r, b]: NativeBox, x: number, y: number) => l <= x && x <= r && t <= y && y <= b;
const same = (a: NativeBox, b: NativeBox) => a.every((v, i) => v === b[i]);
const separate = ([l, t, r, b]: NativeBox, [x, y, u, v]: NativeBox) => u < l || r < x || v < t || b < y;
function frames(rows: NativeRows) {
  return rasterComponents(rows).flatMap(({ bbox, color, pixels }) => {
    const [l, t, r, b] = bbox;
    if (
      r - l < 2 ||
      b - t < 2 ||
      pixels.length !== 2 * (r - l + b - t) ||
      !pixels.every((p) => {
        const y = Math.floor(p / rows[0]!.length),
          x = p % rows[0]!.length;
        return x === l || x === r || y === t || y === b;
      })
    )
      return [];
    const ink = new Map<number, number>();
    const pattern = projection(rows, bbox)
      .flat()
      .map((v) => {
        if (!ink.has(v)) ink.set(v, ink.size);
        return ink.get(v);
      });
    return [
      {
        bbox,
        color,
        size: [r - l, b - t].join(','),
        pattern: [r - l, b - t, ...pattern].join(','),
        glyph: ink.size >= 3,
      },
    ];
  });
}
type Frame = ReturnType<typeof frames>[number];
function roles(bank: Frame[]) {
  return bank
    .filter((f) => f.glyph)
    .map((f) => {
      const peers = bank.filter(
        (p) =>
          p.glyph &&
          p.color === f.color &&
          ((p.bbox[1] === f.bbox[1] && p.bbox[3] === f.bbox[3]) ||
            (p.bbox[0] === f.bbox[0] && p.bbox[2] === f.bbox[2])),
      );
      const key = JSON.stringify([f.size, f.pattern, peers.map((p) => p.pattern).sort()]);
      return {
        box: f.bbox,
        key,
        peers: peers.map((p) => p.bbox),
        unique:
          peers.some((p) => p.pattern !== f.pattern) &&
          peers.filter((p) => p.pattern === f.pattern).length === 1,
      };
    })
    .filter((f, _, a) => f.unique && a.filter((p) => p.key === f.key).length === 1);
}
type Credit = { key: string; ref: string; evidence: string; actionTested: string };
type Shift = { before: string; after: string; from: NativeBox; to: NativeBox; contact: string };
export type VisibleRole = Credit & { box: NativeBox; shift?: Shift };

// Require an actual relocation of a surround. Neither the clicked locus nor
// the controls themselves can supply the second, independent observation.
function relocation(
  a: Frame[],
  b: Frame[],
  rows: NativeRows,
  next: NativeRows,
  peers: NativeBox[],
  x: number,
  y: number,
) {
  const remote = (f: Frame) => !contains(f.bbox, x, y) && peers.every((box) => separate(box, f.bbox));
  const vanished = a.filter((f) => remote(f) && !b.some((g) => same(f.bbox, g.bbox) && g.color === f.color));
  const appeared = b.filter((f) => remote(f) && !a.some((g) => same(f.bbox, g.bbox) && g.color === f.color));
  const shifts = vanished.flatMap((f) =>
    appeared
      .filter(
        (g) =>
          f.size === g.size &&
          f.color === g.color &&
          separate(f.bbox, g.bbox) &&
          [f, g].every(({ bbox: [l, t, r, b] }) => {
            for (let j = t + 1; j < b; j++)
              for (let i = l + 1; i < r; i++) if (rows[j]![i] !== next[j]![i]) return false;
            return true;
          }),
      )
      .map((g) => ({ from: f.bbox, to: g.bbox })),
  );
  return shifts.length === 1 ? shifts[0] : undefined;
}
// Can be read without a prior successful control. Never authorizes a click on its own.
export function selectionShift(
  rows: NativeRows,
  next: NativeRows,
  command: NativeCommand,
  peers: NativeBox[] = [],
) {
  const { x, y } = command.data ?? {};
  if (
    command.action_ref !== 'ACTION6' ||
    x === undefined ||
    y === undefined ||
    rows.length !== next.length ||
    rows[0]?.length !== next[0]?.length ||
    peers.some((box) => contains(box, x, y))
  )
    return;
  return relocation(frames(rows), frames(next), rows, next, peers, x, y);
}
export function observeRole(
  prior: VisibleRole | undefined,
  command: NativeCommand,
  before: NativeObservation,
  after: NativeObservation,
  rows: NativeRows,
  next: NativeRows,
): VisibleRole | undefined {
  const { x, y } = command.data ?? {};
  const click = command.action_ref === 'ACTION6' && x !== undefined && y !== undefined;
  const credit = after.levels_completed === before.levels_completed + 1;
  const ref = before.observation_ref,
    evidence = after.observation_ref;
  if (
    !ref ||
    !evidence ||
    ref === evidence ||
    (!prior && !(credit && click)) ||
    !before.available_action_refs.includes('ACTION6') ||
    JSON.stringify([...before.available_action_refs].sort()) !==
      JSON.stringify([...after.available_action_refs].sort())
  )
    return;
  if (
    !credit &&
    (before.level_epoch !== after.level_epoch ||
      before.state !== after.state ||
      before.levels_completed !== after.levels_completed)
  )
    return;
  if (!credit && prior && click && contains(prior.box, x, y)) return;
  if (!credit && prior && before.frame_hash === after.frame_hash) return prior;
  const matches = credit && click ? roles(frames(rows)).filter((f) => contains(f.box, x, y)) : [];
  const source = matches.length === 1 ? matches[0] : undefined;
  const fact = credit
    ? source
      ? { key: source.key, ref, evidence, actionTested: 'ACTION6:' + x + ',' + y }
      : undefined
    : prior;
  if (!fact) return;
  const b = frames(next);
  const bound = roles(b).find((f) => f.key === fact.key);
  if (!bound) return;
  const current = {
    key: fact.key,
    ref: fact.ref,
    evidence: fact.evidence,
    actionTested: fact.actionTested,
    box: bound.box,
  };
  if (!credit && click) {
    const move = selectionShift(rows, next, command, bound.peers);
    if (move)
      return {
        ...current,
        shift: { ...move, before: ref, after: evidence, contact: 'ACTION6:' + x + ',' + y },
      };
  }
  return current;
}

export function compareVisibleRole(
  role: VisibleRole | undefined,
  tied: readonly string[],
  targets: ReadonlyMap<string, { box: NativeBox | null }>,
  positive?: (rules: ('C24' | 'C11')[]) => void,
  source = role?.shift?.after ?? role?.evidence ?? '',
) {
  if (!role || !tied[0]?.startsWith('ACTION6:')) return;
  const choices = tied.filter((k) => {
    const box = targets.get(k)?.box;
    return box && same(box, role.box);
  });
  const action = choices[0]!;
  const reuse =
    choices.length === 1 && role.ref && role.evidence && role.ref !== role.evidence
      ? expectationFor('C24', source, ['origine', role.key, role.ref], ['utilisation', action, role.key])
      : undefined;
  const move = role.shift;
  const interval = move && JSON.stringify([move.before, move.after]);
  const change =
    move && interval && move.before && move.after && move.before !== move.after && !same(move.from, move.to)
      ? expectationFor(
          'C11', source,
          ['intervention', move.contact, interval],
          ['changement', JSON.stringify([move.from, move.to]), interval],
        )
      : undefined;
  const observed: ('C24' | 'C11')[] = [];
  if (reuse?.id === 'C24') observed.push('C24');
  if (change?.id === 'C11') observed.push('C11');
  if (observed.length) positive?.(observed);
  const evaluated = review({
    goal: 'probe',
    boundary: true,
    handled: false,
    premises: { C24: reuse?.id === 'C24', C11: change?.id === 'C11' },
    claims: [{ id: 'probe', needs: ['C24', 'C11'], tested: true, witness: !!role.shift }],
  });
  if (!evaluated.propose.keep.includes('probe') || !role.shift || !reuse || !change) return;
  const [test] = discriminatingTests(
    tied,
    [
      { action, model: 'prior_context_only', outcome: 'stable' },
      { action, model: 'credit_after_shift', outcome: 'changed' },
    ],
    source,
  );
  if (!test || action === tied[0]) return;
  return {
    ...test,
    original: tied[0]!,
    ref: role.ref,
    evidence: role.evidence,
    actionTested: role.actionTested,
    shift: role.shift,
    questions: [reuse, change],
    relations: ['C24', 'C11'] as const,
  };
}
export type RoleTest = NonNullable<ReturnType<typeof compareVisibleRole>>;
