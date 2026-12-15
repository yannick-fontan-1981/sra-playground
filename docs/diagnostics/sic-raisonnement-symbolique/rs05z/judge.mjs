import { compareExperiments, reviseModels } from '../../../../src/sic/inner-voice-experiment-choice.ts';
const domain = ['both', 'small', 'large', 'neither'];
const orders = ['small', 'large'];
const channel = (a) => (a.data ? 'point' : 'key');
const key = (a, b, equal) => [channel(a), channel(b), equal ? 'equal' : 'ordered'].join('/');
const partition = (ids, order) => ({
  at: 2,
  yes: ids.filter((h) => h === 'both' || h === order),
  no: ids.filter((h) => h !== 'both' && h !== order),
});
export function judge() {
  const memory = new Map();
  return function prepare(first, other, actions) {
    const [a, b] = first <= other ? [0, 1] : [1, 0];
    const scope = key(actions[a], actions[b], first === other);
    const context = memory.get(scope) ?? { ids: domain, refs: [], recent: 'small' };
    const options = orders.map((id) => ({ id, cost: 2, tests: [partition(context.ids, id)] }));
    const choice = context.ids.length ? compareExperiments(context.ids, options).selected : undefined;
    const before = {
      scope,
      order: [a, b],
      prior: context.ids,
      refs: context.refs,
      choice: choice ?? null,
      direct: 'small',
      informed: context.recent,
    };
    return {
      before,
      receive(success, receipts) {
        const outcomes = { small: success[a], large: success[b] };
        let ids = context.ids;
        const witnesses = [];
        for (const name of orders) {
          if (!ids.length) break;
          const receipt = receipts[name === 'small' ? a : b];
          const update = reviseModels(
            ids,
            partition(ids, name),
            receipt.before,
            receipt.after,
            outcomes[name],
          );
          if (!update.measured) throw Error('No measurement');
          ids = update.remaining;
          witnesses.push({ name, ...receipt, verdicts: update.verdicts });
        }
        const recent =
          outcomes.small === outcomes.large ? context.recent : outcomes.small ? 'small' : 'large';
        memory.set(scope, { ids, refs: [...context.refs, ...receipts.map((t) => t.after)], recent });
        return { outcomes, remaining: ids, conflict: !!context.ids.length && !ids.length, witnesses };
      },
    };
  };
}
