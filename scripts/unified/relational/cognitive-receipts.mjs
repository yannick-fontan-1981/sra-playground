// Passive examiner only. Input for a warning excludes the response to the
// command, the later trajectory, episode identity and any simulator state.
// No method can propose a command. The live policy cannot read this module.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const id=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const keys=['search','walks','edges','investigations','probes','tests'];
export function budget(before,cost){
  assert(Number.isSafeInteger(cost.branches)&&cost.branches>=0&&cost.branches<=32);
  return Object.fromEntries(keys.map(k=>{
    const b=before[k],p=cost.spent[k];
    assert([b,p,cost.left[k]].every(n=>Number.isSafeInteger(n)&&n>=0));
    assert.equal(b-p,cost.left[k]);
    return [k,cost.left[k]];
  }));
}
export function quote({before,proof:p},image,previous){
  const left=budget(before,p.cost);
  const horizon=p.project?.steps?.length??null;
  const command=p.command?id(p.command):null;
  const expected=id(p.forecasts??null);
  const same=!!(command&&previous?.command===command&&previous.image===image);
  const recurrence=same&&previous.unchanged;
  return {image,command,expected,remaining:p.remaining,
    inputs:p.inputs,eligible:p.eligible,projects:p.plans,reason:p.lack??null,
    horizon,fit:horizon==null?null:horizon<=p.remaining,verified:p.project?.revalidated??null,
    duties:p.project?.basis?.length??null,readings:p.project?.info?.length??null,
    branches:p.cost.branches,left,
    // One repeated opening of the same calculation is a scenario, not a
    // cost-to-go certificate. Reception is not included in this quote.
    scarce:keys.filter(k=>p.cost.spent[k]>left[k]),
    repeat:recurrence?'same':'none',
    repeatedClaim:!!(recurrence&&previous.expected===expected),
    denied:!!(recurrence&&previous.expected===expected&&previous.denied),
    priorUseful:!!(recurrence&&previous.informative)};
}
export function receipt(prediction,{before,review},nextImage){
  assert(prediction.command&&review&&id(review.actual)===prediction.command);
  const reads=review.reads??[];
  const unchanged=prediction.image===nextImage;
  const denied=reads.some(t=>t.status==='contradicted');
  const narrowed=reads.some(t=>Number.isFinite(t.left)&&Number.isFinite(t.prior)&&t.left<t.prior);
  const revised=reads.some(t=>t.revision!=null&&t.revision!==false);
  const missing=reads.some(t=>t.status==='unmeasured');
  const informative=!!(narrowed||revised);
  const after=budget(before,review.cost);
  for(const k of keys)assert(after[k]<=prediction.left[k]);
  return {command:prediction.command,expected:prediction.expected,image:prediction.image,
    nextImage,unchanged,denied,narrowed,revised,informative,missing,after,
    readings:reads.length,credit:!!review.credit,confirmed:reads.some(t=>t.status==='confirmed'),
    continued:!!review.continued,
    progress:review.credit?'credit':!unchanged?'visible':informative?'revision':'unresolved'};
}
