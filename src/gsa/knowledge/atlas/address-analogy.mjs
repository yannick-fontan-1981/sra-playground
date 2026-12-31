// Keep the relation tested by a successful opening, not its commands,
// colours, path, position or name. An application buys at most a probe.
// A public credit by itself is not an observation of a displacement.
function facts(field,target){
  const origin=field.points[field.start],to=field.points[target];
  const x=Math.abs(to.p[0]-origin.p[0]),y=Math.abs(to.p[1]-origin.p[1]);
  const shape=!x||!y?'axial':x===y?'diagonal':'oblique';
  return [shape,origin.ray?'directed':'undirected',
    field.condition?.shape?'distributed-cues':'no-orbit'];
}

function portability(rule,seen,cost){
  const known=[...new Set(rule.concat(seen))].sort();
  const labels=terms=>terms.map(t=>known.indexOf(t)).sort((a,b)=>a-b);
  const term='mobilization.transfer.applicability';
  if(!cost.assess(1,known.length+rule.length+seen.length))return;
  const denied=rule.filter(t=>!seen.includes(t));
  if(!cost.q)return denied.length?-1:1;
  return cost.q.ask(term,{
    [term+'#rules']:[labels(rule)],[term+'#observed']:labels(seen),
    [term+'#denied']:labels(denied)
  },'offer-previously-measured-effect').value?.[0];
}

export function arrivalMemory(){
  let committed,source,project,outcome;
  function boundary(change){
    // A reset, an undo, a memory ablation or a disconnected episode
    // does not manufacture another opportunity.
    source=change?undefined:committed;
    committed=project=outcome=undefined;
  }
  function propose(state,proposal,receipt,cost){
    if(project||state.links||state.where!==state.field.start||!receipt?.claims?.length||
       proposal?.plan?.length<2||!proposal?.trace?.allowed?.includes(receipt.target)||
       proposal.plan[0]!==receipt.target||!cost.test(4))return;
    const roles=facts(state.field,receipt.target);
    const decision=source&&portability(source.roles,roles,cost);
    project={roles,target:receipt.target,scope:source?
      decision===1?'analogous':decision===-1?'conflict':'undetermined':'cold',
      ...source&&{source},prediction:'arrival'};
    return structuredClone(project);
  }
  function settle(state,proposal,receipt,answer,cost){
    if(!project)return;
    if(!outcome){
      const compared=receipt?.target===project.target;
      const status=!compared||!answer.measured?'unmeasured':
        answer.displaced?'confirmed':answer.denied?'contradicted':'unmeasured';
      outcome={status};
      answer.application={status,scope:project.scope};
    }
    // Keep only a verified first effect followed by an independently
    // forecast terminal contact. The next episode still starts cold if
    // the previous project was unmeasurable, refused, or interrupted.
    if(answer.credit&&outcome.status==='confirmed'&&proposal?.plan?.length===1&&
       state?.field.goals.length===1&&proposal.plan[0]===state.field.goals[0]&&
       receipt?.target===proposal.plan[0]&&receipt.claims?.length&&
       state.links>0&&cost.open()){
      committed={roles:project.roles.slice(),effect:'arrival',completion:'credited'};
      answer.retainedRelation=structuredClone(committed);
    }
  }
  return {boundary,propose,settle};
}
