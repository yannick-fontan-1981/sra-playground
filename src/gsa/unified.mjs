// An explicit, reversible entry point. Legacy protocols keep their original
// entry points and can be rerun in the same checkout.
import { compose } from './composition.mjs';
import { aligned } from './shared-frame.mjs';
import { collaboration } from './collaboration.mjs';
import { WorldModel, withWorld } from './world-model.mjs';

export function configuration(mode) {
  const frame = { align: true, populated: true, progress: true };
  const presets = {
    audit: {},
    shared: { align: true },
    dense: { align: true, populated: true },
    progressing: frame,
    unaligned: { stream: 'shared' },
    isolated: { stream: 'closed' },
    exchange: { ...frame, stream: 'shared' },
    closed: { ...frame, stream: 'closed' },
    sham: { ...frame, stream: 'sham' },
    transitions: { ...frame, stream: 'transitions' },
    credits: { ...frame, stream: 'credits' },
    defer: { stream: 'shared', ranking: 'defer' },
    competition: { ...frame, stream: 'shared', ranking: 'skills' },
    agree: { ...frame, stream: 'shared', agreement: true },
    ranked: { ...frame, stream: 'shared', ranking: 'skills', agreement: true },
    world: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true },
    context: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'active', context: true },
    listen: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'observe', context: true },
    inventory: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'observe' },
    questions: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'active' },
    fragments: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, fragmentsOnly: true },
  };
  if (!Object.hasOwn(presets, mode)) throw Error('Unknown unified experiment');
  return Object.freeze(presets[mode]);
}

export function unified(pilot, control, options) {
  const knowledge = options.world ? new WorldModel(options) : undefined;
  const listeners = knowledge ? [['world',knowledge]] : [];
  const channel = options.stream ? collaboration(options.stream, listeners, options.ranking) : undefined;
  const committee = compose(pilot, control, channel);
  const team = knowledge ? withWorld(committee, pilot, knowledge) : committee;
  return options.align ? aligned(team, options) : team;
}
