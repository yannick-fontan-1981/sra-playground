// A resettable experiment yields the visible result after *each* command.
// Histories are merged only while their responses to all suffix tests agree.
// The closure is conjectural outside the explicitly checked depth.
import { checkBudget } from './relations.ts';
import { immutableJson } from '../../logos-engine/canonical.ts';
export type Word = readonly string[];
export type Observation = { receipt: string; outputs: readonly (string | null)[] };
export type Machine = {
  inputs: Word;
  suffixes: readonly Word[];
  states: readonly {
    history: Word;
    edges: readonly { input: string; output: string; next: number; receipt: string }[];
  }[];
};
type Limits = { depth: number; states: number; experiments: number; actions: number; work: number };
type Revision = { before: number; word: Word; observed: string; predicted: string };
type Entry = { receipt: string; outputs: Word };
const key = (word: Word) => JSON.stringify(word);
const stop = Symbol('stop');
type Failure = 'budget' | 'unknown' | 'contradiction' | 'states';

export function simulate(machine: Machine, word: Word, start = 0) {
  let state = start;
  const outputs: string[] = [],
    sources: string[] = [];
  if (!machine.states[start]) return;
  for (const input of word) {
    const edge = machine.states[state]?.edges.find((e) => e.input === input);
    if (!edge) return;
    outputs.push(edge.output);
    sources.push(edge.receipt);
    state = edge.next;
  }
  return { state, outputs, sources };
}

export function discoverBehavior(inputs: Word, experiment: (word: Word) => Observation, limits: Limits) {
  for (const n of Object.values(limits)) checkBudget(n);
  if (
    !inputs.length ||
    !inputs.every((x) => typeof x === 'string' && x.length > 0) ||
    new Set(inputs).size !== inputs.length ||
    !limits.states ||
    !limits.depth
  )
    throw new TypeError('Missing experiment domain');
  const memory = new Map<string, Entry>(),
    receipts = new Set<string>();
  const prefixes: Word[] = [[]],
    suffixes: Word[] = inputs.map((x) => [x]),
    revisions: Revision[] = [];
  let actions = 0,
    work = 0,
    failure: Failure = 'budget';
  const metrics = () => ({ actions, experiments: receipts.size, work });
  const halt = (reason: Failure): never => {
    failure = reason;
    throw stop;
  };
  const spend = () => {
    if (work >= limits.work) halt('budget');
    work++;
  };
  const observe = (word: Word): Entry => {
    spend();
    const prior = memory.get(key(word));
    if (prior) return prior;
    if (receipts.size >= limits.experiments || word.length > limits.actions - actions) halt('budget');
    actions += word.length;
    const { receipt, outputs } = experiment(Object.freeze(word.slice()));
    if (!receipt || receipts.has(receipt) || outputs.length !== word.length)
      throw new TypeError('Invalid experiment receipt');
    receipts.add(receipt);
    if (outputs.some((x) => typeof x !== 'string')) halt('unknown');
    const answers = outputs as Word;
    for (let i = 1; i <= word.length; i++) {
      const id = key(word.slice(0, i)),
        existing = memory.get(id);
      if (existing) {
        if (existing.outputs[i - 1] !== answers[i - 1]) halt('contradiction');
      } else memory.set(id, { receipt, outputs: answers.slice(0, i) });
    }
    return memory.get(key(word))!;
  };
  const row = (prefix: Word) =>
    JSON.stringify(suffixes.map((test) => observe([...prefix, ...test]).outputs.slice(prefix.length)));
  const separate = (a: Word, b: Word) =>
    suffixes.find(
      (test) =>
        key(observe([...a, ...test]).outputs.slice(a.length)) !==
        key(observe([...b, ...test]).outputs.slice(b.length)),
    );
  function close(): Machine {
    for (;;) {
      const representatives: Word[] = [],
        index = new Map<string, number>();
      for (const prefix of prefixes) {
        const signature = row(prefix);
        if (index.has(signature)) continue;
        if (representatives.length === limits.states) halt('states');
        index.set(signature, representatives.length);
        representatives.push(prefix);
      }
      let changed = false;
      outer: for (const s of prefixes) {
        const representative = representatives[index.get(row(s))!]!;
        for (const input of inputs) {
          const next = [...s, input],
            other = [...representative, input];
          if (s !== representative) {
            const witness = separate(next, other);
            if (witness) {
              suffixes.push([input, ...witness]);
              changed = true;
              break outer;
            }
          }
          if (!index.has(row(next))) {
            prefixes.push(next);
            changed = true;
            break outer;
          }
        }
      }
      if (changed) continue;
      const states = representatives.map((history) => ({
        history,
        edges: inputs.map((input) => {
          const next = [...history, input],
            reading = observe(next);
          return {
            input,
            output: reading.outputs.at(-1)!,
            next: index.get(row(next))!,
            receipt: reading.receipt,
          };
        }),
      }));
      return { inputs, states, suffixes: suffixes.slice() };
    }
  }
  // Depth-bounded conformance check, not an oracle for arbitrary programs.
  function counterexample(machine: Machine) {
    let level: Word[] = [[]];
    for (let depth = 1; depth <= limits.depth; depth++) {
      const more: Word[] = [];
      for (const prefix of level)
        for (const input of inputs) {
          const word = [...prefix, input];
          const observed = observe(word).outputs.at(-1)!,
            predicted = simulate(machine, word)!.outputs.at(-1)!;
          if (observed !== predicted) return { before: machine.states.length, word, observed, predicted };
          more.push(word);
        }
      level = more;
    }
  }
  try {
    for (;;) {
      const machine = close();
      const miss = counterexample(machine);
      if (!miss)
        return {
          status: 'consistent',
          machine: immutableJson(machine),
          testedDepth: limits.depth,
          revisions: immutableJson(revisions),
          ...metrics(),
        } as const;
      revisions.push(miss);
      for (let i = 1; i <= miss.word.length; i++) {
        const prefix = miss.word.slice(0, i);
        if (!prefixes.some((p) => key(p) === key(prefix))) prefixes.push(prefix);
      }
    }
  } catch (e) {
    if (e !== stop) throw e;
    return { status: 'incomplete', reason: failure as Failure, revisions, ...metrics() } as const;
  }
}
