// Separate local ablation. Only the contact search is intercepted, in this
// diagnostic process. Leave routes, ordering, perceptions and budgets unchanged.
if (process.env.AN168_RETURN_CONTROL === '1' && process.env.I1_ARM === 'active') {
  const { ContactSearch } = await import('../../../../../src/gsa/reachable.mjs');
  const observe = ContactSearch.prototype.observe;
  ContactSearch.prototype.observe = function (...args) {
    const result = observe.apply(this, args);
    if (this.model?.retry) this.model.retry = undefined;
    return result;
  };
}
