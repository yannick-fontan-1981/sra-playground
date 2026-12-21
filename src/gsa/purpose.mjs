import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
import { Indicators } from './indicators.mjs';
import { VisitModel } from './visit-model.mjs';
import book from './world-stories.json' with { type: 'json' };
const shape = (e) => e.signature;
const cell = (e) => e.bbox.slice(0, 2).join();
const at = (e, x, y) =>
  x >= e.bbox[0] &&
  x <= e.bbox[2] &&
  y >= e.bbox[1] &&
  y <= e.bbox[3] &&
  e.mask.some(([i, j]) => e.bbox[0] + i === x && e.bbox[1] + j === y);
const fact = (map, k, make) => {
  if (!map.has(k)) map.set(k, make());
  return map.get(k);
};
const rows = () => ({ local: new Set(), miss: new Set() });
const describe = (e, c) => ({
  site: e ? cell(e) : key(c),
  family: e ? shape(e) : c.action_ref === 'ACTION6' ? undefined : c.action_ref,
});
const story = (id, proof) => {
  const s = book.scenes[id];
  return {
    id,
    version: book.version,
    relation: [s.cause, s.relation, s.patient],
    missing: s.requires.filter((k) => !proof[k]),
    proof,
  };
};
// A possible change is useful if it distinguishes executable continuations.
// Terminal actions and returning branches have opposite values. Neither a
// reaction nor a changed counter is itself a goal.
export function valueOfBranch({ success, failures, remaining, delay = 1, repeats = 0, indicator = 0 }) {
  const p = (success + 1) / (success + failures + 2);
  const advance = (p * (1 + indicator)) / (1 + repeats);
  return { p, advance, cost: delay / remaining, net: advance - delay / remaining };
}
export class Purpose {
  constructor(active, bank) {
    this.active = active;
    this.visit = new VisitModel(bank);
    this.learned = fact(bank, 'purpose/terminal', () => new Map());
    this.classes = new Map();
    this.visits = new Map();
    this.moves = [];
    this.pending = [];
    this.witnesses = new Indicators();
    this.time = 0;
  }
  // A cycle is a return to the exact public start after actual changes.
  // Require a repeated transition before abandoning an existing procedure.
  returning(source) {
    const returns = new Map();
    for (let i = this.moves.length - 1; i >= 0; i--) {
      const m = this.moves[i];
      if (m.source !== source) continue;
      if (m.to === source) continue;
      const route = this.moves.slice(i).filter((x) => x.source !== x.to);
      const end = route.findIndex((x) => x.to === source);
      if (end < 1) continue;
      const same = route.slice(0, end + 1);
      const id = JSON.stringify(same.map((x) => [x.source, x.cmd, x.to]));
      const item = fact(returns, id, () => ({ first: m, count: 0, length: end + 1 }));
      item.count++;
      if (item.count >= 2) return item;
    }
  }
  choose(b, ordinary, world) {
    const hash = b.o.frame_hash;
    const click = ordinary.p.command;
    if (
      click.action_ref !== 'ACTION6' ||
      ordinary.kind !== 'prior' ||
      !['frontier', 'repeat', 'contrast', 'induced-probe'].includes(ordinary.p.rule)
    )
      return;
    const loop = this.returning(hash);
    if (!loop && !this.learned.size) return;
    const attempts = this.visits.get(hash) ?? new Map();
    const byPoint = new Map(
      b.inputs.filter((c) => c.action_ref === 'ACTION6').map((c) => [c.data.x + ',' + c.data.y, c]),
    );
    const options = [];
    for (const e of world.ids.keys()) {
      const family = shape(e),
        record = this.classes.get(family) ?? rows(),
        transfer = this.learned.get(family);
      const repeated = loop && loop.first.family === family;
      if (!repeated && !transfer) continue;
      if (!repeated && (record.miss.size >= 1 || record.local.size >= transfer.sites)) continue;
      const [x, y, r, d] = e.bbox;
      let c,
        dist = Infinity;
      for (const [i, j] of e.mask) {
        const command = byPoint.get(x + i + ',' + (y + j));
        const distance = Math.abs(x + 2 * i - r) + Math.abs(y + 2 * j - d);
        if (command && distance < dist) {
          c = command;
          dist = distance;
        }
      }
      if (!c || attempts.has(key(c)) || attempts.has('site/' + cell(e))) continue;
      const subject = describe(e, c);
      const signal = this.witnesses.predict(subject);
      const proof = repeated
        ? story('impasse', { return: loop.length, replicated: loop.count })
        : story('participation', {
            local: transfer.hits,
            replicated: transfer.sites,
            credit: transfer.ticket,
          });
      if (proof.missing.length) continue;
      const value = valueOfBranch({
        success: record.local.size + (transfer?.hits ?? 0),
        failures: record.miss.size,
        remaining: b.left,
        delay: signal?.delay,
        indicator: signal?.strength,
      });
      if (value.net <= 0) continue;
      options.push({ c, entry: { ...subject, cmd: key(c), signal, proof, value } });
    }
    if (!options.length) return;
    const ranked = options.sort((a, b) => b.entry.value.net - a.entry.value.net);
    const top = ranked[0];
    if (ordinary.id === top.entry.cmd) return;
    const incumbent = [...world.ids.keys()].find((e) => at(e, click.data.x, click.data.y));
    if (!loop && incumbent && this.learned.has(shape(incumbent))) return;
    if (!loop && incumbent) {
      const prior = this.classes.get(shape(incumbent));
      if (prior?.local.size && !prior.miss.size) return;
    }
    if (
      loop &&
      loop.first.cmd !== ordinary.id &&
      !attempts.has(ordinary.id) &&
      ordinary.p.rule !== 'induced-probe'
    )
      return;
    const trace = {
      prior: ordinary.id,
      projected: top.entry.cmd,
      options: ranked.map((x) => x.entry),
      active: this.active,
    };
    return { trace, command: top.c };
  }
  issue(b, choice, world, proposal) {
    this.choice = choice;
    const cmd = choice.p.command;
    const e =
      cmd.action_ref === 'ACTION6'
        ? [...world.ids.keys()].find((e) => at(e, cmd.data.x, cmd.data.y))
        : undefined;
    const subject = describe(e, cmd);
    const signal = this.witnesses.predict(subject);
    const t = ++this.time;
    const expectation = signal?.target
      ? story('commande', { contrast: signal.strength, replicated: signal.evidence[0] })
      : undefined;
    this.trial = { ...subject, source: b.o.frame_hash, cmd: choice.id, e, signal };
    if (signal?.target) this.pending.push({ ...signal, from: t, due: t + signal.delay - 1 });
    return { t, ...subject, signal, expectation, visit: choice.visit, proposal: proposal?.trace };
  }
  review(b, next, effect, roles) {
    const { e, ...m } = this.trial;
    const movement = this.choice.visit
      ? this.visit.review(next, effect === 'credit', this.choice.visit)
      : this.visit.train(b, next, this.choice, effect === 'credit');
    const t = this.time;
    const attempted = fact(this.visits, m.source, () => new Map());
    attempted.set(m.cmd, t);
    if (e) attempted.set('site/' + m.site, t);
    const record = m.family && fact(this.classes, m.family, rows);
    if (effect === 'credit') {
      if (e && record.local.size >= 2 && record.miss.size === 0)
        this.learned.set(m.family, { hits: record.local.size, sites: record.local.size, ticket: t });
      return { movement, terminal: true, learned: e && this.learned.has(m.family) };
    }
    if (
      !next?.rows ||
      next.rows.length !== b.rows.length ||
      next.rows.some((r, i) => r.length !== b.rows[i].length)
    )
      return { unobserved: true };
    this.moves.push({ ...m, to: next.o.frame_hash });
    const touched = [],
      changes = [],
      visible = new Set();
    let local = false;
    // Observe stable sites, not arbitrary remote activity. Suppress background masks.
    for (const part of b.o.entities) {
      const k = cell(part);
      if (part === e) touched.push(k);
      if (part.area > (b.rows.length * b.rows[0].length) / 3) continue;
      visible.add(k);
      if (effect === 'still') continue;
      if (part.mask.some(([i, j]) => next.rows[part.bbox[1] + j][part.bbox[0] + i] !== part.palette_value)) {
        if (part === e) local = true;
        else changes.push(k);
      }
    }
    if (record && e) {
      if (local) record.local.add(m.site);
      if (effect === 'still') record.miss.add(m.site);
    }
    const receipt = { movement, local };
    const due = [];
    this.pending = this.pending.filter((p) => {
      if (touched.includes(p.target) || !visible.has(p.target)) p.confounded = true;
      if (p.due !== t) return true;
      due.push({
        from: p.from,
        target: p.target,
        result: p.confounded ? 'unknown' : changes.includes(p.target) ? 'support' : 'against',
      });
      return false;
    });
    if (due.length) receipt.checks = due;
    const cause = { family: m.family, site: m.site, touched };
    if (roles.occupied) {
      const { from, to } = roles.occupied;
      const a = b.o.entities[Number(from.slice(1))],
        z = b.o.entities[Number(to.slice(1))];
      cause.family = 'occupy/' + shape(a) + '/' + shape(z);
      cause.site = cell(z);
      touched.push(cell(a), cell(z));
      const signal = this.witnesses.predict(cause);
      receipt.presence = { ...story('passage', { arrival: t, contrast: signal?.strength }), signal };
    }
    this.witnesses.observe(cause, [...new Set(changes)]);
    return receipt;
  }
}
