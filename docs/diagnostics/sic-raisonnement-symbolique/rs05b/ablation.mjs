// Intervention de mesure, chargée uniquement par le banc d'essais Node.
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const mode = process.env.RS05B;
assert.ok(['témoin', 'complet', 'sans-bca', 'sans-voix', 'forme', 'sans-retour'].includes(mode));
const replace = (s, a, b) => {
  assert.equal(s.split(a).length, 2, a);
  return s.replace(a, b);
};
let loaded = false,
  bank = false;
registerHooks({
  load(url, context, next) {
    if (mode === 'sans-retour' && url.endsWith('/src/sic/public-input-exploration.ts')) {
      let s = readFileSync(new URL(url), 'utf8');
      s = replace(
        s,
        'compareProbeClasses(tied, candidates, local.transitions, source, lastChange)',
        'compareProbeClasses(tied, candidates, local.transitions, source, local.lastProbe05 ?? null)',
      );
      s = replace(
        s,
        'state.lastChange = destination === source ? null : { destination, action, evidence: after.observation_ref,',
        `state.lastProbe05 = index === 0 && proposal.testedControl ? {destination,action,evidence:after.observation_ref,
     response:{before:source,ref:before.observation_ref,control:proposal.testedControl}} : null;
    state.lastChange = destination === source ? null : { destination, action, evidence: after.observation_ref,`,
      );
      return { format: 'module-typescript', shortCircuit: true, source: s };
    }
    if (url.endsWith('/src/sic/coherence-probe.ts')) {
      loaded = true;
      let s = readFileSync(new URL(url), 'utf8');
      // Retirer la preuve ou les résultats de la déduction uniquement dans cette nouvelle voie.
      if (mode === 'témoin') s = replace(s, 'if (!change?.response', 'if (true || !change?.response');
      if (mode === 'sans-voix') s = replace(s, 'readable: !!destination', 'readable: false && !!destination');
      if (mode === 'sans-bca')
        s = replace(s, 'discriminatingTests(tied,forecasts)[0]', 'discriminatingTests(tied,[])[0]');
      if (mode === 'sans-retour') s = replace(s, "if (!verdict.propose.keep.includes('changed')) return;", '');
      if (mode === 'forme') {
        s = replace(s, "if (!verdict.propose.keep.includes('changed')) return;", '');
        s = replace(
          s,
          'const test = discriminatingTests(tied,forecasts)[0];',
          "const action = tied.find(match); const test = action ? {action,rule:'geometry',predictions:[]} : undefined;",
        );
      }
      return { format: 'module-typescript', shortCircuit: true, source: s };
    }
    if (url.endsWith('/scripts/compare-source100.mjs')) {
      bank = true;
      let s = readFileSync(new URL(url), 'utf8');
      s = replace(
        s,
        'const previous = board;\n      const plan =',
        `const previous = board;
      const choice05=agent.snapshot.proposal?.steps?.[pendingTicket.actionIndex]?.resolutionExplanation?.choice;
      pendingTicket={...pendingTicket,rs05:choice05?.facts?.comparison?.discrimination?{
        decision:choice05.facts.comparison.discrimination,criterion:choice05.criterion,
        proof:choice05.evidence,source:agent.snapshot.proposal.binding.observation_ref,
        selected:choice05.facts.target,alternative:choice05.facts.peer
      }:undefined};
      const plan =`,
      );
      s = replace(
        s,
        'executedTickets.push({level,decisionRevision',
        'executedTickets.push({rs05:pendingTicket.rs05,level,decisionRevision',
      );
      return { format: 'module', shortCircuit: true, source: s };
    }
    return next(url, context);
  },
});
process.on('exit', () => {
  assert.ok(loaded && bank);
});
