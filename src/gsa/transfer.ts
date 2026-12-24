import { minimumAssignment } from '../sic/minimum-assignment.ts';
import { pushDistances } from '../sic/push-assignment.ts';
import { fact } from '../sic/algebra/inference.ts';
import { measureJointTransport, type JointScene } from '../logos-engine/v6-joint-transport.ts';
import {
  measureRetainedTransport,
  rememberTransportAppearance,
  type TransportAppearance,
} from '../sic/transport-contact-observation.ts';
import { readPairedField, readPassageMark, type KnownPassage } from '../sic/paired-passage.ts';
import { contact, ports, compile, type Projection } from './structural.ts';
import { bestFirst } from './best-first.ts';
import { reactionStudy } from './reaction-study.mjs';
import type { Board, Prediction } from './autonomous.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';

type Pt = [number, number];
const key = (xy: readonly number[]) => xy.join(',');
const point = (s: string) => s.split(',').map(Number) as Pt;
const axes: Pt[] = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];
const move = (p: string, d: number, pitch = 1) => {
  const [x, y] = point(p),
    [u, v] = axes[d]!;
  return key([x + u * pitch, y + v * pitch]);
};
type Passage = NonNullable<ReturnType<typeof readPairedField>>;
type State = { at: string; boxes: string[]; seen: number };
type Step = { d: number; after: State; interaction?: string; projection?: Projection };
const signature = (s: State) => [s.at, s.boxes.join('|'), s.seen].join('/');
function read(rows: NativeRows, targets: Pt[] = [], look?: TransportAppearance) {
  try {
    return look ? measureRetainedTransport(rows, look, targets) : measureJointTransport(rows, targets);
  } catch (e) {
    if (
      e instanceof Error &&
      /^(Retained |No repeated macro-cell support|Controlled sprite ambiguity|Occupancy composition unresolved)/i.test(
        e.message,
      )
    )
      return;
    throw e;
  }
}
function pose(layout: JointScene | Passage, seen: number): State {
  if ('player' in layout) return { at: key(layout.player), boxes: [...layout.boxes].sort(), seen };
  return { at: key(layout.actor.bbox.slice(0, 2)), boxes: [], seen };
}
type PassageEdge = { exit: string; bit: number; out?: number };
type Event = 'push' | 'cross';
export class Transfer {
  private recall?: ReturnType<typeof compile>;
  private layout?: JointScene | Passage;
  private known?: KnownPassage;
  private look?: TransportAppearance;
  private expected?: string;
  private stop = false;
  private confirmed = new Set<Event>();
  private rejected = new Set<string>();
  private cache = new Map<string, Projection | undefined>();
  private seen = 0;
  private route: Step[] = [];
  private backup: number;
  private chosen?: string;
  private reactions?: ReturnType<typeof reactionStudy>;
  share(world: unknown) {
    this.reactions ??= reactionStudy(world);
  }
  constructor(fold: number, analogical: boolean, backup = 0) {
    this.backup = backup;
    if (analogical) this.recall = compile(fold);
  }
  boundary() {
    this.reactions?.boundary();
    this.chosen = undefined;
    this.layout = undefined;
    this.confirmed.clear();
    this.rejected.clear();
    this.cache.clear();
    this.seen = 0;
    this.route = [];
    this.stop = false;
    this.expected = undefined;
  }
  predict(b: Board): Prediction | undefined {
    if (this.stop || ![1, 2, 3, 4].every((i) => b.o.available_action_refs.includes('ACTION' + i))) return;
    if (this.expected && this.expected !== b.o.observation_ref) {
      this.stop = true;
      return;
    }
    if (!this.layout) {
      this.layout =
        (this.look && read(b.rows, [], this.look)) ??
        read(b.rows) ??
        readPairedField(b.rows, null, this.known) ??
        undefined;
      if (!this.layout) {
        this.stop = true;
        return;
      }
    }
    const field = this.layout;
    const joint = 'player' in field;
    const event: Event = joint ? 'push' : 'cross';
    const proof = this.confirmed.has(event);
    const start = pose(field, this.seen);
    const floor = joint ? field.floor : new Set(Object.keys(field.floor));
    const pitch = joint ? 1 : field.pitch;
    const pairs = new Map<string, PassageEdge>();
    if (!joint)
      for (const [i, pair] of field.pairs.entries())
        pair.frames.forEach((f, j) => {
          const other = pair.frames[1 - j]!,
            mark = readPassageMark(b.rows, other);
          pairs.set(key(f.point), {
            exit: key(other.point),
            bit: 1 << i,
            out: mark ? Number(mark.direction[0].slice(6)) - 1 : undefined,
          });
        });
    const target = joint ? null : key(field.goal.point);
    const done = (p: State) =>
      joint
        ? p.boxes.every((x) => field.targets.has(x))
        : p.at === target && (!field.flags.length || p.seen === 2 ** field.pairs.length - 1);
    const project = (at: string, d: number, near: string, dest: string) => {
      const id = [at, d, near, dest].join('/');
      if (!this.recall || proof) return;
      if (!this.cache.has(id)) {
        const input = 'move/' + d,
          actor = 'traveller';
        const scene = joint
          ? contact(
              { rear: at, middle: near, front: dest, axis: 'dir/' + d, actor, body: 'cargo/' + near, input },
              b.o.observation_ref,
            )
          : ports(near, dest, actor, input, b.o.observation_ref);
        scene.push(
          fact(joint ? (d < 2 ? 'vertical' : 'horizontal') : 'actor', { actor }, b.o.observation_ref),
        );
        this.cache.set(id, this.recall.project(scene, joint ? 'displaces' : 'arrives', input));
      }
      return this.cache.get(id);
    };
    type Search = { p: State; trial: boolean };
    function metric(p: State) {
      if (!joint) return 0;
      return p.boxes.reduce((sum, v) => {
        const [x, y] = point(v);
        return (
          sum +
          Math.min(
            ...[...field.targets].map((t) => {
              const [a, c] = point(t);
              return Math.abs(x - a) + Math.abs(y - c);
            }),
          )
        );
      }, 0);
    }
    const solve = (trial: boolean) =>
      bestFirst<Search, Step>(
        { p: start, trial: false },
        (s) => signature(s.p) + '/' + s.trial,
        (s) => (trial ? 0 : metric(s.p)),
        (s) => (trial ? s.trial : done(s.p)),
        ({ p }) =>
          axes.flatMap((_, d) => {
            const near = move(p.at, d, pitch),
              pass = pairs.get(near),
              box = p.boxes.includes(near);
            const interaction = pass || box ? event : undefined;
            const destination = pass?.exit ?? move(near, d, pitch);
            if (
              (!pass && !floor.has(near)) ||
              (box && (!floor.has(destination) || p.boxes.includes(destination)))
            )
              return [];
            if (this.rejected.has(signature(p) + '/' + d)) return [];
            const prediction = interaction && !trial ? project(p.at, d, near, destination) : undefined;
            if (interaction && !trial && !proof && !prediction) return [];
            const projected = String(prediction?.values.at ?? destination);
            const after = {
              at: pass ? move(projected, pass.out ?? d, pitch) : String(prediction?.values.stand ?? near),
              boxes: box ? p.boxes.map((t) => (t === near ? projected : t)).sort() : p.boxes,
              seen: p.seen | (pass?.bit ?? 0),
            };
            if (!floor.has(after.at)) return [];
            return [
              {
                pose: { p: after, trial: !!interaction },
                price: 1,
                step: { d, interaction, after, projection: prediction },
              },
            ];
          }),
        b.left,
        26000,
      );
    // Both arms can learn a transition by a real experiment. Without a
    // projection a plan cannot silently assume a contact or cross a gap.
    if (!this.route.length && joint && this.reactions) {
      this.route = this.reactions.propose(field, start, b.left) ?? [];
      this.chosen = undefined;
    }
    if (!this.route.length) {
      this.route = solve(false) ?? [];
      if (!this.route.length && !proof) this.route = solve(true) ?? [];
      this.chosen = undefined;
      if (this.backup && joint) {
        const r = reserveSearch(start, floor, field.targets, b.left, this.rejected);
        const doomed = this.route.some((s) => s.interaction && !Number.isFinite(r.rank(s.after)));
        const reason =
          this.backup === 2 ? 'priority' : doomed ? 'deadlock' : !this.route.length ? 'no-plan' : undefined;
        if (reason) {
          const other = r.alternative();
          if (other?.length) {
            this.route = other;
            this.chosen = reason;
          }
        }
      }
    }
    const preview = joint ? this.reactions?.preview(field, start, b.left, this.route) : undefined;
    if (preview?.record.changed) {
      this.route = preview.path;
      this.chosen = undefined;
      const contact = this.route.at(-1)!;
      const at = this.route.at(-2)?.after.at ?? start.at;
      const near = move(at, contact.d);
      const claim = project(at, contact.d, near, move(near, contact.d));
      if (claim) contact.projection = claim;
    }
    const step = this.route[0];
    if (!step) {
      this.stop = true;
      return;
    }
    const upcoming = this.route.find((s) => s.interaction);
    const projection = upcoming?.projection;
    const reaction = joint && this.reactions?.explanation(this.route);
    const procedure = reaction ? 'inferred' : this.chosen ? 'retro' : projection ? 'analog' : proof ? 'local' : 'trial';
    const action_ref = 'ACTION' + (step.d + 1);
    return {
      rule: procedure + '-' + event + (step.interaction ? '-test' : '-approach'),
      cost: this.route.length,
      support: 11,
      ...(reaction || this.chosen || preview ? { induction: {
        ...(reaction ? { reaction } : {}),
        ...(this.chosen ? { kind: 'backup', cause: this.chosen } : {}),
        ...(preview ? { contactChoice: preview.record } : {}),
      } } : {}),
      command: { action_ref, data: {} },
      ...(projection
        ? { analogy: { ...projection, effect: event, distance: this.route.indexOf(upcoming!) + 1 } }
        : {}),
      operations: projection ? ['O06', 'AA05', 'AA06', 'R02', 'F02'] : ['R02', 'F02'],
      test: (next) => {
        this.expected = next.o.observation_ref;
        const points = joint ? [...field.targets].map(point) : [];
        const seen = joint
          ? (read(next.rows, points) ?? (this.look && read(next.rows, points, this.look)))
          : readPairedField(next.rows, field.goal, this.known);
        if (!seen) {
          this.stop = true;
          return false;
        }
        this.layout = seen;
        const actual = pose(seen, step.after.seen);
        const ok = signature(actual) === signature(step.after);
        if (joint && step.interaction && 'player' in seen)
          this.reactions?.observe(start, step.d, actual, field, step.after, b.o.observation_ref, next.o.observation_ref);
        if (!ok) {
          this.rejected.add(signature(start) + '/' + step.d);
          if (step.interaction) {
            this.confirmed.delete(event);
            this.recall = undefined;
          }
          this.route = [];
          return false;
        }
        this.seen = step.after.seen;
        this.route.shift();
        if (step.interaction) {
          this.confirmed.add(event);
          if (joint && 'player' in seen)
            this.look = rememberTransportAppearance(
              next.rows,
              seen,
              rememberTransportAppearance(b.rows, field, this.look),
            );
          if (!joint) {
            const mark = field.pairs
              .flatMap((pair) => pair.frames)
              .map((f) => readPassageMark(b.rows, f))
              .find(Boolean);
            this.known = {
              side: field.actor.bbox[2] - field.actor.bbox[0] + 1,
              actorPaint: field.actor.color,
              ground: field.ground,
              completed: b.o.levels_completed,
              ref: this.expected,
              ...(mark ? { outlet: { ink: mark.ink, refs: [this.expected] } } : {}),
            };
          }
          this.route = [];
        }
        return true;
      },
    };
  }
}

