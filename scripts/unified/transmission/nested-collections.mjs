// Paired controls preserve every earlier withdrawal. The two additional
// conditions retain U896a's exterior representation with and without
// the priority given to salience. No change to the course.
import {pathToFileURL} from 'node:url';
import {run} from './control.mjs';
import {paired,contrast as original,focus} from './collections.mjs';
export {paired,focus};
export const contrast={...original,
  outer:{...paired.active,controls:{outerWitness:true}},
  outerblind:{...paired.active,controls:{blindMark:true,outerWitness:true}}
};
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const target=process.argv[3]?.split(',')[0]==='previous';
  await run(import.meta.url,target?contrast:paired,target?focus:undefined);
}
