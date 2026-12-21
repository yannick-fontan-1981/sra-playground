// A component deserves an explanation. It need not be interactive.
// Only public commands may be tried. The prior disappears after a null result
// for this component in this state, not for all components of the same colour.
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
import { InquiryAnalogy, evidence } from './inquiry-analogy.mjs';
const stamp = (e) => [e.palette_value, e.bbox.join(), e.signature].join('/');
const point = (c) => [c.data.x, c.data.y];
const belongs = (e, [x, y]) => {
  const [l, t, r, b] = e.bbox;
  return x >= l && y >= t && x <= r && y <= b && e.mask.some(([i, j]) => l + i === x && t + j === y);
};
function commandFor(e, inputs) {
  const [x, y, r, b] = e.bbox;
  const center = [(x + r) / 2, (y + b) / 2];
  const distance = (c) => Math.abs(c.data.x - center[0]) + Math.abs(c.data.y - center[1]);
  return inputs.filter((c) => belongs(e, point(c))).sort((a, b) => distance(a) - distance(b))[0];
}
export class Meaning {
  constructor(fold, transfer) {
    this.bank = new InquiryAnalogy(fold);
    this.transfer = transfer;
    this.tried = new Set();
    this.touched = new Set();
    this.errors = new Map();
    this.changed = new Set();
    this.rejected = new Set();
    this.gestureLog = new Map();
    this.tick = 0;
  }
  survey(b) {
    this.tick++;
    this.world?.observe(b);
    const parts = b.o.entities,
      inputs = b.inputs.filter((c) => c.action_ref === 'ACTION6');
    const fresh = [],
      known = [],
      waiting = [];
    for (const e of parts) {
      const id = stamp(e);
      if (this.touched.has(id)) {
        known.push(e);
        continue;
      }
      const c =
        inputs.length && e.area <= (b.rows.length * b.rows[0].length) / 3 ? commandFor(e, inputs) : undefined;
      if (!c || this.tried.has(b.o.frame_hash + '/' + id)) waiting.push(e);
      else fresh.push({ id, c, e });
    }
    this.view = { parts, inputs, fresh };
    this.roles?.observe(b, this.world, fresh);
    // Every still-unexplained visible component, including components without
    // a direct input, gets a passive prediction of persistence at its mask.
    this.watch = [...waiting, ...fresh.map((x) => x.e)].map((e) => ({ e, label: stamp(e) }));
    // Count every component, including unknown background and inaccessible marks.
    this.trace = {
      seen: parts.length,
      examined: known.length,
      open: fresh.length + waiting.length,
      waiting: waiting.length,
      reconsidered: this.watch.filter((x) => this.changed.has(x.label)).length,
      actionable: fresh.length,
      forecast: null,
    };
  }
  propose(b, run, jobs, prior, log, free, comparison) {
    const { fresh } = this.view,
      prev = log.at(-1),
      early = this.tick <= Math.max(3, Math.ceil((this.tick + b.left - 1) / 4));
    const by = new Map();
    for (const j of jobs)
      for (const c of j.commands) {
        if (!by.has(c)) by.set(c, []);
        by.get(c).push(j);
      }
    const previous = prev?.effect ?? 'start';
    const rate = (j, cmd) => this.bank.rate(j, cmd, previous, by.get(cmd));
    if (this.tree) {
      this.echo = (j, cmd) => this.tree.read(j, by.get(cmd) ?? [], cmd, previous);
      const questions = new Set(),
        hits = new Set();
      for (const job of jobs) {
        questions.add(job.q.id);
        if (job.commands.some((cmd) => this.echo(job, cmd))) hits.add(job.q.id);
      }
      this.trace.tree = { questions: questions.size, echoed: [...hits].sort() };
    }
    this.by = by;
    this.rate = rate;
    const incoming = key(prior.command);
    const candidates = [];
    const transition = jobs.find((j) => j.q.id === 'C18' && j.commands.length);
    // Do not displace a procedure or an ongoing controlled comparison.
    if (
      !free ||
      !fresh.length ||
      !early ||
      b.left <= 1 ||
      (!transition && (!incoming.startsWith('ACTION6:') || prev?.effect !== 'still' || this.tick > 7))
    )
      return;
    const menu = fresh.filter((x) => !log.some((h) => h.source === b.o.frame_hash && h.command === key(x.c)));
    const relevant = menu
      .filter((x) => transition?.commands.includes(key(x.c)) || x.e.area >= 2)
      .sort(
        (a, b) =>
          Number(transition?.commands.includes(key(b.c)) ?? false) -
            Number(transition?.commands.includes(key(a.c)) ?? false) ||
          Number(this.changed.has(b.id)) - Number(this.changed.has(a.id)),
      )
      .slice(0, 6);
    if (!relevant.length) return;
    const controls = relevant.map((x) => key(x.c));
    const links = relevant.map((x) => [x.id, key(x.c)]);
    const map = run.rows('E01', {
      R: links,
      S: controls.map((x) => [x, by.has(x) ? 'grounded' : 'unexplained']),
    });
    const bound = map.filter((x) => x[3] === 'grounded').map((x) => [x[1]]),
      newRoles = map.filter((x) => x[3] === 'unexplained').map((x) => [x[1]]);
    const permitted = new Set(
      run
        .rows('E02', {
          P: bound,
          Q: newRoles,
          R: controls.filter((c) => !this.tried.has('control/' + c)).map((x) => [x]),
        })
        .flat(),
    );
    for (const item of relevant) {
      const cmd = key(item.c);
      if (!permitted.has(cmd)) continue;
      const linked = by.get(cmd) ?? [];
      const j = ['C18', 'C22', 'C20', 'C03', 'C01']
        .map((id) => linked.find((j) => j.q.id === id))
        .find(Boolean);
      // A bare novelty probe can replace unguided exploration, but never
      // an available grounded comparison. Apply the gate before either ranking.
      if (comparison && !j) continue;
      if (transition && j !== transition && !incoming.startsWith('ACTION6:')) continue;
      const peer = linked.find(
        (w) => w.follow && w.follow !== cmd && w.q.id === 'C20' && b.inputs.some((c) => key(c) === w.follow),
      )?.follow;
      const plan =
        peer &&
        b.left >= 2 &&
        run.rows('S01', {
          T1: [[cmd, 'still']],
          T2: [['still', peer]],
          Garde: prev?.effect === 'still' ? [['still']] : [],
        }).length
          ? peer
          : undefined;
      const analog = j && rate(j, cmd);
      const novelty = Number(this.changed.has(item.id));
      const veto = analog && this.rejected.has(analog.signature);
      const learned = j ? (this.errors.get(j.q.id) ?? 0) : 0;
      const local =
        (j?.q.id === 'C18' ? 10 : 0) + (plan ? 2 : 0) + Number(!!j) + novelty - Math.min(3, learned);
      const transfer = analog && !veto ? evidence(analog.response) + evidence(analog.expectation) : 0;
      candidates.push({ ...item, cmd, j, plan, analog, local, veto, score: local + 2 * transfer });
    }
    if (!candidates.length) return;
    const own = candidates.toSorted((a, b) => b.local - a.local)[0],
      cross = candidates.toSorted((a, b) => b.score - a.score)[0];
    let choice = this.transfer ? cross : own;
    if (this.tree) {
      for (const x of candidates) {
        const h = x.j && this.echo(x.j, x.cmd);
        x.echo = h;
        x.rank = x.score + (x.veto ? 0 : this.tree.rank(h));
      }
      const best = candidates.toSorted((a, b) => b.rank - a.rank)[0];
      this.trace.tree.vote = {
        prior: choice.cmd,
        projected: best.cmd,
        before: choice.echo,
        after: best.echo,
      };
      if (this.tree.enabled) choice = best;
    }
    if (this.world) choice = this.world.rank(candidates, choice);
    this.trace.ballot = {
      candidates: candidates.length,
      local: own.cmd,
      projected: cross.cmd,
      adopted: choice.cmd,
      votes: candidates.filter((x) => x.analog?.response || x.analog?.expectation).length,
      vetoed: candidates.filter((x) => x.veto).length,
      projectedEvidence: cross.analog,
      localEvidence: own.analog,
    };
    return {
      id: choice.cmd,
      rule: choice.j?.q.id,
      peer: choice.plan,
      p: {
        command: choice.c,
        cost: choice.plan ? 2 : 1,
        support: 1,
        rule: 'investigate-role',
        program: choice.plan ? 'test/compare' : 'test/observe',
        operations: ['E01', 'E02'],
      },
    };
  }
  issue(b, cmd, candidate, run) {
    const t = this.trace;
    const matches = this.by.get(cmd) ?? [];
    const j =
      matches.find((j) => j.q.id === candidate?.rule) ??
      matches.find((j) => j.q.id === 'C28') ??
      matches.find((j) => j.follow) ??
      matches[0];
    if (this.tree) {
      const unique = new Map();
      for (const x of matches) {
        const h = this.echo(x, cmd);
        if (h && !unique.has(x.q.id)) unique.set(x.q.id, h);
      }
      t.tree.used = [...unique.values()];
      this.echo = undefined;
    }
    if (j) t.forecast = this.rate(j, cmd);
    const item = this.view.fresh.find((x) => key(x.c) === cmd);
    if (this.roles) t.roles = this.roles.issue(item?.e, cmd, run);
    if (this.world) t.world = this.world.issue(item?.e, cmd);
    if (item) {
      const context = b.o.frame_hash;
      const roles = run.rows('A04', {
        Présent: [[item.id, context]],
        Usage: [[item.id, cmd, context, this.changed.has(item.id) ? 'reactive' : 'unexplained']],
      });
      if (!roles.length) throw Error('Unbound object inquiry');
      t.role = {
        site: item.e.bbox,
        ink: item.e.palette_value,
        question: 'control-or-passive',
        premise: roles[0][3],
        peer: candidate?.peer,
        coherence: j?.q.id,
      };
      this.pending = item;
    }
    this.by = this.view = this.rate = undefined;
    return t;
  }
  review(b, next, effect, run, agenda, physical) {
    const t = this.trace,
      item = this.pending;
    this.pending = undefined;
    const r = {};
    if (this.world) r.world = this.world.review(b, next, effect, physical);
    if (this.roles) r.roles = this.roles.review(b, next, effect, r.world);
    this.tree?.review(t.tree.used, agenda.summary);
    if (effect !== 'credit') {
      const updated = new Set();
      let unknown = 0,
        changed = 0;
      for (const { e, label } of this.watch) {
        const [l, t, r, d] = e.bbox;
        if (next.rows[d]?.[r] === undefined) {
          unknown++;
          continue;
        }
        if (effect !== 'still' && e.mask.some(([x, y]) => b.rows[t + y][l + x] !== next.rows[t + y][l + x])) {
          changed++;
          updated.add(label);
        }
      }
      r.passive = { changed, stable: this.watch.length - changed - unknown, unknown };
      // An object can disappear or split. Reopen a question on the
      // changed locus, without assuming identity across the two masks.
      if (effect === 'change')
        for (const e of next.o.entities ?? []) {
          const [l, t] = e.bbox;
          if (e.mask.some(([x, y]) => b.rows[t + y]?.[l + x] !== next.rows[t + y]?.[l + x]))
            updated.add(stamp(e));
        }
      if (updated.size) this.changed = updated;
    }
    this.watch = undefined;
    const f = t.forecast;
    if (f?.response && effect !== 'credit') {
      const score = evidence(f.response);
      if (score !== 0) {
        const predicted = score > 0 ? 'change' : 'still';
        const wrong = run.ask('K02', {
          Observé: [['input', effect]],
          Défini: [['analog', 'input']],
          Permis: [['analog', 'input', predicted]],
        })[1].rows.length;
        r.response = wrong ? 'miss' : 'hit';
        if (wrong) this.rejected.add(f.signature);
      }
    }
    for (const [id, h] of Object.entries(agenda.summary)) {
      if (h.against && !h.support) this.errors.set(id, 1 + (this.errors.get(id) ?? 0));
      else if (h.support && !h.against) this.errors.delete(id);
    }
    if (item && effect !== 'credit') {
      const cmd = key(item.c),
        e = item.e;
      this.tried.add(b.o.frame_hash + '/' + item.id);
      this.tried.add('control/' + cmd);
      const footprint = e.mask.map(([i, j]) => [i + e.bbox[0], j + e.bbox[1]]);
      if (footprint.some(([x, y]) => next.rows[y]?.[x] === undefined)) {
        r.role = 'missing';
        return r;
      }
      const local = footprint.some(([x, y]) => next.rows[y][x] !== b.rows[y][x]);
      r.role = local ? 'local-response' : effect === 'change' ? 'elsewhere' : 'no-response';
      const binding = run.rows('C05', { Instance: [[cmd, 'pointed']], Effet: [[cmd, r.role]] });
      const before = this.gestureLog.get(b.o.frame_hash);
      if (before && before.cmd !== cmd && before.local !== local) {
        const [yes, no] = local ? [cmd, before.cmd] : [before.cmd, cmd];
        r.contrast = !!run.rows('M02', {
          Pos: [[yes]],
          Neg: [[no]],
          MêmeContexte: [[yes, no]],
          MêmeFacteur: [],
        }).length;
      }
      this.gestureLog.set(b.o.frame_hash, { cmd, local });
      if (binding.some(([, value]) => value === 'local-response')) this.touched.add(item.id);
    }
    return r;
  }
}
