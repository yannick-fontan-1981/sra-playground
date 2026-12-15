import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { HandleFact, HandlePolicy } from '../logos-engine/v6-handle.ts';
import { locateStencil, type HandleScene } from './handle-observations.ts';
import { commonGoal, goalCoverage } from './composed-questions.ts';
import { explainCooperation, reuseCooperation, type RoleScene } from './inner-voice-cooperation.ts';
import { review } from './inner-voice-common.ts';
import type { HandleStep, HandleStudy, Pose } from './handle-study.ts';

export function crew(m: HandleStudy, p: Pose, index: number) {
  const sites = m.marks.filter((t) => t.index === index).map((t) => p.bodies[index]! + t.direction);
  return sites.flatMap((n) => (p.actors.includes(n) ? [p.actors.indexOf(n)] : []));
}
export function shift(
  m: HandleStudy,
  before: Pose,
  after: Pose,
  index: number,
  delta: number,
  ground?: ReadonlySet<number>,
) {
  for (const i of crew(m, before, index)) {
    const dest = before.actors[i]! + delta;
    if (!(ground?.has(dest) ?? m.floor.includes(dest))) return false;
    after.actors[i] = dest;
  }
  after.bodies[index] = before.bodies[index]! + delta;
  return new Set([...after.bodies, ...after.actors]).size === after.actors.length + after.bodies.length;
}
export function admitGroup(m: HandleStudy, p: Pose, index: number, ref: string) {
  const peers = crew(m, p, index);
  if (peers.length < 2) return true;
  const target = String(p.bodies[index]);
  const sites = peers.map((i) => String(p.actors[i]));
  const facts = commonGoal(
    ref,
    target,
    peers.map((i, k) => ({
      criterion: sites[k]!,
      contributor: String(i),
      variable: false,
    })),
  );
  const scope = goalCoverage(ref, target, sites, facts);
  return scope.common && scope.complementary;
}
function configuration(m: HandleStudy, p: Pose, index: number, ref: string): RoleScene {
  const body = p.bodies[index]!,
    contacts = m.marks.filter((t) => t.index === index);
  const name = (d: number) => 'slot/' + (body + d);
  const opposed: [string, string][] = [];
  for (const t of contacts)
    if (t.direction > 0 && contacts.some((o) => o.direction === -t.direction))
      opposed.push([name(t.direction), name(-t.direction)]);
  return {
    subject: 'subject/' + body,
    ref,
    opposed,
    slots: contacts.map((t) => {
      const effects = ['in', 'out', 'side'].filter((k) => m.known[t.pattern + ':' + k]?.moves);
      const role = effects.length === 1 ? effects[0]! : '';
      return { id: name(t.direction), role, source: m.known[t.pattern + ':' + role]?.source ?? '' };
    }),
  };
}
export function teamFor(m: HandleStudy, index: number, ref: string) {
  return reuseCooperation(m.teams, configuration(m, m.pose, index, ref));
}
export function describeGroup(
  m: HandleStudy,
  s: HandleStep,
  result: HandleScene,
  last: NativeRows,
  ref: string,
  policy: HandlePolicy,
  measured: HandleFact,
) {
  const index = s.contact!;
  const from = s.before.bodies[index]!;
  const people = crew(m, s.before, index);
  const size = m.marks.filter((t) => t.index === index).length;
  if (
    (measured.predicate === 'stationary' || measured.predicate === 'separated') &&
    s.after.bodies[index] !== from &&
    people.length < size
  ) {
    m.groups[index] = { count: Math.min(size, people.length + 1), source: ref };
  }
  if (measured.predicate !== 'coupled') return;
  const delta = result.active - s.before.actors[s.before.active]!;
  const to = from + delta;
  const bindings = { body: from, site: measured.site, source: ref };
  const facts = {
    same_level: true,
    distinct_observations: ref !== m.latest,
    translated_body: from !== to,
    unique_observation: result.bodies.filter((t) => t.at === to && t.ink === m.colors[index]).length === 1,
  };
  const group = policy('joint', bindings, {
    ...facts,
    common_motion:
      people.length > 1 &&
      people.every(
        (i) =>
          result.actors.some((t) => t.at === s.before.actors[i]! + delta) &&
          result.marks.some((t) => t.body === to && t.site === s.before.actors[i]! + delta),
      ),
  });
  if (group) {
    m.groupFacts.push(group);
    delete m.groups[index];
    const roles = configuration(m, s.before, index, m.latest);
    const participants = people.map((i) => ({ actor: 'agent/' + i, slot: 'slot/' + s.before.actors[i] }));
    const prior = reuseCooperation(m.teams, roles);
    const proof = explainCooperation(roles, participants, ref);
    if (proof && !prior) m.teams.push(proof);
  }
  const layer = m.surfaces.find((t) => t.at === from && t.concealed !== undefined);
  if (!layer) return;
  const verdict = locateStencil(last, m.grid, layer, from, to, { before: m.latest, after: ref });
  const candidates = (['fixed', 'carried'] as const).flatMap(
    (id) =>
      policy(id, bindings, {
        ...facts,
        fixed_mark: verdict === 'fixed',
        carried_mark: verdict === 'carried',
      }) ?? [],
  );
  if (candidates.length !== 1) return;
  const assessment = review({
    premises: { translation: true },
    claims: ['fixed', 'carried'].map((id) => ({
      id,
      needs: ['translation'],
      tested: true,
      witness: candidates[0]!.predicate === id,
    })),
    goal: 'fixed',
    boundary: true,
    handled: false,
  });
  const fact = candidates[0]!;
  if (!assessment.propose.keep.includes(fact.predicate)) return;
  m.groupFacts.push(fact);
  if (fact.predicate === 'fixed') {
    layer.fixed = ref;
    delete layer.concealed;
  } else {
    m.surfaces = m.surfaces.filter((t) => t !== layer);
    m.attached.push(layer);
  }
}
