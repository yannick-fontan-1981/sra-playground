// Interventions on the decomposition, always in the same public episode.
import {policies as base} from './capability-options.mjs';
const alter=(key,flags={})=>({...base[key],surface:{...base[key].surface,split:true,...flags}});
const change=flags=>alter('model',flags);
export const policies=Object.freeze({
  model:change(),prior:base.model,recall:base.memory,memory:alter('memory'),expense:alter('expense'),
  direct:alter('direct'),permuted:alter('permuted'),first:alter('first'),
  inverted:change({inverted:true}),unfunded:change({noProvision:true}),
  shared:change({jointEstimate:true}),forget:change({abandonEarlier:true}),paid:change({payOnly:true})
});