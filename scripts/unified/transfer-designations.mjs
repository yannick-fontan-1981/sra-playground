// Network sizes, orientations, coordinates and addresses vary freely.
// Independent checking by enumeration of simple paths on small graphs.
import assert from 'node:assert/strict';
import {backwardOffers,editPath} from '../../src/gsa/factors/path-options.mjs';
import {precedents} from '../../src/gsa/factors/continuations.mjs';
import {indices} from '../../src/gsa/factors/collections.mjs';
export function auditModes(){
  const nodes=indices(4);
  let paths=0,pairs=0,different=0,valid=0,distances=0,unreachable=0,multiple=0;
  for(let mask=0;mask<4096;mask++){
    let k=0;
    const edges=nodes.map(u=>nodes.flatMap(to=>u!==to&&mask&(1<<k++)?[{to}]:[]));
    const model={edges,goal:3,required:nodes};
    const stats=precedents(edges,3);
    for(const start of nodes){
      let cost=Infinity,shortest=0;
      const queue=[[start]];
      for(const word of queue){
        const here=word.at(-1);
        if(here===3){
          if(word.length-1<cost){cost=word.length-1;shortest=0}
          if(cost===word.length-1)shortest++;
          continue;
        }
        paths++;
        for(const {to}of edges[here])if(!word.includes(to))queue.push(word.concat(to));
        for(const to of nodes){
          const near=edges[here].some(t=>t.to===to),old=word.indexOf(to);
          const expected=address=>{
            if(to===here)return word;
            if(old>=0&&(near||address))return word.slice(0,old+1);
            if(!near||to===3&&word.length!==3)return word;
            return word.concat(to);
          };
          for(const address of [false,true]){
            const end=expected(address),q=editPath(model,word,to,address);
            assert.equal(q.end,end.at(-1));assert.equal(q.size,end.length);
            assert.equal(q.removed,Math.max(0,word.length-end.length));
            if(q.status==='complete')valid++;
          }
          pairs++;
          if(expected(false).length!==expected(true).length)different++;
        }
      }
      assert.equal(cost,stats.distance[start]);assert.equal(shortest,stats.ways[start]);
      if(!shortest)unreachable++;
      if(shortest>1)multiple++;
      const offers=backwardOffers(model,start,[0,1,4],stats);
      for(const t of offers.options)assert.equal(t.optimal,shortest>0&&1+stats.distance[t.to]===cost);
      distances++;
    }
  }
  return {paths,pairs,different,valid,distances,unreachable,multiple};
}
