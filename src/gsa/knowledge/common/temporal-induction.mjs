// Learn the conditions of a service from measured releases. Only
// contextual equalities and temporal predicates are eligible features.
// No choice, address, action list or source example is a term of a law.
import {predicates} from './service-interval.mjs';
import {buildLineage,applies} from './lineage.mjs';
import {immutable} from './knowledge.mjs';

const names=Object.freeze(['ring','bar','dot']);
const identityRoles={obligation:'obligation',service:'service'};
const roles={obligation:'condition-to-complete',service:'active-bearing-set'};
const effect='release-when-qualified';
const needs=[['obligation','pending',true]];
const conditions={necessary:needs,exclude:[],sufficient:[],supposed:[],unknown:[]};
const operation=(terms,name=effect)=>({form:'constraint',effect:name,input:Object.values(roles),
  output:[effect],limit:1,interrupt:'missing-observation',terms});
export const startingRule=immutable({
  key:'protected-window',revision:1,category:'principle',functions:['reasoning','mobilization'],
  origin:'declared',status:'admitted',roles,links:[],conditions,effect,
  forecast:'a-current-witness-permits-an-attempt',sideEffects:['commitment-or-delay'],
  resources:['available-service'],time:'through-next-use',holds:['qualified-at-use'],
  release:'observed-settlement',failures:['earlier-interruption','undetected-replacement'],
  operation:operation(['available']),evidence:[],invariants:['service-required-at-use'],
  scope:{verified:[],assumed:['public-roles'],open:['sufficiency-at-use'],exceptions:[]},
  revisionRule:'refine-when-identical-endpoints-disagree'
});
const word=t=>t.startsWith('!')?t.slice(1):t;
const positive=t=>!t.startsWith('!');
export const relevant=terms=>Array.from(new Set(terms.map(word)));
export function testWindow(terms,features){
  let undecided=false;
  for(const t of terms){
    const k=word(t);
    if(!predicates.includes(k))throw TypeError('Unsupported temporal predicate');
    if(features[k]==null)undecided=true;
    else if(features[k]!==positive(t))return false;
  }
  return undecided?null:true;
}
const binary=x=>x===true||x===false;
const compare=(a,b)=>a<b?-1:a>b?1:0;
const sign=(k,v)=>v?k:'!'+k;
export function relationKeys(display,obligation){
  const pattern=x=>Array.isArray(x)&&x.length===names.length&&x.every(Number.isSafeInteger);
  if(!pattern(display)||!pattern(obligation))
    throw new TypeError('Missing contextual pair');
  return Object.fromEntries(names.map((k,i)=>[k,display[i]===obligation[i]]));
}
function requireEvidence(row){
  if(typeof row.structure!=='string'||!/^\d{1,2}([.]\d{1,2}){2}$/.test(row.structure)||
    !binary(row.success)||!binary(row.predicted)||!Number.isSafeInteger(row.group)||row.group<0||
    !Number.isSafeInteger(row.cost)||row.cost<1||!names.every(k=>binary(row.keys[k]))||
    !predicates.every(k=>binary(row.features[k]))||!row.features.available)
    throw new Error('Expected a measured attempt on an available service');
}
// Offline minimum conjunction. Every retained literal must hold on
// every success. A rejection must falsify at least one of the literals.
function common(rows,effort){
  const correct=rows.filter(t=>t.success);
  const errors=rows.filter(t=>!t.success);
  if(!correct.length||!errors.length)return;
  const literals=[];
  for(const name of predicates.slice(1)){
    effort.inspected+=correct.length;
    const value=correct[0].features[name];
    if(correct.every(r=>r.features[name]===value))literals.push(sign(name,value));
  }
  const explain=terms=>{
    effort.candidates++;
    effort.inspected+=errors.length;
    return errors.every(r=>testWindow(terms,r.features)===false);
  };
  const matches=literals.map(t=>[t]).filter(explain);
  if(!matches.length)for(const [j,t]of literals.entries())for(const u of literals.slice(j+1))
    if(explain([t,u]))matches.push([t,u]);
  if(matches.length)return matches;
}
function evidence(rows){
  // Count independent acquisition episodes once, even if an episode
  // emitted both a positive and a negative example.
  const groups=new Set(rows.map(t=>t.group));
  const positive=new Set(rows.filter(t=>t.success).map(t=>t.group));
  const negative=new Set(rows.filter(t=>!t.success).map(t=>t.group));
  const cost=outcome=>rows.reduce((n,t)=>n+(t.success===outcome?t.cost:0),0);
  return {groups:groups.size,successful:positive.size,failed:negative.size,
    acceptedCost:cost(true),rejectedCost:cost(false)};
}
function assemble(rows,fields,effort,guard=[]){
  const relation=common(rows,effort);
  if(relation)return {missed:0,size:1+relation[0].length,
    leaves:[{guard,terms:['available',...relation[0]],others:relation.slice(1),counts:evidence(rows)}]};
  // Lack of a contrast must remain a gap. Do not install a law just
  // because an event repeated many times.
  let best={missed:rows.length,size:0,leaves:[]};
  if(rows.every(t=>t.success===rows[0]?.success))return best;
  for(const field of fields){
    effort.splits++;
    const partitions=[false,true].map(val=>rows.filter(t=>t.keys[field]===val));
    if(partitions.some(t=>!t.length))continue;
    const parts=partitions.map((group,i)=>assemble(group,fields.filter(k=>k!==field),effort,
      [...guard,[field,!!i]]));
    const missed=parts[0].missed+parts[1].missed,size=parts[0].size+parts[1].size+1;
    if(missed<best.missed||missed===best.missed&&size<best.size)
      best={missed,size,leaves:parts.flatMap(t=>t.leaves)};
  }
  return best;
}
function card(leaf,revision,index){
  const {guard,terms,counts}=leaf;
  const key='service-contrast-'+index;
  const check='evaluate-window';
  const summary=(kind,qty)=>({group:'acquisition',kind,before:'service-available',
    after:'groups-'+qty,cost:kind==='for'?counts.acceptedCost:counts.rejectedCost});
  return {...startingRule,key,revision,origin:'induced',status:'tested',
    links:[{kind:'specializes',key:startingRule.key,revision:1,roles:identityRoles}],
    conditions:{...conditions,necessary:[...needs,...guard.map(([k,v])=>['service',k,v])]},
    effect:check,forecast:'completion-on-compatible-window',operation:operation([...terms,...leaf.others.map(t=>'also/'+t.join('&'))],check),
    evidence:[summary('for',counts.successful),summary('against',counts.failed)],
    scope:{verified:['source-contrasts'],assumed:['stable-relation'],
      open:['new-service','new-exception',...leaf.others.map(t=>'rival/'+t.join('&'))],
      exceptions:[]},
    revisionRule:'split-or-suspend-on-replication'};
}
export function induce(observations,revision,{shape=false,noGuards=false}={}){
  if(!Number.isSafeInteger(revision)||revision<1)throw Error('Invalid revision');
  const effort={inspected:0,candidates:0,splits:0};
  const classes=new Map();
  for(const t of observations){
    requireEvidence(t);
    const k=shape?t.structure:'*';
    if(!classes.has(k))classes.set(k,[]);
    classes.get(k).push(t);
  }
  const entries=[];
  for(const name of [...classes.keys()].sort(compare)){
    const group=classes.get(name);
    const {missed,leaves}=assemble(group,noGuards?[]:names,effort);
    const cards=leaves.map((t,i)=>card(t,revision,i));
    buildLineage([startingRule,...cards]);
    entries.push({scope:name,missed,counts:evidence(group),cards});
  }
  return immutable({revision,entries,effort});
}

