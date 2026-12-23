export const point = ([x, y]) => ({ action_ref: 'ACTION6', data: { x, y } });
export const move = (i) => ({ action_ref: 'ACTION' + i, data: {} });
export const only = (board, allowed, required = allowed) =>
  board.o.available_action_refs.every((s) => allowed.includes(s.slice(6))) &&
  [...required].every((i) => board.o.available_action_refs.includes('ACTION' + i));
export const groups = (arr, key = (x) => x) => [...Map.groupBy(arr, key)];
export const mode = (arr, key) => groups(arr, key).sort((a, b) => b[1].length - a[1].length)[0]?.[0];
export const same = (x, y) => x.length === y.length && x.every((v, i) => v === y[i]);
export const coords = (w, h) => Array.from({ length: w * h }, (_, i) => [i % w, Math.floor(i / w)]);
export const range = (n) => Array.from({ length: n }, (_, i) => i);
