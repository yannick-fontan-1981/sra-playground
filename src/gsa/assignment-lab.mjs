// Infer a hidden ordering from labelled trials. Work in the space of
// assignments of the currently visible tokens, never in screen order
// after a click (the remaining supply can compact to fill a gap).
import { parts } from './causal-relations.mjs';
function strips(rows) {
  const lines = new Map();
  for (const p of parts(rows)) {
    if (p.w !== p.h || p.w < 3 || p.w > 9 || p.size !== p.w * p.w) continue;
    const id = p.w + '/' + p.y;
    if (!lines.has(id)) lines.set(id, []);
    lines.get(id).push(p);
  }
  return [...lines.values()]
    .map((a) => a.sort((x, y) => x.x - y.x))
    .filter((a) => a.length >= 2 && a.length <= 9 && a.every((t, i) => t.x === a[0].x + i * (a[0].w + 1)))
    .sort((a, b) => a[0].y - b[0].y);
}
function assignment(rows) {
  const lines = strips(rows),
    fits = [];
  for (const bins of lines)
    for (const stock of lines) {
      if (stock[0].y <= bins[0].y || stock[0].y - bins[0].y > bins[0].w * 3) continue;
      if (
        stock[0].x !== bins[0].x ||
        stock[0].w !== bins[0].w ||
        stock.length < bins.length ||
        stock.length > 8
      )
        continue;
      const tones = stock.map((t) => t.ink);
      if (
        new Set(tones).size !== tones.length ||
        new Set(bins.map((t) => t.ink)).size !== 1 ||
        tones.includes(bins[0].ink)
      )
        continue;
      const references = lines.filter(
        (a) =>
          a[0].y < bins[0].y &&
          a.length === bins.length &&
          a.every((p, i) => p.w === bins[i].w && p.x === bins[i].x && p.ink === a[0].ink),
      );
      if (references.length !== 1) continue;
      const target = references[0];
      const mid = (p) => [p.x + (p.w >> 1), p.y + (p.h >> 1)];
      fits.push({
        target: target.map(mid),
        stock: stock.map(mid),
        bins: bins.map(mid),
        blank: bins[0].ink,
        tones,
        background: rows[0][0],
        w: bins[0].w,
        header: target[0].ink,
      });
    }
  return fits.length === 1 ? fits[0] : undefined;
}
export function assignments(stock, arity, repeat = false) {
  const out = [];
  function visit(prefix, rest) {
    if (prefix.length === arity) {
      out.push(prefix);
      return;
    }
    const used = new Set();
    for (let i = 0; i < rest.length; i++) {
      const t = rest[i];
      if (used.has(t)) continue;
      used.add(t);
      visit([...prefix, t], repeat ? rest : [...rest.slice(0, i), ...rest.slice(i + 1)]);
    }
  }
  visit([], stock);
  return out;
}
export function annotate(option, guess) {
  let n = 0;
  let used = 0;
  for (let i = 0; i < guess.length; i++) if (guess[i] === option[i]) used |= 1 << i;
  for (let i = 0; i < guess.length; i++) {
    n *= 3;
    if (option[i] === guess[i]) {
      n += 2;
      continue;
    }
    for (let j = 0; j < option.length; j++)
      if (!(used & (1 << j)) && guess[i] === option[j]) {
        n++;
        used |= 1 << j;
        break;
      }
  }
  return n;
}
// Minimise the largest remaining equivalence class, then the expected
// size of the posterior. A tied candidate can itself finish the task.
export function discriminate(possible, domain) {
  if (possible.length <= 2 || possible.length === domain.length) return possible[0];
  let best,
    max = Infinity,
    mean = Infinity;
  const maybe = new Set(possible);
  const stride = Math.max(1, Math.ceil(domain.length / 480));
  const candidates = new Set([...possible.slice(0, 180), ...domain.filter((_, i) => i % stride === 0)]);
  for (const guess of candidates) {
    const blocks = new Map();
    let worst = 0,
      loss = 0;
    for (const option of possible) {
      const key = annotate(option, guess),
        n = blocks.get(key) ?? 0;
      blocks.set(key, n + 1);
      loss += 2 * n + 1;
      worst = Math.max(worst, n + 1);
      if (worst > max) break;
    }
    if (
      worst < max ||
      (worst === max && (loss < mean || (loss === mean && maybe.has(guess) && !maybe.has(best))))
    ) {
      best = guess;
      max = worst;
      mean = loss;
    }
  }
  return best;
}
const get = (rows, [x, y]) => rows[y]?.[x];
function evidence(m, rows, guess) {
  const lines = strips(rows);
  const line = lines.find(
    (a) =>
      a[0].y > m.target[0][1] &&
      a[0].y < m.bins[0][1] - m.w &&
      a.length === guess.length &&
      a.every((p, i) => p.ink === guess[i] && p.x + (p.w >> 1) === m.bins[i][0]),
  );
  if (!line) return;
  let tag = 0;
  const labels = [];
  for (const [i, p] of line.entries()) {
    const exact = get(rows, m.target[i]) === guess[i];
    const framed = rows[p.y - 1]?.[p.x + (p.w >> 1)] !== m.background;
    tag = 3 * tag + (exact ? 2 : framed ? 1 : 0);
    labels.push(exact ? 'fixed' : framed ? 'displaced' : 'absent');
  }
  return { tag, labels };
}
export class AssignmentLab {
  boundary() {
    this.done = false;
    this.repeat = this.fresh ? false : !!this.lastRepeat;
    this.model = undefined;
    this.history = [];
    this.path = [];
    this.ref = undefined;
  }
  propose(b) {
    if (this.done || !['ACTION5', 'ACTION6'].every((d) => b.o.available_action_refs.includes(d))) return;
    if (!this.model) {
      const m = assignment(b.rows);
      if (!m) {
        this.done = true;
        return;
      }
      if (m.tones.length ** m.bins.length > 160000) {
        this.done = true;
        return;
      }
      this.model = m;
      this.domain = assignments(m.tones, m.bins.length, this.repeat);
      this.possible = this.domain;
    }
    const m = this.model;
    if (this.ref && this.ref !== b.o.observation_ref) {
      this.done = true;
      return;
    }
    if (!this.path.length) {
      if (m.bins.length + 1 > b.left || !this.possible.length) {
        this.done = true;
        return;
      }
      const guess = !this.history.length
        ? m.tones.slice(0, m.bins.length)
        : discriminate(this.possible, this.domain);
      const supply = m.tones.slice();
      this.guess = guess;
      for (const [i, t] of guess.entries()) {
        const k = supply.indexOf(t);
        if (k === -1) {
          this.done = true;
          return;
        }
        const [x, y] = m.stock[k];
        if (!this.repeat) supply.splice(k, 1);
        this.path.push({ i, command: { action_ref: 'ACTION6', data: { x, y } }, stock: supply.slice() });
      }
      this.path.push({ command: { action_ref: 'ACTION5', data: {} } });
    }
    const t = this.path[0];
    const record = {
      laws: [this.repeat ? 'renewed supply' : 'finite supply', 'fixed or displaced or absent'],
      objective: this.possible.length === 1 ? 'commit' : 'partition',
      candidates: this.possible.length,
      guess: this.guess,
      forecast: this.path.map(({ command }) =>
        command.action_ref === 'ACTION6' ? [command.data.x, command.data.y] : 5,
      ),
      history: this.history.slice(-2),
      prior: this.lastRepeat != null && !this.fresh,
    };
    return {
      rule: 'assignment-revision',
      command: t.command,
      cost: this.path.length,
      support: 24,
      operations: ['Q04', 'R03'],
      induction: { revision: record },
      test: (after) => {
        this.ref = after.o.observation_ref;
        this.path.shift();
        if (t.stock) {
          if (
            !this.fixed &&
            t.i === 0 &&
            !this.history.length &&
            get(after.rows, m.bins[0]) === this.guess[0]
          ) {
            const renewed = m.tones.every((v, i) => get(after.rows, m.stock[i]) === v);
            const finite =
              m.tones.slice(1).every((v, i) => get(after.rows, m.stock[i]) === v) &&
              get(after.rows, m.stock.at(-1)) === m.background;
            if (renewed === finite) {
              this.done = true;
              return false;
            }
            this.lastRepeat = renewed;
            if (this.repeat !== renewed) {
              this.repeat = renewed;
              this.domain = assignments(m.tones, m.bins.length, renewed);
              this.possible = this.domain;
              const next = m.tones.slice();
              if (!renewed) next.shift();
              for (const item of this.path.filter((a) => a.stock)) {
                const j = next.indexOf(this.guess[item.i]);
                const [x, y] = m.stock[j];
                item.command.data = { x, y };
                if (!renewed) next.splice(j, 1);
                item.stock = next.slice();
              }
              return false;
            }
          }
          const ok =
            get(after.rows, m.bins[t.i]) === this.guess[t.i] &&
            t.stock.every((a, i) => get(after.rows, m.stock[i]) === a);
          if (!ok) this.done = true;
          return ok;
        }
        const seen = evidence(m, after.rows, this.guess);
        if (!seen) {
          this.done = true;
          return false;
        }
        const kept = this.possible.filter((option) => annotate(option, this.guess) === seen.tag);
        this.history.push({
          guess: this.guess,
          labels: seen.labels,
          from: this.possible.length,
          to: kept.length,
        });
        if (!kept.length || kept.length === this.possible.length || this.fixed) {
          this.done = true;
          return false;
        }
        this.possible = kept;
        return true;
      },
    };
  }
}
