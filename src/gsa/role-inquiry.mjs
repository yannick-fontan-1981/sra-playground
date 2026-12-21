// A role is an observable conditional response, not a label assigned to an ink.
// The same site may have several functions. A null response leaves passive and
// conditional roles open until a contrasting event at the same locus.
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
import { investigation, Inquiries, assignment } from './world-trials.mjs';
export const expectations = Object.freeze({
  manipulable: 'local',
  command: 'remote',
  coupled: 'linked',
  indicator: 'quiet',
  decoration: 'quiet',
  participant: 'departure',
  destination: 'occupancy',
});
const identity = (e) => e.signature + '@' + e.bbox.join();
const moved = (e, rows) => e.mask.some(([i, j]) => rows[j + e.bbox[1]][i + e.bbox[0]] !== e.palette_value);
const seen = (map, k, init) => {
  if (!map.has(k)) map.set(k, init());
  return map.get(k);
};
const empty = () => ({ quiet: 0, local: 0, remote: 0, linked: 0 });
const possible = Object.keys(empty());
function features(e, world) {
  const peers = world.predictions.get(e) ?? [];
  const kinds = [...new Set(peers.map((x) => x.h.schema))].sort();
  const [x, y, r, b] = e.bbox;
  const family = [
    e.area === 1 ? 'point' : e.rectangular ? 'solid' : 'pattern',
    r - x === b - y
      ? 'square'
      : Math.max(r - x, b - y) > 3 * (1 + Math.min(r - x, b - y))
        ? 'strip'
        : 'other',
    e.identity_ambiguous ? 'many' : 'one',
    kinds.join('+') || 'unbound',
  ].join('/');
  return { family, peers };
}
export function scoreRoles(history, controlled) {
  // Gini impurity is the expected disagreement of two predicted outcomes.
  // Four outcomes, even though an inert click cannot separate two passive roles.
  const counts = possible.map((k) => history[k] + 1),
    n = counts.reduce((a, b) => a + b, 0);
  const disagreement = 1 - counts.reduce((s, c) => s + (c / n) ** 2, 0);
  return disagreement + (1 - counts[0] / n) + (controlled ? 0.12 : 0);
}
export class RoleInquiry {
  constructor(enabled, bank = new Map(), mode) {
    this.policy = mode;
    if (mode) this.inquiries = new Inquiries();
    this.enabled = enabled;
    this.bank = bank;
    this.sites = new Map();
    this.probes = 0;
    this.used = new Set();
    this.history = new Map();
    this.previous = 'start';
    this.order = 0;
  }
  observe(b, world, fresh) {
    this.world = world;
    this.order++;
    const ids = world.ids,
      graph = world.graph;
    const candidates = new Set(fresh.map((x) => x.e));
    this.cache = new Map();
    this.links = [];

    const t = (this.trace = { open: 0, withoutLink: 0, withInput: 0, occupancy: 0, prior: this.previous });
    for (const [e, id] of ids) {
      const ps = world.predictions.get(e) ?? [];
      const roles = ['indicator', 'decoration'];
      if (candidates.has(e)) {
        roles.push('manipulable', 'command');
        t.withInput++;
        if (ps.length) roles.push('coupled');
      }
      if (!ps.length) t.withoutLink++;
      for (const p of ps)
        if (p.h.schema === 'translation') {
          this.links.push([e, p.targets[0]]);
          if (!roles.includes('participant')) roles.push('participant', 'destination');
        }
      // The hypotheses belong to this graph at this time, not to a permanent object.
      graph.nodes.get(id).properties.roles = roles;
      t.open++;
    }
    t.occupancy = this.links.length;
  }
  estimate(e) {
    return seen(this.cache, e, () => {
      const { family, peers } = features(e, this.world);
      const track = this.sites.get(identity(e));
      const general = this.bank.get(family) ?? empty();
      const condition = family + '#' + this.previous;
      const conditioned = this.bank.get(condition) ?? empty();
      const specific = possible.reduce((s, x) => s + conditioned[x], 0) >= 2;
      const record = specific ? conditioned : general;
      const controlled = peers.some((p) => p.contrast.length);
      const prior = possible.filter((k) => record[k] > 0).sort((a, b) => record[b] - record[a]);
      const predicted = prior.length && record[prior[0]] !== record[prior[1]] ? prior[0] : undefined;
      const score = scoreRoles(record, controlled) + (track?.responded ? 0.15 : 0);
      const candidate = { family, specific, controlled, predicted, counts: { ...record }, score };
      if (this.inquiries) {
        const roles = this.world.graph.nodes
          .get(this.world.ids.get(e))
          .properties.roles.filter((k) => possible.includes(expectations[k]));
        const query = investigation(this.bank, family, this.previous, roles, peers);
        candidate.query = query;
        query.track = track?.responded ? 0.15 : 0;
        if (this.policy !== 'ontology-shadow')
          candidate.score =
            query.pooled + query.track + (this.policy === 'ontology-active' ? query.bonus : 0);
      }
      return candidate;
    });
  }
  offer(b, fresh, prior, log) {
    if (
      this.spent ||
      this.previous !== 'still' ||
      this.probes >= 3 ||
      b.left < 2 ||
      this.order > Math.min(24, Math.max(4, Math.ceil((this.order + b.left - 1) / 3)))
    )
      return;
    const tried = new Set(log.filter((h) => h.source === b.o.frame_hash).map((h) => h.command));
    // One representative per relational class. No arbitrary cutoff on object order.
    const pool = new Map();
    for (const { e, c } of fresh) {
      if (tried.has(key(c)) || this.used.has(key(c))) continue;
      const h = this.estimate(e);
      const score = h.score - (this.history.get(h.family) ?? 0) * 0.32;
      const incumbent = pool.get(h.family);
      if (!incumbent || incumbent.score < score || (incumbent.score === score && incumbent.e.area < e.area))
        pool.set(h.family, { e, c, score, h });
    }
    const ranked = [...pool.values()].sort((a, b) => b.score - a.score || b.e.area - a.e.area);
    const best = ranked[0];
    if (this.inquiries)
      this.trace.ranking = ranked.map(({ c, e, h, score }) => ({
        cmd: key(c),
        family: h.family,
        query: h.query,
        score,
        penalty: (this.history.get(h.family) ?? 0) * 0.32,
        area: e.area,
      }));
    if (!best) return;
    const retained = fresh.find((x) => key(x.c) === prior);
    if (retained) {
      const incumbent = this.estimate(retained.e);
      if (incumbent.family === best.h.family) return;
      // Novelty alone cannot displace a relationally grounded or previously productive input.
      if (this.world.predictions.has(retained.e) && !this.world.predictions.has(best.e)) return;
      if (incumbent.predicted && incumbent.predicted !== 'quiet') return;
    }
    this.trace.vote = {
      prior,
      projected: key(best.c),
      classes: ranked.length,
      experiment: best.h,
      alternative: retained && this.estimate(retained.e),
    };
    if (!this.enabled) return;
    this.probes++;
    this.spent = true;

    return {
      id: key(best.c),
      p: {
        command: best.c,
        rule: 'discriminate-role',
        cost: 1,
        support: 1,
        operations: ['P01'],
        program: 'test/local-or-remote',
      },
    };
  }
  issue(e, cmd, run) {
    this.subject = e;
    this.cmd = cmd;
    if (e) {
      const node = this.world.ids.get(e),
        graph = this.world.graph;
      const roles = graph.nodes.get(node).properties.roles;
      const alternatives = roles.filter((k) => possible.includes(expectations[k]));
      this.trace.test = { ...this.estimate(e), subject: node, alternatives };
      for (const role of alternatives) {
        const h = graph.node('if/' + role, 'activation', {
          role,
          expected: expectations[role],
          cmd,
          status: 'open',
        });
        graph.link(h, 'examines', node, 'hypothesis');
      }
      this.used.add(cmd);
    }
    if (this.inquiries) {
      this.trace.ontology = this.inquiries.issue(this, e, cmd);
      // Check a complete translated population, never a subset of a larger group.
      if (run && this.links.length) {
        const [a, z] = this.links[0];
        const group = this.links.filter(
          ([x, y]) => x.signature === a.signature && y.signature === z.signature,
        );
        const ids = this.world.ids;
        const left = [...ids.keys()].filter((x) => x.signature === a.signature).map((x) => ids.get(x));
        const right = [...ids.keys()].filter((x) => x.signature === z.signature).map((x) => ids.get(x));
        const edges = group.map(([x, y]) => [ids.get(x), ids.get(y)]);
        this.trace.ontology.mapping = assignment(run, left, right, edges);
      }
    }
    return this.trace;
  }
  review(b, next, effect, worldReturn) {
    const r = this.response(b, next, effect, worldReturn);
    if (this.inquiries) r.ontology = this.inquiries.review(this, r, next);
    return r;
  }
  response(b, next, effect, worldReturn) {
    const r = {};

    this.previous = effect;
    if (effect === 'change') this.spent = false;
    const w = this.world,
      e = this.subject;
    if (
      effect === 'credit' ||
      !next?.rows ||
      next.rows.length !== b.rows.length ||
      b.rows.some((row, i) => next.rows[i]?.length !== row.length)
    ) {
      if (e) r.response = 'unknown';
      this.pending = undefined;
      return r;
    }
    const sustained = this.pending;
    this.pending = undefined;
    if (effect === 'change') {
      const changed = new Set();
      for (const [other, id] of w.ids) {
        if (!moved(other, next.rows)) continue;
        changed.add(other);
        if (other === e) continue;
        const k = identity(other);
        const track = seen(this.sites, k, () => ({}));
        track.responded = true;
        if (track.quiet && track.cmd !== this.cmd && !track.indicator) {
          track.indicator = true;
          r.indicators = (r.indicators ?? 0) + 1;
          r.witness ??= { id, delay: this.order - track.quiet, probe: track.cmd };
        }
      }
      if (sustained && sustained.command !== this.cmd) {
        // A delayed change is confounded with the second input; record, never credit.
        const stillPresent = [...w.ids.keys()].find((x) => identity(x) === sustained.site);
        if (stillPresent && changed.has(stillPresent)) r.delayed = true;
      }
      const pre = new Set([...w.ids.keys()].map(identity)),
        post = new Set((next.o?.entities ?? []).map(identity));
      const lost = new Map(),
        gained = new Map();
      const mark = (map, x) => map.set(x.signature, map.has(x.signature) ? null : x);
      for (const x of w.ids.keys()) if (!post.has(identity(x))) mark(lost, x);
      for (const x of next.o?.entities ?? []) if (!pre.has(identity(x))) mark(gained, x);
      // Predeclared pairs only. A matching mask at the destination must be new
      // and the source must have disappeared. Ambiguous identity stays unresolved.
      for (const [a, z] of this.links) {
        if (!changed.has(a) || !changed.has(z) || a.signature === z.signature) continue;
        r.cotransitions = (r.cotransitions ?? 0) + 1;
        const at = gained.get(a.signature);
        if (!at || lost.get(a.signature) !== a || at.bbox[0] !== z.bbox[0] || at.bbox[1] !== z.bbox[1])
          continue;
        r.occupied ??= { from: w.ids.get(a), to: w.ids.get(z) };
      }
    }
    if (!e) return r;
    const local = moved(e, next.rows),
      tests = w.predictions.get(e) ?? [];
    const controlled = tests.findIndex((p, i) => p.contrast.length && worldReturn.results[i] === 'support');
    const remote = tests.some((p, i) => worldReturn.results[i] === 'support');
    const ambiguous = worldReturn.results.includes('unknown');
    const answer =
      effect === 'still'
        ? 'quiet'
        : controlled >= 0
          ? 'linked'
          : ambiguous
            ? 'unknown'
            : local
              ? 'local'
              : 'remote';
    r.response = answer;
    const alternatives = this.trace.test.alternatives;
    r.compatible = alternatives.filter((role) => expectations[role] === answer || answer === 'unknown');
    for (const role of alternatives)
      this.world.graph.nodes.get('if/' + role).properties.status =
        answer === 'unknown' ? 'open' : r.compatible.includes(role) ? 'compatible' : 'against';
    if (remote) r.associated = true;
    if (answer === 'unknown') return r;
    const k = identity(e),
      track = seen(this.sites, k, () => ({}));
    const family = this.trace.test.family;
    const record = seen(this.bank, family, empty);
    record[answer]++;
    if (this.inquiries) seen(this.bank, 'all', empty)[answer]++;
    seen(this.bank, family + '#' + this.trace.prior, empty)[answer]++;
    this.history.set(family, (this.history.get(family) ?? 0) + 1);
    if (answer === 'quiet') {
      track.quiet = this.order;
      track.cmd = this.cmd;
      this.pending = { site: k, command: this.cmd };
    } else {
      if (track.quiet && this.order > track.quiet && track.cmd === this.cmd) {
        r.conditionChanged = true;
        track.quiet = undefined;
      }
      if (track.positive && track.positive !== answer) r.revision = true;
      track.positive = answer;
    }
    return r;
  }
}
