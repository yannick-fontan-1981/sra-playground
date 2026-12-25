// Aggregate the same pre-action cues at the level of a command.
// A body that is expected to stay can coexist with another response.
import {conditions} from './permission.mjs';
import {encode} from './induction.mjs';
export const scope=['plural','permitted','unopposed','mixed','refusal','saturated',
  'barrier','absent','unfamiliar','irregular','texture','entire','ordinary','occupant',
  'other','plane','large','multiple','rare','peer','like','confirmed','certain',
  'known','reversed','agreement','several','again','distinct','revisited'];
const code=Object.fromEntries(conditions.map((k,j)=>[k,1<<j]));
export function exposure(items){
  if(!items.length||items.some(x=>typeof x.permit!=='boolean'||!Number.isInteger(x.pattern)||
    x.pattern<0||x.pattern>=2**conditions.length))throw Error('Invalid exposure');
  const masks=items.map(x=>x.pattern);
  const one=k=>masks.some(x=>x&code[k]),all=k=>masks.every(x=>x&code[k]);
  const permitted=items.some(x=>x.permit),unopposed=items.every(x=>x.permit);
  return encode({plural:items.length>1,permitted,unopposed,mixed:permitted&&!unopposed,
    refusal:one('refused'),saturated:all('refused'),barrier:one('barrier'),absent:one('missing'),
    unfamiliar:one('newSurface'),irregular:one('irregular'),texture:one('speckle'),entire:one('entire'),
    ordinary:one('ordinary'),occupant:one('matching'),other:one('other'),
    plane:one('unbounded'),large:one('large'),multiple:one('repeated'),rare:one('distinctive'),
    peer:one('peer'),like:one('similarSize'),confirmed:one('confirmed'),certain:all('confirmed'),
    known:one('familiar'),reversed:one('reverse'),agreement:one('agrees'),several:one('split'),
    again:all('familiar'),distinct:new Set(masks).size>1,revisited:one('visited')},scope);
}
