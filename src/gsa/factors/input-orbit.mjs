// Preserve the vocabulary when the neighbourhood expands. A completed
// orbit only certifies closure under these constructors from these seeds.
import {extendInputs} from './relation-neighbours.mjs';
import {encoded} from './collections.mjs';

export function orbit(kind,samples,j,values,{inputs,edits}){
  if(!Number.isSafeInteger(inputs)||inputs<values.length||
     !Number.isSafeInteger(edits)||edits<1)throw Error('Invalid neighbourhood budget');
  const nodes=values.map((values,i)=>({values,depth:i?1:0}));
  const seen=new Set(values.map(encoded));
  let start=0,stop;
  for(let depth=2;;depth++){
    const a=nodes.slice(start).map(t=>t.values),from=start;
    start=nodes.length;
    for(const v of extendInputs(kind,samples,j,a)){
      const id=encoded(v.values);
      if(seen.has(id))continue;
      if(depth>edits){stop='depth';break}
      if(nodes.length>=inputs){stop='count';break}
      seen.add(id);
      nodes.push({values:v.values,depth,via:from+v.i});
    }
    if(stop||nodes.length===start)break;
  }
  return {nodes,stop:stop??'closed'};
}
