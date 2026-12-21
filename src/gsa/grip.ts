import { outputs } from '../sic/handle-circuit.ts';
import { pairedMovement } from '../sic/inner-voice-paired-movement.ts';
import { loadHandlePolicy } from '../logos-engine/v6-handle.ts';
import { startHandles, type HandleStep, type HandleStudy, type Pose } from '../sic/handle-study.ts';
import { handlePoint, axes } from '../sic/handle-observations.ts';
import { accessPose, transitions } from '../sic/handle-access.ts';
import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { click, same, type Board, type Prediction } from './autonomous.ts';
import { bestFirst } from './best-first.ts';
const id = (p: Pose) => [p.active, p.actors, p.bodies].join('/');
const hit = (m: HandleStudy, p: Pose) =>
  m.goals.every((g) => p.bodies.some((at, i) => at === g.at && m.colors[i] === g.ink));
const tag = (s: HandleStep) => [id(s.before), s.actor, s.input, s.after.bodies].join(':');
function jump(m: HandleStudy, p: Pose, floor: Set<number>): HandleStep | undefined {
  const pair = m.access!.pair;
  if (!pair || !m.interact) return;
  const occupied = [...p.actors, ...p.bodies];
  const a = pair.find((n) => occupied.includes(n)),
    b = pair.find((n) => !occupied.includes(n));
  if (a === undefined || b === undefined) return;
  const followers = p.actors.filter((x) =>
    m.marks.some((t) => p.bodies[t.index] === a && x === a + t.direction),
  );
  const moves = pairedMovement(a, b, followers);
  if (!moves) return;
  const move = (n: number) => moves.get(n) ?? n;
  const after = { ...p, actors: p.actors.map(move), bodies: p.bodies.map(move) };
  const all = occupied.map(move);
  if (
    !all.every((n) => floor.has(n)) ||
    new Set(all).size !== all.length ||
    m.marks.some((t) => after.bodies.includes(after.bodies[t.index]! + t.direction))
  )
    return;
  return {
    after,
    before: p,
    input: m.interact,
    actor: p.active,
    selection: false,
    activation: true,
    proofs: [],
  };
}
function search(m: HandleStudy, budget: number, avoid: Set<string>) {
  const floor = new Set(m.floor);
  floor.add(m.access!.link.site);
  const { circuit, network, link } = m.access!;
  if (circuit) for (const p of outputs(circuit, link.site)) floor.add(p);
  for (const t of network?.links ?? []) floor.add(t.link.site);
  const ds = m.goals.map((g) => {
    const d = new Map([[g.at, 0]]);
    for (const [p, v] of d)
      for (const n of [...axes.map((a) => a + p), ...(m.access!.pair?.includes(p) ? m.access!.pair : [])])
        if (floor.has(n) && !d.has(n)) d.set(n, v + 1);
    return d;
  });
  return bestFirst<Pose, HandleStep>(
    m.pose,
    id,
    (p) =>
      minimumAssignment(p.bodies, ds, 30) * 5 +
      (circuit
        ? circuit.group.sites.filter((x) => !p.actors.includes(x) && !p.bodies.includes(x)).length * 9
        : 0),
    (p) => hit(m, p),
    (p) => {
      const moves = transitions(m, p, floor);
      const transfer = jump(m, p, floor);
      if (transfer) moves.push(transfer);
      return moves.filter((s) => !avoid.has(tag(s))).map((step) => ({ step, pose: step.after, price: 1 }));
    },
    budget,
    105000,
  );
}
export class Grip {
  private stop = false;
  private study?: HandleStudy;
  private previous?: HandleStudy;
  boundary() {
    this.previous = this.study;
    this.study = undefined;
    this.stop = false;
    this.path = [];
    this.avoid.clear();
  }
  private path: HandleStep[] = [];
  private avoid = new Set<string>();
  async predict(b: Board): Promise<Prediction | undefined> {
    if (this.stop || !b.o.available_action_refs.includes('ACTION6') || b.o.available_action_refs.length < 5)
      return;
    if (!this.study) {
      const m = (this.study = startHandles(b.rows, b.o, await loadHandlePolicy()));
      const prior = this.previous;
      if (
        m &&
        prior &&
        prior.grid.pitch === m.grid.pitch &&
        same(prior.commands, m.commands) &&
        prior.interact === m.interact
      ) {
        for (const [k, v] of Object.entries(prior.known))
          if (m.marks.some((t) => k.startsWith(t.pattern + ':'))) m.known[k] = v;
      }
    }
    const m = this.study;
    if (!m?.access || !accessPose(m, m.pose, b.rows)) {
      this.stop = true;
      return;
    }
    if (!this.path.length) this.path = search(m, b.left, this.avoid) ?? [];
    const step = this.path[0];
    if (!step) {
      this.stop = true;
      return;
    }
    const { before, after, selection, test, input, actor } = step;
    return {
      rule: selection
        ? 'grip-select'
        : step.activation
          ? 'grip-transfer'
          : test
            ? 'grip-contact'
            : 'grip-move',
      operations: ['C01', 'S03', 'R03', 'F02'],
      support: 18,
      cost: this.path.length,
      command: selection
        ? click(handlePoint(m.grid, before.actors[actor]!))
        : { action_ref: input, data: {} },
      test: (next) => {
        let matched = accessPose(m, after, next.rows);
        let actual = after;
        if (!matched) {
          this.avoid.add(tag(step));
          this.path = [];
          const possible = [before, { ...after, bodies: before.bodies }];
          if (test && step.contact !== undefined) {
            const shifted = before.bodies.slice();
            shifted[step.contact] = shifted[step.contact]! + after.actors[actor]! - before.actors[actor]!;
            possible.push({ ...after, bodies: shifted });
          }
          const fits = new Map(possible.filter((p) => accessPose(m, p, next.rows)).map((p) => [id(p), p]));
          if (fits.size !== 1) {
            this.stop = true;
            return false;
          }
          actual = [...fits.values()][0]!;
        } else this.path.shift();
        m.pose = actual;
        if (test && !same(before.actors, actual.actors)) {
          m.known[test] = { moves: !same(before.bodies, actual.bodies), source: next.o.observation_ref };
        }
        return matched;
      },
    };
  }
}
