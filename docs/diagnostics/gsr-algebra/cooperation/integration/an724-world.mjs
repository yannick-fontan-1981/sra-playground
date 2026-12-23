import { hash } from './an313-receipts.mjs';
export const commands = ['a', 'b', 'c', 'd', 'use'];
export function worlds(seed) {
  const shuffle = (a, k) => [...a].sort((x, y) => hash([seed, k, x]).localeCompare(hash([seed, k, y])));
  const signals = shuffle(['one', 'two', 'three', 'four'], 'source');
  const other = shuffle(signals, 'target');
  const goals = shuffle(signals, 'task');
  function machine(map, condition) {
    return (h, r) => {
      const credit = r === 'use' && h.at(-2)?.effect === condition[0] && h.at(-1)?.effect === condition[1];
      return { role: r, effect: credit ? 'credit' : (map[commands.indexOf(r)] ?? 'neutral') };
    };
  }
  return {
    source: machine(signals, goals),
    same: machine(other, goals),
    shift: machine(other, goals.slice(2)),
    repeat: machine(other, [goals[0], goals[0]]),
    different: other.join() !== signals.join(),
  };
}
