// Receive-only telemetry in the anonymous child. Method names and the
// operations declared on a vote are not counted as library executions.
const counts = (xs = []) => {
  const out = {};
  for (const k of xs) out[k] = 1 + (out[k] ?? 0);
  return out;
};

export function meter() {
  const decisions = [];
  const start = process.cpuUsage();
  let pending, previous, knowledge;
  return {
    event(kind, v) {
      if (kind === 'knowledge') knowledge = v;
      if (kind === 'pilot') {
        if (pending) throw Error('Overlapping decisions');
        const lib = v.library;
        const q = lib?.agenda;
        pending = {
          ...(v.modeling?{modeling:structuredClone(v.modeling)}:{}),
          ...(v.restoration?{restoration:structuredClone(v.restoration)}:{}),
          ticket: v.ticket, source: v.source, strategy: v.strategy, prediction: !!v.prediction,
          reference: v.reference, localSource: v.localSource,
          ...(v.induction?.contactChoice ? { contactChoice: structuredClone(v.induction.contactChoice) } : {}),
          ...(v.induction?.reaction ? { reaction: structuredClone(v.induction.reaction) } : {}),
          ...(v.analogy ? { analogy: structuredClone(v.analogy) } : {}),
          ...(v.exchange ? { exchange: structuredClone(v.exchange) } : {}),
          ...(lib ? {
            ...(lib.matches?{matches:structuredClone(lib.matches)}:{}),
            calls: counts(lib.calls), beforeArbitration: counts(lib.calls?.slice(0,lib.decisionStart)),
            priorReview: counts(lib.review), revised: !!lib.changed,
            ...(q ? {
              checks: q.checked, triggered: q.fired, issued: q.issued, bound: q.covered,
              ...(q.trajectory?.vote ? {routePrior:structuredClone({
                choice:q.kind,locked:q.trajectory.locked,trail:q.trajectory.trail,
                ...q.trajectory.vote,
              })} : {}),
              informative: q.informative, deferred: q.deferred,
            } : {}),
          } : {}),
        };
      }
      if (kind === 'result') {
        if (!pending || pending.ticket !== v.ticket) throw Error('Return without its own prediction');
        pending.outcome = v.outcome;
        pending.after = v.after;
        if(v.modelReceipt)pending.modelReceipt=structuredClone(v.modelReceipt);
        if (v.exchange) {
          if (pending.exchange?.seq !== v.exchange.seq) throw Error('Unpaired exchange receipt');
          pending.receipt = v.exchange;
        }
        // A landing or composed action can bypass the controller. Do not
        // count a controller receipt still present from a previous step.
        if (pending.calls && v.validation && v.validation !== previous) {
          previous = v.validation;
          const { review, agenda } = previous;
          pending.review = counts(review);
          pending.checkedAfter = counts(agenda?.calls);
          pending.refutation = agenda?.changeRefuted;
        }
        decisions.push(pending);
        pending = undefined;
      }
    },
    close() {
      if (pending) throw Error('Missing return');
      return { cpu: process.cpuUsage(start), peakKiB: process.resourceUsage().maxRSS, decisions, knowledge };
    },
  };
}
