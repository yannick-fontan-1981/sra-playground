import { observedUse, type AccessDebt, type Intermediate } from './inner-voice-intermediate.ts';
import { expectationFor } from './expected-coherences.ts';
import type { Correction, CorrectionProblem } from './inner-voice-correction.ts';

type Liability = AccessDebt & { before: string; command: string; remaining: number };
export type PendingRepairs = { source: string; goal: string; open: Liability[] };
export type RepairEvidence = {
  before: string;
  after: string;
  command: string;
  goal: string;
  boundary: boolean;
  intermediate?: Intermediate;
  change: { prior: string[]; present: string[]; frame?: number } | 'selection' | null;
};
const unique = (xs: string[]) => xs.every(Boolean) && new Set(xs).size === xs.length;

export function dueRepairs(memory: PendingRepairs | null, source: string, goal: string) {
  return memory?.source === source && memory.goal === goal ? memory.open : [];
}

// An empty slot alone says nothing about who made it empty. The earlier
// return identifies the obligation. The new plan must supply its producer.
export function resumeRepairs(memory: PendingRepairs | null, p: CorrectionProblem) {
  const open = dueRepairs(memory, p.source, p.goal);
  if (!unique(open.map((t) => t.role))) return null;
  const uses = [];
  for (const debt of open) {
    const { role, before, created, command, remaining } = debt;
    if (
      !before ||
      !created ||
      !command ||
      before === created ||
      !Number.isSafeInteger(remaining) ||
      !Number.isSafeInteger(p.remaining) ||
      !p.required.includes(role) ||
      p.occupants.some((x) => x.at === role)
    )
      return null;
    const step = p.changes.findIndex((x) => x?.at === role);
    const member = p.changes[step]?.member;
    if (
      step < 0 ||
      !member ||
      p.occupants.filter((x) => x.member === member).length !== 1 ||
      step + 1 > Math.min(remaining, p.remaining)
    )
      return null;
    const consumer = JSON.stringify(['complete', p.goal]),
      producer = JSON.stringify(['place', member, step + 1]);
    if (
      !expectationFor(
        'C28',
        p.source,
        ['requiert', consumer, role],
        ['manque', role],
        ['produit', producer, role],
      )
    )
      return null;
    uses.push({ ...debt, at: step + 1, member });
  }
  return { uses, evidence: [...new Set(uses.flatMap((d) => [d.before, d.created]))] };
}

// Called once during reconciliation, in physical command order. The
// selection of a member consumes time but cannot restore its placement.
export function observeRepairs(
  memory: PendingRepairs | null,
  e: RepairEvidence,
  plan: Correction | undefined,
  tick: number,
) {
  const { goal, before, after, command, change, boundary } = e;
  const outstanding = dueRepairs(memory, before, goal);
  const planned =
    plan?.goal === goal && plan.source && (tick !== 1 || plan.source === before)
      ? plan.gaps.filter((g) => g.left === tick)
      : [];
  const opened: Liability[] = [],
    carried: Liability[] = [],
    restored: Liability[] = [],
    missed: Liability[] = [],
    unknown: Liability[] = [];
  const valid =
    !!goal && !!command && !!before && !!after && before !== after && Number.isSafeInteger(tick) && tick > 0;
  const visible =
    valid &&
    change &&
    change !== 'selection' &&
    unique(change.prior) &&
    unique(change.present) &&
    (!boundary || (Number.isSafeInteger(change.frame) && change.frame! >= 0))
      ? change
      : null;
  const used = observedUse(e.intermediate, tick, visible, outstanding);
  for (const debt of outstanding) {
    if (
      !Number.isSafeInteger(debt.remaining) ||
      debt.remaining < 1 ||
      !debt.created ||
      !debt.before ||
      debt.created === debt.before ||
      !debt.command ||
      after === debt.created ||
      after === debt.before
    ) {
      unknown.push(debt);
      continue;
    }
    if (!visible && !(valid && change === 'selection' && !boundary)) {
      unknown.push(debt);
      continue;
    }
    if (visible?.prior.includes(debt.role)) {
      unknown.push(debt);
      continue;
    }
    if (visible?.present.includes(debt.role)) {
      restored.push(debt);
      continue;
    }
    if (debt.remaining <= 1) {
      missed.push(debt);
      continue;
    }
    if (boundary) {
      unknown.push(debt);
      continue;
    }
    const keep = { ...debt, remaining: debt.remaining - 1 };
    if (used.some((t) => t.openedBy.includes(debt.created))) delete keep.access;
    carried.push(keep);
  }
  if (visible && !boundary) {
    for (const gap of planned) {
      if (
        !visible.prior.includes(gap.role) ||
        visible.present.includes(gap.role) ||
        !plan?.held.includes(gap.role) ||
        gap.due <= tick ||
        gap.due > plan.deadline ||
        outstanding.some((d) => d.role === gap.role) ||
        opened.some((d) => d.role === gap.role)
      )
        continue;
      const event = JSON.stringify([before, after]);
      if (!expectationFor('C11', after, ['intervention', command, event], ['changement', gap.role, event]))
        continue;
      const access = e.intermediate?.offers.find((t) => t.role === gap.role && t.left === tick);
      opened.push({
        role: gap.role,
        before,
        created: after,
        command,
        remaining: gap.due - tick,
        ...(access ? { access } : {}),
      });
    }
  }
  const open = carried.concat(opened);
  const next: PendingRepairs | null = open.length ? { source: after, goal, open } : null;
  return { next, opened, restored, missed, unknown, ...(used.length ? { used } : {}) };
}
