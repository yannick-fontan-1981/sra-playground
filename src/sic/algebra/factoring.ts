import { checkBudget } from './relations.ts';
import type { Word } from './behavior.ts';

export type Interaction = { word: Word; outputs: Word; receipt: string };
type Answer = { value: string; source: string };
type Account = { selector: string; parts: number; table: Map<string, Answer> };

// Candidate decompositions of a single large history. A selector would
// advance focus cyclically, leaving one independent history per process.
// Retain all consistent decompositions. An unmeasured local history does
// not acquire a response merely because another process has one.
function* local(word: Word, selector: string, parts: number) {
  const histories = Array.from({ length: parts }, () => [] as string[]);
  let focus = 0;
  for (const symbol of word) {
    if (symbol === selector) {
      yield JSON.stringify([focus, selector]);
      focus = (focus + 1) % parts;
    } else {
      histories[focus]!.push(symbol);
      yield JSON.stringify([focus, histories[focus]]);
    }
  }
}
export function factorHistories(data: readonly Interaction[], maxParts: number, limit: number) {
  checkBudget(limit);
  checkBudget(maxParts);
  if (maxParts < 1 || maxParts > 128) throw new RangeError('Invalid number of processes');
  const accounts: Account[] = [],
    receipts = new Set<string>(),
    inputs = new Set<string>();
  let work = 0;
  for (const row of data) {
    if (
      !row.receipt ||
      receipts.has(row.receipt) ||
      row.word.length !== row.outputs.length ||
      !row.word.every(Boolean) ||
      !row.outputs.every((x) => typeof x === 'string')
    )
      throw new TypeError('Invalid observed trajectory');
    receipts.add(row.receipt);
    for (const action of row.word) inputs.add(action);
  }
  for (const selector of inputs) {
    next: for (let parts = 1; parts <= maxParts; parts++) {
      const table = new Map<string, Answer>(),
        used = new Set<number>();
      for (const { word, outputs, receipt } of data) {
        let i = 0,
          focus = 0;
        for (const key of local(word, selector, parts)) {
          if (work === limit) return { status: 'incomplete', work } as const;
          work++;
          const value = outputs[i]!,
            old = table.get(key);
          if (old && old.value !== value) continue next;
          if (!old) table.set(key, { value, source: receipt });
          if (word[i] === selector) focus = (focus + 1) % parts;
          else used.add(focus);
          i++;
        }
      }
      if (used.size === parts) accounts.push({ selector, parts, table });
    }
  }
  const models = accounts.map(({ selector, parts, table }) => ({ selector, parts, entries: table.size }));
  const predict = (word: Word) => {
    const outputs: string[] = [],
      sources = new Set<string>();
    const projections = accounts.map((a) => local(word, a.selector, a.parts));
    for (let i = 0; i < word.length; i++) {
      const answers = accounts.map((a, j) => a.table.get(projections[j]!.next().value!));
      if (!answers.length || answers.some((x) => !x)) return { status: 'unknown', at: i } as const;
      if (answers.some((x) => x!.value !== answers[0]!.value))
        return { status: 'disagreement', at: i } as const;
      for (const a of answers) sources.add(a!.source);
      outputs.push(answers[0]!.value);
    }
    return { status: 'forecast', outputs, sources: [...sources] } as const;
  };
  return { status: 'complete', models, predict, work } as const;
}
