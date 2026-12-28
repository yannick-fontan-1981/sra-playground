// Proofs describe a pair of hypothetical branches. Evidence is always
// supplied separately. Even when a passage is known to be closed, this
// says nothing about what the action beyond that passage would do.
export function linkedExperiment(proof,experiment={}){
  const {shared,held,arms=[]}=experiment;
  const verdict=(status,stage,arm,expected,observed)=>({
    status,stage,...(arm!=null?{arm}:{}),...(observed!=null?{expected,observed}:{})
  });
  if(!Array.isArray(proof?.runs)||proof.runs.length!==2||
      !Array.isArray(proof?.fixed)||proof.fixed.length!==2||
      !Array.isArray(proof?.boundary)||proof.boundary.length!==2)
    throw Error('A two-arm forecast and both controls are required');
  const binary=x=>x===0||x===1;
  if(!Array.isArray(arms)||arms.length>2)throw Error('Expected two arms at most');
  if([shared,held].some(x=>x!=null&&typeof x!=='boolean'))throw Error('Invalid comparison');
  const stages=['source','primary','fixed','boundary'];
  for(const [i,arm] of arms.entries())if(arm!=null){
    for(const stage of stages){
      const trial=arm[stage];
      if(trial==null)continue;
      if(typeof trial!=='object'||trial.observed!=null&&!binary(trial.observed)||
        trial.input!=null&&(!Number.isInteger(trial.input)||trial.input<0||trial.input>3)||
        trial.access!=null&&typeof trial.access!=='boolean')
        throw Error('Invalid measurement');
      if(trial.access===false&&trial.observed!=null)return verdict('conflict',stage,i);
    }
  }
  if(shared===false)return verdict('incompatible','identity');
  if(held===false)return verdict('incompatible','invariants');
  if(shared==null)return verdict('open','identity');
  if(held==null)return verdict('open','invariants');
  const input=(stage,i)=>{
    if(stage==='source')return proof.runs[i].input;
    if(stage==='fixed')return proof.fixed[i].condition+2*proof.right;
    return proof.runs[i].condition+2*(stage==='boundary'?1-proof.right:proof.right);
  };
  const expected=(stage,i)=>{
    if(stage==='source')return proof.runs[i].value;
    if(stage==='primary')return proof.runs[i].forecast;
    if(stage==='fixed')return proof.fixed[i].forecast;
    return proof.boundary[i];
  };
  for(const stage of stages){
    // A known impossibility takes priority over a missing value
    // in the same comparison. It cannot count as a refutation.
    for(let i=0;i<2;i++)if(arms[i]?.[stage]?.access===false)return verdict('blocked',stage,i);
    for(let i=0;i<2;i++){
      const trial=arms[i]?.[stage],prediction=expected(stage,i);
      if(!binary(prediction))throw Error('Expected a binary forecast');
      if(trial?.input!=null&&trial.input!==input(stage,i))return verdict('incompatible',stage,i);
      if(trial?.access&&trial.input!=null&&binary(trial.observed)&&prediction!==trial.observed)
        return verdict('refuted',stage,i,prediction,trial.observed);
    }
    for(let i=0;i<2;i++){
      const trial=arms[i]?.[stage];
      if(trial?.access!==true||trial.input==null||!binary(trial.observed))return verdict('open',stage,i);
    }
  }
  return verdict('consistent','boundary');
}

// A local experimental criterion cannot be substituted for an outcome
// in the receiving domain without an independent measurement of both.
// A deterministic relation may agree, reverse, or contain no information.
// A collision is evidence against a single unconditional mapping.
export function measureCorrespondence(readings){
  const pairs=[new Set(),new Set()];
  let paired=0,missing=0;
  for(const {local,world} of readings){
    if([local,world].some(x=>x!=null&&x!==0&&x!==1))throw Error('Invalid paired reading');
    if(local==null||world==null){missing++;continue}
    paired++;
    pairs[local].add(world);
  }
  const conflict=pairs.findIndex(t=>t.size>1);
  if(conflict>=0)return {paired,missing,status:'ambiguous',conflict};
  if(pairs.some(t=>t.size===0))return {paired,missing,status:'open'};
  const [off,on]=pairs.map(t=>[...t][0]);
  if(off===on)return {paired,missing,status:'constant',value:off};
  return {paired,missing,status:on?'aligned':'opposite'};
}
