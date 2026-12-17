// Ask whether two public controls are interchangeable on the visible
// projection. Equality at one horizon never licenses pruning hidden states.
import type { NativeRows } from '../../logos-engine/v6-native-observer.ts';
import { sameImage } from './displacement.ts';
import { fact } from './inference.ts';
import { relationalMemory, type Episode } from './analogy.ts';
import { methodEffects, type PairedCase } from './method-effect.ts';
import { checkBudget } from './relations.ts';

export type TrialOrder = {
  left: string;
  right: string;
  source: string;
  first: number;
  second: number;
  shared: number;
  clash: number;
  union: number;
};
type Reply = { order: TrialOrder; receipt: string; group: string; differs: boolean };
export function compareEffects(
  initial: NativeRows,
  singles: readonly { token: string; frame: NativeRows }[],
  source: string,
) {
  const width = initial[0]?.length;
  if (
    !source ||
    !width ||
    !initial.every((r) => r.length === width) ||
    new Set(singles.map((x) => x.token)).size !== singles.length
  )
    return;
  const effects = [];
  for (const { token, frame } of singles) {
    if (!token || frame.length !== initial.length || !frame.every((r) => r.length === width)) return;
    const touched = new Map<number, number>();
    for (let y = 0; y < frame.length; y++)
      for (let x = 0; x < width; x++) {
        const v = frame[y]![x]!;
        if (v !== initial[y]![x]) touched.set(y * width + x, v);
      }
    effects.push({ token, touched });
  }
  const options: TrialOrder[] = [];
  for (let i = 0; i < effects.length; i++)
    for (let j = i + 1; j < effects.length; j++) {
      const a = effects[i]!,
        b = effects[j]!;
      let shared = 0,
        clash = 0;
      for (const [k, v] of a.touched)
        if (b.touched.has(k)) {
          shared++;
          if (b.touched.get(k) !== v) clash++;
        }
      const first = a.touched.size,
        second = b.touched.size;
      options.push({
        left: a.token,
        right: b.token,
        source,
        first,
        second,
        shared,
        clash,
        union: first + second - shared,
      });
    }
  return options;
}
function shape(t: TrialOrder) {
  const moving = Number(t.first > 0) + Number(t.second > 0);
  const conflict = t.clash > 0;
  const nested = t.shared === Math.min(t.first, t.second) && moving === 2;
  return { moving, conflict, overlap: t.shared > 0, nested, balanced: t.first === t.second };
}
function evidence(t: TrialOrder) {
  const { moving, conflict, overlap, nested, balanced } = shape(t);
  const role = { a: t.left, b: t.right };
  return [
    fact('visible/' + moving, role, t.source),
    fact('coupling/' + [conflict, overlap, nested, balanced].join('/'), role, t.source),
  ];
}
const version = 'effect-pair/1';
export function orderMemory(rows: readonly Reply[]) {
  const episodes: Episode[] = [],
    methods: PairedCase[] = [];
  for (const { order, receipt, group, differs } of rows) {
    if (!order.source || order.source === receipt || order.left === order.right)
      throw new TypeError('Missing independent observation');
    const facts = shape(order);
    episodes.push({
      receipt,
      group,
      basis: 'observed',
      premises: evidence(order),
      result: fact('different', { a: order.left, b: order.right }, receipt, !differs),
    });
    methods.push({
      receipt,
      group,
      role: 'sequence',
      prefix: receipt,
      limit: 1,
      version,
      facts,
      attempts: [
        { method: 'same', expanded: 1, length: differs ? null : 1 },
        { method: 'different', expanded: 1, length: differs ? 1 : null },
      ],
    });
  }
  const recall = relationalMemory(episodes),
    paired = methodEffects(methods, version);
  // Only the relational signature and donor receipts survive matching.
  // Reuse its answer across renamings, including its full logical cost.
  const index = new Map<string, ReturnType<typeof lookup>>();
  // A fresh inquiry uses local answers first. Never make advice its own
  // receipt. Ask for a method only at a coarser level than an exact case.
  const lookup = (option: TrialOrder, budget: number, arm: 'cases' | 'methods' | 'joint') => {
    checkBudget(budget);
    let work = 0;
    if (arm !== 'methods') {
      const r = recall(evidence(option), 'different', budget);
      work += r.compared;
      if (r.status !== 'complete') return { status: 'incomplete', work } as const;
      const p = r.predictions[0];
      if (p && p.status !== 'conflict' && p.supporting.length + p.opposing.length >= 2) {
        return {
          status: 'forecast',
          via: 'cases',
          value: p.supporting.length ? 1 : -1,
          work,
          receipts: p.matches.map((m) => m.receipt),
          groups: p.supporting.length + p.opposing.length,
        } as const;
      }
      if (p?.status === 'conflict') return { status: 'conflict', work } as const;
    }
    if (arm !== 'cases') {
      if (rows.length > budget - work) return { status: 'incomplete', work } as const;
      const { moving, overlap, conflict } = shape(option);
      const r = paired({
        role: 'sequence',
        when: { moving, overlap, conflict },
        baseline: 'same',
        alternative: 'different',
        limit: 1,
        budget: budget - work,
      });
      work += rows.length;
      if (r.status === 'prefer')
        return {
          status: 'forecast',
          via: 'methods',
          value: r.delta.credit,
          work,
          receipts: r.receipts,
          groups: r.groups,
        } as const;
    }
    return { status: 'unknown', work } as const;
  };
  return (option: TrialOrder, budget: number, arm: 'cases' | 'methods' | 'joint' = 'joint') => {
    checkBudget(budget);
    const k = JSON.stringify([arm, shape(option)]);
    const cached = index.get(k);
    if (cached && cached.work <= budget) return cached;
    const answer = lookup(option, budget, arm);
    if (answer.status !== 'incomplete') index.set(k, answer);
    return answer;
  };
}

