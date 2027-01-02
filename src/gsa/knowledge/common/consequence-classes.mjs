// C only. Classify an operational consequence of an inquiry separately
// from the answer to the inquiry. No sample, resource name or true rule
// is retained in the reusable model.
import {generation} from './generation.mjs';
import {induceClasses,classify} from './descriptive-classes.mjs';

const names=['marked','own','also','single','question'];
function features(bench,i,r,g,options){
  const d=bench.readers[i];
  if(!g.spend('inspected',3+d.consumes.length+
    bench.readers.reduce((n,x)=>n+x.consumes.length+1,0)))return;
  const t={marked:+d.consumes.includes(r),own:+(r===d.requires),
    also:+bench.readers.some((v,k)=>k!==i&&v.consumes.includes(r)),
    single:+(d.consumes.length===1),question:+(d.minimum>0)};
  if(options.noOwner)delete t.own;
  if(options.noMark)delete t.marked;
  if(options.reverse)return Object.fromEntries(Object.entries(t).reverse());
  return t;
}
const clean=key=>Array.isArray(key)&&key.length===1&&names.includes(key[0]);
const bool=v=>v===0||v===1;
export function validate(model){
  if(!model)return;
  if(!Array.isArray(model.support)||!model.support.length||model.support.length>32||
     Object.keys(model).length!==1)throw Error('Invalid classifier');
  for(const f of model.support){
    const ok=f.law==='table'?model.support.length===1&&f.table.length===4&&f.table.every(bool):
      f.law==='constant'?model.support.length===1&&bool(f.label):
      f.law==='partition'?clean(f.left)&&f.table.length===2&&
      f.table.every(pair=>pair.length===2&&pair.every(bool)):
      f.law==='predicate'&&f.conditions.length&&f.conditions.length<=2&&
      f.conditions.every(t=>clean(t.left)&&(t.op==='same'?clean(t.right):
        ['above','equal'].includes(t.op)&&bool(t.value)))&&f.labels.length===2&&f.labels.every(bool);
    if(!ok)throw Error('Invalid support');
  }
}

function readClass(model,fields,g){
  const first=model.support[0];
  if(first.law==='table'){
    if(!g.spend('links',3))return;
    return {label:first.table[fields.own+2*fields.marked],agreeing:1};
  }
  if(first.law==='constant'){
    if(!g.spend('links'))return;
    return {label:first.label,agreeing:1};
  }
  return classify(model,fields,g);
}

// A prediction must be unanimous. If inconclusive keep the public
// estimate and record the absence of a learned replacement.
export function forecast(model,bench,cost,options={}){
  validate(model);
  const g=generation(cost,'expected-consumption');
  const rows=[],readers=[];
  for(const [i,d]of bench.readers.entries()){
    const consumes=[];
    for(let r=0;r<bench.width;r++){
      const fields=features(bench,i,r,g,options);
      if(!fields)throw Error('Excess retrieval');
      const inferred=model&&readClass(model,fields,g);
      if(g.stats.cuts.length)throw Error('Excess inference');
      const prior=d.consumes.includes(r);
      let predicted=inferred?.label;
      if(options.reverseTruth)predicted=+!prior;
      if(options.trust)predicted=+prior;
      const effective=options.withdraw||predicted==null?prior:!!predicted;
      if(effective)consumes.push(r);
      rows.push({r,i,prior,predicted:predicted??null,effective});
    }
    readers.push({...d,consumes});
  }
  return {bench:{...bench,readers},rows,work:g.stats};
}

