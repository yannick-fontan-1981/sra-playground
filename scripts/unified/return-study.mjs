import {pathToFileURL} from 'node:url';
import {compare} from './open-reader-study.mjs';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';

const delayed={dependencies:true,onlyAfter:true,noProtection:true};
const recovery={...delayed,repair:true};
export const arms={
  full:recovery,direct:{...recovery,direct:true},without:delayed,
  forget:{...recovery,forget:true},reset:{...recovery,resetOnly:true},
  undo:{...recovery,undoOnly:true},noDenial:{...recovery,noDenial:true},noTrail:{...recovery,noTrail:true},
  compact:{...recovery,firstOnly:true,reacquire:true},
  early:{dependencies:true},combined:{dependencies:true,repair:true}
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv[3]!=='active')throw Error('Free starts only');
  await compare(createAddressReader,arms,process.argv.slice(2));
}
