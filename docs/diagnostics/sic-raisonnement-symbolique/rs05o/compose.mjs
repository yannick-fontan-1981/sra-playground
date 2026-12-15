import assert from 'node:assert/strict';
import { isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../../../../src/sic/resolution-language-en.ts';
const parse = (key) => key.split('|').map((part) => (part ? part.split(',').map(Number) : []));

export function forecast(projection, gates) {
  const [actor, start, end] = projection;
  const [a, b] = parse(start),
    [c, d] = parse(end);
  const movements = a.flatMap((from, i) => (from === c[i] ? [] : [{ piece: i, from, to: c[i] }]));
  const lost = b.filter((n) => !d.includes(n)),
    added = d.filter((n) => !b.includes(n));
  if (lost.length === 1 && added.length === 1) movements.push({ piece: null, from: lost[0], to: added[0] });
  let passage;
  for (const { cell, control, closedWhenPressed } of gates) {
    const now = c.includes(control) || d.includes(control);
    if (now !== (a.includes(control) || b.includes(control)) && !c.includes(cell) && !d.includes(cell)) {
      passage = { plate: control, gate: cell, open: now !== closedWhenPressed };
      break;
    }
  }
  return { movements, selected: start === end ? { id: actor, at: a[actor] } : undefined, passage };
}
export function render(item) {
  assert.ok(isReasoningClause(item.clause));
  const text = resolutionSentence(item.clause);
  assert.ok(text, JSON.stringify(item));
  return { field: item.field, sources: item.sources, text };
}
