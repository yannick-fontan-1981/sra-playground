import { explainJointCondition, type JointSample } from './inner-voice-joint-condition.ts';
import { jointAssignments } from './inner-voice-joint-assignments.ts';
import { adjudicate } from './inner-voice-refutations.ts';
import { expectationFor } from './expected-coherences.ts';
import { usefulExperiment } from './inner-voice-information.ts';
import { compareExperiments, type Forecast, type Context } from './inner-voice-rivals.ts';
import { relaySingleSteps, type RelayState, type RelayModel, type RelayStep } from './observed-relay-plan.ts';

// Conditions over the sites that carry a common mark. Each
// hypothesis has its own minimal sufficient sets. IDs are local to a group.
type Rule = { id: string; sites: number[]; count: number; inverse?: true };
export type PressureGroup = {
  sites: number[];
  live: Rule[];
  open: boolean;
  proofs: string[];
  samples: JointSample[];
};
export const weighted = (s: RelayState, c: number) =>
  s.actors.includes(c) ||
  s.loads.includes(c) ||
  !!s.subjects?.includes(c) ||
  (s.seated === c && s.reflectors.includes(c));
const threshold = (rule: Rule, present: (cell: number) => boolean) =>
  rule.sites.filter(present).length >= rule.count !== !!rule.inverse;
const holds = (rule: Rule, state: RelayState) => threshold(rule, (n) => weighted(state, n));

// An intervention must keep the same occupants whichever rule is true.
// Treat the remaining rule as a hidden variable, never as a selectable input.
export function pressureAssignments(group: PressureGroup) {
  const { sites, live } = group;
  if (
    !sites.length ||
    sites.length > 5 ||
    new Set(sites).size !== sites.length ||
    !live.length ||
    live.some((r) => !r.sites.length || r.sites.some((c) => !sites.includes(c)))
  )
    return;
  return jointAssignments(
    sites.map(() => [0, 1]),
    [live.map((_, i) => i)],
    [
      {
        id: 'open',
        holds: (state) => threshold(live[state[sites.length]!]!, (c) => state[sites.indexOf(c)] === 1),
      },
    ],
    2048,
  );
}
// Necessary pressure and robust success are separate questions. Re-attest
// the model against its receipts before recommending an occupied contact.
export function pressureRequirements(group: PressureGroup) {
  const last = group.samples.at(-1);
  if (
    !last ||
    last.ref !== group.proofs.at(-1) ||
    (last.gate === 'open') !== group.open ||
    group.live.some(
      (r) =>
        !Number.isInteger(r.count) ||
        r.count < 1 ||
        r.count > r.sites.length ||
        new Set(r.sites).size !== r.sites.length,
    ) ||
    group.samples.some(
      (sample) =>
        !sample.ref ||
        !group.proofs.includes(sample.ref) ||
        sample.active.some((n) => !group.sites.includes(n)) ||
        group.live.some((r) => threshold(r, (n) => sample.active.includes(n)) !== (sample.gate === 'open')),
    )
  )
    return;
  const joint = pressureAssignments(group);
  if (joint?.status !== 'supported') return;
  const filled = joint.possible.find((option) => option.values.every((value) => value === 1));
  if (!filled || filled.counter) return;
  return { mandatory: joint.fixed.filter((t) => t.value === 1).map((t) => group.sites[t.index]!), filled };
}

export function pressureOccupant(state: RelayState, n: number) {
  if (!weighted(state, n)) return 'empty';
  if (state.actors.includes(n)) return 'actor';
  if (state.loads.includes(n)) return 'weight';
  if (state.subjects?.includes(n)) return 'subject';
  return 'reflector';
}
function sample(sites: number[], state: RelayState, open: boolean, ref: string): JointSample {
  const active = sites.filter((n) => weighted(state, n));
  const occupants = Object.fromEntries(active.map((n) => [n, pressureOccupant(state, n)]));
  return { active, occupants, gate: open ? 'open' : 'closed', ref };
}

