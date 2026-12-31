import {pathToFileURL} from 'node:url';
import {compare} from './open-reader-study.mjs';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';

// All ties specified up front. Frozen inputs are untransformed.
const policies={
  complete:{},cache:{reuseExclusion:true,noResidue:true},
  prior:{noResidue:true},learn:{noProtection:true},reach:{visitOnly:true}
};
const controls=Object.fromEntries(Object.entries(policies).flatMap(([k,o])=>
  Array.from({length:8},(_,order)=>[k+order,{...o,order}])));
export const arms={
  full:{},direct:{direct:true},cache:{reuseExclusion:true,noResidue:true},
  first:{firstOnly:true},recover:{firstOnly:true,reacquire:true},
  simple:{firstOnly:true,reacquire:true,noResidue:true,reuseExclusion:true},
  ...controls
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[3]!=='active')throw Error('Native B only');
  await compare(createAddressReader,arms,process.argv.slice(2));
}
