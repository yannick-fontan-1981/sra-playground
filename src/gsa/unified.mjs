// An explicit, reversible entry point. Legacy protocols keep their original
// entry points and can be rerun in the same checkout.
import { compose } from './composition.mjs';
import { aligned } from './shared-frame.mjs';
import { collaboration } from './collaboration.mjs';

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
  };
  if (!Object.hasOwn(presets, mode)) throw Error('Unknown unified experiment');
  return Object.freeze(presets[mode]);
}

export function unified(pilot, control, options) {
  const channel = options.stream ? collaboration(options.stream, [], options.ranking) : undefined;
  const team = compose(pilot, control, channel);
  return options.align ? aligned(team, options) : team;
}
