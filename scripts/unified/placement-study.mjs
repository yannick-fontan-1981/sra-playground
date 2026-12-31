// Development only. Fixed public gestures and a separate, live channel
// use the same factory, permissions and per-episode ledgers.
import {pathToFileURL} from 'node:url';
import {compare} from './open-reader-study.mjs';
import {createPlacementReader} from '../../src/gsa/knowledge/atlas/placement-reader.mjs';

export const arms={
  full:{},direct:{direct:true},first:{first:true},openLoop:{openLoop:true},
  serial:{ignoreLabels:true,first:true},simple:{simpleAlignment:true},
  literals:{literalsOnly:true},noCycle:{noCycle:true},noEmphasis:{noEmphasis:true},
  reverse:{reverse:true},noConfirmation:{noConfirmation:true},
  noAperture:{noAperture:true},unmarked:{unguarded:true},
  noJoin:{withdraw:['reasoning.factor.join']},noReview:{withdraw:['reasoning.revision.disprove']}
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await compare(createPlacementReader,arms,process.argv.slice(2));
