// Distinct geometries and contact relations. The counterfactual obstructs
// an intermediate access, without changing any visible participant or aim.
import assert from 'node:assert/strict';
import {plan} from '../../src/gsa/factors/arrangements.mjs';
import {resumption,itineraryUses} from '../../src/gsa/factors/future-use.mjs';
const project=path=>path.map(({edge:{state:s}})=>[s.actor,s.items]);

export function alternateSupports(){
  const rows=[];
  for(const [h,k]of [[[1,0],[2,0]],[[-1,0],[0,0]],[[0,1],[1,1]],[[0,-1],[1,-1]]]){
    let trials=0,valid=0,obstructed=0,rerouted=0,payloads=0,changes=0;
    for(const [width,height] of [[4,4],[5,4],[4,5]]){
      const cells=Array.from({length:width*height},(_,i)=>({p:[i%width,Math.floor(i/width)]}));
      const ids=new Map(cells.map((t,i)=>[String(t.p),i]));
      const floors=cells.map(()=>true);
      for(const actor of [0,2,3,5,7,11])for(const places of [[6],[8],[6,8],[6,11]])
        for(const target of places.length===1?[[4],[7],[12]]:[[1,4],[2,12],[8,13]]){
          if(places.includes(actor))continue;
          trials++;
          const m={actor,places,target,ids,floors,m:{cells},contract:{h,k}};
          const menu=width>height?[4,2,1,3]:[3,4,2,1];
          const base=plan(m,menu,20,null,{limit:1200});
          if(!base?.path)continue;
          valid++;if(places.length>1)payloads++;
          const commands=base.path.map(t=>t.command),future=project(base.path);
          const a={actor,objects:places,aim:target,witness:['agent','secondary'],pattern:[h,k]};
          const proposal={...a,commands,future};
          const check=resumption(proposal,{...a,objects:places.toReversed()},commands.length);
          const run=model=>plan(model,menu,commands.length,null,{limit:1200,
            resume:{commands:check.commands,proof:path=>check.verify(project(path))}});
          const verified=run(m);
          assert(verified.resumed&&verified.expanded===0);
          assert(!resumption(proposal,a,commands.length-1).commands);
          const roles=itineraryUses([actor,places],future);
          if(roles.switches)changes++;
          const unavailable=future.map(r=>r[0]).find(i=>i!==actor&&!places.includes(i)&&!target.includes(i));
          if(unavailable==null)continue;
          const changed=run({...m,floors:floors.map((f,i)=>i!==unavailable)});
          assert(!changed?.resumed);obstructed++;
          if(changed?.path)rerouted++;
        }
    }
    rows.push({h,k,trials,valid,obstructed,rerouted,payloads,changes});
  }
  return rows;
}
