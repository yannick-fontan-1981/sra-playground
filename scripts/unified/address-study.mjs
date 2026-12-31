import {pathToFileURL} from 'node:url';
import {compare} from './open-reader-study.mjs';
import {createAddressReader} from '../../src/gsa/knowledge/atlas/address-reader.mjs';

export const arms={
  full:{},direct:{direct:true},first:{firstOnly:true},
  reach:{visitOnly:true},after:{noProtection:true},
  before:{noResidue:true},neither:{noProtection:true,noResidue:true},
  noLabel:{noCue:true},noRecall:{noReuse:true},
  noSymmetry:{noOrbit:true},noOrientation:{noBearing:true},noContact:{noContact:true},
  noReview:{withdraw:['reasoning.revision.disprove']},
  noFinish:{withdraw:['world.goal.finish']},local:{local:true},nearest:{nearest:true}
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await compare(createAddressReader,arms,process.argv.slice(2));
