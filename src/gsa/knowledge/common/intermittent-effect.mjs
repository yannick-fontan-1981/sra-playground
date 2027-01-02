// Reopen an explanation previously distinguished during this episode,
// when projection requires a property the current view cannot display.
// The unrestricted account of possible effects remains the measuring device.
import {requirements} from './concurrent-demand.mjs';
import {canonical} from './knowledge.mjs';
import {port,publish,derive} from './conditional-effort.mjs';

const at='before projecting a reidentified participant';
const answer=port('estimate a temporarily unobserved effect','hypothesis',at);
const basis=port('recover a compatible basis','operator',at);
const qualified=port('justify the missing observation','witness',at);
const definitions=[
  ['extend',answer,[basis,qualified],['unassigned-effect','repeatable','no-local-veto'],1,
    'restore a missing attribute as a candidate','independent readings and other explanations',
    'extending a convention across a changed role','make an old effect fail under the same appearance'],
  ['restrict',basis,[],['same-operation','effect-parameter'],1,
    'erase just the optional qualifier and match the local operation','same arguments and orientation',
    'conflating contact and exchange','change only the destination of the effect'],
  ['temporary',qualified,[],['off-control','not-shown'],1,
    'separate an intermittent cue from a disproof','absence is inconclusive while not selected',
    'hiding evidence in the current view','put the same actor under control'],
  ['suspend',answer,[],['keep-uncertainty'],2,
    'await evidence from the changed context','unrestricted local observations',
    'a useful prior stays unexamined','repeat the missing observation on a comparable support']
];
function direct(f){
  return f['unassigned-effect']&&f['same-operation']&&f['effect-parameter']&&f['off-control']&&
    f['not-shown']&&f.repeatable&&f['no-local-veto']?['restrict','temporary','extend']:['suspend'];
}
const request={request:answer,definitions,direct,tag:'recover-a-qualifier',
  subject:'the scope of a locally measured effect under intermittent visibility',
  roles:['participant','operation','attribute','public witness'],
  parent:['one local context','reversible prediction','preserve the local alternatives'],
  invalidate:['loss of correspondence','new parameter','observed counterexample'],
  conversion:'a previously observed attribute specializes an existing local effect',
  orderOfProof:'establish common operation and missing witness before proposing a change',
  horizon:'first incompatible measurement or end of this local episode',
  riskOfUse:'an effect under a similar appearance may have changed'};

export const profiles=options=>publish(request,options);
export function restore(o={}){
  return function recover(x,i,past,support,cost){
    const {g,live,state,candidates}=x.m;
    if(!past||!Number.isSafeInteger(past.area)||past.area<=0||!past.translation||
      !live[i]?.length||!candidates[i]?.length||!x.report?.laws[i]?.length)return;
    const demand=o.unconditionalRevival?[]:requirements(x.report,n=>cost.assess(0,n));
    if(!demand||!o.unconditionalRevival&&!demand.some(t=>t.shortfall))return;
    const {area,...plain}=past;
    if(!cost.assess(0,6+live[i].length+candidates[i].length+x.report.laws[i].length))return;
    const sig=canonical(plain),has=t=>canonical(t)===sig;
    const visible=g.areas?.get(g.tones[i])??(i===g.base.turn?g.range:undefined);
    const opposed=candidates[i].some(t=>t.area!=null);
    const facts={'unassigned-effect':!!o.unconditionalRevival||demand.some(t=>t.shortfall),
      'same-operation':live[i].some(has)&&x.report.laws[i].some(has),
      'effect-parameter':Number.isSafeInteger(area),'not-shown':visible==null,
      'off-control':i!==state.turn,'no-local-veto':!opposed,
      repeatable:support>=(o.oneContrast?1:2),'keep-uncertainty':true};
    const proof=derive(request,facts,cost,{direct:o.directRevival,reverse:o.reverseRevival,
      inherited:o.inheritedRevival,withhold:o.withholdRevival});
    if(!proof)return;
    const applied=proof.selected.includes('extend')&&!o.passive&&!o.unlinked;
    const evidence={proof,demand,applied,prior:live[i].length,area};
    return {evidence,...applied&&{offer:past}};
  };
}
