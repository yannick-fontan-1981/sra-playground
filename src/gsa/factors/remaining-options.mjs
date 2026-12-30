// Read a test specifically for its consequences on OTHER offered actions.
// Allow a deliberate declaration of absence or require a best effort.
import {evaluateReadings} from './unexpected-reading.mjs';
import {popular} from './continuation-conflicts.mjs';

export function retainedPredictions(expected,observed,need){
  if(!observed||!expected.length)return;
  const results=evaluateReadings(expected,observed,{left:need,mode:'single'});
  const fits=results.filter(t=>t.fits);
  if(fits.length)return fits.map(t=>t.i);
  const partial=results.filter(t=>t.agrees),pool=partial.length?partial:results;
  const distance=Math.min(...pool.map(t=>t.distance));
  return pool.filter(t=>t.distance===distance).map(t=>t.i);
}
export function positiveChoices(masks){
  const scores=new Map();
  for(let a of masks)for(a&=~1;a;a&=a-1){
    const b=a&-a;scores.set(b,(scores.get(b)??0)+1);
  }
  if(!scores.size)return [];
  const max=Math.max(...scores.values());
  return [...scores.keys()].filter(b=>scores.get(b)===max).sort((a,b)=>a-b);
}
export function readOptions(masks,indices){
  if(!indices?.length||indices.some(i=>!masks[i]))return;
  const kept=indices.map(i=>masks[i]);
  const choices=positiveChoices(kept);
  return {best:popular(kept),positive:choices.length?choices:positiveChoices(masks),
    lost:!choices.length};
}
