// Host-side interventions only. Same historical emitter, at the
// ordinary boundary after its own first credit. The only private
// operation permitted here is to forget a designated family.
import assert from 'node:assert/strict';
export const families=Object.freeze(['spatial','courses','pursuit','alphabet','credit','reason','local','carry']);
export function withdraw(a,remove){
  assert(Array.isArray(remove)&&remove.every(k=>families.includes(k)));
  const altered=[];
  for(const k of remove){
    if(k==='spatial'&&a.space){
      const x=a.space;
      a.space=new x.constructor(x.prior,x.purposes,x.options);
    }else if(k==='courses'&&a.courses){
      // Recreated by the immediately following ordinary boundary.
      a.courses=undefined;
    }else if(k==='pursuit'&&a.pursuit){
      a.pursuit=undefined;
    }else if(k==='alphabet'&&a.meanings){
      // Keep the original trees and the live references of the
      // observers. Only observations accumulated here are lost.
      const v=a.meanings;
      for(const slot of ['local','transferred','bridge']){
        const x=v[slot];
        if(x)v[slot]=new x.constructor(x.tree);
      }
      delete v.filled;
    }else if(k==='credit'){
      a.credits.clear();a.evidence.clear();
    }else if(k==='reason'){
      const memory=new a.memory.constructor();
      a.memory=memory;a.prospects=new a.prospects.constructor(memory);
    }else if(k==='local'&&a.inferences?.local!==undefined){
      // Local arrangements only. Do not erase the shared source lesson.
      delete a.inferences.local;
    }else if(k==='carry'&&a.transmitted){
      a.transmitted=undefined;
    }else continue;
    altered.push(k);
  }
  return altered;
}
export function gate(remove){
  let turns=0,credits=0,applied;
  return {
    enter(a){
      if(turns&&credits===1&&!applied){
        const start=performance.now();
        const altered=withdraw(a,remove);
        applied={altered,at:turns+1,ms:performance.now()-start};
      }
    },
    observe(credit){turns++;credits+=+credit},
    report(){assert(applied);return applied}
  };
}
