// Native development only. Arm names stay outside each restricted
// process. Every question uses the exact U876b declarations.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {run} from './control.mjs';
import {registry} from '../discovery-roster.mjs';
import {course} from './incidence.mjs';
import {supply,paired} from './supply.mjs';

const apply=controls=>course(controls,supply);
export const focus=registry.map(t=>t.code).filter(c=>['CATL','HOLE','MIND','THER'].includes(c));
assert.equal(focus.length,4);
export {paired};
export const contrast={
  baseline:apply({}),
  category:apply({withholdCategory:true}),
  classify:apply({compareClassification:true}),
  literal:apply({compareClassification:true,lateLiteral:true}),
  near:apply({compareClassification:true,lateNeighbor:true}),
  decline:apply({compareClassification:true,lateAbstention:true}),
  order:apply({measureRank:true}),
  initial:apply({measureRank:true,firstInformative:true}),
  weak:apply({measureRank:true,lowestInformative:true}),
  loss:apply({measureRank:true,withdrawPair:true}),
  pooled:apply({scopeOnly:true,noPairedProbe:true}),
  seen:apply({measureMultiplicity:true}),
  unit:apply({measureMultiplicity:true,unitContributions:true}),
  late:apply({measureMultiplicity:true,rejectMultiple:true}),
  unguided:apply({measureMultiplicity:true,noDiscrimination:true}),
  unitplain:apply({measureMultiplicity:true,unitContributions:true,noDiscrimination:true}),
  flip:apply({measureMultiplicity:true,reverseExtent:true}),
  flipunit:apply({measureMultiplicity:true,reverseExtent:true,unitContributions:true}),
  plain:apply({noDiscrimination:true}),
  direct:apply({direct:true}),
  flat:apply({flat:true}),
  recheck:apply({})
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const targeted=process.argv[3]?.split(',')[0]==='baseline';
  await run(import.meta.url,targeted?contrast:paired,targeted?focus:undefined);
}
