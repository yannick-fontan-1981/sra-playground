import { framedRows } from '../logos-engine/v6-coupled-displays.ts';
import type { NativeBox } from '../logos-engine/v6-native-types.ts';
const ratio = ([l, t, r, b]: NativeBox) => (r - l + 1) / (b - t + 1);
type Panel = Pick<NonNullable<ReturnType<typeof readDisplay>>, 'controls' | 'receivers' | 'initial'>;
const shape = ({ controls, receivers }: Panel) => [
  ratio(controls[0]!),
  ratio(receivers[0]!),
  Math.sign(receivers[0]![1] - controls[0]![1]),
];
import { readDisplay, panelValues } from '../sic/display-coupling.ts';
import { readCatalogue } from '../sic/visible-configuration-coverage.ts';
import {
  measureLogicCascade,
  readCascade,
  estimateGate,
  inferGates,
  type Cascade,
  type CascadeReading,
} from '../sic/logic-cascade.ts';
import { center, click, same, type Board, type Prediction } from './autonomous.ts';
import grammar from './methods.json' with { type: 'json' };

// The transferable variables are the order of visits to anonymous controls,
// never their paint, positions, commands, or a stored solution.
export function preference(fold: number, history: number[], options: number[], data = grammar) {
  if (!Number.isInteger(fold) || fold < 0 || !history.length || options.length < 2) return;
  const token = (past: number[], axis: number) =>
    axis === past.at(-1) ? 'stay' : past.includes(axis) ? 'return' : 'new';
  const prev = token(history.slice(0, -1), history.at(-1)!);
  const labels = options.map((axis) => token(history, axis));
  if (new Set(labels).size < 2) return;
  const groups = new Map<number, number[]>();
  for (const sample of data) {
    if (sample.group === fold) continue;
    const scores = groups.get(sample.group) ?? options.map(() => 0);
    const counts: Record<string, number | undefined> = sample.counts;
    labels.forEach((k, i) => (scores[i]! += counts[prev + '/' + k] ?? 0));
    groups.set(sample.group, scores);
  }
  const votes = options.map(() => 0),
    eligible: number[] = [];
  for (const [g, scores] of groups) {
    const total = scores.reduce((a, b) => a + b, 0);
    if (!total) continue;
    eligible.push(g);
    scores.forEach((v, i) => (votes[i]! += v / total));
  }
  if (eligible.length < 2 || new Set(votes).size < 2) return;
  const selected = votes.indexOf(Math.max(...votes));
  return { prior: prev, relation: labels[selected], eligible, axis: options[selected]! };
}
type Catalogue = NonNullable<ReturnType<typeof readCatalogue>>;
type Candidate = { axis: number; next: number[]; gain: number };
export class Experiments {
  private panel?: Panel;
  private signature?: number[];
  boundary() {
    if (this.panel && this.masks.size >= 2 && [...this.masks.values()].some(Boolean) && !this.stop)
      this.signature = shape(this.panel);
    this.panel = undefined;
    this.masks.clear();
    this.visited.clear();
    this.stop = false;
    this.history = [];
    this.cards = undefined;
    this.circuit = undefined;
    this.samples = [];
  }
  private recover(b: Board) {
    if (!this.signature) return;
    const rows = framedRows(b.o, b.rows);
    const options = rows.flatMap((controls) =>
      rows.flatMap((receivers) => {
        const initial = panelValues(b.rows, controls);
        if (controls === receivers || !initial || new Set(initial).size !== 1) return [];
        const proposal = { controls, receivers, initial: initial[0]! };
        return same(shape(proposal), this.signature) ? [proposal] : [];
      }),
    );
    return options.length === 1 ? options[0] : undefined;
  }
  private masks = new Map<number, number>();
  private visited = new Set<number>();
  private observePanel(b: Board): Prediction | undefined {
    const { controls, receivers, initial } = this.panel!;
    const before = panelValues(b.rows, controls),
      out = panelValues(b.rows, receivers);
    if (!before || !out || controls.length > 12 || receivers.length > 12 || new Set(out).size > 2) return;
    const encode = (v: number[]) => v.reduce((sum, c, i) => sum + (c !== initial ? 1 << i : 0), 0);
    const state = encode(before),
      lamps = encode(out);
    this.visited.add(state);
    const all = (1 << out.length) - 1;
    const unknown = controls.flatMap((_, i) => (this.masks.has(i) ? [] : [i]));
    const shortcuts = [] as { bits: number[]; goal: number }[];
    for (let mask = 1; mask < 1 << controls.length; mask++) {
      const bits = controls.flatMap((_, i) => (mask & (1 << i) ? [i] : []));
      if (bits.length > b.left || bits.some((i) => !this.masks.has(i)) || this.visited.has(state ^ mask))
        continue;
      const goal = bits.reduce((v, i) => v ^ this.masks.get(i)!, lamps);
      if (goal === 0 || goal === all) shortcuts.push({ bits, goal });
    }
    shortcuts.sort(
      (a, b) => Number(b.goal === all) - Number(a.goal === all) || a.bits.length - b.bits.length,
    );
    const plan = shortcuts[0];
    const options = plan?.bits ?? unknown;
    if (!options.length) {
      this.stop = true;
      return;
    }
    const proposal = this.fold === undefined ? undefined : preference(this.fold, this.history, options);
    const axis = proposal?.axis ?? options[0]!;
    const known = this.masks.get(axis);
    return {
      rule: known === undefined ? 'toggle-probe' : 'toggle-compose',
      command: click(center(controls[axis]!)),
      support: 8,
      cost: plan?.bits.length ?? 1,
      operations: ['R02', 'S03', 'F02'],
      induction: { kind: 'toggle', local: options[0], axis, proposal, options: options.length },
      test: (next) => {
        const c = panelValues(next.rows, controls),
          r = panelValues(next.rows, receivers);
        if (!c || !r || encode(c) !== (state ^ (1 << axis))) {
          this.stop = true;
          return false;
        }
        const mask = encode(r) ^ lamps;
        if (known !== undefined && known !== mask) {
          this.stop = true;
          return false;
        }
        this.masks.set(axis, mask);
        this.history.push(axis);
        return true;
      },
    };
  }
  private cards?: Catalogue;
  private circuit?: Cascade;
  private stop = false;
  private history: number[] = [];
  private samples: CascadeReading[] = [];
  private fold?: number;
  private secondary: boolean;
  constructor(fold?: number, secondary = false) {
    this.secondary = secondary;
    this.fold = fold;
  }
  predict(b: Board): Prediction | undefined {
    if (this.stop || !b.o.available_action_refs.includes('ACTION6')) return;
    if (this.panel) return this.observePanel(b);
    if (!this.cards && !this.circuit) {
      this.cards = readCatalogue(b.o, b.rows) ?? undefined;
      if (!this.cards) this.circuit = measureLogicCascade(b.o, b.rows) ?? undefined;
      if (!this.cards && !this.circuit) {
        this.panel ??= readDisplay(b.o, b.rows, null) ?? this.recover(b);
        if (!this.panel) {
          this.stop = true;
          return;
        }
        return this.observePanel(b);
      }
    }
    const cards = this.cards,
      layout = this.circuit;
    const boxes = cards?.factors.map((f) => f.box) ?? layout!.controls;
    const reading = layout ? readCascade(b.rows, layout) : undefined;
    if (layout && (!reading || boxes.length > 10)) {
      this.stop = true;
      return;
    }
    const cycles = cards?.factors.map((f) => f.values) ?? boxes.map(() => [0, 1]);
    const vector = (n: number) => boxes.map((_, i) => (n >> i) & 1);
    const current = cards?.current ?? vector(reading!.setting);
    if (cards && current.some((v, i) => v !== cards.factors[i]!.active)) return;
    if (reading && !this.samples.length) this.samples.push(reading);
    const visited = new Set(cards?.visited ?? this.samples.map((r) => vector(r.setting).join()));
    // Evaluate all unmet assignments. Shared controls are assigned once for
    // the entire network. Unknown gate functions remain competing hypotheses.
    const gates = layout?.gates.map((_, i) => inferGates(b.rows, layout, this.samples, i));
    const targets = cards
      ? cards.cards.map((c) => ({ values: c.values, utility: 1 }))
      : Array.from({ length: 1 << boxes.length }, (_, n) => {
          const values = vector(n),
            p = values.slice();
          for (const models of gates!) p.push(estimateGate(models, p));
          const ends = layout!.terminals?.map((t) => t.gate) ?? [layout!.terminal];
          return { values, utility: ends.reduce((a, t) => a * p[boxes.length + t]!, 1) };
        });
    const candidates: Candidate[] = [];
    for (const goal of targets) {
      if (visited.has(goal.values.join())) continue;
      const changes = goal.values.map((v, i) => {
        const cycle = cycles[i]!;
        return (cycle.indexOf(v) - cycle.indexOf(current[i]!) + cycle.length) % cycle.length;
      });
      const cost = changes.reduce((a, b) => a + b, 0);
      if (cost > b.left || !cost) continue;
      for (const [axis, n] of changes.entries())
        if (n) {
          const next = current.slice(),
            cycle = cycles[axis]!;
          next[axis] = cycle[(cycle.indexOf(next[axis]!) + 1) % cycle.length]!;
          const gain = goal.utility / (1 + 0.2 * (cost - 1)) + (visited.has(next.join()) ? 0 : 0.01);
          if (Number.isFinite(gain)) candidates.push({ axis, next, gain });
        }
    }
    candidates.sort((a, b) => b.gain - a.gain || a.axis - b.axis);
    const local = candidates[0];
    if (!local) {
      this.stop = true;
      return;
    }
    const tied = [...new Set(candidates.filter((c) => c.gain === local.gain).map((c) => c.axis))];
    const proposal = this.fold === undefined ? undefined : preference(this.fold, this.history, tied);
    // Independent tie-break by remaining adjacent, unvisited configurations.
    const widths = (state: number[]) =>
      cycles.reduce((count, cycle, k) => {
        const v = state.slice();
        v[k] = cycle[(cycle.indexOf(v[k]!) + 1) % cycle.length]!;
        return count + Number(!visited.has(v.join()));
      }, 0);
    const ordered =
      this.secondary && cards
        ? candidates
            .filter((c) => c.gain === local.gain)
            .sort((a, b) => widths(a.next) - widths(b.next) || b.axis - a.axis)
        : [];
    const chosen = ordered[0] ?? candidates.find((c) => c.axis === proposal?.axis) ?? local;
    const { axis, next } = chosen;
    return {
      rule: cards ? 'factor-coverage' : 'factor-circuit',
      cost: 1,
      support: 10,
      operations: ['R02', 'S03', 'F02'],
      induction: {
        kind: 'factors',
        proposal: ordered.length ? undefined : proposal,
        alternative: !!ordered.length,
        options: tied.length,
        local: local.axis,
        axis,
      },
      command: click(center(boxes[axis]!)),
      test: (after) => {
        this.history.push(axis);
        if (cards) {
          const seen = readCatalogue(after.o, after.rows);
          const ok =
            seen &&
            same(next, seen.current) &&
            same(
              cycles,
              seen.factors.map((f) => f.values),
            );
          if (!ok) {
            this.stop = true;
            return false;
          }
          this.cards = { ...seen, visited: [...new Set([...cards.visited, next.join()])] };
        } else {
          const seen = readCascade(after.rows, layout!);
          if (!seen || !same(vector(seen.setting), next)) {
            this.stop = true;
            return false;
          }
          this.samples.push(seen);
        }
        return true;
      },
    };
  }
}