// This ranker only applies to the task of sustaining a proven conjunction.
// Other rules keep their own forecast. Lack of evidence leaves ordinary
// search available. Never assert that an untried combination succeeded.
export function crossingRoles(
  group: PressureGroup,
  cell: number,
  state: RelayState,
  source: string,
  learned?: import('./inner-voice-proof-transfer.ts').Schema,
) {
  const rule = group.live.length === 1 ? group.live[0] : undefined;
  if (!rule || rule.inverse) return;
  if (rule.count !== group.sites.length) return rule.sites;
  const evidence = explainJointCondition(String(cell), group.sites, group.samples, learned);
  if (evidence.status !== 'verified') return;
  const roles = evidence.required.map((t) => t.role);
  const missing = roles.filter((c) => !weighted(state, c));
  const goal = 'cross/' + cell;
  for (const c of missing) {
    const site = 'occupied/' + c;
    if (
      !expectationFor(
        'C28',
        source,
        ['requiert', goal, site],
        ['manque', site],
        ['produit', 'occupy/' + c, site],
      )
    )
      return;
  }
  if (!missing.length) {
    const facts = roles.flatMap((c) => {
      const actor = state.actors.indexOf(c);
      const offer = actor >= 0 ? 'actor/' + actor : 'load/' + c;
      return [
        ['partie', goal, String(c)],
        ['offre', offer, String(c)],
      ];
    });
    if (!expectationFor('C07', source, ...facts)) return;
  }
  return roles;
}
export function groupFor(
  controls: number[],
  state: RelayState,
  open: boolean,
  source: string,
): PressureGroup | undefined {
  // Never silently omit an alternative on a larger scene.
  if (!source || controls.length < 2 || controls.length > 5 || new Set(controls).size !== controls.length)
    return;
  const sites = [...controls].sort((a, b) => a - b);
  const rules: Rule[] = [];
  for (let mask = 1; mask < 2 ** sites.length; mask++) {
    const required = sites.filter((_, i) => mask & (1 << i));
    rules.push({ id: 'all/' + required.join('/'), sites: required, count: required.length });
  }
  for (let count = 1; count < sites.length; count++)
    rules.push({ id: 'atLeast/' + count, sites: [...sites], count });
  // A free input set supplies the zero point of every non-empty threshold.
  // The output can be active at rest. Its threshold is still unknown.
  if (open && sites.every((n) => !weighted(state, n))) {
    for (const rule of rules) {
      rule.inverse = true;
      rule.id = 'not/' + rule.id;
    }
  }
  const live = rules.filter((r) => holds(r, state) === open);
  if (live.length)
    return { sites, live, open, proofs: [source], samples: [sample(sites, state, open, source)] };
}
export const agreedOpen = (g: PressureGroup, state: RelayState) =>
  g.live.length > 0 && g.live.every((r) => holds(r, state));