export const empty=immutable({revision:0,entries:[],effort:{inspected:0,candidates:0,splits:0}});
export function compile(memory=empty,{direct=false,flat=false}={}){
  const groups=new Map();
  for(const entry of memory.entries){
    const {cards,scope}=entry;
    if(groups.has(scope))throw new TypeError('Duplicate scope');
    const graph=buildLineage([startingRule,...cards]);
    groups.set(scope,{graph,cards});
  }
  function seek(structure,keys){
    const source=groups.get(structure)??groups.get('*');
    const values={obligation:{pending:true},service:keys};
    let offers=[],cost=0;
    if(source){
      if(direct){
        cost=source.cards.length+1;
        offers=source.cards.filter(t=>t.status==='tested'&&applies(t,values).status==='true').map(t=>t.operation);
      }else{
        const answer=source.graph.request({effect,roles:Object.values(roles),values},{admit:true,flat});
        offers=answer.offers.filter(t=>t.effect!==effect);
        cost=answer.examined;
      }
    }
    if(offers.length>1)throw new Error('Conflicting descendants');
    const rules=offers[0]?.terms??startingRule.operation.terms;
    const terms=rules.filter(k=>!k.startsWith('also/'));
    const alternatives=rules.filter(k=>k.startsWith('also/')).map(k=>['available',...k.slice(5).split('&')]);
    return {terms,alternatives,cost,learned:offers.length===1};
  }
  function relatives(structure){
    const source=groups.get(structure)??groups.get('*');
    const alternatives=[];
    for(const card of source?.cards??[]){
      if(card.status!=='tested')continue;
      const terms=card.operation.terms;
      alternatives.push(terms.filter(t=>!t.startsWith('also/')));
      for(const t of terms)if(t.startsWith('also/'))alternatives.push(['available',...t.slice(5).split('&')]);
    }
    return alternatives;
  }
  return Object.freeze({seek,relatives});
}
