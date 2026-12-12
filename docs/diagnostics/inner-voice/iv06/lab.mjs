// Instrument only this disposable Node process. Each splice must match once.
// No backend or arbitration change. Re-rank actual offers before native guards.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
export async function laboratory(policy,continuation){
  const initial=[],snapshots=[],interventions=[];
  let pool=[],elapsed=0,projectionMs=0;
  globalThis.iv06={
    pool:list=>{pool=list;},
    consider(choices,scene,h,o,rows,remaining,additional){
      const start=performance.now();
      try{
        const original=choices.find(Boolean);
        if(!original)return;
        if(!pool.length&&policy.needAlternatives(original))additional();
        const decision=policy.consider(original,pool,scene,h,o,rows,remaining);
        if(decision){
          assert.ok(pool.includes(decision));
          assert.ok(decision.steps.length<=remaining);
          choices.unshift(decision);
          interventions.push(o.observation_ref);
        }
      }finally{pool=[];elapsed+=performance.now()-start;}
    },
    capture(project){
      const start=performance.now(),lines=project();
      initial.push(lines.at(-1));
      const changed=lines.flatMap((x,i)=>x.observed!==initial[i].observed?[[i+1,x.observed]]:[]);
      if(JSON.stringify(changed)!==JSON.stringify(snapshots.at(-1)?.changed??[]))
        snapshots.push({when:lines.length,changed});
      projectionMs+=performance.now()-start;
    }
  };
  const hook=registerHooks({load(url,ctx,next){
    const out=next(url,ctx);
    const splice=(needle,replacement)=>{
      const src=String(out.source);
      assert.equal(src.split(needle).length,2,needle);
      out.source=src.replace(needle,replacement);
    };
    if(url.endsWith('/observed-actor-composition.ts')&&policy){
      splice('const continuation=h.selectedContactIntent;',
        'globalThis.iv06.pool(opportunities); const continuation=h.selectedContactIntent;');
      const seam='const choices=[continued,resumeCalibration,calibration,retained,reverseExchangeOffer';
      const source=String(out.source),line=source.slice(source.indexOf(seam)).split('\n')[0];
      assert.ok(line.startsWith(seam));
      splice(line,line+'\n globalThis.iv06.consider(choices,scene,h,o,rows,remaining,()=>testObservedObjects(scene,h,o,objects,remaining));');
    }
    if(url.endsWith('/iv05/ss11-native.mjs')){
      splice('delete draft.availableDecision;', 'globalThis.iv06.capture(project); delete draft.availableDecision;');
    }
    return out;
  }});
  try{
    const {run}=await import('../iv05/ss11-native.mjs');
    if(policy)policy.init(await import('../iv03/ss11-voice.mjs'));
    const r=await run({observer:policy?.observer,limit:240,continuation});
    assert.equal(initial.length,r.receipts.length);
    return {...r,initial,snapshotsAtReturn:snapshots,interventions,elapsed,projectionMs};
  }finally{hook.deregister();delete globalThis.iv06;}
}
