// An explicit, reversible entry point. Legacy protocols keep their original
// entry points and can be rerun in the same checkout.
import { compose } from './composition.mjs';
import { aligned } from './shared-frame.mjs';
import { collaboration } from './collaboration.mjs';
import { WorldModel, withWorld } from './world-model.mjs';

export function configuration(mode) {
  const frame = { align: true, populated: true, progress: true };
  const observation = { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'observe', context: true };
  const arranged = { ...observation, arrange: true, joint: true, reflect: true };
  const adaptive={...arranged,disclose:true,recall:'transfer',inquiry:'active'};
  const internal={...adaptive,recall:'local'};
  const learned={...internal,study:true,induction:true,layers:true,combinations:true,supports:true,control:true};
  const collective={...learned,collective:true,bounds:true,rendezvous:true,approach:true,condense:true,polar:true,project:true,release:true,reserve:true,online:true,shareReturns:true};
  const presets = {
    collective,
    nosharedreturn:{...collective,shareReturns:false},
    neither:{...collective,reserve:false,shareReturns:false},
    noonline:{...collective,online:false},
    noreserve:{...collective,reserve:false},
    noestimates:{...collective,bounds:false},
    noroute:{...collective,project:false},
    nostructure:{...collective,bounds:false,project:false},
    nolocks:{...collective,rendezvous:false},
    norelease:{...collective,release:false},
    noapproach:{...collective,approach:false},
    noroster:{...collective,condense:false},
    nopolar:{...collective,polar:false},
    nofinal:{...collective,condense:false,polar:false},
    learned,
    untrained:{...learned,induction:false},
    unbound:{...learned,induction:false,combinations:false},
    untracked:{...learned,layers:false},
    uncoupled:{...learned,combinations:false},
    unsupported:{...learned,supports:false},
    unlinked:{...learned,control:false},
    recall: { ...adaptive, inquiry:'observe' },
    adaptive,
    shuffled: adaptive,
    fixed: { ...adaptive,recall:'fixed' },
    frequency: { ...adaptive,recall:'frequency' },
    internal,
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
    coupled: { ...arranged, disclose:true },
    oriented: { ...arranged, disclose:true, joint:false },
    paired: { ...arranged, disclose:true, reflect:false },
    discover: arranged,
    contacts: { ...arranged, reflect:false },
    reveal: { ...observation, arrange:true },
    context: { ...frame, stream: 'shared', ranking: 'skills', agreement: true, world: true, inquiry: 'active', context: true },
    listen: observation,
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