export function predictions(group: PressureGroup, state: RelayState): Forecast[] {
  return group.live.map((r) => ({ model: r.id, outcome: holds(r, state) ? 'open' : 'closed' }));
}
export type PressureTest = {
  peers?: PressureTest[];
  joint?: number[];
  source: string;
  cell: number;
  site: number;
  active: boolean;
  input: string;
  forecasts: Forecast[];
};
export function pressureTest(
  group: PressureGroup,
  cell: number,
  source: string,
  step: RelayStep,
  compound = false,
) {
  const changed = group.sites.filter((n) => weighted(step.before, n) !== weighted(step.after, n));
  const joint =
    compound &&
    changed.length > 1 &&
    changed.every((n) => weighted(step.after, n)) &&
    step.projected.length > 1;
  if ((!joint && changed.length !== 1) || weighted(step.before, cell) || weighted(step.after, cell)) return;
  const site = changed[0]!,
    forecasts = predictions(group, step.after);
  const input = step.action;
  if (
    new Set(forecasts.map((f) => f.outcome)).size > 1 &&
    !expectationFor(
      'C13',
      source,
      ['disponible', input],
      ...forecasts.map((f) => ['prévoit', f.model, input, f.outcome]),
    )
  )
    return;
  return {
    source,
    cell,
    site,
    active: weighted(step.after, site),
    input,
    forecasts,
    ...(joint ? { joint: changed } : {}),
  };
}
export function revisePressure(
  group: PressureGroup,
  test: PressureTest,
  before: string,
  after: string,
  actual: RelayState,
  open: boolean | undefined,
) {
  if (
    !before ||
    !after ||
    before !== test.source ||
    before === after ||
    open === undefined ||
    !group.sites.includes(test.site) ||
    (test.joint &&
      (!test.joint.every((n) => group.sites.includes(n) && weighted(actual, n)) || test.joint.length < 2)) ||
    weighted(actual, test.site) !== test.active ||
    JSON.stringify(predictions(group, actual)) !== JSON.stringify(test.forecasts)
  )
    return;
  const subject = 'pressure/' + test.cell + '/' + test.site;
  const result = adjudicate(
    {
      source: test.source,
      input: test.input,
      subject,
      predictions: test.forecasts.map((f) => ({ model: f.model, values: [f.outcome] })),
    },
    { source: before, input: test.input, subject, after, value: open ? 'open' : 'closed' },
  );
  if (!result) return;
  const keep = result.answers.filter((a) => a.status === 'compatible').map((a) => a.model);
  const live = group.live.filter((r) => keep.includes(r.id));
  return {
    sites: group.sites,
    live,
    open,
    proofs: [...group.proofs, after],
    samples: [...group.samples, sample(group.sites, actual, open, after)],
  };
}
type Link = { cell: number; group?: PressureGroup };
// A distinction at the end of the horizon cannot help. For local moves
// reserve at least the optimistic distance to use the affected opening.
// Nonlocal transport keeps only the one-command lower bound.
export function accessAfterContact(model:RelayModel,p:RelayState,gate:number) {
  if(model.trigger || model.arms.length || model.exchanges?.some(Boolean) || model.observedPistons)
    return 1;
  const bodies=[...p.actors,...p.loads,...p.reflectors,...(p.subjects??[])];
  return Math.max(1,Math.min(...bodies.map(n=>Math.abs((n%64)-(gate%64))+Math.abs((n>>6)-(gate>>6)))));
}
// Look only a few commands ahead for an isolated change. Count actor
// selection, stop at the first unknown return and re-evaluate on the image.
export function pressureRoute(
  links: Link[],
  model: RelayModel,
  start: RelayState,
  ctx: Context,
  remaining: number,
) {
  const pending = links.filter((g) => g.group && g.group.live.length > 1);
  if (!pending.length) return;
  const controls = [...new Set(links.flatMap((g) => g.group?.sites ?? []))];
  const bound = Math.min(remaining, 6);
  const queue = [{ steps: [] as RelayStep[], cost: 0, state: start, active: model.activeActor! }];
  const seen = new Map<string, number>();
  const options = new Map<
    Link,
    Map<string, { command: string; forecasts: Forecast[]; cost: number; steps: RelayStep[] }>
  >();
  let best = Infinity;
  for (let i = 0; i < queue.length && i < 1200; i++) {
    const here = queue[i]!;
    if (here.cost >= bound || here.cost >= best) continue;
    for (const step of relaySingleSteps(model, here.state)) {
      const cost = here.cost + 1 + Number(step.actor !== here.active);
      if (
        cost > bound ||
        cost > best ||
        !ctx.available.includes(step.action) ||
        (step.actor !== here.active && !ctx.available.includes('ACTION6'))
      )
        continue;
      const changed = controls.filter((n) => weighted(step.before, n) !== weighted(step.after, n));
      if (changed.length > 1) continue;
      const steps = [...here.steps, step],
        state = step.after;
      if (changed.length) {
        const outputs = links.filter((g) => g.group?.sites.includes(changed[0]!));
        if (outputs.some((g) => weighted(state, g.cell) || weighted(step.before, g.cell))) continue;
        let informative = false;
        for (const target of outputs) {
          const forecasts = predictions(target.group!, state);
          if (new Set(forecasts.map((f) => f.outcome)).size <= 1) continue;
          const use=usefulExperiment(ctx.stamp.observationRef, step.action, remaining, [{
            id:'access/'+target.cell, cost:cost+accessAfterContact(model,state,target.cell),
            feasible:null, forecasts:forecasts.map(f=>({model:f.model,effect:f.outcome})),
          }]);
          if(use==='no-use')continue;
          const command = steps.map((s) => s.actor + '/' + s.action).join('>');
          if (!options.has(target)) options.set(target, new Map());
          options.get(target)!.set(command, { cost, command, forecasts, steps });
          best = cost;
          informative = true;
        }
        if (informative) continue;
      }
      if (cost >= bound) continue;
      const key = JSON.stringify([step.actor, state]);
      if ((seen.get(key) ?? Infinity) <= cost) continue;
      seen.set(key, cost);
      queue.push({ cost, steps, state, active: step.actor });
    }
  }
  const ranked = [];
  for (const [link, choices] of options) {
    const trials = [...choices.values()].filter((t) => t.cost === best);
    if (!trials.length) continue;
    const models = link.group!.live.map((r) => r.id);
    const comparison = compareExperiments(
      { ...ctx, available: trials.map((t) => t.command) },
      models,
      trials,
      { models: 40, experiments: 512 },
    );
    for (const command of comparison.preferred) {
      const trial = comparison.trials.find((t) => t.command === command)!;
      ranked.push({ steps: choices.get(command)!.steps, gain: models.length - trial.worst });
    }
  }
  return ranked.sort((a, b) => b.gain - a.gain)[0]?.steps;
}
