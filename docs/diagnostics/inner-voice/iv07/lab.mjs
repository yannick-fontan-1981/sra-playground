// The IV-06 ranker remains before the native filter and arbitrator. In the
// wider arm, expose all native walking destinations, independent of ranking.
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
import {laboratory} from '../iv06/lab.mjs';
export async function measure(policy,observer,continuation){
  const hook=registerHooks({load(url,ctx,next){
    const out=next(url,ctx);
    const insert=(needle,extra)=>{
      const src=String(out.source);
      assert.equal(src.split(needle).length,2,needle);
      out.source=src.replace(needle,extra);
    };
    // A new laboratory offer needs a typed explanation in order to issue
    // a ticket. Use the existing joint placement rationale for the same
    // parent aim, retaining the real kind and the native step prediction.
    if(url.endsWith('/choice-actor-rationales.ts')&&policy){
      const joint="facts.kind === 'test_complete_destination_arrangement'";
      insert(joint,joint+" || facts.kind === 'compare_reachable_positions'");
    }
    if(url.endsWith('/observed-actor-composition.ts')&&policy){
      const key='const choices=[continued,resumeCalibration,calibration,retained,reverseExchangeOffer';
      insert(key,`globalThis.iv07.offerSource=()=>({
                joint:(path,evidence)=>{
          const steps=[];
          for(const part of path.slice(0,Math.min(16,remaining))){
            const actor=scene.actors.find(a=>a.ink===part.before.selected);
            if(!actor||actor.ink!==scene.active.ink)break;
            if(!part.axis){
              if(!steps.length&&h.available.includes('ACTION6')){
                const peer=scene.actors.find(a=>a.ink===part.after.selected);
                if(peer&&!h.guarded.includes(JSON.stringify([actor.ink,actor.cell,'ACTION6',peer.ink])))steps.push(actorSwitch(scene,h,peer));
              }
              break;
            }
            const d=observedDirections(h,actor.ink).find(d=>key(d.axis)===key(part.axis));
            if(!d)break;
            const i=part.before.actors.indexOf(steps.at(-1)?.to??actor.cell);
            if(i<0)break;
            const from=part.before.actors[i],to=part.after.actors[i];
            const tile=tileKey(scene.tiles.get(to));
            if(h.guarded.includes(JSON.stringify([actor.ink,from,d.action,tile])))break;
            const step={action:command(d.action),from,to,actor:actor.ink,tile};
            if(refutedMovement(scene,h,step))break;
            steps.push(step);
            if(part.before.extra!==part.after.extra||part.before.loads.join()!=part.after.loads.join()||part.before.open!==part.after.open||part.before.actors[1-i]!==part.after.actors[1-i])break;
          }
          if(!steps.length)return;
          return {ink:steps[0].select??scene.active.ink,kind:'test_complete_destination_arrangement',score:960-steps.length,
            steps,destinations:scene.goals,...(steps.at(-1).to?{target:steps.at(-1).to}:{}),evidence};
        },
        original:[...frontier,...directOffers],
        directions:ink=>observedDirections(h,ink),
        paths:()=>scene.actors.flatMap(actor=>{
          if(actor.ink!==scene.active.ink&&(!h.available.includes('ACTION6')||
            h.guarded.includes(JSON.stringify([scene.active.ink,scene.active.cell,'ACTION6',actor.ink]))))return [];
          return [...walks(scene,h,actor).values()].flatMap(({cell,route})=>{
            if(!route.length||route.length>Math.min(16,remaining))return [];
            const test=JSON.stringify(['stance',actor.ink,actor.cell,cell]);
            if(h.guarded.includes(test)||route.some(s=>refutedMovement(scene,h,s)))return [];
            return [atOpportunity(scene,h,actor,route,'compare_reachable_positions',0,test,cell)];
          });
        })
      }); `+key);
    }
    if(url.endsWith('/iv05/ss11-native.mjs')&&policy){
      // Observe a change of native family without attributing its evidence
      // to an actor. The issued command and the public return remain bound.
      insert('assert.equal(draft.decision.family,observedActorCompositionId);',
        'const other=draft.decision.family!==observedActorCompositionId;');
      insert('assert.equal(choice.facts.command,command);','if(!other)assert.equal(choice.facts.command,command);');
      insert('assert.equal(choice.facts.index,index);','if(!other)assert.equal(choice.facts.index,index);');
      insert('offer:p.offer,released:', 'offer:other?{kind:draft.decision.family,steps:p.steps}:p.offer,released:');
      insert('facts:choice.facts,criterion:choice.criterion,evidence:choice.evidence',
        'facts:other?{family:draft.decision.family}:choice.facts,criterion:choice?.criterion,evidence:choice?.evidence??[]');
      insert("assert.equal(iv.why,why,'pre-action Why '+action);","if(!iv.facts.family)assert.equal(iv.why,why,'pre-action Why '+action);");
      insert("assert.equal(iv.check,check,'pre-action Check '+action);","if(!iv.facts.family)assert.equal(iv.check,check,'pre-action Check '+action);");
      // No comparable pair of within-level patches on a level transition.
      insert('pixels:receipt.changes.totalPixels', 'pixels:receipt.changes?.totalPixels??null');
      insert('if(effect.from&&effect.to){', 'if(effect.credit){effect.to=null;} if(effect.from&&effect.to){');
      insert('assert.equal(verdict.matched,receipts[action-1].matched);',
        'if(verdict||!receipts[action-1].credit)assert.equal(verdict.matched,receipts[action-1].matched);');
      const start="observe('prepare',beforeAct);",end="observe('acquire',effect);";
      insert(start,'globalThis.iv07.before(beforeAct,board.frame); '+start);
      insert(end,end+' globalThis.iv07.after(iv,effect,draft.before.frame,board.frame);');
    }
    return out;
  }});
  globalThis.iv07=observer;
  try{return await laboratory(policy,continuation);}
  finally{hook.deregister();delete globalThis.iv07;}
}
