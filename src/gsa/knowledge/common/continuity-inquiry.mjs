// Bind an induced prior to either member of the newly observed pair.
// The indirect route is an experiment, never a proof of the missing bit.
import {buildLineage} from './lineage.mjs';
import {generation} from './generation.mjs';
import {resolveEffects} from './effect-methods.mjs';
import {interpretContinuity} from './continuity-memory.mjs';

const effect='review-a-precondition';
function node(revision,link,role,terms){
  const local=role!=null;
  const key=local?'local-'+role:'persistence';
  const name=local?'rebind-'+role:effect;
  const needs=[['link','conflict',true]];
  if(local)needs.push(['link','observed',role]);
  return {key,revision,category:local?'principle':'model',origin:local?'composed':'induced',
    status:'tested',roles:{link:'relation',evidence:'support'},functions:['reasoning','mobilization'],
    conditions:{necessary:needs,exclude:[],unknown:[],supposed:[],sufficient:[]},
    invariants:['same-public-addresses','review-before-refresh'],
    effect:name,forecast:'different responses after substitution',
    sideEffects:['possibly irreversible measurement'],resources:['visible correspondence'],
    time:'current public contrast',holds:['obligation open'],release:'observed effect',
    failures:['incomplete evidence','rival continuation'],
    operation:{effect:name,input:['relation','support'],output:local?[effect]:['hypothesis'],
      form:'prediction',limit:1,interrupt:'missing premise',terms},
    evidence:[],scope:{verified:[],assumed:['comparable relation'],open:['new circumstances'],exceptions:[]},
    revisionRule:'retract on contrary evidence',links:link?[{kind:'specializes',
      key:'persistence',revision,roles:{link:'link',evidence:'evidence'}}]:[]};
}

export function specialize(memory,evidence,cost,options){
  const work=generation(cost,'reconstruct-local-relation'),law=memory.law;
  if(!law)return {work:work.stats,why:'empty'};
  const t=interpretContinuity(law,evidence.facts,cost);
  if(options.parent)return {work:work.stats,assessment:t,attached:true};
  if(!work.spend('inspected',law.entries.length*3+2))return {work:work.stats,why:'budget'};
  const {role}=evidence;
  const terms=law.keys.map(k=>'test/'+k);
  if(!work.spend('formed',2,2))return {work:work.stats,why:'budget'};
  const graph=buildLineage([node(memory.revision,false,null,terms),
    node(memory.revision,!options.orphan,role,terms)]);
  const q=graph.request({effect,roles:['relation','support'],
    values:{link:{conflict:evidence.claims.length>1,observed:role}}},{admit:true,flat:!!options.flat});
  if(!work.spend('links',q.examined*(3+terms.length)))return {work:work.stats,why:'budget'};
  const op=q.offers.find(o=>o.output.includes(effect));
  const attached=!!op&&op.terms.length===terms.length;
  return {work:work.stats,roles:role,examined:q.examined,
    chain:q.trace,terms,assessment:t,attached};
}
function fact(role,subject){return {type:'opportunity',subject,role}}
const basis=[
  ['separate','alternative','bound','room'],
  ['separate','alternative','visible'],
  ['bound','measure','reference'],
  ['bound','contrast-proven','reference'],
  ['measure','new-view','repeatable'],
  ['measure','held-counter','free-slot'],
  ['new-view','clock','deferred'],
  ['new-view','open-window','split'],
  ['repeatable','pending','menu'],
  ['reference','stable-anchor'],
  ['reference','return-path','covered']
];
const operators=basis.map(([output,...parents])=>({
  output:'opportunity',roles:[output],
  *offer(f,g){
    if(!g.spend('comparisons',1)||f.role!==output)return;
    yield {requires:parents.map(role=>fact(role,f.subject))};
  }
}));
export function buildInquiry(e,assessment,menu,left,cost,options){
  const known=new Set();
  if(e.claims.length>1)known.add('alternative');
  if(e.from.length===2&&e.now.length===2)known.add('stable-anchor');
  if(left>1)known.add('room');
  if(menu.includes(5)){known.add('clock');known.add('menu')}
  if(e.absent.some(Boolean))known.add('deferred');
  const unresolved=assessment?.reason==='missing-discriminator';
  if(unresolved||options.explore&&e.absent.some(Boolean))known.add('pending');
  const ask={effect:'separate',subject:e.role,observed:[...known].sort(),
    affected:assessment?.unknown??[],remaining:left};
  if(!known.has('pending'))return {ask,why:'no-conflict'};
  if(options.direct||!options.join){
    // Independent closure on the same facts, also a one-step control.
    const g=generation(cost,'direct-inquiry'),route=[];
    for(let i=0;i<basis.length;i++){
      if(!g.spend('comparisons',basis.reduce((n,b)=>n+b.length,0)))break;
      const delta=[];
      for(const [k,...v] of basis)if(!known.has(k)&&v.every(t=>known.has(t)))delta.push(k);
      if(!delta.length||!g.spend('formed',delta.length,delta.length))break;
      for(const v of delta)known.add(v);
      route.push(...delta);
      if(!options.direct||known.has('separate'))break;
    }
    return {ask,path:route,work:g.stats,possible:known.has('separate')};
  }
  const {proof,selected}=resolveEffects({goal:fact('separate',e.role),providers:operators,
    capacity:1,remaining:left,cost,keep:1,evident:f=>f.subject===e.role&&known.has(f.role),
    reverse:!!options.reverse,loose:!!options.flat});
  return {ask,path:selected?.map(t=>t.effect.role)??[],work:proof.work,
    questions:proof.queries.length,price:proof.price??null,possible:!!selected};
}