// Independent construction: one search edge is an accessible stance plus
// a push. The reverse relaxation detects positions with no matching target.
function reserveSearch(
  start: State,
  floor: Set<string>,
  targets: Set<string>,
  limit: number,
  rejected: Set<string>,
) {
  const index = (cell: string) => {
    const [x, y] = point(cell);
    return x + 64 * y;
  };
  const possible = new Set([...floor].map(index));
  const goals = [...targets].map((t) => pushDistances(possible, index(t)));
  const rank = (s: State) => minimumAssignment(s.boxes.map(index), goals);
  function alternative() {
    if (!Number.isFinite(rank(start))) return;
    const route = bestFirst<State, Step[]>(
      start,
      signature,
      (s) => rank(s) * 4,
      (s) => s.boxes.every((v) => targets.has(v)),
      (s) => {
        const seen = new Map<string, Step[]>([[s.at, []]]);
        const edges = [];
        for (const [at, approach] of seen) {
          const pose = { ...s, at };
          for (const d of [3, 2, 1, 0]) {
            const p = move(at, d);
            if (!floor.has(p) || rejected.has(signature(pose) + '/' + d)) continue;
            if (!s.boxes.includes(p)) {
              if (!seen.has(p)) seen.set(p, [...approach, { d, after: { ...s, at: p } }]);
              continue;
            }
            const dest = move(p, d);
            if (!floor.has(dest) || s.boxes.includes(dest)) continue;
            const after = { ...s, at: p, boxes: s.boxes.map((n) => (n === p ? dest : n)).sort() };
            if (!Number.isFinite(rank(after))) continue;
            edges.push({
              pose: after,
              price: approach.length + 1,
              step: [...approach, { d, after, interaction: 'push' }],
            });
          }
        }
        return edges;
      },
      limit,
      12000,
    );
    return route?.flat();
  }
  return { rank, alternative };
}
