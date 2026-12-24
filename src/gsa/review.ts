import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
import type { Board, Prediction } from './autonomous.ts';
// A prediction about one transition does not assert that every edge
// is passable. Share negative credit only across matching conditions.
export function refutationKey(p: Pick<Prediction,'rule'|'condition'>) {
  return p.condition===undefined?p.rule:JSON.stringify([p.rule,p.condition]);
}
// Keep a separate count of silent actions and explicit falsifications.
// A displacement or a changed observation terminates the silent run.
export class Review {
  silent = 0;
  refutations = 0;
  private failed = new Set<string>();
  private tested = new Set<string>();
  observe(before: Board, next: Board, p: Prediction, ok: boolean | undefined) {
    const here = before.o.frame_hash;
    this.tested.add(here + '/' + key(p.command));
    if (ok === false) {
      this.failed.add(refutationKey(p));
      this.refutations++;
    }
    if (here !== next.o.frame_hash || ok === true) this.silent = 0;
    else this.silent++;
  }
  priority(p: Prediction) {
    return this.failed.has(refutationKey(p)) ? -Math.min(2, this.refutations) : 0;
  }
  // Protect a reserved experiment after a run of failures only when there
  // is no admissible specialist. On an inert image, try a distinct shape.
  probe(b: Board, p: Prediction): Prediction | undefined {
    if (
      this.silent < 4 ||
      this.refutations < 1 ||
      p.rule !== 'frontier' ||
      p.command.action_ref !== 'ACTION6'
    )
      return;
    const boxes = b.o.entities.filter((e) => e.mask.length >= 4 && e.mask.length < 256);
    const options = new Map<string, typeof boxes>();
    for (const e of boxes) {
      const [l, t, r, u] = e.bbox,
        shape = [r - l, u - t, e.mask.length].join();
      const group = options.get(shape) ?? [];
      group.push(e);
      options.set(shape, group);
    }
    for (const group of [...options.values()]
      .filter((g) => g.length > 1)
      .sort((a, b) => b.length - a.length)) {
      for (const e of group) {
        const cmd = b.inputs.find(
          (c) => c.action_ref === 'ACTION6' && e.mask.some(([x, y]) => c.data.x === x && c.data.y === y),
        );
        if (!cmd || this.tested.has(b.o.frame_hash + '/' + key(cmd))) continue;
        if (key(cmd) === key(p.command)) return;
        return {
          rule: 'repair-probe',
          command: cmd,
          cost: 1,
          support: 1,
          operations: ['C01', 'L08'],
          induction: {
            kind: 'repair',
            silent: this.silent,
            refutations: this.refutations,
            prior: key(p.command),
          },
        };
      }
    }
  }
}
