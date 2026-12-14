import { expectationFor } from './expected-coherences.ts';
import {
  correspondences,
  type RegularField,
  type ConstraintTable,
} from '../logos-engine/v6-field-constraints.ts';

// The inputs describe visible pairs and candidate changes. Neither the owner
// of the proposal nor its eventual reward participates in the comparison.
export type RepairModel = {
  matched: number;
  changes: number;
  preserve: boolean;
  axes: readonly string[];
  // Independent proposals are evaluated first. Pooled votes compete
  // only when they explain the field with fewer changes.
  pooled: boolean;
  rigid: boolean;
};

export function correctionModels<T extends RepairModel>(models: readonly T[], without?: 'C03' | 'C27') {
  const supported = models.filter(
    (m) =>
      Number.isSafeInteger(m.matched) &&
      m.matched > 0 &&
      Number.isSafeInteger(m.changes) &&
      m.changes > 0 &&
      (without !== 'C03' || !m.axes.length),
  );
  if (without === 'C27' || !supported.every((m) => m.preserve)) return supported;
  const direct = supported.filter((m) => !m.pooled);
  const rivals = supported.filter((m) => !m.pooled || direct.every((d) => m.changes < d.changes));
  return rivals.filter(
    (m) => !rivals.some((r) => r.changes < m.changes && (r.pooled || (!m.rigid && r.matched > m.matched))),
  );
}

// The axis is measured in grid coordinates. A rotation alone cannot
// witness a mirror, nor can a cell that lies on the axis.
export function measuredAxes(xs: readonly number[], ys: readonly number[], transforms: readonly string[]) {
  const regular = (a: readonly number[]) =>
    a.length > 1 &&
    a.every(
      (v, i) => Number.isSafeInteger(v) && (i === 0 || (v > a[i - 1]! && v - a[i - 1]! === a[1]! - a[0]!)),
    );
  if (!regular(xs) || !regular(ys)) return [];
  return transforms.filter(
    (t) =>
      t === 'horizontal' ||
      t === 'vertical' ||
      ((t === 'diagonal' || t === 'antidiagonal') && xs.length === ys.length),
  );
}

export function mirrorQuestions(source: string, field: RegularField, transforms: readonly string[]) {
  const { xs, ys, values } = field;
  return measuredAxes(xs, ys, transforms).flatMap((axis) => {
    // Pairs are stored in coordinate order. Either side can supply the
    // observed off-axis entity, even when the counterpart is still unknown.
    const pairs = correspondences(xs.length, ys.length, axis);
    const visible = ([i, j]: readonly [number, number]) => values.has([xs[i], ys[j]].join(','));
    const pair = pairs.find(([a, b]) => visible(a) || visible(b));
    if (!pair) return [];
    const [x, y] = visible(pair[0]) ? pair[0] : pair[1];
    const entity = [xs[x], ys[y]].join(',');
    const question = expectationFor('C03', source, ['axe', axis], ['horsAxe', entity, axis]);
    return question?.id === 'C03' ? [{ axis, question }] : [];
  });
}

// Both readers may compare colours only after the geometric question
// opens. A rotation does not require a mirror axis.
export function fieldTransforms(source: string, field: RegularField, allowed: readonly string[]) {
  const opened = mirrorQuestions(source, field, allowed);
  const axes = opened.map(q => q.axis);
  return { opened, axes, transforms: allowed.filter(name => name === 'half_turn' || axes.includes(name)) };
}

export function preservationQuestion(source: string, field: RegularField, table: ConstraintTable) {
  for (const [target, cell] of table) {
    if (cell.eq.size !== 1 || cell.eq.has(cell.actual) || field.values.get(target) !== cell.actual) continue;
    for (const witness of cell.sources) {
      const present = field.values.get(witness);
      if (present === undefined || table.has(witness) || !cell.eq.has(present)) continue;
      const goal = JSON.stringify([field.xs, field.ys, field.size]);
      return expectationFor('C27', source, ['satisfaite', goal, witness], ['insatisfaite', goal, target]);
    }
  }
}

type Obligation = { key: string; met: boolean | null };
export function retainedProgress(
  source: string,
  goal: string,
  achieved: readonly Obligation[],
  remaining: Obligation,
) {
  if (
    !remaining.key ||
    remaining.met !== false ||
    !achieved.length ||
    new Set(achieved.map((a) => a.key)).size !== achieved.length
  )
    return false;
  return achieved.every(
    (a) =>
      a.met === true &&
      expectationFor('C10', source, ['acquis', goal, a.key], ['reste', goal, remaining.key])?.id === 'C10',
  );
}
