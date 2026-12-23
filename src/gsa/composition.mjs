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
export function compose(pilot, control = 'all') {
  const limits = ['all', 'off', 'immediate', 'no-detours', 'uncalibrated', 'no-reuse'];
  if (
    !limits.includes(control) &&
    !control.split(',').every((token) => token.startsWith('-') && Object.hasOwn(registry, token.slice(1)))
  )
    throw Error('Unknown composition intervention');
  const skills = Object.entries(registry)
    .filter(([id]) => control !== 'off' && !control.split(',').includes('-' + id))
    .map(([id, Model]) => [id, new Model()]);
  let pending,
    active,
    first = true;
  const observed = new Set();
  return {
    boundary() {
      if (pending) throw Error('Missing skill feedback');
      active = undefined;
      first = true;
      observed.clear();
      for (const [, m] of skills) m.boundary();
      pilot.boundary();
    },
    async decide(b) {
      if (pending) throw Error('Missing skill feedback');
      for (const [id, skill] of skills) {
        if (active && skill !== active) continue;
        if (!first && !active && !observed.has(skill)) continue;
        const p = await skill.propose(b, control);
        if (!p) {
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
        pending = { b, p, skill };
        active = skill;
        first = false;
        return {
          source: b.o.observation_ref,
          command: observedCommandKey(action),
          action,
          strategy: 'compose-' + id,
          cost: 1,
          operations: [],
          prediction: true,
          simulation: trace,
        };
      }
      first = false;
      const vote = await pilot.decide(b);
      if (vote) pending = { b, vote };
      return vote;
    },
    async feedback(next) {
      if (!pending) throw Error('No prior skill decision');
      const { b, p, skill, vote } = pending;
      pending = undefined;
      const won = next.o.levels_completed > b.o.levels_completed;
      if (vote) {
        for (const s of observed) s.observe?.(b, vote.action, next, won);
        return pilot.feedback(next);
      }
      const matched = await p.verify(next, won);
      if (won) return 'credit';
      if (matched === false) return 'refuted';
      if (matched === true) return 'confirmed';
      return next.o.frame_hash === b.o.frame_hash ? 'still' : 'change';
    },
  };
}
