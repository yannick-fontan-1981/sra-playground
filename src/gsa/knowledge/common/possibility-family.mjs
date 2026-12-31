// Supplied knowledge. A name locates the record for audit. The requested
// effect, available roles and checked premises govern access to a calculation.
import {immutable} from './knowledge.mjs';

const durable='debit-before-release';
const stable='same-law-until-observed-change';
const link=(key,roles,kind='specializes')=>({key,revision:1,kind,roles});
const basis=(effect,roles,necessary,output,terms,links=[],other={})=>({
  key:effect,revision:1,category:'principle',functions:['reasoning','mobilization'],
  status:'admitted',origin:'declared',roles,links,
  conditions:{necessary,sufficient:[],supposed:[],unknown:[],exclude:[]},
  invariants:[stable],effect,forecast:'some continuation remains affordable',
  sideEffects:['lost-occasion','conflict-of-uses'],resources:['time','attempts'],
  time:'remaining-public-commands',holds:['retain-affordable-possibilities'],
  release:'completion-or-refutation',failures:['no-common-future','unknown-effect'],
  operation:{effect,input:Object.values(roles),output,form:'constraint',limit:2,
    interrupt:'invalidated-effect-or-budget',terms},
  evidence:[],scope:{verified:[],assumed:['finite-episode'],open:['response-order'],exceptions:[]},
  revisionRule:'recheck-dependent-continuations-locally',...other
});
const role={claim:'obligation',time:'horizon'};
const all={...role,resource:'capacity'};
const extra={...all,trial:'observation'};
const active=[['claim','open',true],['time','available',true]];
const quant=[['resource','bounded',true]];
const problems=[...active,...quant,['claim','contested',true]];
export const requestType='preserve-possible';
export const methodType='contingent-capacity';
export const supply=immutable([
  basis(requestType,role,active,['admissible-horizons'],['coherent-witness']),
  basis('charge-use',{resource:'capacity'},quant,['net-change'],['world.stock.consume'],[],
    {category:'model',functions:['description','reasoning'],invariants:[durable]}),
  basis('finance-recovery',all,problems,[requestType,'affordability'],
    ['opportunity.permitted'],[link(requestType,{time:'time',claim:'claim'}),
      link('charge-use',{resource:'resource'})],{
        invariants:[stable,durable],origin:'historical',
        scope:{verified:['schedule-cost'],assumed:['exhaustible'],open:['restoration'],exceptions:[]}
      }),
  basis(methodType,extra,[...problems,['resource','exposed',true],['trial','repeatable',true],
    ['trial','unfinished',false],['trial','priced',true]],
    [requestType,'finance-recovery','preserved-under-refusal'],
    ['opportunity.permitted','mobilization.protection.veto'],
    [link('finance-recovery',{time:'time',claim:'claim',resource:'resource'})],{
      invariants:[stable,durable],origin:'historical',
      forecast:'one unit spent before possible release, refusal costs an attempt',
      scope:{verified:['dependent-unit','estimated-refusal'],assumed:['two-stage-alternative'],
        open:['unknown-duration','lost-opportunity'],exceptions:['unrelated-release']},
      evidence:[
        {group:'public-contrast',kind:'for',before:'endowment exposed',after:'recovery financed',cost:1},
        {group:'opposed-denials',kind:'against',before:'polarity unresolved',after:'foregone reservation',cost:1},
        {group:'opaque-next-command',kind:'unknown',before:'sole other command',after:'unverified-price',cost:0}
      ]
    })
]);
export function records({parent=false,detached=false,rename=false,unguarded=false}={}){
  const xs=structuredClone(parent?supply.slice(0,-1):supply);
  if(!parent){
    const leaf=xs.at(-1);
    if(detached)leaf.links[0].kind='analogous';
    if(unguarded)leaf.conditions.necessary=leaf.conditions.necessary.filter(t=>t[0]!=='trial');
  }
  if(rename)for(const c of xs){
    c.key='v-'+c.key;
    for(const t of c.links)t.key='v-'+t.key;
  }
  return rename?xs.toReversed():xs;
}
