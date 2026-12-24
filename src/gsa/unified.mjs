// An explicit, reversible entry point. Legacy protocols keep their original
// entry points and can be rerun in the same checkout.
import { compose } from './composition.mjs';
import { aligned } from './shared-frame.mjs';

export function configuration(mode) {
  const presets = {
    audit: {},
    shared: { align: true },
    dense: { align: true, populated: true },
    progressing: { align: true, populated: true, progress: true },
  };
  if (!Object.hasOwn(presets, mode)) throw Error('Unknown unified experiment');
  return Object.freeze(presets[mode]);
}

export function unified(pilot, control, options) {
  const team = compose(pilot, control);
  return options.align ? aligned(team, options) : team;
}
