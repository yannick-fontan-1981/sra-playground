import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { phasePlan, type Intent } from './decision-phases.ts';
import type { Coherence } from './coherence-library.ts';
import type { RelayStep } from './observed-relay-plan.ts';
import type { JointSignal } from './relay-coincidence.ts';
import type { Construction } from './relay-construction.ts';
import { exchangeSpan, type RangeInquiry } from './relay-range-inquiry.ts';
import { testingContact, type Maintenance } from './relay-maintenance.ts';

type Evidence = { source: string; rules: Coherence[] };
type Reason = Construction | JointSignal | RangeInquiry | Maintenance | Evidence;
type Move = { action: NativeCommand; select?: number; relay?: RelayStep };
type Field = { requirements?: Reason; relationEvidence?: string[]; goals: number[]; water: number[] };

// Describe the physical change that would actually test a question. If
// there is no known test for this step, never infer one from a rule name.
function intervention(f: Field, r: Reason, step: RelayStep): Intent | undefined {
  const { before: b, after: a } = step;
  function test(question: string, possible: Coherence[], known = r.rules) {
    const rules = possible.filter((id) => known.includes(id));
    if (rules.length) return { phase: 'intervention' as const, question, rules };
  }
  if ('construction' in r) {
    const site = a.supports.find((p) => !b.supports.includes(p));
    if (site !== undefined) return test('deposit/' + site, ['C04', 'C21', 'C28']);
  } else if ('signal' in r) {
    const { signal } = r;
    const all = (pose: typeof a) =>
      signal.sites.every((p) => pose.actors.includes(p) || pose.loads.includes(p));
    if (!all(b) && all(a)) return test('together/' + signal.output, ['C13', 'C23']);
    const moved = b.loads.find((p) => !a.loads.includes(p));
    const swap = r.replacements.find(
      (t) => t.from === moved && b.actors[t.actor] === t.site && a.loads.includes(t.site),
    );
    const related =
      moved !== undefined &&
      r.questions.some(
        (q) => q.id === 'C20' && q.evidence.some((fact) => fact.terms.includes('candidate/' + moved)),
      );
    if (swap) return test('replacement/' + swap.site, related ? ['C19', 'C20'] : ['C19']);
    if (related) return test('related-load/' + moved, ['C20']);
    const later = r.questions.map((q) => q.id as Coherence);
    if (step.projected.length) return test('transfer/' + signal.output, ['C28'], later);
    if (f.goals.every((g) => a.actors.includes(g))) return test('occupation', ['C14'], later);
  } else if ('inquiry' in r) {
    const exchange = exchangeSpan(r.actor, step, new Set(f.water));
    if (exchange) return test('exchange/' + exchange.key, ['C13', 'C20']);
  } else if ('use' in r) {
    const use = r.use;
    if (b.actors[use.holder] === use.control && a.loads.includes(use.control))
      return test('replacement/' + use.control, ['C19']);
    if (testingContact(use, step)) return test('contact/' + use.boundary, ['C04', 'C13']);
  }
}
export function relayPhases(f: Field | undefined, family: string, source: string, steps: Move[]) {
  const r = f?.requirements;
  if (!r || !f?.relationEvidence?.length || !r.rules.length) return;
  const continuation = 'signal' in r && r.held ? r.questions.at(-1) : undefined;
  const intended =
    continuation && ['C14', 'C28'].includes(continuation.id) ? [continuation.id as Coherence] : r.rules;
  const stages: Intent[] = steps.map((t) => {
    if (t.select !== undefined) return { phase: 'selection', rules: intended, question: 'choose-actor' };
    const test = t.relay && intervention(f, r, t.relay);
    return test ?? { phase: 'preparation', rules: intended, question: 'approach' };
  });
  return phasePlan(
    family,
    source,
    r.source,
    f.relationEvidence,
    steps.map((t) => t.action),
    stages,
  );
}
