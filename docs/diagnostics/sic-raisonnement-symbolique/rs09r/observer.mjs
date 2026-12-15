import '../rs09o/observer.mjs';
import { appendFileSync } from 'node:fs';
const emit = globalThis.emitRetreat;
globalThis.emitRetreat = (p, order, index, o, command) => {
  emit(p, order, index, o, command);
  if (index || !p.local?.reactionRevision?.objection) return;
  const { objection } = p.local.reactionRevision;
  const choice = p.steps[0].resolutionExplanation.choice;
  appendFileSync(
    process.env.RS_WINDOW + '.revisions',
    JSON.stringify({
      order,
      index,
      command,
      source: o.observation_ref,
      proof: p.route_refs,
      objection,
      applied: !!choice.facts.objection,
      length: p.actions.length,
      projected: choice.facts.routeLength,
      clause: choice.clause,
    }) + '\n',
  );
};
