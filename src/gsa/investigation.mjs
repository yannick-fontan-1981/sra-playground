import { examine, observeCentre, revise } from './grid-inquiry.mjs';
// One executable experiment for every grounding, grouped for the journal by rule.
// A failed proxy is evidence only against that proxy, never against the objective.
import patterns from '../sic/coherence-patterns.json' with { type: 'json' };
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
const definitions = new Map(patterns.map((p) => [p.id, p]));
const judge = (x) => (x == null ? 'unknown' : x ? 'support' : 'against');
const read = (rows, p) => p && rows?.[p[1]]?.[p[0]];
const point = (s) => (s?.includes(',') ? s.split('/').at(-1).split(',').map(Number) : undefined);
const witnesses = (q, name) => q.evidence.filter((x) => x.terms[0] === name).map((x) => x.terms.slice(1));

const movement = (c, a) => {
  const item = c.parts.get(a);
  if (!item) return;
  const prev = c.visual.parts.filter((x) => x.ink === item.ink && x.shape === item.shape);
  const matches = c.next.o.entities?.filter(
    (x) => String(x.palette_value) === item.ink && JSON.stringify(x.mask) === item.shape,
  );
  if (prev.length !== 1 || matches?.length !== 1) return;
  return [matches[0].bbox[0] - item.x, matches[0].bbox[1] - item.y];
};
const changed = (c, a) => {
  const p = c.parts.get(a)?.point ?? point(a);
  const u = read(c.b.rows, p),
    v = read(c.next.rows, p);
  if (u != null && v != null) return u !== v;
};
const tested = (c, q) => c.example?.inspect?.(c.next, q);
const checks = {
  C01: (c, q) => changed(c, q.forecasts[0][1]),
  C02: (c, q) => {
    const [, tag, p] = q.forecasts[0];
    const ink = c.parts.get(tag.replace('pattern/', ''))?.ink,
      v = read(c.next.rows, point(p));
    if (ink != null && v != null) return String(v) === ink;
  },
  C03: (c, q) => {
    const [, a, axis] = q.probe,
      item = c.parts.get(a);
    if (!item) return;
    const [d, sum] = axis.split('/').map(Number),
      p = [...item.point];
    p[d] = sum - p[d];
    return changed(c, 'obj/' + p);
  },
  C04: (c, q) => {
    const [, a, , n] = q.forecasts[0],
      x = c.parts.get(a);
    if (!x) return;
    const matches = c.next.o.entities?.filter((e) => String(e.palette_value) === x.ink);
    if (matches?.length === 1 && c.visual.parts.filter((p) => p.ink === x.ink).length === 1)
      return String(matches[0].area) === n;
  },
  C05: (c, q) => {
    const h = c.log.find((h) => h.id === q.probe[1]);
    if (h?.source === c.b.o.frame_hash) return h.after === c.next.o.frame_hash;
  },
  C06: (c, q) => {
    const [, , a, site] = q.forecasts[0],
      p = point(site),
      b = q.forecasts[0][1];
    const at = (x) => {
      const u = c.parts.get(x),
        d = movement(c, x);
      return d && u.x + d[0] === p[0] && u.y + d[1] === p[1];
    };
    if (movement(c, a) && movement(c, b)) return at(a) !== at(b);
  },
  C07: (c, q) => tested(c, q),
  C08: (c, q) => changed(c, q.forecasts[0][1]),
  C09: (c, q) => {
    const a = q.probe[2];
    return c.parts.has(a) ? changed(c, a) : c.effect === 'change';
  },
  C10: (c, q) => tested(c, q),
  C11: (c) => c.effect === 'change',
  C12: (c, q) => {
    const [, a] = witnesses(q, 'succession')[0];
    if (c.b.o.frame_hash === witnesses(q, 'succession')[0][0]) return c.next.o.frame_hash === a;
  },
  C13: (c, q) => {
    const xs = witnesses(q, 'prévoit').map((x) => x[2]);
    if (xs.includes(c.effect)) return xs.filter((x) => x === c.effect).length === 1;
  },
  C14: (c) => c.effect === 'credit',
  C15: (c) => c.effect === 'change',
  C16: (c, q) => {
    const a = q.forecasts[0][2];
    return c.next.o.available_action_refs.includes(a.split(':')[0]) && c.effect === 'change';
  },
  C17: (c, q) => c.next.o.frame_hash === q.forecasts[0][1],
  C18: (c, q) => {
    const [, b] = q.forecasts[0],
      a = q.probe[1];
    const u = movement(c, a),
      v = movement(c, b);
    if (u && v && u.some(Boolean)) return u.every((d, i) => d === -v[i]);
  },
  C19: (c, q) => {
    const [, a, b, site] = q.probe,
      u = c.parts.get(a),
      v = c.parts.get(b);
    if (u && v && u.ink !== v.ink && read(c.next.rows, point(site)) != null)
      return String(read(c.next.rows, point(site))) === v.ink;
  },
  C20: (c, q) => {
    const peer = c.bindings.get(q.probe[2]),
      previous = c.log.findLast((h) => h.command === peer && h.source === c.b.o.frame_hash);
    if (previous && peer !== c.command) return previous.effect === c.effect;
  },
  C21: (c, q) => tested(c, q),
  C22: (c, q) => {
    const [, , b, d] = q.forecasts[0],
      u = movement(c, b);
    if (u) return u.join() === d;
  },
  C23: (c, q) => tested(c, q),
  C24: (c, q) => {
    const h = c.log.find((h) => h.id === q.probe[2]);
    if (h && h.source !== c.b.o.frame_hash) return h.effect !== c.effect;
  },
  C25: (c, q) => tested(c, q),
  C26: (c, q) => {
    const a = q.forecasts[0][1];
    if (c.parts.has(a)) return changed(c, a);
    if (a?.startsWith('ACTION') && !c.next.o.available_action_refs.includes(a.split(':')[0])) return false;
  },
  C27: (c, q) => tested(c, q),
  C28: (c, q) => tested(c, q),
};
export function compile(q, bindings) {
  const spec = definitions.get(q.id);
  if (!spec || !checks[q.id] || q.probe[0] !== spec.essai.split(' ')[0]) throw Error('Unknown trial');
  const roles = ['C14', 'C23'].includes(q.id) ? q.probe.slice(1) : q.probe.slice(1, 2);
  const commands = [...new Set(roles.map((x) => bindings.get(x)).filter(Boolean))];
  const follow = ['C05', 'C07', 'C20', 'C21', 'C26', 'C28'].includes(q.id)
    ? bindings.get(q.id === 'C26' ? q.forecasts[0][1] : q.probe[2])
    : undefined;
  return {
    q,
    commands,
    follow,
    signature: JSON.stringify([q.id, q.probe, q.forecasts]),
    check: checks[q.id],
  };
}
export class Inquiry {
  constructor(gridBook, identity) { this.gridBook = gridBook; this.identity = identity; }
  history = new Map();
  tick = 0;
  begin(jobs, b, visual, bindings, log, example, run) {
    this.tick++;
    this.context = {
      jobs,
      b,
      visual,
      bindings,
      log,
      example,
      parts: new Map(visual.parts.map((o) => [o.id, o])),
    };
    const grouped = new Map();
    for (const j of jobs) {
      const id = j.q.id;
      if (!grouped.has(id)) grouped.set(id, []);
      grouped.get(id).push(j);
    }
    this.groups = grouped;
    const pending = this.next;
    this.next = undefined;
    if (
      pending?.source === b.o.frame_hash &&
      b.left > 0 &&
      b.inputs.some((x) => key(x) === pending.command)
    ) {
      const { command } = pending;
      if (run.rows('E03', { R: [[pending.before, pending.source]], S: [[pending.source, command]] }).length)
        this.next = pending;
    }
  }
  suggest(b, p, run, exploring) {
    if (!exploring || b.left < 1) return;
    const { log } = this.context;
    const prev = log.at(-1);
    const allowed = new Map(b.inputs.map((c) => [key(c), c]));
    if (this.identity && !this.next) {
      const offer = this.identity.suggest(b, [...allowed.keys()], key(p.command));
      if (offer) {
        this.context.identity = offer;
        if (offer.stage !== 'start') return {
          id: offer.command, rule: offer.question?.id ?? 'support', continuation: false,
          p: { command: allowed.get(offer.command), rule: 'investigate-contrast', cost: 1,
            support: 1, operations: offer.question ? [offer.question.id] : [], program: 'identity/' + offer.stage },
        };
      }
    }
    if (this.gridBook && this.tick === 1 && !this.next) {
      const grid = examine(b.rows, [...allowed.keys()], this.gridBook);
      this.context.grid = grid;
      if (grid.selected) return {
        id: grid.selected, rule: 'C13', continuation: false,
        p: { command: allowed.get(grid.selected), rule: 'investigate-contrast',
          cost: 1, support: 1, operations: ['C13'], program: 'C13/grid' },
      };
    }
    const candidates = [];
    // Resolve a contrast in the same state or complete the second leg only after an observed guard.
    if (this.next) candidates.push(this.next);
    for (const id of ['C13', 'C26', 'C22', 'C18', 'C08', 'C03', 'C20', 'C01']) {
      const jobs = this.groups.get(id) ?? [];
      for (const j of jobs)
        for (const command of j.commands) {
          if (
            !allowed.has(command) ||
            command === key(p.command) ||
            log.some((h) => h.source === b.o.frame_hash && h.command === command)
          )
            continue;
          if (!prev || this.history.has(j.signature)) continue;
          const salient = ['C22', 'C18', 'C08'].includes(id);
          if (!salient && (prev.effect !== 'still' || this.tick > 6)) continue;
          if (salient && prev.effect !== 'change') continue;
          if (id === 'C13' && !witnesses(j.q, 'prévoit').some((row) => row[2] === 'change')) continue;
          if (command.startsWith('ACTION6:') && p.command.action_ref !== 'ACTION6') continue;
          if (id === 'C20' && !j.follow) continue;
          candidates.push({ command, id, signature: j.signature });
          break;
        }
      if (candidates.length) break;
    }
    const t = candidates[0];
    if (!t || !allowed.has(t.command)) return;
    return {
      id: t.command,
      rule: t.id,
      continuation: t === this.next,
      p: {
        command: allowed.get(t.command),
        cost: 1,
        support: 1,
        rule: 'investigate-contrast',
        operations: ['P01'],
        program: t.id + '/' + (t === this.next ? 'follow' : 'contrast'),
      },
    };
  }
  issue(command, reason) {
    const plan = [];
    for (const [id, group] of this.groups) {
      const selected = group.filter((j) => j.commands.includes(command));
      const j =
        selected.find((j) => !this.history.has(j.signature)) ??
        selected[0] ??
        group.find((j) => j.commands.length) ??
        group[0];
      plan.push({
        id,
        n: group.length,
        ready: group.filter((j) => j.commands.length).length,
        issued: selected.length,
        probe: j.q.probe,
        predict: j.q.forecasts,
        control: selected.length ? command : j.commands[0],
        follow: j.follow,
        state: selected.length
          ? 'test'
          : !j.commands.length
            ? 'missing-control'
            : this.history.has(j.signature)
              ? 'reviewed'
              : reason,
      });
    }
    this.context.command = command;
    return plan;
  }
  review(next, effect, run, physical, observer) {
    const c = { ...this.context, next, effect };
    const summary = {},
      counter = [],
      observed = [],
      all = [];
    const passive = {};
    const prior = this.next;
    this.next = undefined;
    for (const j of c.jobs) {
      if (!j.commands.includes(c.command)) {
        // A spontaneous phase may be checked when its antecedent is visible.
        // Observing a release during use is distinct from intervening on it.
        if (effect !== 'credit' && !j.commands.length && ['C12', 'C25'].includes(j.q.id)) {
          const v = j.check(c, j.q);
          const count = (passive[j.q.id] ??= { support: 0, against: 0, unknown: 0 });
          count[judge(v)]++;
        }
        continue;
      }
      const { id } = j.q;
      const r = (summary[id] ??= { support: 0, against: 0, unknown: 0 });
      const transit = j.q.probe[1]?.startsWith('reach/');
      let value;
      if (effect === 'credit') {
        if (id === 'C14') value = true;
      } else if (transit) {
        if (physical === 'remote-change' && ['C21', 'C28'].includes(id)) value = true;
        else if (physical === 'blocked') value = false;
      } else value = j.check(c, j.q);
      r[judge(value)]++;
      observer?.record(j,value);
      if (value != null) this.history.set(j.signature, { effect, value, tick: this.tick });
      if (j.follow && j.follow !== c.command && c.b.left > 1 && !this.next && prior?.command !== c.command) {
        const guard =
          (id === 'C20' && effect === 'still') ||
          (id === 'C26' && effect === 'change') ||
          (id === 'C05' && value === true);
        if (
          guard &&
          !(id === 'C20' && this.tick > 6) &&
          !c.log.some((h) => h.source === next.o.frame_hash && h.command === j.follow)
        )
          this.next = {
            command: j.follow,
            id,
            source: next.o.frame_hash,
            before: c.b.o.frame_hash,
            first: effect,
          };
      }
    }
    for (const [id, r] of Object.entries(summary)) {
      if (r.support + r.against) {
        all.push([id]);
        if (!r.against) observed.push([id]);
      }
    }
    if (all.length)
      counter.push(...run.rows('M04', { Domaine: all, Condition: all, Conclusion: observed }).flat());
    if (this.history.size > 512) this.history.clear();
    // Distinguish receipt of a reaction from knowledge of all its implications.
    const evidence = Object.entries(summary)
      .filter(([, r]) => r.support + r.against > 0)
      .map(([id]) => [id]);
    const examined = Object.keys(summary).map((x) => [x]);
    const complete = examined.length
      ? !!run.ask('E06', { P: examined, Q: evidence, Acc: [] })[0].rows.length
      : false;
    if (!complete)
      for (const j of c.jobs) {
        if (j.commands.includes(c.command) && !evidence.some(([id]) => j.q.id === id))
          this.history.delete(j.signature);
      }
    this.context = undefined;
    const follow =
      prior?.command === c.command && effect !== 'credit'
        ? {
            id: prior.id,
            comparison: prior.id === 'C20' ? judge(prior.first === effect) : judge(effect === 'change'),
          }
        : undefined;
    const result = { summary, counter, follow, passive, complete };
    if (this.identity) result.identity = this.identity.review(c.b, c.command, next, effect === 'credit');
    if (c.grid) {
      result.grid = { plan: c.grid, issued: c.command };
      if (c.grid.selected && c.grid.selected === c.command)
        result.grid.review = revise(c.grid, c.command, observeCentre(c.grid, c.command, next.rows, effect === 'credit'));
    }
    return result;
  }
}
