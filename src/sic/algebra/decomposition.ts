import { viableSuffix, type Limits } from '../inner-voice-viability.ts';
import { simulate, type Machine, type Word } from './behavior.ts';
import type { Operator } from './regression.ts';

export type Method = { task: string; requires: Word; steps: Word; ensures: Word };
type State = { facts: Word; pending: readonly (string | Word)[] };
// Methods add obligations, never facts. Only primitive effects can discharge
// them. The budget counts decomposition and verification as well as gestures.
export function decompose(
  known: Word,
  tasks: Word,
  operators: readonly Operator[],
  methods: readonly Method[],
  limit: Limits,
) {
  const start: State = { facts: [...new Set(known)].sort(), pending: tasks };
  const search = viableSuffix<State, string | null>(
    start,
    {
      key: (s) => JSON.stringify([s.facts, s.pending]),
      goal: (s) => !s.pending.length,
      rank: (s) => s.pending.length,
      *expand({ facts, pending }) {
        const [next, ...tail] = pending,
          holds = (xs: Word) => xs.every((x) => facts.includes(x));
        if (next === undefined) return;
        if (typeof next !== 'string') {
          if (holds(next)) yield { command: null, cost: 1, after: { facts, pending: tail } };
          return;
        }
        for (const m of methods)
          if (m.task === next && holds(m.requires)) {
            yield { command: null, cost: 1, after: { facts, pending: [...m.steps, m.ensures, ...tail] } };
          }
        for (const op of operators)
          if (op.id === next && holds(op.needs)) {
            const result = new Set(facts);
            for (const f of op.removes ?? []) result.delete(f);
            for (const f of op.adds) result.add(f);
            yield { command: op.id, cost: 1, after: { facts: [...result].sort(), pending: tail } };
          }
      },
    },
    limit,
  );
  return { ...search, commands: search.path.flatMap((t) => (t.command === null ? [] : [t.command])) };
}

// Equality under an explicit observation language. Compare every machine
// state, not only reset, and require the same hidden continuation.
export function interchangeable(machine: Machine, a: Word, b: Word, silent: ReadonlySet<string>) {
  if (!machine.states.length) return;
  const visible = (out: Word) => JSON.stringify(out.filter((v) => !silent.has(v)));
  for (const i of machine.states.keys()) {
    const x = simulate(machine, a, i),
      y = simulate(machine, b, i);
    if (!x || !y || !machine.states[x.state] || !machine.states[y.state]) return;
    if (x.state !== y.state || visible(x.outputs) !== visible(y.outputs)) return false;
  }
  return true;
}
