// Independently prioritize operations which have no subsequent consumer.
// Same proposals and eligibility as the common policy.
await import('./native.mjs');
const choices = [];
globalThis.retentionOffer = (o, active, ready, unfinished) => {
  const pending = ready.map((b) => b.target),
    following = unfinished.filter((b) => !ready.includes(b)).map((b) => b.target);
  if (!pending.length || !following.length || active === null || pending.includes(active)) return ready;
  const index = ready.findIndex((b) => !following.includes(b.target));
  const chosen = index < 0 ? 0 : index;
  choices.push({ at: o.observation_ref, active, pending, following, chosen: pending[chosen] });
  return chosen ? [ready[chosen], ...ready.slice(0, chosen), ...ready.slice(chosen + 1)] : ready;
};
const audit = globalThis.experimentAudit;
globalThis.experimentAudit = () => ({ ...audit(), direct: choices });
