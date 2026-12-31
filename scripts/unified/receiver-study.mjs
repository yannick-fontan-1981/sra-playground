import {pathToFileURL} from 'node:url';
import {compare} from './open-reader-study.mjs';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';

const compact={noResidue:true,reuseExclusion:true,firstOnly:true,reacquire:true};
const variants={
  full:{},direct:{direct:true},simple:compact,afterDenial:{onlyAfter:true},
  fixed:{fixedRequirement:true},noSignal:{noSignal:true},
  afterFixed:{onlyAfter:true,fixedRequirement:true,noSignal:true},
  neverReopen:{onlyAfter:true,permanentRefusal:true},
  unordered:{nearPart:true},firstMember:{firstPart:true},anyMark:{anyMark:true},
  boundary:{boundaryInk:true},noThreshold:{withdraw:['reasoning.induction.threshold']}
};
export const arms={baseline:{},basic:compact,...Object.fromEntries(
  Object.entries(variants).map(([k,o])=>[k,{dependencies:true,...o}]))};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await compare(createAddressReader,arms,process.argv.slice(2));