type Advice = ReturnType<ReturnType<typeof orderMemory>>;
type Reading = {
  source: string;
  left: string;
  right: string;
  receipt: string;
  ab: NativeRows;
  ba: NativeRows;
};
const key = (t: { left: string; right: string }) => JSON.stringify([t.left, t.right].sort());
export function chooseOrder(
  options: readonly TrialOrder[],
  differs: boolean,
  rank: (t: TrialOrder) => number,
  ask?: ReturnType<typeof orderMemory>,
  budget = 0,
  arm: 'cases' | 'methods' | 'joint' = 'joint',
  past: readonly Reading[] = [],
) {
  checkBudget(budget);
  const prefix = options[0]?.source;
  if (
    !prefix ||
    options.some((o) => o.source !== prefix || o.left === o.right) ||
    new Set(options.map(key)).size !== options.length
  )
    return;
  const known = new Map<string, boolean>();
  for (const t of past) {
    if (!t.receipt || t.source !== prefix || t.receipt === t.source) continue;
    const k = key(t),
      value = !sameImage(t.ab, t.ba);
    if (known.has(k) && known.get(k) !== value) return { status: 'conflict', work: 0 } as const;
    known.set(k, value);
  }
  const sorted = options.slice().sort((a, b) => rank(b) - rank(a));
  const direct = sorted.find((t) => known.get(key(t)) === differs);
  if (direct) return { status: 'confirmed', option: direct, work: 0 } as const;
  const open = sorted.filter((t) => !known.has(key(t)));
  const fallback = open[0];
  if (!fallback) return { status: 'exhausted', work: 0 } as const;
  let best = fallback,
    score = -Infinity,
    work = 0,
    used: Advice | undefined;
  const forecasts = new Map<string, Advice>();
  if (ask && open.length > 1) {
    for (const t of open) {
      // Equivalent role patterns share a lookup. The cache never crosses a question.
      const id = JSON.stringify(shape(t));
      let r = forecasts.get(id);
      if (!r) {
        r = ask(t, budget - work, arm);
        work += r.work;
        if (r.status === 'incomplete') return { status: 'incomplete', work } as const;
        forecasts.set(id, r);
      }
      const s = r.status === 'forecast' ? r.value * (differs ? 1 : -1) : 0;
      if (s > score) {
        best = t;
        score = s;
        used = r;
      }
    }
  }
  return {
    status: 'probe',
    option: best,
    work,
    changed: key(fallback) !== key(best),
    used,
    lookups: forecasts.size,
  } as const;
}
