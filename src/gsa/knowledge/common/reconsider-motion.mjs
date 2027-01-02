// A prediction "nothing at my selected sites" can still hide a coherent
// displacement elsewhere. Re-examine the same transition before abandoning
// the hypothesis. Only an unambiguous group can repair the earlier binding.
import {move,encloses,vector} from '../../factors/scene.mjs';
import {parallel,relocate,feature,translate} from './effect-observation.mjs';
import {bindEffect} from './effect-thread.mjs';
import {generation} from './generation.mjs';
import {compareImpressions,impressions} from './scaled-observations.mjs';

export function reconsider(x,before,after,command,cost,control,commonGround=false){
  if(!move(command.d)||control.noRefocus||x.law||!x.options?.persist)return;
  const g=generation(cost,'reopen-unmeasured-motion'),cue=[];
  const result={work:g.stats,transfers:[]};
  if(!g.spend('inspected',before.all.length))return result;
  for(const t of before.all){
    if(!t.bounded||t.copies!==1)continue;
    const m=relocate(feature(t),after,g);
    if(m&&parallel(command.d,m.delta))cue.push({at:t.point,component:t,delta:m.delta});
  }
  result.candidates=cue.length;
  if(!cue.length&&!control.noCross&&x.history?.outcome==='elsewhere'&&
     cost.budget.investigations&&cost.budget.probes){
    // Two moves on one axis can both be blocked. Preserve the unanswered
    // question if there is a pending comparison at two scales.
    const patches=impressions(after,g);
    if(g.spend('comparisons',patches.length**2)&&!g.stats.cuts.length)
      result.unsettled=patches.some(a=>a.field&&patches.some(b=>b.step>a.step&&
        a.width===b.width&&a.height===b.height&&a.box.some((n,i)=>n!==b.box[i])));
  }
  if(!cue.length||g.stats.cuts.length)return result;
  const seen=new Set(),answers=[];
  for(const t of cue){
    if(seen.has(t))continue;
    if(cost.available<3||!g.spend('formed',1,1))return result;
    const y={options:x.options};
    const trial=bindEffect(y,before,after,command,[{at:t.at}],cost);
    if(!trial)return result;
    result.transfers.push(trial);
    const h=y.law;
    if(h?.mode!=='move'||h.floor==null)continue;
    if(!g.spend('links',cue.length))return result;
    const origin=translate(h.template,vector(t.delta,[0,0]));
    for(const p of cue)if(p.delta.every((v,i)=>t.delta[i]===v)&&encloses(origin,p.component))seen.add(p);
    // The new interpretation must also ground the unresolved comparison.
    // A moving counter at the edge is otherwise liable to impersonate an actor.
    if(!control.looseRefocus&&!compareImpressions(after,h,g,false,commonGround))continue;
    answers.push(y);
  }
  result.eligible=answers.length;
  if(answers.length!==1||g.stats.cuts.length)return result;
  const chosen=answers[0];
  result.witness=chosen.report.witness;
  if(!control.observeRefocus)Object.assign(x,chosen);
  else result.withheld=true;
  return result;
}
