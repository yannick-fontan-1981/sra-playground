// Laboratory C. Preserve distinct possible readings until a joint
// answer settles the experimental question. A different report is not
// evidence against the world if its transmission is still ambiguous.
import {session} from './service-session.mjs';
import {generation} from './generation.mjs';
import {predictReport,receiptModel} from './recover-measurements.mjs';
import {planReceipt,reuse} from './evidence-preservation.mjs';
import {induce,recall} from './induce-services.mjs';

const bits=[0,1];
const unique=values=>[...new Set(values)];
const projected=(policy,layout,t,g)=>{
  const v=layout.map(a=>a??t.answer);
  if(t.backward)v.reverse();
  const result=predictReport(policy,v,g);
  return bits.includes(result)?result^t.flip:null;
};

// A proposed array is made entirely of available operations. The
// distinguishing event can itself occupy more than one slot.
function variants(pattern,slot,g){
  const forms=[pattern.slice(),pattern.slice().reverse()];
  const marks=unique(pattern.filter(t=>t!=null));
  for(const v of marks){
    forms.push(pattern.map(()=>v));
    const copy=pattern.slice();copy[slot]=v;forms.push(copy);
  }
  forms.push(pattern.map(()=>null));
  const kept=[];
  if(!g.spend('formed',forms.length*pattern.length,forms.length))return;
  for(const a of forms)if(!kept.some(b=>a.every((v,i)=>b[i]===v)))kept.push(a);
  return kept;
}
const same=(a,b)=>a.every((v,i)=>b[i]===v);

// Rival possibilities for direction and polarity are supplied. Which
// ones are still possible and what intervention to construct are not.
export function reconcile(policy,choice,reported,cost,options={}){
  if(!bits.includes(reported)||!choice?.sensitive||!policy)throw Error('Unbound contrast');
  const g=generation(cost,'verify-reading'),admitted=[];
  const stop=reason=>({admitted,reason,work:g.stats});
  for(const answer of bits)for(const backward of bits)for(const flip of bits){
    const t={answer,backward,flip};
    if(!g.spend('formed',3,1)||!cost.test())return stop('model-limit');
    const result=projected(policy,choice.pattern,t,g);
    if(result==null)return stop('unidentified-prediction');
    if(result===reported)admitted.push(t);
  }
  if(!admitted.length)return stop('incompatible-report');
  const layouts=variants(choice.pattern,choice.slot,g),candidates=[];
  if(!layouts)return stop('candidate-limit');
  if(options.reverse)layouts.reverse();
  for(const layout of layouts){
    const outcomes=[[],[]];
    for(const t of admitted){
      if(!cost.test(1+Number(!!options.volatile))||!g.spend('links',layout.length+2))
        return stop('forecast-limit');
      const result=projected(policy,layout,t,g);
      if(result==null)return stop('unidentified-prediction');
      outcomes[result].push(t.answer);
      if(options.volatile)outcomes[1-result].push(t.answer);
    }
    const groups=outcomes.map(unique);
    const known=groups.every(a=>a.length===1);
    const changed=layout.reduce((n,t,i)=>n+Number(choice.pattern[i]!==t),0);
    candidates.push({layout,groups,known,changed});
  }
  if(!g.spend('comparisons',candidates.length*4))return stop('selection-limit');
  // If equally conclusive prefer fewer changes to the original.
  const selected=candidates.filter(q=>q.known).sort((a,b)=>a.changed-b.changed)[0];
  // Comparator replacements intervene only after the full calculation.
  const chosen=options.repeat?candidates.find(t=>same(t.layout,choice.pattern)):
    options.uniform?candidates.find(t=>t.layout.every(v=>v!=null&&v===t.layout[0])):
    options.mirror?candidates.find(t=>same(t.layout,choice.pattern.slice().reverse())):selected;
  return {admitted,work:g.stats,candidates,selected,chosen};
}

// An existing call can be composed only if its whole bill fits the
// remaining episode. Its budget is not renewable inside this session.
function pay(cost,charge){
  const {spent:s,branches}=charge;
  if(charge.calls!==1||charge.cuts||Object.keys(s).some(k=>s[k]>cost.budget[k])||
    !cost.assess(branches,s.edges)||!cost.test(s.tests-branches))throw Error('Unfunded inherited call');
  for(const k of ['search','walks','probes','investigations'])cost.budget[k]-=s[k];
}

export function guarded(input){
  const {memory,sample,limits,model,settings:options={},width}=input;
  const prior=recall(memory),policy=receiptModel(model);
  const ledger=session();
  let phase='new',first,forecast;
  const result=r=>({...r,cost:ledger.cost()});
  function start(){
    if(phase!=='new')throw Error('Duplicate opening');
    const out=ledger.call(cost=>{
      const q=planReceipt(input,model,{direct:!!options.direct}).start();
      pay(cost,q.cost);
      first=q;
      phase=q.proposal?'measurement':'done';
      return q;
    });
    return result(out);
  }
  const abstain=reason=>({terms:prior,state:'unknown',reason});
  function check(bit){
    if(phase!=='measurement'||!bits.includes(bit))throw Error('Unexpected measurement');
    phase='done';
    const out=ledger.call(cost=>{
      const trace=reconcile(policy,first.choice,bit,cost,options);
      forecast=trace.chosen;
      if(!forecast)return {...abstain(trace.reason??'no-conclusive-control'),trace};
      if(!cost.budget.investigations||cost.budget.probes<width||!cost.assess(0,width*(width+1)))
        return {...abstain('insufficient-room'),trace};
      const proposal=forecast.layout.map(v=>first.proposal[first.choice.pattern.indexOf(v)]);
      if(proposal.some(t=>!t))throw Error('Unavailable observation');
      if(options.remove)return {...abstain('control-withheld'),trace};
      cost.budget.probes-=width;cost.budget.investigations--;
      phase='control';
      return {trace,proposal};
    });
    return result(out);
  }
  function conclude(bit){
    if(phase!=='control'||!bits.includes(bit))throw Error('Unexpected control');
    phase='done';
    const out=ledger.call(cost=>{
      const possibilities=forecast.groups[bit];
      if(!cost.assess(0,possibilities.length+1))throw Error('Unfunded reception');
      if(possibilities.length!==1)return abstain(possibilities.length?'ambiguous':'inconsistent');
      const decoded=possibilities[0];
      const evidence=first.proposal[first.choice.slot];
      const fit=induce(prior,{...evidence,received:decoded?'yes':'no'},cost);
      if(fit.state!=='consistent')return abstain('revision-failed');
      if(options.forget)return abstain('memory-withheld');
      const terms=recall(fit.memory);
      const q=reuse({memory:terms,sample,limits});
      pay(cost,q.cost);
      return {terms,state:q.state,plan:q.plan,decoded};
    });
    return result(out);
  }
  return {start,check,conclude};
}
