import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { Coherence } from './coherence-library.ts';
import { expectationFor } from './expected-coherences.ts';
import {
  calibrateSpans,
  preferSpan,
  predictSpan,
  reviseSpan,
  type SpanInquiry,
  type SpanReceipt,
  type SpanTest,
} from './inner-voice-span.ts';
import type { RelayModel, RelayState, RelayStep } from './observed-relay-plan.ts';
import { exchangeAccess, type ExchangeAccess } from './relay-exchange-access.ts';
import { materializeExchange } from './relay-exchange-delivery.ts';
import { distance, relaySuffix } from './relay-requirements.ts';

type Delivery = NonNullable<Awaited<ReturnType<typeof materializeExchange>>>;
type Candidate = Delivery & { id: string; tests: SpanTest[] };
type Choice = ReturnType<typeof preferSpan>;
export type RangeInquiry = {
  source: string;
  rules: Coherence[];
  inquiry: SpanInquiry;
  actor: number;
  exposure: Choice['scored'];
  choices: { selected: string; direct: string };
  questions: ExchangeAccess['questions'];
  stages: Delivery['stages'];
  site: number;
  bridge: number;
  expanded: number;
  observed: { key: string; before: string; after: string; result: boolean | null; left: number }[];
};

export function exchangeSpan(actor: number, t: RelayStep, water: ReadonlySet<number>) {
  if (actor !== t.actor || t.projected.length) return;
  const a = t.before.actors[actor],
    b = t.after.actors[actor];
  if (a === undefined || b === undefined || a === b || (a % 64 !== b % 64 && a >> 6 !== b >> 6)) return;
  const peer = t.before.actors.indexOf(b);
  if (peer >= 0 ? t.after.actors[peer] !== a : !t.before.loads.includes(b) || !t.after.loads.includes(a))
    return;
  const d = distance(a, b),
    axis = (b - a) / d;
  let gap = 0;
  for (let c = a + axis; c !== b; c += axis) if (water.has(c) && !t.before.supports.includes(c)) gap++;
  return {
    span: { class: peer >= 0 ? 'actor' : 'cargo', distance: d, gap },
    key: [a, t.action, b].join('/'),
  };
}

function questions(m: RelayModel, z: number, q: SpanInquiry, route: RelayStep[]) {
  let cost = 0,
    active = m.activeActor!;
  const tests: SpanTest[] = [];
  for (const t of route) {
    cost += 1 + Number(t.actor !== active);
    active = t.actor;
    const use = exchangeSpan(z, t, m.water);
    if (use) {
      const test = predictSpan(q, use.span, cost, use.key);
      if (!test) return;
      tests.push(test);
    }
  }
  if (tests.length) return tests;
}

// Approach the earliest unresolved actor exchange without modifying any
// material. The candidate still owes a complete, priced delivery afterwards.
async function firstTest(
  m: RelayModel,
  s: RelayState,
  p: ExchangeAccess,
  q: SpanInquiry,
  remaining: number,
  alone: boolean,
  host?: NativeExecution,
) {
  const { z, w, origin, partner } = p;
  const prefix = await relaySuffix(
    m,
    s,
    remaining,
    {
      width: 96,
      nodes: 1200,
      goal: (r) => origin.has(r.actors[w]!) && partner.has(r.actors[z]!),
      rank: (r) => distance(r.actors[w]!, r.actors[z]!),
      permits: (t) => {
        if (
          (alone && t.actor !== z) ||
          t.before.loads.join() !== t.after.loads.join() ||
          t.before.supports.join() !== t.after.supports.join()
        )
          return false;
        const use = exchangeSpan(z, t, m.water);
        if (!use) return origin.has(t.after.actors[z]!) && partner.has(t.after.actors[w]!);
        const test = predictSpan(q, use.span, 1, use.key);
        return !!test?.no.length && !!test.yes.length;
      },
    },
    host,
  );
  return prefix?.status === 'witness' ? prefix.path.map((e) => e.command) : undefined;
}

