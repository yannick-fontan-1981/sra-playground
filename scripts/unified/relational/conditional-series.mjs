import '../readiness/closed.mjs';
import {pathToFileURL} from 'node:url';
import {cohort,environment} from './conditional-diversion.mjs';
import {arms,execute} from './diversion-series.mjs';
import {chamber,settings,open} from './resource-trial.mjs';
import {play} from './constructed-stream.mjs';
import {mark} from './stock-draw.mjs';

export const scratch='../u-lab/U943-contact/';
export function plan(seed){
  const entries=cohort(seed);
  const tasks=entries.flatMap(({id,law},i)=>arms.map((_,j)=>{
    const arm=arms[(j+i)%arms.length];
    return {i,arm,id,law,course:mark(settings[arm])};
  }));
  return {entries,tasks};
}
const assess=(bundle,card,arm)=>play(bundle,environment(card),{seal:chamber,settings:settings[arm]});
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  await execute({scratch,arms,plan,chamber,open,assess});
