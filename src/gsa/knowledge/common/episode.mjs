// A new instance for every world. There is no external packet or prefix.
import {roleHistory} from './role-history.mjs';
import {assembleInquiry} from './inquiry.mjs';
import {record} from '../atlas/catalogue.mjs';

export function createInquiry({roles={},...settings}={}){
  record(roles,[],['mode','minimum','flat']);
  if(settings.resources)throw Error('Foreign observation is forbidden');
  const store=roleHistory({...roles,direct:!!settings.direct});
  const actor=assembleInquiry(settings,undefined,undefined,store);
  return Object.freeze({...actor,recalled:store.release,retention:store.facts});
}
