// Distinguish a transfer beyond the observed domain from interpolation.
// Look for relations of agreement or opposition between public readings
// which held throughout calibration, then varied separately. An unseen
// joint change can alter how an inherited prediction should be read.
import {valueOfTests} from './decision-value.mjs';

const observed=v=>typeof v==='boolean';
export function regularities(fields,examples){
  if(!Array.isArray(fields)||fields.length>16||new Set(fields).size!==fields.length)
    throw Error('Expected a bounded set of distinct readings');
  const result=[];
  for(let i=0;i<fields.length;i++)for(let j=0;j<i;j++){
    const a=fields[j],b=fields[i];
    if(!examples.every(r=>observed(r[a])&&observed(r[b])))continue;
    if(new Set(examples.map(r=>r[a])).size!==2)continue;
    const same=examples[0][a]===examples[0][b];
    if(examples.every(r=>(r[a]===r[b])===same))result.push({a,b,same});
  }
  return result;
}

export function violates(pair,facts){
  const {a,b,same}=pair;
  if(!observed(facts?.[a])||!observed(facts?.[b]))return;
  return (facts[a]===facts[b])!==same;
}

export function untestedPairs(rules,prior,facts){
  const changed=rules.filter(q=>violates(q,facts)===true);
  const out=[];
  for(let i=0;i<changed.length;i++)for(let j=0;j<i;j++){
    const a=changed[j],b=changed[i];
    let first=false,second=false,both=false;
    for(const p of prior){
      const x=violates(a,p),y=violates(b,p);
      if(x&&y){both=true;break}
      if(x&&y===false)first=true;
      if(y&&x===false)second=true;
    }
    if(first&&second&&!both)out.push([a,b]);
  }
  return out;
}
function applies(pair,facts){
  const [a,b]=pair.map(q=>violates(q,facts));
  if(a===false||b===false)return false;
  if(a&&b)return true;
}
const images=['inherit','reverse','enable','suppress'];
function reading(h,case_){
  const {facts,prediction}=case_;
  if(h.op==='inherit')return prediction;
  const relevant=applies(h.pair,facts);
  if(relevant===false)return prediction;
  const alternate=h.op==='reverse'?(observed(prediction)?!prediction:undefined):h.op==='enable';
  if(relevant===true||alternate===prediction)return alternate;
}

// The parent may be correct, reversed, silenced, or made sufficient
// on that conjunction. Multiple untested conjunctions compete. An
// inconsistency suspends this family, not the original observations.
export class JointChange{
  constructor(fields,training,observations,targets,{limit=64}={}){
    if(!Number.isSafeInteger(limit)||limit<1)throw Error('Invalid conjunction budget');
    const rules=regularities(fields,training);
    const pairs=new Map();
    for(const t of targets)for(const pair of untestedPairs(rules,observations,t.facts)){
      pairs.set(pair.map(q=>rules.indexOf(q)).join('/'),pair);
      if(pairs.size>limit)break;
    }
    this.truncated=pairs.size>limit;
    this.rivals=[{op:'inherit'}];
    if(!this.truncated)for(const pair of pairs.values())
      for(const op of images.slice(1))this.rivals.push({op,pair});
    this.records=[];
  }
  record(trial,outcome){
    if(!observed(outcome))return;
    this.records.push({trial,outcome});
    this.rivals=this.rivals.filter(h=>{
      const projected=reading(h,trial);
      return !observed(projected)||projected===outcome;
    });
  }
  forecast(t){
    if(this.truncated||!this.rivals.length)return;
    const values=new Set(this.rivals.map(h=>reading(h,t)));
    if(values.size!==1)return;
    const v=values.values().next().value;
    if(observed(v))return v;
  }
  advise(targets,probes,remaining,reserve=1,joint){
    if(this.truncated||!this.rivals.length)return;
    const menus=targets.map(t=>[false,true].map(want=>({t,want})));
    return valueOfTests({hypotheses:this.rivals,targets:menus,probes,remaining,reserve,joint,
      observe:reading,achieves:(h,q)=>{
        const v=reading(h,q.t);
        if(observed(v))return v===q.want;
      }});
  }
}
