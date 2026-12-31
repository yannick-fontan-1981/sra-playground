// Preserve a *decision warrant*, not a cached route. When a shared
// precondition disappears the new path has to be independently chosen
// and identical. A last contact alone is not evidence of its effect.
export function obligation(state,proposal){
  if(!proposal?.plan||proposal.plan.length<2)return;
  const goal=state.field.goals[0],contact=proposal.plan[0];
  const due=proposal.binding?proposal.trace.missing:proposal.cover?
    state.field.points.flatMap((_,i)=>i!==goal&&!state.visited.has(i)?[i]:[]):undefined;
  // This observation law knows how to discharge one contact only.
  if(due?.length!==1||due[0]!==contact)return;
  return {goal,contact,kind:proposal.binding?'activation':'coverage',due:due.slice()};
}

function has(scene,point,tone){
  const [x,y,u,v]=point.bbox;
  for(let j=y;j<=v;j++)for(let i=x;i<=u;i++)if(scene.rows[j][i]===tone)return true;
  return false;
}

// On reaching the last ordinary place, no untouched control remains.
// Test the previous forecast instead of learning again from this image.
export function witness(p,state,s,n,receipt,observed,cost){
  if(!p||!observed.displaced||p.contact!==receipt.target||!cost.open())return;
  if(p.kind==='activation'){
    if(receipt.condition?.advances&&observed.condition?.changed===true&&
        !observed.condition.invalid)return {...p,witness:'receiver-change'};
    return;
  }
  const tones=receipt.trace?.survives;
  if(!tones?.length||state.scope!=='trail')return;
  const {points}=state.field;
  if(!cost.test(tones.length*(state.visited.size+1)))return;
  const fresh=tones.filter(v=>!has(s,points[p.contact],v)&&
    [...state.visited].every(i=>has(n,points[i],v)));
  if(fresh.length)return {...p,witness:'retained-mark',fresh};
}

export function discharge(state,proposal,cost){
  const {tail,where,field,scope,dependency}=state;
  const promise=tail?.evidence,after=proposal?.plan;
  if(!promise?.witness||!after||proposal.trace.revalidated||!after.length||
     where!==promise.contact||after.length!==tail.route.length||
     field.goals.length!==1||field.goals[0]!==promise.goal||after.at(-1)!==promise.goal||
     !proposal.trace.allowed.includes(after[0])||!state.visited.has(where))return;
  if(!cost.test(after.length)||after.some((v,i)=>v!==tail.route[i]))return;
  let open;
  if(promise.kind==='coverage'){
    if(scope!=='trail'||!state.signature?.some(t=>promise.fresh?.includes(t))||dependency?.invalid)return;
    open=field.points.flatMap((_,i)=>i!==promise.goal&&!state.visited.has(i)?[i]:[]);
  }else{
    if(!dependency?.released||dependency.invalid||dependency.receiver!==promise.goal||
       !dependency.observed.has(where))return;
    open=dependency.parts.filter(t=>!dependency.observed.has(t));
  }
  // Explicitly put back all obligations still open, even if the model
  // currently predicts that partial activation might already suffice.
  if(!cost.assess(1,promise.due.length+open.length+1))return;
  const term='world.goal.finish';
  const done=cost.q?cost.q.ask(term,{
    [term+'#remaining']:promise.due.toSorted((a,b)=>a-b),
    [term+'#removals']:[[where]],
    [term+'#additions']:[open]
  },'released-project').value===1:
    promise.due.length===1&&promise.due[0]===where&&!open.length;
  if(!done)return;
  return {...promise,open,replanned:after.length};
}