// Prefer a single distinction supported by the shared class learner.
// When that fails, intersect properties required by every member of
// one outcome. Only a pair excluding every opposing observation can
// stand for that outcome, with dissent between matches left unresolved.
export function infer(records,g,options={}){
  if(!records.length)return;
  const simple=induceClasses(records,g,{atomic:true,noComparison:options.unary});
  if(simple)return {support:simple.support};
  if(options.atomic||g.stats.cuts.length)return;
  const keys=Object.keys(records[0].fields);
  if(!g.spend('inspected',keys.length*records.length*2))return;
  // Distinguish an invariant response from an empty experiment.
  // Generalizing it requires observed variation on each offered axis.
  if(records.length>=4&&records.every(r=>r.label===records[0].label)&&
     keys.every(k=>new Set(records.map(t=>t.fields[k])).size>1)){
    if(!g.spend('formed',1,1))return;
    return {support:[{law:'constant',label:records[0].label}]};
  }
  const support=[];
  for(const bit of [0,1]){
    const yes=records.filter(t=>t.label===bit),no=records.filter(t=>t.label!==bit);
    if(!yes.length||!no.length)continue;
    const must=keys.filter(k=>yes.every(t=>t.fields[k]===yes[0].fields[k]));
    const criterion=k=>({left:[k],op:'equal',value:yes[0].fields[k]});
    for(const [i,k]of must.entries())for(const h of must.slice(0,i)){
      if(!g.spend('comparisons',2*no.length))return;
      if(no.some(t=>t.fields[k]===yes[0].fields[k]&&t.fields[h]===yes[0].fields[h]))continue;
      support.push({law:'predicate',price:10,conditions:[criterion(k),criterion(h)],labels:[bit,1-bit]});
    }
  }
  if(!support.length||!g.spend('formed',support.length,support.length))return;
  return {support};
}

// Strong comparison. Supply the two relevant axes in advance.
// Estimate their four outcomes directly from the same sort of returns.
function suppliedPair(records,g){
  if(!g.spend('links',records.length*3))return;
  const table=Array(4);
  for(const {fields:t,label}of records){
    const i=t.own+2*t.marked;
    if(table[i]!=null&&table[i]!==label)return;
    table[i]=label;
  }
  if(![0,1,2,3].every(i=>bool(table[i]))||!g.spend('formed',4,1))return;
  return {support:[{law:'table',table}]};
}

export function school(initial=null,options={}){
  validate(initial);
  let model=initial,known=new Map(),refutations=0;
  function revise(bench,instrument,before,after,cost){
    // Check the live headroom before materializing candidate classes.
    const g=generation({available:cost.available,
      assess:(b,e)=>b<=cost.available&&cost.assess(b,e)},'account-for-release');
    const evidence=[];
    let contradicted=false,unavailable=0,confounded=0;
    for(let r=0;r<bench.width;r++){
      if(!g.spend('inspected',3+bench.temporary.length))throw Error('Observation budget');
      if(!before[r]){unavailable++;continue}
      if(bench.temporary.includes(r)&&!options.conflate){confounded++;continue}
      const fields=features(bench,instrument,r,g,options);
      if(!fields)throw Error('Excess observations');
      const key=JSON.stringify(fields);
      const label=+!after[r];
      const prior=known.get(key)?.label;
      const predicted=model&&readClass(model,fields,g)?.label;
      if(prior!=null&&prior!==label||predicted!=null&&predicted!==label)contradicted=true;
      evidence.push({key,fields,label});
    }
    // A genuine local reversal annuls earlier conflicting observations.
    // Mere disagreement with a conjecture retains the nonconflicting evidence.
    const reversal=evidence.some(t=>known.has(t.key)&&known.get(t.key).label!==t.label);
    if(contradicted&&!options.rigid){
      refutations++;
      model=null;
      if(reversal)known.clear();
    }
    if(!options.rigid||!model){
      for(const {key,fields,label}of evidence)known.set(key,{fields,label});
      const fit=options.pair?suppliedPair([...known.values()],g):infer([...known.values()],g,options);
      if(fit&&!g.stats.cuts.length){
        // Reject any induced reading which cannot reproduce its own evidence.
        for(const t of known.values())if(readClass(fit,t.fields,g)?.label!==t.label)
          throw Error('Unfaithful interpretation');
        model={support:fit.support};
      }
    }
    if(g.stats.cuts.length&&cost.budget.edges<=0)throw Error('Excess induction');
    validate(model);
    return {refutations,contradicted,reversal,unavailable,confounded,records:known.size,
      accepted:evidence.length,work:g.stats,model};
  }
  return {get model(){return model},revise};
}