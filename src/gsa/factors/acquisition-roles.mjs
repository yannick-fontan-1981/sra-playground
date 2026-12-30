// Measure newly available objects even when a prototype would exclude
// them for changing shape. A new occupied region on the same supporting
// surface must have been uniform before the approach. Splits, removals
// and altered textures of existing instruments are separate hypotheses.
import {revisionsOf} from './revisable-assumptions.mjs';
import {contains,key} from './scene.mjs';
import {newAlternatives} from './instrument-discovery.mjs';

export function newParticipants(s,n,current,binding){
  const known=newAlternatives(s,n,current);
  if(known.length)return known;
  const types=new Set(current.signatures.map(t=>t.subject.shape));
  const supports=new Set(binding.signatures.flatMap(t=>t.subject.largeNeighbors.map(x=>x.i)));
  const available=n.objects.filter(t=>t.area>1&&!contains(binding.field.bbox,t.point)&&
    !binding.field.extra?.has(key(t.point))&&t.container&&supports.has(t.container.i));
  const trial=revisionsOf({candidates:available,required:[
    t=>t.mask.every(([i,j])=>s.rows[t.y+j]?.[t.x+i]===t.container.color),
    t=>t.color!==t.container.color
  ],expected:{appearance:t=>types.has(t.shape)}});
  return trial.frontier.map(({value:subject,rejected})=>({subject,role:key(subject.point),
    acquired:true,revision:rejected}));
}
