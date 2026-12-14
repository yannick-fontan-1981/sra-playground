import { preferredOrder } from '../../../../src/sic/inner-voice-order-evidence.ts';
import assert from 'node:assert/strict';
const channel = (a) => (a.data ? 'point' : 'key');
export function judge() {
  const memory = preferredOrder(),
    lastFull = new Map(),
    lastPartial = new Map();
  return ({ level, actions, sizes, initial, code }) => {
    const [a, b] = sizes[0] <= sizes[1] ? [0, 1] : [1, 0];
    const scope = [
      channel(actions[a]),
      channel(actions[b]),
      sizes[0] === sizes[1] ? 'equal' : 'ordered',
    ].join('/');
    const { choice, witness } = memory.choose(scope, level);
    const before = {
      scope,
      order: [a, b],
      choice,
      direct: 'small',
      informed: lastFull.get(scope) ?? 'small',
      partial: lastPartial.get(scope) ?? 'small',
      ...(witness ? { witness } : {}),
    };
    return {
      before,
      receive({ retained, after }) {
        const counts = [retained[a], retained[b]];
        const refs = [a, b].map((i) => [code, level, initial.hash, i, after[i].hash].join('/'));
        for (const row of counts)
          assert.ok(row.length === sizes.length && row.every((v, i) => v >= 0 && v <= sizes[i]));
        const success = (row) => row.every((v, i) => v === sizes[i]);
        const outcomes = { small: success(counts[0]), large: success(counts[1]) };
        if (outcomes.small !== outcomes.large) lastFull.set(scope, outcomes.small ? 'small' : 'large');
        const update = memory.observe({ scope, level, counts, refs });
        if (update.order) lastPartial.set(scope, update.order);
        return { outcomes, update };
      },
    };
  };
}
