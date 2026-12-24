// GSA skill composition. The anonymous agent only receives public boards.
// Proposals bind a single action to a prediction made before its return.
import { observedCommandKey } from '../sic/observed-command-frontier.ts';
import { Lines } from './insertion-model.mjs';
import { Capture } from './capture-model.mjs';
import { Refuge } from './refuge-model.mjs';
import { Layers } from './layer-model.mjs';
import { Phase } from './phase-model.mjs';
import { ViewSearch } from './view-model.mjs';
import { Orbits } from './orbit-model.mjs';
import { Stencils } from './stencil-model.mjs';
import { PassageMap } from './passage-model.mjs';
const registry = {
  map: PassageMap,
  stencils: Stencils,
  orbit: Orbits,
  view: ViewSearch,
  phase: Phase,
  layers: Layers,
  refuge: Refuge,
  capture: Capture,
  lines: Lines,
};
// Historical skills carry data fields and prototype methods. Detached
// opening trials must never share a Map, Set or pending plan with the actor.
export function forkSkill(skill) {
  return Object.assign(Object.create(Object.getPrototypeOf(skill)), structuredClone({ ...skill }));
}
export function commitTrial(skill, trial) {
  if (skill === trial) return;
  for (const k of Object.keys(skill)) if (!Object.hasOwn(trial, k)) delete skill[k];
  Object.assign(skill, trial);
}

export function compose(pilot, control = 'all', channel) {
  const limits = ['all', 'off', 'immediate', 'no-detours', 'uncalibrated', 'no-reuse'];
  if (
    !limits.includes(control) &&
    !control.split(',').every((token) => token.startsWith('-') && Object.hasOwn(registry, token.slice(1)))
  )
    throw Error('Unknown composition intervention');
  const skills = Object.entries(registry)
    .filter(([id]) => control !== 'off' && !control.split(',').includes('-' + id))
    .map(([id, Model]) => [id, new Model()]);
  channel?.attach(pilot, skills);
  let pending,
    active,
    first = true;
  const observed = new Set();
  return {
    receipt: () => channel?.receipt(),
    boundary() {
      if (pending) throw Error('Missing skill feedback');
      active = undefined;
      first = true;
      observed.clear();
      channel?.boundary();
      for (const [, m] of skills) m.boundary();
      pilot.boundary();
    },
    async decide(b) {
      if (pending) throw Error('Missing skill feedback');
      const bids = [];
      const competitive = first && channel?.competitive;
      for (const [id, skill] of skills) {
        if (active && skill !== active) continue;
        if (!first && !active && !observed.has(skill)) continue;
        // Each candidate may prepare a plan while proposing. Only commit
        // its private state if selected. Opening perception without a plan
        // can still make the skill an observer.
        const trial = competitive ? forkSkill(skill) : skill;
        const p = await trial.propose(b, control);
        if (!p) {
          commitTrial(skill, trial);
          if (active === skill) active = undefined;
          if (skill.observing) observed.add(skill);
          else observed.delete(skill);
          continue;
        }
        const { action, verify, trace } = p;
        if (
          !b.o.available_action_refs.includes(action.action_ref) ||
          typeof verify !== 'function' ||
          !trace?.hypothesis
        )
          throw Error('Invalid skill proposal');
        bids.push({ id, p, skill, trial });
        if (!competitive) break;
      }
      const ranking = channel?.compare?.(b, bids, first);
      const selected = bids[ranking?.index ?? 0];
      first = false;
      let main;
      if (!selected || ranking?.defer) main = await pilot.decide(b);
      if (main) {
        pending = { b, vote: main };
        return channel ? channel.issue(b, main, main.landing ? 'landing' : 'pilot', ranking) : main;
      }
      if (!selected) return;
      const { id, p, skill, trial } = selected;
      const { action, trace } = p;
      const command = observedCommandKey(action);
      const same = bids.filter((x) => x !== selected && observedCommandKey(x.p.action) === command);
      pending = { b, p, skill, trial, same };
      active = skill;
      const vote = {
        source: b.o.observation_ref,
        command,
        action,
        strategy: 'compose-' + id,
        cost: 1,
        operations: [],
        prediction: true,
        simulation: trace,
      };
      return channel ? channel.issue(b, vote, vote.strategy, ranking) : vote;
    },
    async feedback(next) {
      if (!pending) throw Error('No prior skill decision');
      const { b, p, skill, vote, trial, same } = pending;
      pending = undefined;
      const won = next.o.levels_completed > b.o.levels_completed;
      if (vote) {
        if (!channel) for (const s of observed) s.observe?.(b, vote.action, next, won);
        const outcome = await pilot.feedback(next);
        return channel ? channel.settle(next, outcome, pilot.parallelEvidence?.() ?? []) : outcome;
      }
      const matched = await p.verify(next, won);
      commitTrial(skill, trial);
      const checks = [];
      for (const peer of same) {
        const result = await peer.p.verify(next, won);
        checks.push({ author: 'compose-' + peer.id, command: observedCommandKey(peer.p.action),
          verified: typeof result === 'boolean' && !won ? result : null });
      }
      const outcome = won ? 'credit'
        : matched === false ? 'refuted'
        : matched === true ? 'confirmed'
        : next.o.frame_hash === b.o.frame_hash ? 'still' : 'change';
      return channel ? channel.settle(next, outcome, checks) : outcome;
    },
  };
}
