import { ResponseMemory } from './response-episode.mjs';
import { ObserverMemory } from './observer-method.mjs';
import { ObservationMemory } from './observation-episode.mjs';
import { PrincipleMemory, CriterionMemory } from './principle-episode.mjs';
import { ConditionalMemory } from './conditional-episode.mjs';
import { ReliabilityMemory } from './reliability-memory.mjs';
import { MethodMemory } from './method-memory.mjs';
import { induceProbe, signature } from './probe.mjs';
import { session, assess, choose } from './live.mjs';
import { Correspondence, Reduction } from './synthesis.mjs';
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
import { observationStream, evidenceRouter } from '../sic/gsa-catalog.mjs';
// Two distinct controls each responded in distinct contexts. A local model of
// clickable locations should no longer displace this established repertoire.
export function replicatedControls(run, history, mixed = true) {
  const effects = history.filter((h) => (mixed || h.features) && h.effect === 'change');
  if (effects.length < 4) return false;
  const witnesses = new Map();
  for (const { command, source } of effects) {
    if (!witnesses.has(command)) witnesses.set(command, new Set());
    const unique = witnesses.get(command);
    if (unique.size < 2) unique.add(source);
  }
  let replicated = 0;
  for (const [command, sources] of witnesses) {
    if (sources.size < 2) continue;
    const pairs = run.rows('Q01', { Affecte: [...sources].map((s) => [s, command]) });
    if (pairs.some(([a, b]) => a !== b) && ++replicated === 2) return true;
  }
  return false;
}
import { Expectations } from './expectations.mjs';
export function controller(active, protect = true, rank = true, mixed = true, mode, fold, checkpoint) {
  const methods = mode === 'investigate-responses' ? new ResponseMemory(checkpoint)
    : mode === 'investigate-observers' ? new ObserverMemory(checkpoint)
    : mode === 'investigate-observations' ? new ObservationMemory(checkpoint)
    : mode === 'investigate-criteria' ? new CriterionMemory(checkpoint)
    : mode === 'investigate-principles' ? new PrincipleMemory(checkpoint)
    : mode === 'investigate-calibrated' ? new ConditionalMemory(checkpoint)
    : mode === 'investigate-reliable' ? new ReliabilityMemory(checkpoint)
    : ['investigate-memory', 'investigate-analogy'].includes(mode) ? new MethodMemory(checkpoint) : undefined;
  let focus, shared;
  const semanticMemory = new Map(),
    roleMemory = new Map();
  let stream,
    evidence,
    trial,
    snapshot = {},
    blocked;
  function delta() {
    const counts = stream.counts();
    for (const [id, n] of Object.entries(evidence.counts())) counts[id] = (counts[id] ?? 0) + n;
    const ids = Object.entries(counts).flatMap(([id, n]) => Array(n - (snapshot[id] ?? 0)).fill(id));
    snapshot = counts;
    return ids;
  }
  const memory = new Correspondence(),
    reduction = new Reduction();
  let history = [],
    previous,
    run,
    forecast;
  return {
    methodCheckpoint() { return methods?.checkpoint(); },
    boundary() {
      focus = mode ? new Expectations(mode, fold, semanticMemory, roleMemory, methods) : undefined;
      if (active) {
        stream = observationStream();
        evidence = evidenceRouter();
        snapshot = {};
        blocked = new Set();
      }
      memory.boundary();
      reduction.boundary();
      history = [];
      previous = undefined;
    },
    share(world) { shared = world; },
    perceive(b) {
      return focus?.meaning?.world?.observe(b);
    },
    async propose(b, available, landmarks) {
      run = active ? session(rank,shared?.assignments,b.o.observation_ref) : undefined;
      if(run && shared?.access){
        const intervention=shared.access.propose(b,run,landmarks);
        if(intervention)return intervention;
      }
      if(run && available && shared?.navigation){
        const crossing=shared.navigation.propose(b,run);
        if(crossing)return crossing;
      }
      if (!available || !b.o.available_action_refs.includes('ACTION6')) return;
      return memory.predict(b, run) ?? (await reduction.predict(b, run));
    },
    arbitrate(b, p) {
      if (!run) return { p, trace: { program: p.program } };
      const source = b.o.frame_hash,
        command = key(p.command);
      forecast = assess(run, history, command, source, previous);
      const decisionStart = run.receipt().calls.length;
      let selected = p;
      if (
        (p.rule === 'repeat' || p.rule === 'contrast') &&
        forecast?.effect === 'still' &&
        (forecast.support >= 2 || blocked.has(command)) &&
        !forecast.conflict
      ) {
        const alternatives = b.inputs
          .filter(
            (c) =>
              key(c) !== command &&
              history.some((h) => h.command === key(c) && h.effect === 'change') &&
              !history.some((h) => h.command === key(c) && h.source === source),
          )
          .slice(0, 5);
        const proposals = alternatives.map((c, i) => {
          const model = assess(run, history, key(c), source, previous);
          return {
            id: 'p' + i,
            c,
            effect: model.effect === 'change' ? 'advance' : 'miss',
            model,
            for: [model.model],
            against: [],
            needs: ['effect'],
            have: ['effect'],
            cost: 1,
          };
        });
        const candidate = proposals.length && choose(run, b.o.observation_ref, proposals);
        if (candidate) {
          selected = {
            rule: 'revised-input',
            cost: 1,
            support: 1,
            operations: ['R01'],
            command: candidate.c,
            test: (next) => next.o.frame_hash !== source,
          };
          forecast = candidate.model;
        }
      }
      if (
        p.rule === 'frontier' &&
        p.command.action_ref === 'ACTION6' &&
        history.slice(-2).every((h) => h.effect === 'still') &&
        (!protect || (mixed && history.some((h) => h.probe)) || !replicatedControls(run, history, mixed))
      ) {
        const proposal = induceProbe(run, b, history, p.command);
        if (proposal) {
          selected = {
            rule: 'induced-probe',
            cost: 1,
            support: 1,
            operations: ['M01', 'G02'],
            command: proposal.c,
            test: (next) => next.o.frame_hash !== source,
          };
          forecast = undefined;
        }
      }
      const evaluation = focus?.choose(b, selected, forecast, run, shared?.research);
      if (evaluation) {
        if (key(evaluation.p.command) !== key(selected.command)) forecast = undefined;
        selected = evaluation.p;
      }
      trial = stream.predict(source, key(selected.command));
      const verdict = evidence.assess(trial);
      const review = delta();
      return {
        p: selected,
        trace: {
          ...run.receipt(),
          ...(evaluation ? { agenda: evaluation.trace } : {}),
          decisionStart,
          review,
          expected: trial.guess,
          state: verdict.state,
          forecast,
          program: selected.program,
          changed: key(selected.command) !== command,
        },
      };
    },
    feedback(b, p, next, won) {
      if (active) {
        const command = key(p.command);
        const outcome = won ? 'credit' : next.o.frame_hash === b.o.frame_hash ? 'still' : 'change';
        const verification = evidence.verify(trial, outcome);
        stream.observe(outcome);
        if (outcome === 'still' && verification?.survivors?.length) blocked.add(command);
        else blocked.delete(command);
        const reviewed = focus?.feedback(next, outcome);
        this.returned = { outcome, verification, review: delta(), ...(reviewed ? { agenda: reviewed } : {}) };
      }
      if (won) {
        p.victory?.();
        return;
      }
      const command = key(p.command),
        source = b.o.frame_hash;
      history.push({
        probe: p.rule === 'induced-probe',
        features: signature(b.rows, p.command),
        source,
        command,
        previous,
        effect: source === next.o.frame_hash ? 'still' : 'change',
      });
      previous = command;
    },
  };
}
