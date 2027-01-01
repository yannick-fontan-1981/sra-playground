// Explicit experimental M0, identical to U772a. No roster, campaign,
// remembered rules or previous observations enter the synthetic workers.
export const frozen='5f69622f2d7cd6e7dcce9bb7052c14ef4e277ff3b6c9570182e628fa83745fec';
export const model={
  variation:{obligations:true},roles:{mode:'both',preserve:'earlier'},
  access:{anticipate:true,regions:true,selective:true,feasible:true,distributed:true,
    bind:true,inverse:true,scoped:true,cover:true,bypass:true,protect:true},
  movement:{recover:true,guided:true,finalSupport:true,repair:true,track:true,
    inclusive:true,temporal:true,qualify:true},reference:{contrast:true}
};
const set=(ref,more)=>({...model,reference:{...model.reference,...ref},...more});
const first={policy:'first'};
export const policies=Object.freeze({
  model,prior:set({contrast:false}),ranked:set({discard:true}),
  first:set({},first),drop:set({discard:true},first),
  unlinked:set({},{policy:'unlinked'}),neutral:set({discard:true},{policy:'unlinked'}),
  silent:set({silent:true}),silentfirst:set({silent:true},first),silentdrop:set({silent:true,discard:true},first),
  direct:set({},{direct:true}),permuted:set({},{invert:true,repeat:true,reverseSensors:true,reverseOptions:true}),
  relative:set({relative:true}),absolute:set({absolute:true}),local:set({local:true}),
  pooled:set({pooled:true}),noSymbol:set({noToken:true}),monotone:set({descent:true}),
  disabled:set({disabled:true}),rebuild:set({rebuild:true})
});
