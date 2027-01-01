// No native name or level may influence formation of a project.
import {native} from './scope-options.mjs';
const withhold=(...origins)=>({...native.model,surface:Object.fromEntries(origins.map(k=>[k,true]))});
export const policies=Object.freeze({
  model:withhold(),prior:withhold('disabled'),paid:withhold('noRight'),
  direct:native.direct,permuted:native.permuted,first:native.first,
  target:withhold('noSampling'),unbound:withhold('unbound'),both:withhold('noSampling','unbound'),
  single:withhold('single'),pooled:withhold('pooled'),depleted:withhold('depleted'),
  unassisted:withhold('noSupport'),axial:withhold('noExchange'),nominal:withhold('withoutForecast'),
  restart:withhold('noContinuation')
});
