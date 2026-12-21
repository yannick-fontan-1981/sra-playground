// A learned movement law + a persistent destination + repeated unexplained
// landmarks. Only the public perceptual reader already used by GSA gridRules.
// State = current location x unvisited landmarks. Replan after every action.
import book from './world-stories.json' with { type: 'json' };
import { jumps, displacement } from '../sic/highlighted-route.ts';
import { path, same, click } from './autonomous.ts';
const tile = (e) => ({
  point: [Math.ceil((e.bbox[0] + e.bbox[2]) / 2), Math.ceil((e.bbox[1] + e.bbox[3]) / 2)],
  e,
});
const mask = (e) => JSON.stringify(e.mask);
const read = (b, box) => b.o.entities.find((e) => same(e.bbox, box));
const id = (x) => x.point.join();
export function tour(actor, goal, neighbors, remaining, limit) {
  const start = { at: actor, need: remaining };
  return path(
    start,
    (x) => x.at === goal && !x.need.length,
    (x) =>
      neighbors(x.at)
        .filter((t) => t !== goal || !x.need.length)
        .map((at) => ({ at, need: x.need.filter((k) => k !== id(at)) })),
    (x) => JSON.stringify([id(x.at), x.need]),
    limit,
  );
}
export class VisitModel {
  constructor(bank) {
    this.bank = bank;
    this.confirmed = 0;
    this.observed = new Set();
  }
  train(b, next, choice, credit) {
    if (choice.p.command.action_ref !== 'ACTION6' || (!this.training && choice.p.rule !== 'offset')) return;
    const base = jumps(b.rows, this.training ?? null) ?? jumps(b.rows, null);
    if (!base) return;
    const {
      scene: { actor, goal, offsets },
      ground,
      highlight,
    } = base;
    const a = read(b, actor.box),
      g = read(b, goal.box);
    if (!a || !g) return;
    const point = [choice.p.command.data.x, choice.p.command.data.y];
    const law = {
      actor: mask(a),
      goal: mask(g),
      ground,
      highlight,
      offsets,
      w: a.bbox[2] - a.bbox[0] + 1,
      h: a.bbox[3] - a.bbox[1] + 1,
    };
    if (!same(law, this.training)) {
      this.training = law;
      this.observed.clear();
    }
    if (credit) {
      if (
        same(point, goal.point) &&
        this.observed.size >= 2 &&
        base.scene.moves.some((t) => same(point, t.point))
      ) {
        this.bank.set('purpose/motion', { ...law, observed: this.observed.size });
        return { learnedMotion: this.observed.size };
      }
      return;
    }
    const arrived = next.o.entities.some(
      (e) => e.area === a.area && same(tile(e).point, point) && mask(e) === law.actor,
    );
    if (arrived) this.observed.add(point.join());
    else this.observed.clear();
  }
  read(b, law) {
    const nodes = b.o.entities
      .filter(
        (e) =>
          e.bbox[2] - e.bbox[0] + 1 === law.w &&
          e.bbox[3] - e.bbox[1] + 1 === law.h &&
          [law.ground, law.highlight].includes(e.palette_value),
      )
      .map(tile);
    const actors = nodes.filter((x) => mask(x.e) === law.actor);
    const targets = nodes.filter((x) => mask(x.e) === law.goal);
    if (actors.length !== 1 || targets.length !== 1) return;
    const actor = actors[0],
      goal = targets[0];
    const outside = nodes.filter((t) => t !== actor && t !== goal && t.e.area < law.w * law.h);
    const groups = Object.values(Object.groupBy(outside, (t) => mask(t.e))).filter((g) => g.length >= 2);
    if (!this.scene) {
      if (groups.length !== 1 || groups[0].length > 8) return;
      const marks = groups[0].map(id).sort();
      this.scene = { marks, remaining: marks, goal: id(goal), pattern: mask(groups[0][0].e) };
    }
    if (this.scene.goal !== id(goal)) return;
    return { actor, goal, nodes };
  }
  propose(b) {
    const law = this.bank.get('purpose/motion');
    if (!law || this.blocked) return;
    const layout = this.read(b, law);
    if (!layout) return;
    const { actor, goal, nodes } = layout;
    const { remaining } = this.scene;
    const neighbors = (a) =>
      nodes.filter(
        (x) => same(displacement(a, x), law.offsets) && (a !== actor || x.e.palette_value === law.highlight),
      );
    const direct = path(actor, (x) => x === goal, neighbors, id, b.left);
    const seq = tour(actor, goal, neighbors, remaining, b.left);
    if (!seq?.length) return;
    const dest = seq[0].at;
    // A feasible detour is a joint test of movement, collection and access.
    // Without a route from its last landmark back to the destination, abstain.
    const proof = {
      movement: law.observed,
      destination: id(goal),
      landmarks: this.scene.marks,
      returnPath: seq.map((x) => id(x.at)),
    };
    if (!book.scenes.détour.requires.every((k) => proof[k])) return;
    return {
      command: click(dest.point),
      trace: {
        model: 'détour',
        proof,
        validated: this.confirmed,
        extra: direct ? seq.length - direct.length : undefined,
        from: id(actor),
        to: id(dest),
        goal: id(goal),
        remaining,
        distance: seq.length,
        direct: direct?.length,
        observed: law.observed,
        offsets: law.offsets,
        question: remaining.includes(id(dest)) ? 'arrival' : this.pending ? 'departure' : 'approach',
        expected: remaining.includes(id(dest)) ? 'occupancy' : this.pending ? 'consumed' : 'relocation',
      },
    };
  }
  review(next, credit, trace) {
    if (credit)
      return { result: 'credit', remaining: trace.remaining, goalPredicted: trace.to === trace.goal };
    const law = this.bank.get('purpose/motion');
    const layout = this.read(next, law);
    if (!layout || id(layout.actor) !== trace.to) {
      this.blocked = true;
      return { result: layout ? 'against' : 'unknown' };
    }
    const feedback = { result: 'arrived' };
    if (this.pending) {
      const site = layout.nodes.find((t) => id(t) === this.pending);
      const outcome =
        site?.e.area === law.w * law.h
          ? 'consumed'
          : site && mask(site.e) === this.scene.pattern
            ? 'restored'
            : 'unknown';
      feedback.witness = {
        site: this.pending,
        outcome,
        delay: 1,
        scope: 'site',
        explains: 'passage',
        supports: outcome === 'consumed' ? 'visit' : outcome === 'restored' ? 'presence-or-other' : 'unknown',
      };
      if (outcome === 'consumed') this.confirmed++;
      else this.blocked = true;
      this.pending = undefined;
    }
    if (this.scene.remaining.includes(trace.to)) {
      this.scene.remaining = this.scene.remaining.filter((k) => k !== trace.to);
      this.pending = trace.to;
    }
    return feedback;
  }
}