type Evidence = {
  source: string;
  medium: string;
  receipts: SpanReceipt[];
  actorShape: string;
  loadShape: string;
};
export async function planExchange(
  m: RelayModel,
  s: RelayState,
  e: Evidence,
  remaining: number,
  host?: NativeExecution,
) {
  if (
    m.activeActor === undefined ||
    s.actors[m.activeActor] === undefined ||
    remaining < 1 ||
    host?.signal?.aborted
  )
    return;
  const { source, receipts, medium } = e;
  const equivalence = expectationFor(
    'C20',
    source,
    ['forme', 'actor', e.actorShape],
    ['forme', 'cargo', e.loadShape],
    ['interface', 'actor', 'axial-swap'],
    ['interface', 'cargo', 'axial-swap'],
  );
  const inquiry = calibrateSpans(source, receipts, ['actor', 'cargo'], medium, !!equivalence);
  if (!inquiry) return;
  const plans = exchangeAccess(m, s, source);
  const first = plans[0];
  if (!first) return;
  const alternatives: RelayStep[][] = [[]];
  for (const alone of [false, true]) {
    const probe = await firstTest(m, s, first, inquiry, remaining, alone, host);
    if (
      probe &&
      !alternatives.some(
        (x) =>
          x.length === probe.length &&
          x.every((u, i) => u.actor === probe[i]!.actor && u.action === probe[i]!.action),
      )
    )
      alternatives.push(probe);
  }
  const limit = 120000,
    budget = { left: limit };
  // Preserve the abort check every 64 nodes. A controller schedules a full
  // frame per yield, so share that yield across small adjacent subgoals.
  let slice = 0;
  const scheduling = host
    ? {
        signal: host.signal,
        yieldControl: async () => {
          if (slice++ % 8 === 0) await host.yieldControl();
        },
      }
    : undefined;
  const candidates: Candidate[] = [];
  for (const plan of plans) {
    for (const prefix of alternatives) {
      if (host?.signal?.aborted) return;
      if (!budget.left) break;
      const ready = await materializeExchange(m, s, plan, remaining, budget, prefix, scheduling);
      if (!ready) continue;
      const tests = questions(m, plan.z, inquiry, ready.route);
      if (!tests) continue;
      candidates.push({ ...ready, id: String(candidates.length), tests });
    }
  }
  if (!candidates.length) return;
  const judgment = preferSpan(inquiry, candidates);
  const chosen = candidates.find((c) => c.id === judgment.selected);
  if (!chosen || !judgment.direct) return;
  const plan = plans.find((p) => p.site === chosen.site && p.bridge === chosen.bridge)!;
  const rules: Coherence[] = ['C28'];
  if (equivalence && inquiry.hypotheses.some((h) => h.pooled)) rules.push('C20');
  if (judgment.deliberated) rules.push('C13');
  const reason: RangeInquiry = {
    source,
    rules,
    inquiry,
    actor: plan.z,
    exposure: judgment.scored,
    choices: { selected: chosen.id, direct: judgment.direct },
    questions: plan.questions,
    stages: chosen.stages,
    site: chosen.site,
    bridge: chosen.bridge,
    expanded: limit - budget.left,
    observed: [],
  };
  return { reason, route: chosen.route };
}

export function checkExchange(
  reason: RangeInquiry,
  t: RelayStep,
  water: ReadonlySet<number>,
  before: string,
  after: string,
  matched: boolean,
  unchanged: boolean,
) {
  const use = exchangeSpan(reason.actor, t, water);
  if (!use) return true;
  const test = predictSpan(reason.inquiry, use.span, 1, use.key, before);
  if (!test) return false;
  const result = matched === unchanged ? null : matched;
  const decision = reviseSpan(reason.inquiry, test, before, after, result);
  reason.observed.push({
    key: use.key,
    before,
    after,
    result: decision.measured ? result : null,
    left: decision.remaining.length,
  });
  return decision.proceed;
}
