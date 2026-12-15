import type {
  NativeObservation,
  NativeRows,
  NativeBox,
  NativeCommand,
} from '../logos-engine/v6-native-types.ts';
import { observedCommandKey } from './observed-command-frontier.ts';
import { observeIntervention, projectIntervention } from './selective-dependence.ts';
import { deliberate, sharedMark, type Reading } from './relation-hypotheses.ts';

const contains = ([l, t, r, b]: NativeBox, x: number, y: number) => x >= l && x <= r && y >= t && y <= b;
const center = ([l, t, r, b]: NativeBox) =>
  'ACTION6:' + Math.floor((l + r) / 2) + ',' + Math.floor((t + b) / 2);
export function readPeers(rows: NativeRows, boxes: NativeBox[]) {
  return boxes.map(([l, t, r, b]) => {
    const v = rows[t]?.[l];
    if (v === undefined) return NaN;
    for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) if (rows[y]?.[x] !== v) return NaN;
    return v;
  });
}

// A click filled one of two exceptions in a regular row. Ask whether the
// remaining exception can also be filled without undoing the first change.
// No vocabulary of controls, palettes, game identities or coordinates.
export function peerChange(
  b: NativeObservation,
  a: NativeObservation,
  cmd: NativeCommand,
  first: NativeRows,
  next: NativeRows,
) {
  if (
    cmd.action_ref !== 'ACTION6' ||
    !a.available_action_refs.includes('ACTION6') ||
    b.level_epoch !== a.level_epoch ||
    b.levels_completed !== a.levels_completed ||
    first.length !== next.length
  )
    return;
  const hits = b.entities.filter((e) => e.rectangular && contains(e.bbox, cmd.data.x!, cmd.data.y!));
  if (hits.length !== 1) return;
  const [l, t, r, d] = hits[0]!.bbox;
  const peers = b.entities.filter(
    (e) => e.rectangular && e.bbox[2] - e.bbox[0] === r - l && e.bbox[3] - e.bbox[1] === d - t,
  );
  const groups = [0, 1]
    .map((i) =>
      peers
        .filter((e) => e.bbox[i] === hits[0]!.bbox[i])
        .map((e) => e.bbox)
        .sort((x, y) => x[1 - i]! - y[1 - i]!),
    )
    .filter((g) => g.length >= 4 && g.length <= 32);
  if (groups.length !== 1) return;
  const boxes = groups[0]!;
  const vertical = boxes[0]![0] === boxes[1]![0];
  const dim = vertical ? 1 : 0;
  const pitch = boxes[1]![dim] - boxes[0]![dim];
  if (!pitch || boxes.some((v, i) => v[dim] !== boxes[0]![dim] + i * pitch)) return;
  const from = readPeers(first, boxes),
    to = readPeers(next, boxes);
  const source = observeIntervention(b.observation_ref, a.observation_ref, observedCommandKey(cmd), from, to);
  if (!source || new Set(from).size !== 2) return;
  const outstanding = to.flatMap((v, i) => (v !== to[source.axis] ? [i] : []));
  if (outstanding.length !== 1) return;
  const projection = projectIntervention(source, boxes.indexOf(hits[0]!.bbox), outstanding[0]!);
  if (!projection) return;
  for (let y = 0; y < first.length; y++) {
    if (first[y]!.length !== next[y]?.length) return;
    for (let x = 0; x < first[y]!.length; x++)
      if (first[y]![x] !== next[y]![x] && !contains(boxes[source.axis]!, x, y)) return;
  }
  return { source, boxes, projection };
}
export function peerExperiment(
  change: NonNullable<ReturnType<typeof peerChange>>,
  o: NativeObservation,
  rows: NativeRows,
  event: Reading['event'],
) {
  const { source, boxes, projection } = change;
  const { target: axis, nextInput } = projection;
  const values = readPeers(rows, boxes);
  const other = values.findIndex((v,i)=>i>0 && v===values[0]);
  const marks = other>0 ? sharedMark(boxes[0]!,boxes[other]!,'role/'+values[0]) : [];
  const expected = values.slice();
  expected[axis] = source.to[source.axis]!;
  const evaluation = deliberate(
    { reference: o.observation_ref, values, source, event, marks, correspondence: true, incomplete: true },
    [{ action: center(boxes[nextInput]!), axis, protect: source.axis, expected, cost: 1 }],
  );
  const dependence = evaluation.dependence;
  return { boxes, evaluation: { ...evaluation, dependence: dependence && { ...dependence, projection } } };
}
