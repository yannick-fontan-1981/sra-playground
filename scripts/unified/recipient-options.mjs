// Enumerate recipients without knowing the desired second operation.
export {candidates,catalogue} from '../../src/gsa/factors/recipient-effect.mjs';
import {predicates} from '../../src/gsa/factors/contribution-table.mjs';
const roles=new Set(predicates.flatMap((t,i)=>t.startsWith('role/')?[i]:[]));
export function properties({kind,base,end,change}){
  const current=end.filter(i=>roles.has(i));
  const left=base.filter(i=>roles.has(i));
  const inputs={initial:base,present:current,observed:end,changes:change};
  const neutral={initial:base,present:left,observed:base,changes:[]};
  return {kind,inputs,neutral};
}
